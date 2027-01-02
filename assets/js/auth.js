import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const SUPABASE_URL = 'https://mcsybdxscrneoqwiabas.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_Qit_F6PsFHIDrPhjp_8BJQ_1m6V77O8';
const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);

const modal = document.getElementById('auth-modal');
const form = document.getElementById('auth-form');
const title = document.getElementById('auth-title');
const submit = document.getElementById('auth-submit');
const message = document.getElementById('auth-message');
const nameField = document.getElementById('auth-name-field');
const nameInput = document.getElementById('auth-name');
const emailInput = document.getElementById('auth-email');
const emailLabel = emailInput.closest('label');
const passwordInput = document.getElementById('auth-password');
const passwordLabel = passwordInput.closest('label');
const passwordToggle = document.getElementById('auth-password-toggle');
const passwordGuidance = document.getElementById('password-guidance');
const openButton = document.getElementById('login-button');
const signupButton = document.getElementById('signup-button');
const authDescription = document.getElementById('auth-description');
let pendingBooking = false;
const closeButton = document.getElementById('auth-close');
const switchButton = document.getElementById('auth-switch');
const resetButton = document.getElementById('auth-reset');
let mode = 'login';

const avatar = document.getElementById('dashboard-avatar');
const avatarInitials = document.getElementById('dashboard-avatar-initials');
const avatarImage = document.getElementById('dashboard-avatar-image');
const profileAvatarInitials = document.getElementById('profile-avatar-initials');
const profileAvatarImage = document.getElementById('profile-avatar-image');
const profileNameInput = document.getElementById('profile-full-name');
const profileEmailInput = document.getElementById('profile-email');
const profileCountryInput = document.getElementById('profile-country');
const profilePhoneInput = document.getElementById('profile-phone');
const profileForm = document.getElementById('profile-form');
const profilePhotoInput = document.getElementById('profile-photo-input');
const profilePhotoStatus = document.getElementById('profile-photo-status');
const profileSaveStatus = document.getElementById('profile-save-status');
const profileSaveButton = document.getElementById('profile-save-button');

function showMessage(text, error = false) {
  message.textContent = text;
  message.className = error ? 'auth-message error' : 'auth-message';
}
function updatePasswordGuidance() {
  const password = passwordInput.value;
  const checks = {
    length: password.length >= 8,
    mixed: /[a-z]/.test(password) && /[A-Z]/.test(password),
    number: /\d/.test(password),
    symbol: /[^A-Za-z0-9]/.test(password)
  };
  Object.entries(checks).forEach(([rule, passed]) => {
    const item = document.querySelector('[data-password-rule="' + rule + '"]');
    if (item) item.classList.toggle('met', passed);
  });

  const strength = document.getElementById('password-strength');
  if (!strength) return;
  if (!password) {
    strength.textContent = 'Password strength: not checked';
    strength.dataset.strength = 'not-checked';
    return;
  }
  const score = (password.length >= 12 ? 2 : password.length >= 8 ? 1 : 0)
    + Number(checks.mixed) + Number(checks.number) + Number(checks.symbol);
  const level = password.length < 8 || score <= 1 ? 'weak' : score <= 3 ? 'good' : 'strong';
  strength.textContent = 'Password strength: ' + level.charAt(0).toUpperCase() + level.slice(1);
  strength.dataset.strength = level;
}

function setMode(next) {
  mode = next;
  const signup = mode === 'signup';
  const resetting = mode === 'reset';
  title.textContent = resetting ? 'Choose a new password' : signup ? 'Create your learner account' : 'Welcome back';
  if (authDescription) authDescription.textContent = resetting ? 'Enter a new password for your Patou Learning account.' : signup ? 'Create an account to save your progress and book a lesson.' : 'Sign in to continue learning and view your saved progress.';
  submit.textContent = resetting ? 'Save new password' : signup ? 'Create account' : 'Log in';
  nameField.hidden = !signup;
  nameInput.required = signup;
  emailLabel.hidden = resetting;
  emailInput.required = !resetting;
  passwordLabel.firstChild.textContent = resetting ? 'New password' : 'Password';
  passwordInput.type = 'password';
  passwordInput.autocomplete = signup || resetting ? 'new-password' : 'current-password';
  const toggleLabel = passwordToggle?.querySelector('[data-toggle-label]');
  if (toggleLabel) toggleLabel.textContent = 'Show';
  passwordToggle?.setAttribute('aria-label', 'Show password');
  passwordToggle?.setAttribute('aria-pressed', 'false');
  passwordGuidance.hidden = !(signup || resetting);
  updatePasswordGuidance();
  switchButton.hidden = resetting;
  switchButton.textContent = signup ? 'Already have an account? Log in' : 'New to Patou Learning? Create an account';
  resetButton.hidden = signup || resetting;
  showMessage('');
}
function openAuth(next = 'login') {
  setMode(next);
  modal.hidden = false;
  document.body.classList.add('auth-open');
  (next === 'signup' ? nameInput : next === 'reset' ? passwordInput : emailInput).focus();
}
function closeAuth() {
  modal.hidden = true;
  document.body.classList.remove('auth-open');
}
openButton?.addEventListener('click', async () => {
  if (openButton.dataset.loggedIn === 'true') {
    openButton.disabled = true;
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      showMessage('You have been logged out.');
    } catch (error) {
      showMessage(error.message || 'We could not log you out. Please try again.', true);
    } finally {
      openButton.disabled = false;
    }
    return;
  }
  openAuth('login');
});
signupButton?.addEventListener('click', () => openAuth('signup'));
// Visitors can request a demo or lesson without creating an account.
closeButton?.addEventListener('click', closeAuth);
modal?.addEventListener('click', e => { if (e.target === modal) closeAuth(); });
switchButton?.addEventListener('click', () => setMode(mode === 'login' ? 'signup' : 'login'));

