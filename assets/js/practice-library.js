(() => {
  'use strict';

  const root = document.getElementById('practice-library');
  if (!root) return;

  const levelSelect = document.getElementById('practice-level');
  const grid = document.getElementById('library-grid');
  const workspace = document.getElementById('library-workspace');
  const filters = document.getElementById('library-filters');
  const search = document.getElementById('library-search');
  const summary = document.getElementById('library-summary');
  const backButtonId = 'library-back';
  const progressKey = 'patouLibraryCompleted';
  const draftPrefix = 'patouLibraryDraft:';

  const activities = [
    // A1-A2
    {id:'a1-vocabulary',level:'beginner',category:'Vocabulary',kind:'quiz',unit:'Unit 1 · Everyday communication',duration:'10 min',title:'Everyday words',summary:'Practise useful words for home, shopping, food and daily routines.',questions:[
      {prompt:'You are thirsty. What would you like?',choices:['A glass of water','A warm jacket','A notebook'],answer:0,why:'Thirsty means you want something to drink.'},
      {prompt:'What does “borrow” mean?',choices:['Take something and return it later','Give something away forever','Buy something for another person'],answer:0,why:'When you borrow something, you use it and return it.'},
      {prompt:'Which word means “not expensive”?',choices:['Crowded','Cheap','Careful'],answer:1,why:'Cheap means costing little money.'},
      {prompt:'A person who lives next door is your…',choices:['Customer','Neighbour','Manager'],answer:1,why:'A neighbour lives near or next to you.'}
    ]},
    {id:'a1-grammar',level:'beginner',category:'Grammar',kind:'quiz',unit:'Unit 2 · Building clear sentences',duration:'12 min',title:'Present simple and be',summary:'Choose the correct verb form in everyday sentences.',questions:[
      {prompt:'My brother _____ to school by bus.',choices:['go','goes','going'],answer:1,why:'With he, she or it, the present simple usually takes -s or -es.'},
      {prompt:'We _____ from Cameroon.',choices:['am','is','are'],answer:2,why:'Use are with the subject we.'},
      {prompt:'_____ she work on Saturdays?',choices:['Do','Does','Is'],answer:1,why:'Use does to form a present simple question with she.'},
      {prompt:'There _____ two chairs in the room.',choices:['is','are','be'],answer:1,why:'Use are with a plural noun: two chairs.'}
    ]},
    {id:'a1-reading',level:'beginner',category:'Reading',kind:'reading',unit:'Unit 3 · Reading for detail',duration:'10 min',title:'A busy Saturday',summary:'Read a short everyday story and find specific information.',passage:'Mina works in a small shop from Monday to Friday. On Saturday morning, she visits the market with her sister. They buy tomatoes, rice and fresh fish. In the afternoon, Mina studies English for one hour. She enjoys learning new words because she wants to speak confidently with visitors.',questions:[
      {prompt:'Where does Mina go on Saturday morning?',choices:['To the market','To the library','To her office'],answer:0,why:'The passage says she visits the market with her sister.'},
      {prompt:'When does Mina study English?',choices:['Before breakfast','In the afternoon','Late at night'],answer:1,why:'She studies English for one hour in the afternoon.'},
      {prompt:'Why does Mina learn new words?',choices:['She wants to open a shop','She wants to speak confidently with visitors','She wants to travel every weekend'],answer:1,why:'The final sentence gives her reason.'}
    ]},
    {id:'a1-listening',level:'beginner',category:'Listening',kind:'listening',unit:'Unit 4 · Listening for key information',duration:'8 min',title:'At the bus stop',summary:'Listen to a short conversation and identify times, places and details.',audio:'Good morning. Does this bus go to the town centre? Yes, it does. The next bus leaves at half past nine. How much is a ticket? It is one thousand francs. Thank you. You are welcome.',questions:[
      {prompt:'Where does the passenger want to go?',choices:['The airport','The town centre','The market'],answer:1,why:'The passenger asks whether the bus goes to the town centre.'},
      {prompt:'When does the next bus leave?',choices:['9:00','9:15','9:30'],answer:2,why:'Half past nine means 9:30.'},
      {prompt:'How much is the ticket?',choices:['One thousand francs','Two thousand francs','Five hundred francs'],answer:0,why:'The speaker says the ticket costs one thousand francs.'}
    ]},
    {id:'a1-order',level:'beginner',category:'Word games',kind:'order',unit:'Unit 5 · Sentence building',duration:'5 min',title:'Build a daily routine sentence',summary:'Put the words in the correct order to make a natural sentence.',tokens:['usually','I','breakfast','at seven','have','o’clock'],answer:'I usually have breakfast at seven o’clock.',hint:'Start with the subject, then the frequency word and verb.'},
    {id:'a1-match',level:'beginner',category:'Word games',kind:'match',unit:'Unit 6 · Word partnerships',duration:'6 min',title:'Match everyday expressions',summary:'Connect common verbs with the words that naturally go with them.',pairs:[['make','breakfast'],['catch','the bus'],['do','homework'],['brush','your teeth'],['take','a shower']]},
    {id:'a1-speaking',level:'beginner',category:'Speaking',kind:'speaking',unit:'Unit 7 · Speaking with confidence',duration:'8 min',title:'Introduce yourself',summary:'Practise a short introduction using complete sentences.',prompts:['Introduce yourself and say where you live.','Describe your daily routine from morning to evening.','Talk about a meal you enjoy and explain why you like it.'],minimum:25,checklist:['I used complete sentences.','I spoke about the topic.','I gave at least one detail or reason.']},
    {id:'a1-writing',level:'beginner',category:'Writing',kind:'writing',unit:'Unit 8 · Clear everyday writing',duration:'12 min',title:'Write a message to a friend',summary:'Write a friendly message about your weekend plans.',prompt:'Your friend asks what you are doing this weekend. Write a short message. Say where you are going, who you are going with and what you plan to do.',minimum:45,checklist:['I greeted my friend.','I included my plans and at least two details.','I checked capital letters and full stops.']},
    {id:'a1-crossword',level:'beginner',category:'Word games',kind:'crossword',unit:'Unit 9 · Vocabulary puzzle',duration:'10 min',title:'Everyday English crossword',summary:'Use the clues to complete a small crossword about familiar places and people.',words:[
      {word:'MARKET',clue:'A place where people buy food and other goods.'},
      {word:'TEACHER',clue:'A person who helps students learn.'},
      {word:'WATER',clue:'A clear drink that people need every day.'},
      {word:'FRIEND',clue:'A person you know and like.'},
      {word:'TRAVEL',clue:'To go from one place to another.'},
      {word:'CLASS',clue:'A group of students taught together.'}
    ]},

    // B1-B2
    {id:'b1-vocabulary',level:'intermediate',category:'Vocabulary',kind:'quiz',unit:'Unit 1 · Communication at work',duration:'10 min',title:'Workplace vocabulary',summary:'Build accuracy with common words used in professional situations.',questions:[
      {prompt:'A “deadline” is…',choices:['The final time or date to finish something','A person who checks accounts','A break between meetings'],answer:0,why:'A deadline is the latest time by which a task must be completed.'},
      {prompt:'If you “clarify” a point, you…',choices:['Make it easier to understand','Change the subject','Make it less important'],answer:0,why:'Clarify means to make something clearer.'},
      {prompt:'A “colleague” is…',choices:['A person you work with','A person who buys from you','A person who owns the building'],answer:0,why:'A colleague is someone you work with.'},
      {prompt:'If a plan is “feasible”, it is…',choices:['Too risky to consider','Possible and practical','Already completed'],answer:1,why:'Feasible describes something that can realistically be done.'}
    ]},
    {id:'b1-grammar',level:'intermediate',category:'Grammar',kind:'quiz',unit:'Unit 2 · More flexible grammar',duration:'12 min',title:'Verb patterns and conditionals',summary:'Practise common verb patterns and conditional structures.',questions:[
      {prompt:'If I _____ more time, I would take another course.',choices:['have','had','will have'],answer:1,why:'The second conditional uses if + past simple, followed by would + base verb.'},
      {prompt:'She suggested _____ the meeting until Friday.',choices:['to postpone','postpone','postponing'],answer:2,why:'Suggest is normally followed by a gerund when another action is proposed.'},
      {prompt:'I have worked here _____ 2022.',choices:['for','since','during'],answer:1,why:'Since introduces the starting point in time.'},
      {prompt:'By the time we arrived, the presentation _____.',choices:['had started','has started','starts'],answer:0,why:'The past perfect shows an earlier past action before another past event.'}
    ]},
    {id:'b1-reading',level:'intermediate',category:'Reading',kind:'reading',unit:'Unit 3 · Reading professional messages',duration:'10 min',title:'A project update',summary:'Read a workplace update and identify purpose, progress and next steps.',passage:'Hello team, the first version of the customer survey is ready for review. Please send your comments by Wednesday afternoon so that we can make changes before the client meeting on Friday. The research team has completed the interviews, but we still need to analyse the responses. I will share the revised timeline once everyone has sent feedback. Thank you for your support.',questions:[
      {prompt:'What does the writer want from the team?',choices:['Comments on the survey','A new client list','Permission to cancel the meeting'],answer:0,why:'The writer asks colleagues to send comments by Wednesday.'},
      {prompt:'What has the research team completed?',choices:['The final report','The interviews','The revised timeline'],answer:1,why:'The passage says the interviews are complete.'},
      {prompt:'Why are comments needed by Wednesday?',choices:['To prepare changes before Friday’s client meeting','To begin the interviews','To replace the project manager'],answer:0,why:'The comments are needed before the client meeting on Friday.'}
    ]},
    {id:'b1-listening',level:'intermediate',category:'Listening',kind:'listening',unit:'Unit 4 · Listening in meetings',duration:'9 min',title:'A team meeting update',summary:'Listen for a speaker’s main point, obstacle and proposed action.',audio:'Thanks for joining. We are on schedule with the design work, but the supplier has delayed the delivery of two important components. I suggest that we contact a second supplier today and update the client before the end of the afternoon. If the original delivery arrives on time, we can keep the current launch date.',questions:[
      {prompt:'Which part of the project is on schedule?',choices:['The design work','The component delivery','The client training'],answer:0,why:'The speaker says the design work is on schedule.'},
      {prompt:'What problem has occurred?',choices:['The budget has been cancelled','The supplier has delayed two components','The client has changed the launch date'],answer:1,why:'The supplier delayed delivery of two components.'},
      {prompt:'What does the speaker suggest doing today?',choices:['Contacting a second supplier','Cancelling the project','Hiring a new designer'],answer:0,why:'The proposed action is to contact a second supplier.'}
    ]},
    {id:'b1-order',level:'intermediate',category:'Word games',kind:'order',unit:'Unit 5 · Sentence building',duration:'6 min',title:'Build a complex sentence',summary:'Arrange linking words and clauses to create a clear sentence.',tokens:['Although','the deadline','was tight,','the team','completed','the project','on time.'],answer:'Although the deadline was tight, the team completed the project on time.',hint:'Begin with the concession clause introduced by “Although”.'},
    {id:'b1-match',level:'intermediate',category:'Word games',kind:'match',unit:'Unit 6 · Collocations',duration:'7 min',title:'Match business collocations',summary:'Practise natural word partnerships used in meetings and project work.',pairs:[['meet','a deadline'],['reach','an agreement'],['raise','a concern'],['make','a decision'],['provide','feedback']]},
    {id:'b1-speaking',level:'intermediate',category:'Speaking',kind:'speaking',unit:'Unit 7 · Developing spoken arguments',duration:'10 min',title:'Express and support an opinion',summary:'Build a clear answer with a position, reasons and an example.',prompts:['Is remote work better than office-based work? Give reasons and an example.','Describe a challenge you faced in a team and explain how it was resolved.','Should university students complete internships before graduating? Explain your view.'],minimum:45,checklist:['I stated my opinion clearly.','I supported it with at least two reasons.','I included an example and a concluding sentence.']},
    {id:'b1-writing',level:'intermediate',category:'Writing',kind:'writing',unit:'Unit 8 · Professional writing',duration:'15 min',title:'Write a professional email',summary:'Write a polite email requesting information and explaining what you need.',prompt:'You are interested in attending a professional training course. Write an email to the organizer asking about dates, fees and what participants should prepare. Use a suitable greeting and closing.',minimum:100,checklist:['I used a clear subject or opening purpose.','I asked specific questions politely.','I organized ideas into short paragraphs.','I used an appropriate greeting and closing.']},
    {id:'b1-crossword',level:'intermediate',category:'Word games',kind:'crossword',unit:'Unit 9 · Vocabulary puzzle',duration:'12 min',title:'Workplace English crossword',summary:'Solve clues about projects, teamwork and professional communication.',words:[
      {word:'DEADLINE',clue:'The latest date or time for completing a task.'},
      {word:'CLIENT',clue:'A person or organization that pays for a professional service.'},
      {word:'FEEDBACK',clue:'Comments that help someone understand how well they performed.'},
      {word:'MEETING',clue:'A planned discussion between people.'},
      {word:'REPORT',clue:'A written account of information or findings.'},
      {word:'TEAMWORK',clue:'People cooperating to achieve a shared goal.'}
    ]},

    // C1-C2
    {id:'c1-vocabulary',level:'advanced',category:'Vocabulary',kind:'quiz',unit:'Unit 1 · Precision and nuance',duration:'12 min',title:'Advanced academic vocabulary',summary:'Distinguish precise meanings used in reports, discussions and academic writing.',questions:[
      {prompt:'To “mitigate” a risk means to…',choices:['Reduce its severity or impact','Prove that it does not exist','Transfer it without review'],answer:0,why:'Mitigate means to make something less harmful, serious or severe.'},
      {prompt:'An “ambiguous” statement is…',choices:['Open to more than one interpretation','Supported by several sources','Expressed with unusual confidence'],answer:0,why:'Ambiguous language can reasonably be understood in more than one way.'},
      {prompt:'A “plausible” explanation is…',choices:['Reasonable and believable','Guaranteed to be correct','Deliberately incomplete'],answer:0,why:'Plausible means appearing reasonable or likely to be true.'},
      {prompt:'To “scrutinize” a proposal is to…',choices:['Examine it very carefully','Approve it immediately','Summarize it informally'],answer:0,why:'Scrutinize means to examine something closely and critically.'}
    ]},
    {id:'c1-grammar',level:'advanced',category:'Grammar',kind:'quiz',unit:'Unit 2 · Complex structures and style',duration:'14 min',title:'Inversion, hedging and emphasis',summary:'Choose structures that create accurate, appropriately cautious academic language.',questions:[
      {prompt:'_____ had the proposal been approved than the team began implementation.',choices:['No sooner','Not only','Hardly ever'],answer:0,why:'The fixed expression is “No sooner had… than…”.'},
      {prompt:'The findings _____ suggest a link, although further research is needed.',choices:['definitively','tentatively','unquestionably'],answer:1,why:'Tentatively signals a cautious interpretation rather than certainty.'},
      {prompt:'Not until the final stage _____ the scale of the problem become clear.',choices:['did','has','was'],answer:0,why:'After a fronted negative expression, inversion uses auxiliary did in this past simple sentence.'},
      {prompt:'Were the sample larger, the results _____ more conclusive.',choices:['might be','will have been','are'],answer:0,why:'Were here introduces a hypothetical condition; might be expresses a possible result.'}
    ]},
    {id:'c1-reading',level:'advanced',category:'Reading',kind:'reading',unit:'Unit 3 · Critical reading',duration:'12 min',title:'The value of hybrid work',summary:'Identify a writer’s argument, qualification and implied limitation.',passage:'Hybrid work is often presented as a straightforward compromise between remote and office-based employment. Yet its success depends less on the number of days spent in either setting than on how deliberately teams coordinate their work. Informal exchanges may support creativity, while uninterrupted time can improve concentration. Neither benefit is automatic: poorly planned office days can reproduce the distractions of remote work, and isolated remote employees may miss decisions made informally. The more useful question, therefore, is not where people work, but whether communication norms, responsibilities and shared time are designed with care.',questions:[
      {prompt:'What is the writer’s central argument?',choices:['The effectiveness of hybrid work depends on deliberate coordination','Every employee should work remotely','Office work always produces better ideas'],answer:0,why:'The passage argues that coordination and work design matter more than the number of days in each setting.'},
      {prompt:'What qualification does the writer make about informal exchanges?',choices:['They can support creativity, but the benefit is not automatic','They are always more valuable than focused work','They happen only in remote settings'],answer:0,why:'The writer presents the benefit as possible, not guaranteed.'},
      {prompt:'Which question does the writer consider more useful?',choices:['How many desks should a company rent?','Whether communication and shared time are designed carefully','Which employees should be required to relocate?'],answer:1,why:'The final sentence reframes the issue around communication norms, responsibilities and shared time.'}
    ]},
    {id:'c1-listening',level:'advanced',category:'Listening',kind:'listening',unit:'Unit 4 · Listening to nuanced arguments',duration:'10 min',title:'A debate about automation',summary:'Listen for contrast, qualification and the speaker’s final position.',audio:'Automation is often discussed as though it were either an obvious threat or an uncomplicated source of progress. I would argue that both views are too broad. Routine tasks may become faster and more consistent, but the gains are unevenly distributed. Organizations that invest in retraining can help employees move into roles requiring judgment, creativity and interpersonal skills. Without that investment, productivity may rise while trust and job security decline. The question is not whether automation should be adopted, but under what conditions its benefits are shared.',questions:[
      {prompt:'What does the speaker criticize about the debate?',choices:['It tends to present automation in overly simple terms','It focuses too much on employee training','It ignores the speed of routine tasks'],answer:0,why:'The speaker says both the threat and progress views are too broad.'},
      {prompt:'What condition could help employees benefit?',choices:['Reducing all communication','Investing in retraining','Avoiding new technology'],answer:1,why:'The speaker explicitly supports investment in retraining.'},
      {prompt:'What is the speaker’s final framing of the issue?',choices:['Whether to ban automation','How quickly companies can automate','Under what conditions benefits are shared'],answer:2,why:'The closing sentence asks under what conditions the benefits are shared.'}
    ]},
    {id:'c1-order',level:'advanced',category:'Word games',kind:'order',unit:'Unit 5 · Sentence architecture',duration:'7 min',title:'Build an emphatic sentence',summary:'Reconstruct a sentence using inversion for emphasis.',tokens:['Rarely','do successful teams','achieve lasting results','without','clear communication','and shared responsibility.'],answer:'Rarely do successful teams achieve lasting results without clear communication and shared responsibility.',hint:'A negative-frequency adverb at the beginning triggers subject–auxiliary inversion.'},
    {id:'c1-match',level:'advanced',category:'Word games',kind:'match',unit:'Unit 6 · Academic collocations',duration:'7 min',title:'Match academic collocations',summary:'Connect verbs and nouns that commonly appear together in formal analysis.',pairs:[['draw','a distinction'],['pose','a challenge'],['reach','a consensus'],['substantiate','a claim'],['address','a limitation']]},
    {id:'c1-speaking',level:'advanced',category:'Speaking',kind:'speaking',unit:'Unit 7 · Structured debate',duration:'12 min',title:'Develop a nuanced argument',summary:'Present a position, acknowledge a counterargument and reach a reasoned conclusion.',prompts:['Should governments regulate the use of artificial intelligence in education? Consider benefits, risks and safeguards.','Does economic growth necessarily lead to better quality of life? Defend a qualified position.','Should organizations prioritize long-term resilience over short-term efficiency? Explain your reasoning.'],minimum:70,checklist:['I presented a clear and qualified position.','I acknowledged a credible counterargument.','I supported my reasoning with an example.','I reached a balanced conclusion.']},
    {id:'c1-writing',level:'advanced',category:'Writing',kind:'writing',unit:'Unit 8 · Academic and analytical writing',duration:'20 min',title:'Write a balanced argument',summary:'Develop a coherent argument with evidence, qualification and a conclusion.',prompt:'Write an argumentative response to this statement: “Technological progress improves society only when its benefits are shared fairly.” Present your position, develop two supporting points, address a counterargument and conclude clearly.',minimum:180,checklist:['My introduction establishes a clear position.','Each paragraph develops one main idea.','I use linking language and precise vocabulary.','I acknowledge a counterargument.','My conclusion follows from the discussion.']},
    {id:'c1-crossword',level:'advanced',category:'Word games',kind:'crossword',unit:'Unit 9 · Vocabulary puzzle',duration:'14 min',title:'Advanced vocabulary crossword',summary:'Solve clues involving precise academic and analytical language.',words:[
      {word:'AMBIGUOUS',clue:'Having more than one possible interpretation.'},
      {word:'MITIGATE',clue:'To make something less severe or harmful.'},
      {word:'PLAUSIBLE',clue:'Seeming reasonable or likely to be true.'},
      {word:'COHERENT',clue:'Logical, consistent and easy to follow.'},
      {word:'NUANCE',clue:'A subtle difference in meaning or expression.'},
      {word:'SCRUTINY',clue:'Close and critical examination.'}
    ]}
  ];

  const levelNames = {
    beginner:'Beginner · A1–A2',
    intermediate:'Intermediate · B1–B2',
    advanced:'Advanced · C1–C2'
  };
  const levelDescriptions = {
    beginner:'Build a strong foundation in everyday English, simple grammar and confident communication.',
    intermediate:'Develop fluency for study, travel and professional situations.',
    advanced:'Refine precision, nuance, critical reading and persuasive communication.'
  };
  const categoryIcons = {Vocabulary:'📚',Grammar:'✍️',Reading:'📖',Listening:'🎧',Speaking:'🎤',Writing:'📝','Word games':'🧩'};
  const lessonNotes = {
    'a1-vocabulary':'Learn a word with its meaning and a short example. Grouping words by daily situations makes them easier to remember.',
    'a1-grammar':'In the present simple, add -s or -es with he, she and it. Use am, is or are to describe people and things.',
    'a1-reading':'Read once for the general idea. Read again to find exact details such as places, times and reasons.',
    'a1-listening':'Listen first for the situation. On the next listen, focus on key details such as names, times, prices and destinations.',
    'a1-order':'A common English sentence order is subject + verb + object. Frequency words such as usually often come before the main verb.',
    'a1-match':'Many everyday expressions use natural word partnerships, such as catch a bus and do homework. Learn the whole phrase.',
    'a1-speaking':'A useful introduction includes your name, where you live, what you do and one detail about your interests.',
    'a1-writing':'A friendly message usually has a greeting, a clear purpose, a few supporting details and a friendly closing.',
    'a1-crossword':'Use the definition to predict a word. Check each crossing letter; a correct crossing can help you solve another clue.',
    'b1-vocabulary':'Notice how a word behaves in context. For example, clarify a point, meet a deadline and provide feedback are common professional combinations.',
    'b1-grammar':'Conditional forms express real or imagined situations. Verb patterns also matter: suggest is commonly followed by an -ing form.',
    'b1-reading':'Identify why the message was written, what has already happened and what action the reader is expected to take.',
    'b1-listening':'In meetings, listen for signposting language such as the problem is, I suggest and the next step. These phrases reveal structure.',
    'b1-order':'Concession linkers such as although introduce an idea that contrasts with the main clause. Keep the clause order and punctuation clear.',
    'b1-match':'Professional English often uses fixed collocations. Learning the verb and noun together makes your speech sound more natural.',
    'b1-speaking':'A developed opinion has a clear position, reasons, an example and a short conclusion. Use linking phrases to guide the listener.',
    'b1-writing':'A professional email should make its purpose clear, ask specific questions politely and organize information into readable paragraphs.',
    'b1-crossword':'Use the clue and the crossing letters together. Think about the part of speech and the professional context.',
    'c1-vocabulary':'Advanced vocabulary is about precision. Check the exact meaning and strength of a word before using it in an argument.',
    'c1-grammar':'Inversion can add emphasis after negative or restrictive expressions. Hedging language helps distinguish evidence from certainty.',
    'c1-reading':'Separate the writer’s central claim from examples and qualifications. Pay attention to contrast words and the final implication.',
    'c1-listening':'For complex arguments, listen for concessions, contrasts and qualifications. The speaker’s final position may be more nuanced than the opening claim.',
    'c1-order':'When a negative or restrictive expression begins a sentence, English may require subject–auxiliary inversion.',
    'c1-match':'Academic collocations are precise combinations. Choose verbs that accurately describe the relationship between an idea and the evidence.',
    'c1-speaking':'A nuanced argument states a position, acknowledges a credible counterargument and explains the conditions or limits of the claim.',
    'c1-writing':'A balanced analytical response develops a thesis, supports claims with examples, addresses an opposing view and reaches a reasoned conclusion.',
    'c1-crossword':'Advanced clues may describe a concept rather than give a direct synonym. Use crossing letters to confirm the precise term.'
  };
  let currentLevel = levelSelect ? levelSelect.value : 'intermediate';
  let activeFilter = 'All';
  let activeActivity = null;
  let completed = [];
  try {
    const saved = JSON.parse(localStorage.getItem(progressKey) || '[]');
    if (Array.isArray(saved)) completed = saved;
  } catch (_) {}

  const el = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  };
  const button = (label, className, onClick) => {
    const node = el('button', className || 'button', label);
    node.type = 'button';
    node.addEventListener('click', onClick);
    return node;
  };
  const normalized = value => String(value || '').toLowerCase().replace(/[^a-z0-9\s]/g,'').replace(/\s+/g,' ').trim();
  const doneKey = activity => activity.level + ':' + activity.id;

  function recordAnswer(correct) {
    if (typeof window.patouRecordLibraryAnswer === 'function') {
      window.patouRecordLibraryAnswer(Boolean(correct));
    } else {
      let stats = {answered:0,correct:0};
      try { stats = JSON.parse(localStorage.getItem('patouPracticeStats')) || stats; } catch (_) {}
      stats.answered += 1;
      if (correct) stats.correct += 1;
      try { localStorage.setItem('patouPracticeStats', JSON.stringify(stats)); } catch (_) {}
    }
  }

  function markComplete(activity) {
    const key = doneKey(activity);
    if (!completed.includes(key)) {
      completed.push(key);
      try { localStorage.setItem(progressKey, JSON.stringify(completed)); } catch (_) {}
    }
    renderCards();
    const note = workspace.querySelector('.library-complete-note');
    if (note) note.textContent = '✓ Activity completed. You can return to the library or practise again.';
  }

  function renderFilters() {
    const cats = ['All','Vocabulary','Grammar','Reading','Listening','Speaking','Writing','Word games'];
    filters.replaceChildren();
    cats.forEach(category => {
      const b = button(category, 'library-filter' + (activeFilter === category ? ' active' : ''), () => {
        activeFilter = category;
        renderFilters();
        renderCards();
      });
      b.setAttribute('aria-pressed', String(activeFilter === category));
      filters.appendChild(b);
    });
  }

  function renderCards() {
    const query = (search.value || '').toLowerCase().trim();
    const levelItems = activities.filter(item => item.level === currentLevel);
    const visible = levelItems.filter(item => {
      const categoryMatch = activeFilter === 'All' || item.category === activeFilter;
      const textMatch = !query || [item.title,item.summary,item.unit,item.category].join(' ').toLowerCase().includes(query);
      return categoryMatch && textMatch;
    });
    const countDone = levelItems.filter(item => completed.includes(doneKey(item))).length;
    summary.replaceChildren();
    const path = el('div','library-path');
    path.append(
      el('span','library-path-eyebrow','YOUR LEARNING PATH'),
      el('strong','',levelNames[currentLevel]),
      el('p','',levelDescriptions[currentLevel])
    );
    const progress = el('div','library-path-progress');
    progress.append(
      el('strong','',countDone + ' / ' + levelItems.length),
      el('span','','activities completed')
    );
    const meter = el('div','library-meter');
    const bar = el('span');
    bar.style.width = (levelItems.length ? countDone / levelItems.length * 100 : 0) + '%';
    meter.appendChild(bar);
    progress.appendChild(meter);
    summary.append(path,progress);

    grid.replaceChildren();
    if (!visible.length) {
      grid.appendChild(el('p','library-empty','No activities match your search. Try another word or choose All.'));
      return;
    }
    visible.forEach((activity,index) => {
      const isDone = completed.includes(doneKey(activity));
      const card = el('article','library-card' + (isDone ? ' is-complete' : ''));
      const top = el('div','library-card-top');
      top.append(el('span','library-category',categoryIcons[activity.category] + ' ' + activity.category));
      if (isDone) top.appendChild(el('span','library-done','Completed'));
      card.appendChild(top);
      card.appendChild(el('span','library-unit',activity.unit));
      card.appendChild(el('h4','',activity.title));
      card.appendChild(el('p','library-card-summary',activity.summary));
      const meta = el('div','library-card-meta');
      meta.append(el('span','',activity.duration),el('span','',activity.kind === 'quiz' ? activity.questions.length + ' questions' : activity.kind === 'reading' || activity.kind === 'listening' ? activity.questions.length + ' questions' : 'Interactive activity'));
      card.appendChild(meta);
      card.appendChild(button(isDone ? 'Practise again' : 'Start activity', 'library-start', () => openActivity(activity)));
      grid.appendChild(card);
    });
  }

  function closeWorkspace() {
    activeActivity = null;
    workspace.hidden = true;
    grid.hidden = false;
    summary.hidden = false;
    filters.hidden = false;
    search.closest('.library-search-wrap').hidden = false;
    renderCards();
  }

  function openActivity(activity) {
    activeActivity = activity;
    grid.hidden = true;
    summary.hidden = true;
    filters.hidden = true;
    search.closest('.library-search-wrap').hidden = true;
    workspace.hidden = false;
    workspace.replaceChildren();
    const head = el('div','library-workspace-head');
    const back = button('← All activities','library-back',closeWorkspace);
    back.id = backButtonId;
    head.append(back);
    head.appendChild(el('span','library-category',categoryIcons[activity.category] + ' ' + activity.category + ' · ' + levelNames[activity.level]));
    workspace.appendChild(head);
    workspace.append(el('h3','library-workspace-title',activity.title),el('p','library-workspace-summary',activity.summary));
    const lesson = el('div','library-lesson-note');
    lesson.append(el('strong','','Mini lesson'),el('p','',lessonNotes[activity.id] || 'Review the instructions, try the activity and use the feedback to guide your next attempt.'));
    workspace.appendChild(lesson);
    const body = el('div','library-activity-body');
    workspace.appendChild(body);
    const note = el('p','library-complete-note','');
    workspace.appendChild(note);

    if (activity.kind === 'quiz' || activity.kind === 'reading' || activity.kind === 'listening') renderQuizActivity(activity,body);
    else if (activity.kind === 'order') renderOrderActivity(activity,body);
    else if (activity.kind === 'match') renderMatchActivity(activity,body);
    else if (activity.kind === 'writing') renderWritingActivity(activity,body);
    else if (activity.kind === 'speaking') renderSpeakingActivity(activity,body);
    else if (activity.kind === 'crossword') renderCrosswordActivity(activity,body);
  }

  function renderQuizActivity(activity,body) {
    if (activity.passage) body.appendChild(el('div','library-passage',activity.passage));
    if (activity.audio) {
      const audioBox = el('div','library-audio-box');
      audioBox.append(el('p','', 'Listen to the passage before answering. You can replay it as often as you need.'));
      const play = button('▶ Play audio','button',() => {
        if (!('speechSynthesis' in window)) {
          audioStatus.textContent = 'Audio playback is not supported in this browser. The listening script is shown below.';
          scriptBox.hidden = false;
          return;
        }
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(activity.audio);
        utterance.lang = 'en-US';
        utterance.rate = activity.level === 'advanced' ? 0.9 : 0.86;
        window.speechSynthesis.speak(utterance);
        audioStatus.textContent = 'Playing. Listen for the main idea and supporting details.';
      });
      audioBox.appendChild(play);
      const replay = button('Replay','button secondary',() => play.click());
      audioBox.appendChild(replay);
      const audioStatus = el('p','library-audio-status','Press Play audio to listen.');
      audioBox.appendChild(audioStatus);
      const scriptBox = el('details','library-audio-script');
      scriptBox.append(el('summary','','Read the listening script'),el('p','',activity.audio));
      audioBox.appendChild(scriptBox);
      body.appendChild(audioBox);
    }
    const result = el('p','library-quiz-result','Answer every question to complete this activity.');
    body.appendChild(result);
    let answered = 0;
    let score = 0;
    activity.questions.forEach((question,index) => {
      const block = el('section','library-question');
      block.append(el('span','library-question-number','Question ' + (index+1) + ' of ' + activity.questions.length));
      block.appendChild(el('h4','',question.prompt));
      const choices = el('div','library-choices');
      const feedback = el('p','library-question-feedback','Choose one answer.');
      const order = question.choices.map((_,i) => i).sort(() => Math.random() - 0.5);
      order.forEach(choiceIndex => {
        const choice = question.choices[choiceIndex];
        const option = button(choice,'library-choice',() => {
          if (option.disabled) return;
          answered += 1;
          const correct = choiceIndex === question.answer;
          if (correct) score += 1;
          Array.from(choices.children).forEach((candidate,i) => {
            candidate.disabled = true;
            if (order[i] === question.answer) candidate.classList.add('is-correct');
            else if (order[i] === choiceIndex) candidate.classList.add('is-wrong');
          });
          feedback.textContent = (correct ? 'Correct. ' : 'Not quite. ') + question.why;
          feedback.className = 'library-question-feedback ' + (correct ? 'good' : 'try-again');
          recordAnswer(correct);
          result.textContent = answered === activity.questions.length
            ? 'Finished: ' + score + ' of ' + activity.questions.length + ' correct. Review the feedback above.'
            : answered + ' of ' + activity.questions.length + ' questions answered · ' + score + ' correct so far.';
          if (answered === activity.questions.length) markComplete(activity);
        });
        choices.appendChild(option);
      });
      block.append(choices,feedback);
      body.appendChild(block);
    });
  }

  function renderOrderActivity(activity,body) {
    body.appendChild(el('p','library-instruction','Select the words in the order you want them to appear. Select a word in your sentence to remove it.'));
    const bank = el('div','word-bank');
    const answer = el('div','word-answer','Your sentence will appear here.');
    const status = el('p','library-question-feedback','');
    const tokens = activity.tokens.slice().sort(() => Math.random() - 0.5);
    const selected = [];
    function drawAnswer() {
      answer.replaceChildren();
      if (!selected.length) answer.textContent = 'Your sentence will appear here.';
      selected.forEach((word,index) => answer.appendChild(button(word,'word-token selected-token',() => {
        selected.splice(index,1);
        drawAnswer();
        drawBank();
      })));
    }
    function drawBank() {
      bank.replaceChildren();
      tokens.forEach((word,index) => {
        const countUsed = tokens.slice(0,index+1).filter(item => item === word).length;
        const totalSelectedBefore = selected.filter(item => item === word).length;
        if (countUsed <= totalSelectedBefore) return;
        bank.appendChild(button(word,'word-token',() => {
          selected.push(word);
          drawAnswer();
          drawBank();
        }));
      });
    }
    const controls = el('div','library-action-row');
    const check = button('Check sentence','button',() => {
      const attempt = selected.join(' ');
      const correct = normalized(attempt) === normalized(activity.answer);
      status.textContent = correct ? 'Excellent. Your sentence is correctly ordered.' : 'Not quite. ' + activity.hint;
      status.className = 'library-question-feedback ' + (correct ? 'good' : 'try-again');
      recordAnswer(correct);
      if (correct) markComplete(activity);
    });
    const reset = button('Clear and retry','button secondary',() => {selected.length = 0;drawAnswer();drawBank();status.textContent='';});
    controls.append(check,reset);
    drawBank();
    body.append(bank,answer,controls,status);
  }

  function renderMatchActivity(activity,body) {
    body.appendChild(el('p','library-instruction','Choose one item from the left, then choose its matching partner on the right.'));
    const board = el('div','match-board');
    const left = el('div','match-column');
    const right = el('div','match-column');
    board.append(left,right);
    const pairs = activity.pairs.map((pair,index) => ({left:pair[0],right:pair[1],index}));
    const leftItems = pairs.slice().sort(() => Math.random() - .5);
    const rightItems = pairs.slice().sort(() => Math.random() - .5);
    let selectedLeft = null;
    let matched = new Set();
    const status = el('p','library-question-feedback','');
    function draw() {
      left.replaceChildren();right.replaceChildren();
      leftItems.forEach(pair => {
        const b=button(pair.left,'match-option'+(selectedLeft===pair.index?' selected':'')+(matched.has(pair.index)?' matched':''),()=>{
          if(matched.has(pair.index))return;
          selectedLeft=pair.index;status.textContent='Now choose the matching phrase on the right.';draw();
        });
        b.disabled=matched.has(pair.index);left.appendChild(b);
      });
      rightItems.forEach(pair => {
        const b=button(pair.right,'match-option'+(matched.has(pair.index)?' matched':''),()=>{
          if(selectedLeft===null||matched.has(pair.index))return;
          const correct=selectedLeft===pair.index;
          recordAnswer(correct);
          if(correct){matched.add(pair.index);status.textContent='Match found!';}
          else status.textContent='That pair does not go together. Try again.';
          selectedLeft=null;draw();
          if(matched.size===pairs.length){status.textContent='All pairs matched. Well done!';status.className='library-question-feedback good';markComplete(activity);}
          else if(!correct)status.className='library-question-feedback try-again';
          else status.className='library-question-feedback good';
        });
        b.disabled=matched.has(pair.index);right.appendChild(b);
      });
    }
    draw();
    body.append(board,status);
  }

  function renderWritingActivity(activity,body) {
    body.appendChild(el('p','library-writing-prompt',activity.prompt));
    body.appendChild(el('p','library-instruction','Write your response below. Your draft is saved on this device when you select Save draft.'));
    const textarea=el('textarea','library-writing-area');
    textarea.rows=9;textarea.maxLength=6000;textarea.placeholder='Start writing here…';
    const draftKey=draftPrefix+activity.id;
    try{textarea.value=localStorage.getItem(draftKey)||'';}catch(_){}
    const counter=el('p','library-word-count','0 words · Aim for at least '+activity.minimum+' words.');
    function updateCount(){
      const words=textarea.value.trim().split(/\s+/).filter(Boolean).length;
      counter.textContent=words+' words · Aim for at least '+activity.minimum+' words.';
      finish.disabled=words<activity.minimum;
    }
    textarea.addEventListener('input',updateCount);
    const checklist=el('ul','library-checklist');
    activity.checklist.forEach(item=>{
      const li=el('li');
      const label=el('label');
      const cb=el('input');cb.type='checkbox';
      label.append(cb,document.createTextNode(item));li.appendChild(label);checklist.appendChild(li);
    });
    const save=button('Save draft','button secondary',()=>{
      try{localStorage.setItem(draftKey,textarea.value);saveStatus.textContent='Draft saved on this device.';}catch(_){saveStatus.textContent='This browser could not save the draft.';}
    });
    const finish=button('Mark writing activity complete','button',()=>{
      const words=textarea.value.trim().split(/\s+/).filter(Boolean).length;
      if(words<activity.minimum)return;
      try{localStorage.setItem(draftKey,textarea.value);}catch(_){}
      recordAnswer(true);markComplete(activity);
    });
    finish.disabled=true;
    const saveStatus=el('p','library-question-feedback','');
    const row=el('div','library-action-row');row.append(save,finish);
    body.append(textarea,counter,checklist,row,saveStatus);
    updateCount();
  }

  function renderSpeakingActivity(activity,body) {
    let promptIndex=0;
    const prompt=el('div','library-speaking-prompt',activity.prompts[0]);
    const next=button('New prompt','button secondary',()=>{
      promptIndex=(promptIndex+1)%activity.prompts.length;
      prompt.textContent=activity.prompts[promptIndex];
    });
    const textarea=el('textarea','library-writing-area');
    textarea.rows=7;textarea.placeholder='Type your response here, or use voice typing if your browser supports it.';
    const counter=el('p','library-word-count','0 words · Aim for at least '+activity.minimum+' words.');
    textarea.addEventListener('input',()=>{
      const words=textarea.value.trim().split(/\s+/).filter(Boolean).length;
      counter.textContent=words+' words · Aim for at least '+activity.minimum+' words.';
      finish.disabled=words<activity.minimum;
    });
    const checklist=el('ul','library-checklist');
    activity.checklist.forEach(item=>{
      const li=el('li');const label=el('label');const cb=el('input');cb.type='checkbox';
      label.append(cb,document.createTextNode(item));li.appendChild(label);checklist.appendChild(li);
    });
    const voice=button('🎙 Voice typing','button secondary',()=>{
      const SpeechRecognition=window.SpeechRecognition||window.webkitSpeechRecognition;
      if(!SpeechRecognition){status.textContent='Voice typing is not available in this browser. You can type your response instead.';return;}
      const recognition=new SpeechRecognition();recognition.lang='en-US';recognition.interimResults=true;
      recognition.onresult=event=>{
        let text='';
        for(let i=0;i<event.results.length;i++)text+=event.results[i][0].transcript+' ';
        textarea.value=text.trim();textarea.dispatchEvent(new Event('input'));
      };
      recognition.onerror=()=>{status.textContent='Microphone access was not available. Check browser permission or type your answer.';};
      recognition.start();status.textContent='Listening. Speak clearly, then finish using your browser controls.';
    });
    const finish=button('Mark speaking activity complete','button',()=>{
      const words=textarea.value.trim().split(/\s+/).filter(Boolean).length;
      if(words<activity.minimum)return;
      recordAnswer(true);markComplete(activity);
    });
    finish.disabled=true;
    const status=el('p','library-question-feedback','');
    body.append(prompt,next,voice,textarea,counter,checklist,finish,status);
  }

  function buildCrossword(words) {
    const placed=[];
    const cells=new Map();
    function key(r,c){return r+','+c;}
    function canPlace(word,row,col,dir){
      let intersections=0;
      for(let i=0;i<word.length;i++){
        const r=row+(dir==='down'?i:0),c=col+(dir==='across'?i:0),cell=cells.get(key(r,c));
        if(cell&&cell.letter!==word[i])return false;
        if(cell){
          if(cell.directions.includes(dir))return false;
          intersections++;
        }
      }
      return intersections>0;
    }
    function add(word,row,col,dir,clue){
      const entry={word:word,clue:clue,row:row,col:col,dir:dir};
      placed.push(entry);
      for(let i=0;i<word.length;i++){
        const r=row+(dir==='down'?i:0),c=col+(dir==='across'?i:0),k=key(r,c);
        const cell=cells.get(k)||{letter:word[i],directions:[]};
        if(!cell.directions.includes(dir))cell.directions.push(dir);
        cells.set(k,cell);
      }
    }
    const first=words[0].word.toUpperCase();
    add(first,0,0,'across',words[0].clue);
    words.slice(1).forEach(item=>{
      const word=item.word.toUpperCase();
      let best=null,bestScore=Infinity;
      placed.forEach(existing=>{
        if(existing.dir=== 'across'){
          for(let a=0;a<existing.word.length;a++){
            for(let b=0;b<word.length;b++){
              if(existing.word[a]!==word[b])continue;
              const row=existing.row-b,col=existing.col+a;
              if(!canPlace(word,row,col,'down'))continue;
              const score=Math.abs(row)+Math.abs(col)+word.length;
              if(score<bestScore){best={row,col,dir:'down'};bestScore=score;}
            }
          }
        }else{
          for(let a=0;a<existing.word.length;a++){
            for(let b=0;b<word.length;b++){
              if(existing.word[a]!==word[b])continue;
              const row=existing.row+a,col=existing.col-b;
              if(!canPlace(word,row,col,'across'))continue;
              const score=Math.abs(row)+Math.abs(col)+word.length;
              if(score<bestScore){best={row,col,dir:'across'};bestScore=score;}
            }
          }
        }
      });
      if(best)add(word,best.row,best.col,best.dir,item.clue);
    });
    const minR=Math.min(...placed.map(p=>p.row));
    const minC=Math.min(...placed.map(p=>p.col));
    placed.forEach(p=>{p.row-=minR;p.col-=minC;});
    const shifted=new Map();
    placed.forEach(p=>{
      for(let i=0;i<p.word.length;i++){
        const r=p.row+(p.dir==='down'?i:0),c=p.col+(p.dir==='across'?i:0),k=key(r,c);
        const cell=shifted.get(k)||{letter:p.word[i],directions:[]};
        if(!cell.directions.includes(p.dir))cell.directions.push(p.dir);
        shifted.set(k,cell);
      }
    });
    return {entries:placed,cells:shifted,rows:Math.max(...Array.from(shifted.keys()).map(k=>Number(k.split(',')[0])))+1,cols:Math.max(...Array.from(shifted.keys()).map(k=>Number(k.split(',')[1])))+1};
  }

  function renderCrosswordActivity(activity,body) {
    body.appendChild(el('p','library-instruction','Fill the intersecting letter squares. Select a clue to focus the first square of its answer, then check your completed crossword.'));
    const puzzle=buildCrossword(activity.words);
    const clueNumbers=new Map();
    let number=1;
    puzzle.entries.forEach(entry=>{
      const k=entry.row+','+entry.col;
      if(!clueNumbers.has(k))clueNumbers.set(k,number++);
      entry.number=clueNumbers.get(k);
    });
    let activeEntry=null;
    const clueBox=el('div','crossword-clues');
    const across=el('div','crossword-clue-column');const down=el('div','crossword-clue-column');
    across.appendChild(el('h4','','Across'));down.appendChild(el('h4','','Down'));
    puzzle.entries.forEach((entry,index)=>{
      const line=button(entry.number+'. '+entry.clue,'crossword-clue',()=>{
        activeEntry=entry;
        const firstCell=cellInputs.get(entry.row+','+entry.col);
        if(firstCell)firstCell.focus();
      });
      (entry.dir==='across'?across:down).appendChild(line);
    });
    clueBox.append(across,down);
    const gridBox=el('div','crossword-grid-wrap');
    const crossword=el('div','crossword-grid');
    crossword.style.gridTemplateColumns='repeat('+puzzle.cols+', 31px)';
    crossword.style.gridTemplateRows='repeat('+puzzle.rows+', 31px)';
    const cellInputs=new Map();
    for(let r=0;r<puzzle.rows;r++){
      for(let c=0;c<puzzle.cols;c++){
        const k=r+','+c,cell=puzzle.cells.get(k);
        const square=el('div',cell?'crossword-square':'crossword-blank');
        if(cell){
          const input=el('input','crossword-letter');
          input.type='text';input.maxLength=1;input.autocomplete='off';input.spellcheck=false;
          input.setAttribute('aria-label','Row '+(r+1)+', column '+(c+1));
          input.addEventListener('input',()=>{
            input.value=input.value.replace(/[^a-z]/ig,'').slice(-1).toUpperCase();
            if(input.value&&activeEntry){
              const position=activeEntry.dir==='down'?r-activeEntry.row:c-activeEntry.col;
              const nextPosition=position+1;
              if(nextPosition<activeEntry.word.length){
                const nextRow=activeEntry.row+(activeEntry.dir==='down'?nextPosition:0);
                const nextCol=activeEntry.col+(activeEntry.dir==='across'?nextPosition:0);
                const next=cellInputs.get(nextRow+','+nextCol);
                if(next)next.focus();
              }
            }
          });
          if(clueNumbers.has(k))square.appendChild(el('span','crossword-number',String(clueNumbers.get(k))));
          square.appendChild(input);cellInputs.set(k,input);
        }
        crossword.appendChild(square);
      }
    }
    gridBox.appendChild(crossword);
    const check=button('Check crossword','button',()=>{
      let all=true;
      puzzle.entries.forEach(entry=>{
        let attempt='';
        for(let i=0;i<entry.word.length;i++){
          const r=entry.row+(entry.dir==='down'?i:0),c=entry.col+(entry.dir==='across'?i:0);
          const input=cellInputs.get(r+','+c);
          attempt+=(input?input.value:'');
        }
        const isCorrect=attempt===entry.word;
        if(!isCorrect)all=false;
      });
      if(all){
        status.textContent='Every answer is correct. Crossword completed!';
        status.className='library-question-feedback good';
        recordAnswer(true);markComplete(activity);
      }else{
        status.textContent='Some letters are missing or incorrect. Recheck the clues and try again.';
        status.className='library-question-feedback try-again';
        recordAnswer(false);
      }
    });
    const clear=button('Clear letters','button secondary',()=>{
      cellInputs.forEach(input=>{input.value='';input.classList.remove('is-correct','is-wrong');});
      status.textContent='';
    });
    const status=el('p','library-question-feedback','');
    body.append(clueBox,gridBox,el('p','library-crossword-note','Tip: words may run across or down.'),el('div','library-action-row',undefined),status);
    body.lastElementChild.previousElementSibling.replaceChildren(check,clear);
  }

  renderFilters();
  renderCards();
  if (levelSelect) levelSelect.addEventListener('change',()=>{
    currentLevel=levelSelect.value;
    if(activeActivity)closeWorkspace();
    renderCards();
  });
  filters.addEventListener('click',()=>{});
  search.addEventListener('input',renderCards);
  root.addEventListener('click',event=>{
    if(event.target && event.target.id===backButtonId)closeWorkspace();
  });
})();