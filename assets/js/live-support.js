import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const supabase = createClient(
  'https://mcsybdxscrneoqwiabas.supabase.co',
  'sb_publishable_Qit_F6PsFHIDrPhjp_8BJQ_1m6V77O8'
);
const staffMode = location.pathname.endsWith('support-team.html');
const loginPanel = document.getElementById('support-login');
const appPanel = document.getElementById('support-chat');
const authForm = document.getElementById('support-auth-form');
const authNote = document.getElementById('support-auth-note');
const emailField = document.getElementById('support-email');
const passwordField = document.getElementById('support-password');
const logoutButton = document.getElementById('support-logout');
const messagesBox = document.getElementById('support-messages');
const messageForm = document.getElementById('support-message-form');
const messageInput = document.getElementById('support-message-input');
const statusNote = document.getElementById('support-status');
let currentUser = null;
let currentConversation = null;
let realtimeChannel = null;
let inboxChannel = null;
let conversations = [];

function note(message, error = false) {
  if (!authNote) return;
  authNote.textContent = message;
  authNote.classList.toggle('error', error);
}
function safeDate(value) {
  return new Date(value).toLocaleString([], {dateStyle:'medium',timeStyle:'short'});
}
function addBubble(message) {
  const item = document.createElement('div');
  item.className = 'support-bubble' + (message.sender_id === currentUser.id ? ' own' : '');
  const body = document.createElement('span');
  body.textContent = message.body;
  const meta = document.createElement('small');
  meta.textContent = (message.sender_role === 'staff' ? 'Patou Learning Support' : 'Learner') + ' · ' + safeDate(message.created_at);
  item.append(body, meta);
  messagesBox.appendChild(item);
}
async function loadMessages() {
  if (!currentConversation) return;
  const {data,error} = await supabase.from('support_messages').select('*').eq('conversation_id',currentConversation.id).order('created_at',{ascending:true});
  if (error) { statusNote.textContent = 'Messages could not be loaded: ' + error.message; return; }
  messagesBox.replaceChildren();
  if (!data.length) {
    const empty = document.createElement('p');
    empty.className = 'support-empty';
    empty.textContent = 'Your conversation is ready. Send the first message to our team.';
    messagesBox.appendChild(empty);
  } else data.forEach(addBubble);
  messagesBox.scrollTop = messagesBox.scrollHeight;
}
function subscribeMessages() {
  if (realtimeChannel) supabase.removeChannel(realtimeChannel);
  realtimeChannel = supabase.channel('patou-support-messages-' + currentConversation.id)
    .on('postgres_changes',{event:'INSERT',schema:'public',table:'support_messages',filter:'conversation_id=eq.'+currentConversation.id},payload=>{
      if (messagesBox.querySelector('.support-empty')) messagesBox.replaceChildren();
      addBubble(payload.new);
      messagesBox.scrollTop = messagesBox.scrollHeight;
    }).subscribe();
}
async function sendMessage(event) {
  event.preventDefault();
  const body = messageInput.value.trim();
  if (!body || !currentConversation) return;
  const button = messageForm.querySelector('button');
  button.disabled = true;
  try {
    const {error} = await supabase.from('support_messages').insert({
      conversation_id:currentConversation.id,
      sender_id:currentUser.id,
      sender_role:staffMode ? 'staff' : 'learner',
      body
    });
    if (error) throw error;
    messageInput.value = '';
    await supabase.from('support_conversations').update({updated_at:new Date().toISOString()}).eq('id',currentConversation.id);
    await loadMessages();
    if (staffMode) await loadInbox();
  } catch (error) {
    statusNote.textContent = 'Message not sent: ' + error.message;
  } finally { button.disabled = false; }
}
messageForm?.addEventListener('submit',sendMessage);