passwordToggle?.addEventListener('click', () => {
  const showPassword = passwordInput.type === 'password';
  passwordInput.type = showPassword ? 'text' : 'password';
  passwordToggle.setAttribute('aria-label', showPassword ? 'Hide password' : 'Show password');
  passwordToggle.setAttribute('aria-pressed', String(showPassword));
  const toggleLabel = passwordToggle.querySelector('[data-toggle-label]');
  if (toggleLabel) toggleLabel.textContent = showPassword ? 'Hide' : 'Show';
  passwordInput.focus();
});
passwordInput.addEventListener('input', updatePasswordGuidance);

const googleSignInButton = document.getElementById('google-signin-button');
googleSignInButton?.addEventListener('click', async () => {
  googleSignInButton.disabled = true;
  showMessage('Connecting to Google…');
  try {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: 'https://patoulearning.com/index.html'
      }
    });
    if (error) throw error;
  } catch (error) {
    showMessage(error.message || 'Google sign-in could not be started. Please try again.', true);
    googleSignInButton.disabled = false;
  }
});

form?.addEventListener('submit', async e => {
  e.preventDefault();
  submit.disabled = true;
  showMessage(mode === 'signup' ? 'Creating your account…' : 'Signing you in…');
  try {
    const email = emailInput.value.trim();
    const password = passwordInput.value;
    if (mode === 'signup' && password.length < 8) {
      showMessage('Please use at least 8 characters for your password.', true);
      passwordInput.focus();
      return;
    }
    if ((mode === 'signup' || mode === 'reset') && password.length < 8) {
      showMessage('Please use at least 8 characters for your password.', true);
      passwordInput.focus();
      return;
    }
    if (mode === 'reset') {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw error;
      passwordInput.value = '';
      setMode('login');
      showMessage('Your password has been updated. You can now log in with your new password.');
    } else if (mode === 'signup') {
      const { data, error } = await supabase.auth.signUp({
        email, password,
        options: {
          data: { full_name: nameInput.value.trim() },
          emailRedirectTo: window.location.origin + '/index.html?email_confirmed=true'
        }
      });
      if (error) throw error;
      if (data.session) {
        showMessage('Your account is ready. Welcome to Patou Learning!');
        setTimeout(() => { closeAuth(); if (pendingBooking) { pendingBooking = false; document.getElementById('book')?.scrollIntoView({behavior:'smooth'}); } else { document.getElementById('dashboard')?.scrollIntoView({behavior:'smooth'}); } }, 900);
      } else {
        showMessage('Account created. Please check your email to confirm your address, then log in.');
      }
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      showMessage('You are logged in.');
      setTimeout(() => { closeAuth(); if (pendingBooking) { pendingBooking = false; document.getElementById('book')?.scrollIntoView({behavior:'smooth'}); } else { document.getElementById('dashboard')?.scrollIntoView({behavior:'smooth'}); } }, 700);
    }
  } catch (error) {
    showMessage(error.message || 'Something went wrong. Please try again.', true);
  } finally {
    submit.disabled = false;
  }
});

resetButton?.addEventListener('click', async () => {
  let email = emailInput.value.trim();
  if (!email) {
    email = window.prompt('Enter the email address linked to your Patou Learning account:')?.trim() || '';
    if (email) emailInput.value = email;
  }
  if (!email) {
    showMessage('Please enter your account email address first, then click Forgot password again.', true);
    emailInput.focus();
    return;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    showMessage('Please enter a valid email address.', true);
    emailInput.focus();
    return;
  }
  resetButton.disabled = true;
  showMessage('Sending your password reset email…');
  try {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: 'https://patoulearning.com/index.html?password_reset=true'
    });
    if (error) throw error;
    showMessage('If an account exists for this email, password reset instructions have been sent. Please check your inbox and spam folder.');
  } catch (error) {
    showMessage(error.message || 'We could not send the reset email. Please try again.', true);
  } finally {
    resetButton.disabled = false;
  }
});

async function renderProfilePhoto(user) {
  const images = [avatarImage, profileAvatarImage].filter(Boolean);
  const initials = [avatarInitials, profileAvatarInitials].filter(Boolean);
  if (!images.length || !initials.length) return;
  const showInitials = () => {
    images.forEach(image => { image.removeAttribute('src'); image.hidden = true; });
    initials.forEach(node => { node.hidden = false; });
  };
  const showPhoto = url => {
    images.forEach(image => { image.src = url; image.hidden = false; });
    initials.forEach(node => { node.hidden = true; });
  };
  const path = user?.user_metadata?.avatar_path;
  if (!path) {
    showInitials();
    return;
  }
  try {
    const { data, error } = await supabase.storage.from('profile-photos').createSignedUrl(path, 3600);
    if (error || !data?.signedUrl) throw error || new Error('Profile photo is unavailable.');
    showPhoto(data.signedUrl);
  } catch (error) {
    showInitials();
    if (profilePhotoStatus) profilePhotoStatus.textContent = 'Your photo storage needs to be enabled before this photo can be shown.';
  }
}

function renderUser(user) {
  const viewingHome = new URLSearchParams(window.location.search).get('view') === 'home';
  document.body.classList.toggle('dashboard-active', Boolean(user) && !viewingHome);
  const button = document.getElementById('login-button');
  const dashboard = document.getElementById('dashboard');
  const dashboardReturnLink = document.getElementById('dashboard-return-link');
  const greeting = document.getElementById('dashboard-greeting');
  const welcomeNote = document.getElementById('dashboard-welcome-note');
  const accountGreeting = document.getElementById('account-greeting');

  if (user) {
    if (signupButton) signupButton.hidden = true;
    if (dashboardReturnLink) dashboardReturnLink.hidden = !viewingHome;
    button.textContent = 'Log out';
    button.setAttribute('aria-label', 'Log out of your Patou Learning account');
    button.dataset.loggedIn = 'true';
    dashboard.hidden = viewingHome;
    const metadata = user.user_metadata || {};
    const fullName = String(metadata.full_name || metadata.name || metadata.display_name || [metadata.first_name, metadata.last_name].filter(Boolean).join(' ') || user.email?.split('@')[0] || 'Learner').trim();
    greeting.textContent = 'Welcome, ' + fullName + '!';
    welcomeNote.textContent = 'Welcome to your learning space. Ready to make progress today?';
    accountGreeting.textContent = fullName + ' · ' + user.email;
    const initials = fullName.split(/\s+/).slice(0,2).map(part => part[0]).join('').toUpperCase();
    if (avatarInitials) avatarInitials.textContent = initials;
    if (profileAvatarInitials) profileAvatarInitials.textContent = initials;
    if (profileNameInput) profileNameInput.value = fullName;
    if (profileEmailInput) profileEmailInput.value = user.email || '';
    if (profileCountryInput) profileCountryInput.value = metadata.country || '';
    if (profilePhoneInput) profilePhoneInput.value = metadata.phone || '';
    if (profilePhotoStatus) profilePhotoStatus.textContent = user.user_metadata?.avatar_path ? '' : 'No photo selected yet.';
    renderProfilePhoto(user);
    loadProgress(user);
  } else {
    if (signupButton) signupButton.hidden = false;
    if (dashboardReturnLink) dashboardReturnLink.hidden = true;
    button.textContent = 'Log in';
    button.setAttribute('aria-label', 'Log in to Patou Learning');
    button.dataset.loggedIn = 'false';
    dashboard.hidden = true;
  }
}
document.getElementById('dashboard-logout')?.addEventListener('click', async () => {
  const { error } = await supabase.auth.signOut();
  if (error) showMessage(error.message, true);
});