async function startLearnerApp() {
  loginPanel.hidden = true;
  appPanel.hidden = false;
  document.getElementById('support-user-label').textContent = currentUser.email || 'Signed in';
  const {data,error} = await supabase.from('support_conversations').select('*').eq('learner_id',currentUser.id).neq('status','closed').order('updated_at',{ascending:false}).limit(1);
  if (error) throw error;
  if (data.length) currentConversation = data[0];
  else {
    const name = currentUser.user_metadata?.full_name || currentUser.email?.split('@')[0] || 'Learner';
    const created = await supabase.from('support_conversations').insert({
      learner_id:currentUser.id, learner_name:name, learner_email:currentUser.email || '', subject:'Customer support'
    }).select().single();
    if (created.error) throw created.error;
    currentConversation = created.data;
  }
  await loadMessages();
  subscribeMessages();
  document.getElementById('support-status').textContent = currentConversation.status === 'closed' ? 'This conversation is closed.' : 'You are connected to Patou Learning customer support. Replies will appear here.';
}
async function loadInbox() {
  const list = document.getElementById('support-inbox-list');
  const {data,error} = await supabase.from('support_conversations').select('*').order('updated_at',{ascending:false});
  if (error) { statusNote.textContent = 'Inbox could not be loaded: ' + error.message; return; }
  conversations = data || [];
  list.replaceChildren();
  if (!conversations.length) {
    const empty = document.createElement('p'); empty.className='support-empty'; empty.textContent='No support conversations yet.'; list.appendChild(empty); return;
  }
  conversations.forEach(conversation=>{
    const button=document.createElement('button');
    button.type='button'; button.className='support-inbox-item'+(currentConversation?.id===conversation.id?' active':'');
    const title=document.createElement('strong'); title.textContent=conversation.learner_name || 'Learner';
    const details=document.createElement('small'); details.textContent=(conversation.learner_email || conversation.learner_id)+' · '+conversation.status+' · '+safeDate(conversation.updated_at);
    button.append(title,details);
    button.addEventListener('click',()=>selectConversation(conversation));
    list.appendChild(button);
  });
}
async function selectConversation(conversation) {
  currentConversation=conversation;
  document.getElementById('support-selected-title').textContent=conversation.learner_name || 'Learner';
  document.getElementById('support-selected-meta').textContent=(conversation.learner_email || '')+' · '+conversation.subject;
  const statusSelect=document.getElementById('support-conversation-status');
  statusSelect.value=conversation.status;
  statusSelect.onchange=async()=>{
    const {error}=await supabase.from('support_conversations').update({status:statusSelect.value,updated_at:new Date().toISOString()}).eq('id',conversation.id);
    if(error) statusNote.textContent='Status could not be updated: '+error.message;
    else { conversation.status=statusSelect.value; await loadInbox(); }
  };
  await loadMessages();
  subscribeMessages();
  await loadInbox();
}
async function startStaffApp() {
  const {data,error}=await supabase.from('support_staff').select('display_name,active').eq('user_id',currentUser.id).maybeSingle();
  if(error) throw error;
  if(!data || !data.active) throw new Error('This account is not authorised for the customer support dashboard.');
  loginPanel.hidden=true; appPanel.hidden=false;
  document.getElementById('support-selected-title').textContent='Welcome, '+data.display_name;
  statusNote.textContent='Staff access verified. Select a learner conversation to reply.';
  await loadInbox();
  inboxChannel=supabase.channel('patou-support-inbox')
    .on('postgres_changes',{event:'*',schema:'public',table:'support_conversations'},loadInbox)
    .subscribe();
}
async function showUser(user) {
  currentUser=user;
  if (!user) { loginPanel.hidden=false; appPanel.hidden=true; return; }
  try {
    if (staffMode) await startStaffApp(); else await startLearnerApp();
  } catch(error) {
    currentUser=null;
    await supabase.auth.signOut();
    loginPanel.hidden=false; appPanel.hidden=true;
    note(error.message || 'Support could not be opened. Please try again.',true);
  }
}
authForm?.addEventListener('submit',async event=>{
  event.preventDefault(); const button=authForm.querySelector('button'); button.disabled=true; note('Signing in…');
  try {
    const {data,error}=await supabase.auth.signInWithPassword({email:emailField.value.trim(),password:passwordField.value});
    if(error) throw error;
    await showUser(data.user);
  } catch(error) { note(error.message || 'Sign-in failed.',true); }
  finally { button.disabled=false; }
});
logoutButton?.addEventListener('click',async()=>{
  if(realtimeChannel) await supabase.removeChannel(realtimeChannel);
  if(inboxChannel) await supabase.removeChannel(inboxChannel);
  await supabase.auth.signOut(); currentConversation=null; await showUser(null);
});
const {data:{session}}=await supabase.auth.getSession();
await showUser(session?.user || null);
supabase.auth.onAuthStateChange((_event,session)=>{ if(session?.user?.id!==currentUser?.id) showUser(session?.user || null); });