profilePhotoInput?.addEventListener('change', () => {
  const file = profilePhotoInput.files?.[0];
  if (!file) return;
  if (!['image/jpeg','image/png','image/webp'].includes(file.type)) {
    profilePhotoInput.value = '';
    if (profilePhotoStatus) profilePhotoStatus.textContent = 'Please choose a JPG, PNG or WEBP image.';
    return;
  }
  if (file.size > 5 * 1024 * 1024) {
    profilePhotoInput.value = '';
    if (profilePhotoStatus) profilePhotoStatus.textContent = 'Please choose an image smaller than 5 MB.';
    return;
  }
  if (profilePhotoStatus) profilePhotoStatus.textContent = file.name + ' selected. Save your profile to upload it.';
  const previewUrl = URL.createObjectURL(file);
  [avatarImage, profileAvatarImage].filter(Boolean).forEach(image => {
    image.src = previewUrl;
    image.hidden = false;
  });
  [avatarInitials, profileAvatarInitials].filter(Boolean).forEach(node => { node.hidden = true; });
});

profileForm?.addEventListener('submit', async event => {
  event.preventDefault();
  if (!profileNameInput || !profileNameInput.value.trim()) return;
  profileSaveButton.disabled = true;
  if (profileSaveStatus) profileSaveStatus.textContent = 'Saving your profile…';
  if (profilePhotoStatus && !profilePhotoInput?.files?.length) profilePhotoStatus.textContent = '';

  try {
    const { data: userData, error: userError } = await supabase.auth.getUser();
    if (userError || !userData?.user) throw userError || new Error('Please log in again to update your profile.');
    const user = userData.user;
    const updates = {
      full_name: profileNameInput.value.trim(),
      country: profileCountryInput?.value.trim() || '',
      phone: profilePhoneInput?.value.trim() || ''
    };
    const file = profilePhotoInput?.files?.[0];

    if (file) {
      if (!['image/jpeg','image/png','image/webp'].includes(file.type)) throw new Error('Please choose a JPG, PNG or WEBP image.');
      if (file.size > 5 * 1024 * 1024) throw new Error('Your image must be smaller than 5 MB.');
      const extension = file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : 'jpg';
      const path = user.id + '/avatar.' + extension;
      const { error: uploadError } = await supabase.storage.from('profile-photos').upload(path, file, {
        upsert: true, contentType: file.type, cacheControl: '3600'
      });
      if (uploadError) throw new Error('Profile photo could not be uploaded. Please make sure the profile photo storage setup has been completed.');
      updates.avatar_path = path;
    }

    const { data, error } = await supabase.auth.updateUser({ data: updates });
    if (error) throw error;
    if (file && profilePhotoInput) profilePhotoInput.value = '';
    if (profileSaveStatus) profileSaveStatus.textContent = 'Your profile has been saved.';
    if (profilePhotoStatus && file) profilePhotoStatus.textContent = 'Profile photo updated.';
    if (data?.user) renderUser(data.user);
  } catch (error) {
    if (profileSaveStatus) profileSaveStatus.textContent = error.message || 'Your profile could not be saved. Please try again.';
  } finally {
    profileSaveButton.disabled = false;
  }
});

const changePasswordForm = document.getElementById('change-password-form');
changePasswordForm?.addEventListener('submit', async event => {
  event.preventDefault();
  const newPassword = document.getElementById('new-account-password');
  const confirmPassword = document.getElementById('confirm-account-password');
  const status = document.getElementById('change-password-status');
  const button = document.getElementById('change-password-button');
  if (!newPassword || !confirmPassword || !status || !button) return;
  if (newPassword.value.length < 8) {
    status.textContent = 'Use at least 8 characters for your new password.';
    return;
  }
  if (newPassword.value !== confirmPassword.value) {
    status.textContent = 'The passwords do not match.';
    confirmPassword.focus();
    return;
  }
  button.disabled = true;
  status.textContent = 'Updating your password…';
  try {
    const { error } = await supabase.auth.updateUser({ password: newPassword.value });
    if (error) throw error;
    changePasswordForm.reset();
    status.textContent = 'Your password has been updated.';
  } catch (error) {
    status.textContent = error.message || 'Your password could not be updated. Please try again.';
  } finally {
    button.disabled = false;
  }
});

const deleteAccountButton = document.getElementById('delete-account-button');
const deleteAccountMessage = document.getElementById('delete-account-message');
deleteAccountButton?.addEventListener('click', async () => {
  const confirmed = window.confirm(
    'Are you sure you want to permanently delete your Patou Learning account? This cannot be undone.'
  );
  if (!confirmed) return;

  deleteAccountButton.disabled = true;
  if (deleteAccountMessage) {
    deleteAccountMessage.textContent = 'Deleting your account…';
    deleteAccountMessage.className = 'auth-message';
  }
  try {
    const { data, error } = await supabase.functions.invoke('delete-account');
    if (error) throw error;
    if (!data?.success) throw new Error(data?.error || 'Account deletion could not be confirmed.');
    await supabase.auth.signOut();
    if (deleteAccountMessage) {
      deleteAccountMessage.textContent = 'Your account has been deleted.';
      deleteAccountMessage.className = 'auth-message';
    }
    renderUser(null);
  } catch (error) {
    if (deleteAccountMessage) {
      deleteAccountMessage.textContent = error.message || 'We could not delete your account. Please try again or contact support.';
      deleteAccountMessage.className = 'auth-message error';
    }
    deleteAccountButton.disabled = false;
  }
});
// The main login button handles both sign-in and sign-out above.


async function loadProgress(user) {
  const { data, error } = await supabase.from('learner_progress')
    .select('answered, correct')
    .eq('user_id', user.id)
    .maybeSingle();
  if (error) {
    document.getElementById('account-greeting').textContent += ' · Progress sync setup is still needed.';
    return;
  }
  if (data) {
    window.patouApplyRemoteProgress?.({ answered: data.answered, correct: data.correct });
    return;
  }

  // First sign-in: preserve practice completed before the learner created an account.
  const localStats = window.patouGetLocalProgress?.();
  if (localStats && (localStats.answered > 0 || localStats.correct > 0)) {
    const { error: saveError } = await supabase.from('learner_progress').upsert({
      user_id: user.id,
      answered: localStats.answered,
      correct: localStats.correct,
      updated_at: new Date().toISOString()
    }, { onConflict: 'user_id' });
    if (saveError) {
      document.getElementById('account-greeting').textContent += ' · Your existing practice progress could not sync yet.';
    }
  }
}
let saveTimer;
window.addEventListener('patou-progress-updated', event => {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    const stats = event.detail;
    const { error } = await supabase.from('learner_progress').upsert({
      user_id: user.id, answered: stats.answered, correct: stats.correct,
      updated_at: new Date().toISOString()
    }, { onConflict: 'user_id' });
    if (error) showMessage('Progress could not sync yet. Please check the Supabase setup.', true);
  }, 500);
});
let recoveryFormOpened = false;
function openPasswordRecoveryForm() {
  if (recoveryFormOpened) return;
  recoveryFormOpened = true;
  openAuth('reset');
  showMessage('Enter your new password below, then select Save new password.');
}
supabase.auth.onAuthStateChange((event, session) => {
  renderUser(session?.user || null);
  if (event === 'PASSWORD_RECOVERY') openPasswordRecoveryForm();
});
const pageParams = new URLSearchParams(window.location.search);
const confirmedFromEmail = pageParams.get('email_confirmed') === 'true';
const passwordResetRequested = pageParams.get('password_reset') === 'true' || new URLSearchParams(window.location.hash.slice(1)).get('type') === 'recovery';
const dashboardLevelSelect = document.getElementById('dashboard-level-select');
if (dashboardLevelSelect) {
  const savedLevel = localStorage.getItem('patouPracticeLevel');
  if (savedLevel && ['beginner','intermediate','advanced'].includes(savedLevel)) dashboardLevelSelect.value = savedLevel;
  const initialPracticeLevel = document.getElementById('practice-level');
  if (initialPracticeLevel) {
    initialPracticeLevel.value = dashboardLevelSelect.value;
    initialPracticeLevel.dispatchEvent(new Event('change'));
  }
  dashboardLevelSelect.addEventListener('change', () => {
    localStorage.setItem('patouPracticeLevel', dashboardLevelSelect.value);
    const practiceLevel = document.getElementById('practice-level');
    if (practiceLevel) {
      practiceLevel.value = dashboardLevelSelect.value;
      practiceLevel.dispatchEvent(new Event('change'));
    }
    document.getElementById('dashboard-level-status').textContent = 'Your practice level has been updated.';
  });
}
const { data: { session } } = await supabase.auth.getSession();
renderUser(session?.user || null);

if (passwordResetRequested) openPasswordRecoveryForm();

if (confirmedFromEmail) {
  const cleanUrl = new URL(window.location.href);
  cleanUrl.searchParams.delete('email_confirmed');
  window.history.replaceState({}, document.title, cleanUrl.pathname + cleanUrl.hash);
  if (session?.user) {
    closeAuth();
    renderUser(session.user);
    showMessage('Your email is confirmed. Welcome to Patou Learning!');
    setTimeout(() => document.getElementById('dashboard')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 250);
  } else {
    openAuth('login');
    showMessage('Your email is confirmed. Please log in to open your learner dashboard.');
  }
}
