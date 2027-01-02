    const menuToggle = document.getElementById('menuToggle');
    const navlinks = document.getElementById('navlinks');
    menuToggle.addEventListener('click', () => {
      const isOpen = navlinks.classList.toggle('open');
      menuToggle.setAttribute('aria-expanded', String(isOpen));
      menuToggle.textContent = isOpen ? '×' : '☰';
    });
    function closeMobileMenu() {
      navlinks.classList.remove('open');
      menuToggle.setAttribute('aria-expanded', 'false');
      menuToggle.textContent = '☰';
    }
    navlinks.querySelectorAll('a, .nav-actions button').forEach(item => {
      item.addEventListener('click', closeMobileMenu);
    });
    document.addEventListener('click', event => {
      if (!event.target.closest('.topbar .nav')) closeMobileMenu();
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape') closeMobileMenu();
    });
    const dashboardMenuToggle = document.getElementById('dashboardMenuToggle');
    const dashboardShortcuts = document.getElementById('dashboard-shortcuts');
    function closeDashboardMenu() {
      dashboardShortcuts?.classList.remove('open');
      dashboardMenuToggle?.setAttribute('aria-expanded', 'false');
      if (dashboardMenuToggle) dashboardMenuToggle.textContent = '☰ Dashboard menu';
    }
    dashboardMenuToggle?.addEventListener('click', () => {
      const isOpen = dashboardShortcuts.classList.toggle('open');
      dashboardMenuToggle.setAttribute('aria-expanded', String(isOpen));
      dashboardMenuToggle.textContent = isOpen ? '× Close dashboard menu' : '☰ Dashboard menu';
    });
    dashboardShortcuts?.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', closeDashboardMenu);
    });
    // Keep the dashboard menu accessible and dismiss it when focus moves away.
    document.addEventListener('click', event => {
      if (!event.target.closest('#dashboard-shortcuts, #dashboardMenuToggle')) {
        closeDashboardMenu();
      }
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape') closeDashboardMenu();
    });
    document.getElementById('year').textContent = new Date().getFullYear();

    const practiceTabs = document.querySelectorAll('.practice-tab');
    practiceTabs.forEach(tab => tab.addEventListener('click', () => {
      practiceTabs.forEach(item => { item.classList.remove('active'); item.setAttribute('aria-selected','false'); });
      document.querySelectorAll('.practice-panel').forEach(panel => panel.hidden = true);
      tab.classList.add('active'); tab.setAttribute('aria-selected','true');
      document.getElementById(tab.dataset.panel).hidden = false;
    }));

    const questionBank = {
      beginner: [
        {q:'What does “friendly” mean?',a:['Kind and pleasant','Very tired','Difficult to find'],correct:0,why:'A friendly person is kind and pleasant to others.'},
        {q:'Choose the opposite of “early”.',a:['Quick','Late','Soon'],correct:1,why:'Late is the opposite of early.'},
        {q:'If you are “hungry”, you want…',a:['Something to eat','A new phone','To go to sleep'],correct:0,why:'Hungry means you want or need food.'},
        {q:'What does “borrow” mean?',a:['Give something away','Take something for a time and return it','Buy something new'],correct:1,why:'When you borrow something, you use it and return it.'},
        {q:'A “journey” is…',a:['A trip from one place to another','A kind of meal','A school subject'],correct:0,why:'A journey is the act of travelling from one place to another.'}
      ],
      intermediate: [
        {q:'What does “reliable” mean?',a:['Easy to forget','Someone you can trust','Very expensive'],correct:1,why:'Reliable describes someone or something you can depend on.'},
        {q:'Choose the closest meaning of “improve”.',a:['To make better','To make smaller','To stop doing something'],correct:0,why:'To improve means to make progress or become better.'},
        {q:'If a task is “urgent”, it is…',a:['Not important','Needed very soon','Difficult to understand'],correct:1,why:'Urgent means it needs attention quickly.'},
        {q:'What does “confident” mean?',a:['Feeling sure of yourself','Feeling very sleepy','Being in a hurry'],correct:0,why:'A confident person believes in their ability.'},
        {q:'A “colleague” is someone…',a:['You work with','You buy food from','You study history about'],correct:0,why:'A colleague is a person you work with.'}
      ],
      advanced: [
        {q:'What does “meticulous” mean?',a:['Careless and rushed','Very careful about details','Unwilling to cooperate'],correct:1,why:'Meticulous means showing great attention to detail.'},
        {q:'Choose the closest meaning of “ambiguous”.',a:['Open to more than one interpretation','Completely accurate','Easy to predict'],correct:0,why:'Ambiguous language can be understood in more than one way.'},
        {q:'A “viable” proposal is…',a:['Practical and capable of working','Impossible to explain','Already out of date'],correct:0,why:'Viable means workable or capable of success.'},
        {q:'What does “to mitigate” a problem mean?',a:['To make it less severe','To ignore it completely','To make it more complicated'],correct:0,why:'Mitigate means to reduce the seriousness or impact of something.'},
        {q:'If someone is “reluctant”, they are…',a:['Eager to begin','Hesitant or unwilling','Certain about every detail'],correct:1,why:'Reluctant means unwilling or hesitant to do something.'}
      ]
    };
    const levelDescriptions = {
      beginner:'Build confidence with everyday words and simple expressions.',
      intermediate:'Build confidence with useful everyday and workplace English.',
      advanced:'Develop precision with nuanced vocabulary for complex topics.'
    };
    const levelSelect = document.getElementById('practice-level');
    let currentLevel = levelSelect.value;
    let practiceStats = {answered:0,correct:0};
    try { practiceStats = JSON.parse(localStorage.getItem('patouPracticeStats')) || practiceStats; } catch(error) {}
    function saveStats(){
      document.getElementById('progress-completed').textContent = practiceStats.answered;
      document.getElementById('progress-accuracy').textContent = practiceStats.answered ? Math.round(practiceStats.correct/practiceStats.answered*100)+'%' : '0%';
      document.getElementById('dashboard-answered').textContent = practiceStats.answered;
      document.getElementById('dashboard-accuracy').textContent = practiceStats.answered ? Math.round(practiceStats.correct/practiceStats.answered*100)+'%' : '0%';
      try { localStorage.setItem('patouPracticeStats',JSON.stringify(practiceStats)); } catch(error) {}
      window.dispatchEvent(new CustomEvent('patou-progress-updated',{detail:{...practiceStats}}));
    }
    function recordAnswer(isCorrect){practiceStats.answered++;if(isCorrect)practiceStats.correct++;saveStats();}
    window.patouRecordLibraryAnswer = recordAnswer;
    saveStats();
    document.getElementById('reset-progress').addEventListener('click',()=>{
      if(!confirm('Reset your practice progress on this device?')) return;
      practiceStats={answered:0,correct:0};saveStats();
    });
    let vocabIndex = 0, vocabScore = 0, vocabAnswered = false;
    const vocabQuestion = document.getElementById('vocab-question');
    const vocabAnswers = document.getElementById('vocab-answers');
    const vocabFeedback = document.getElementById('vocab-feedback');
    const vocabNext = document.getElementById('vocab-next');
    function renderVocab(){
      const vocabQuestions = questionBank[currentLevel];
      const item = vocabQuestions[vocabIndex]; vocabAnswered = false;
      document.getElementById('vocab-count').textContent = 'Question '+(vocabIndex+1)+' of '+vocabQuestions.length;
      vocabQuestion.textContent = item.q;
      vocabAnswers.innerHTML = item.a.map((answer,i) => '<button class="answer-option" type="button" data-answer="'+i+'">'+answer+'</button>').join('');
      vocabFeedback.textContent = 'Choose an answer to see your feedback.';
      vocabFeedback.className = 'activity-feedback'; vocabNext.disabled = true;
      vocabAnswers.querySelectorAll('button').forEach(button => button.addEventListener('click', () => {
        if(vocabAnswered) return; vocabAnswered = true;
        const chosen = Number(button.dataset.answer);
        recordAnswer(chosen === item.correct);
        if(chosen === item.correct){vocabScore++;vocabFeedback.textContent = 'Correct! '+item.why;vocabFeedback.className = 'activity-feedback good';}
        else {vocabFeedback.textContent = 'Not quite. '+item.why;vocabFeedback.className = 'activity-feedback try-again';}
        vocabAnswers.querySelectorAll('button').forEach((option,i) => {option.disabled = true;if(i===item.correct) option.classList.add('correct');else if(i===chosen) option.classList.add('incorrect');});
        document.getElementById('vocab-score').textContent = 'Score: '+vocabScore;
        vocabNext.disabled = false; vocabNext.textContent = vocabIndex===vocabQuestions.length-1?'Try again':'Next question';
      }));
    }
    vocabNext.addEventListener('click', () => {
      const vocabQuestions = questionBank[currentLevel];
      if(vocabIndex === vocabQuestions.length-1){vocabIndex=0;vocabScore=0;}else{vocabIndex++;}
      document.getElementById('vocab-score').textContent = 'Score: '+vocabScore;renderVocab();
    });
    renderVocab();
    levelSelect.addEventListener('change',()=>{
      currentLevel=levelSelect.value;vocabIndex=0;vocabScore=0;refreshSkillActivities();
      document.getElementById('level-description').textContent=levelDescriptions[currentLevel];
      document.getElementById('dashboard-level').textContent=levelSelect.options[levelSelect.selectedIndex].text;
      document.getElementById('vocab-score').textContent='Score: 0';renderVocab();
    });

    // One grammar and one reading question per level. The first answer is the correct one.
    const grammarBank = {
      beginner: {q:'She _____ to school every day.',a:['goes','go','is go'],why:'With he, she or it, the present simple verb takes -s or -es.'},
      intermediate: {q:'If I _____ more time, I would learn another language.',a:['had','have','will have'],why:'This is the second conditional: if + past simple, would + verb.'},
      advanced: {q:'Had I known about the meeting, I _____ earlier.',a:['would have arrived','would arrive','had arrived'],why:'This is the third conditional with inversion: had I known = if I had known.'}
    };
    const readingBank = {
      beginner: {text:'Tom has a small dog. Every morning he walks with his dog in the park. Then he eats breakfast and goes to work.',q:'What does Tom do first in the morning?',a:['He walks with his dog.','He eats breakfast.','He goes to work.'],why:'He walks the dog, then eats breakfast.'},
      intermediate: {text:'Maya wants to improve her English because she is starting a new job next month. She practises for fifteen minutes every morning. On Fridays, she joins an online conversation group to become more confident when speaking with colleagues.',q:'Why does Maya practise English?',a:['She is starting a new job.','She is moving to another country.','She wants to teach English.'],why:'The first sentence says she is starting a new job.'},
      advanced: {text:'Although the team welcomed remote working at first, several members later admitted that they missed the informal conversations which had often solved problems before any meeting was needed. The company has not abandoned the policy, but it now sets aside two days a month for working together.',q:'What did some team members miss?',a:['Casual talk that helped solve problems','Longer and more frequent formal meetings','The rules that existed before the policy'],why:'They missed informal conversations that often solved problems.'}
    };
    function renderSingle(kind, item) {
      const box = document.getElementById(kind + '-answers');
      const feedback = document.getElementById(kind + '-feedback');
      document.getElementById(kind + '-question').textContent = item.q;
      feedback.textContent = 'Choose the best answer.';
      feedback.className = 'activity-feedback';
      const options = item.a.map((text, i) => ({text, right: i === 0})).sort(() => Math.random() - 0.5);
      box.replaceChildren(...options.map(option => {
        const button = document.createElement('button');
        button.type = 'button'; button.className = 'answer-option'; button.textContent = option.text;
        button.addEventListener('click', () => {
          [...box.children].forEach((other, i) => { other.disabled = true; if (options[i].right) other.classList.add('correct'); });
          if (!option.right) button.classList.add('incorrect');
          feedback.textContent = (option.right ? 'Correct! ' : 'Not quite. ') + item.why;
          feedback.className = 'activity-feedback ' + (option.right ? 'good' : 'try-again');
          recordAnswer(option.right);
        });
        return button;
      }));
    }
    function renderLevel() {
      renderSingle('grammar', grammarBank[currentLevel]);
      document.getElementById('reading-passage').textContent = readingBank[currentLevel].text;
      renderSingle('reading', readingBank[currentLevel]);
    }
    renderLevel();
    levelSelect.addEventListener('change', renderLevel);


    // Interactive listening: learners hear a short passage and answer a comprehension question.
    const listeningBank = {
      beginner: {text:'Hello, my name is Anna. I live near the city centre. Every Saturday, I visit the market with my sister. We buy fruit and vegetables.',q:'Where does Anna go every Saturday?',a:['To the market','To the library','To the airport'],correct:0,why:'Anna says she visits the market every Saturday.'},
      intermediate: {text:'Daniel recently joined a new company. During his first week, he arranged short meetings with his colleagues to understand their roles. He says listening carefully has helped him settle into the team.',q:'What helped Daniel settle into the team?',a:['Listening carefully to colleagues','Working late every evening','Avoiding meetings'],correct:0,why:'The passage says listening carefully helped him settle into the team.'},
      advanced: {text:'The city council plans to pedestrianise the historic centre. Supporters believe the change will improve air quality and encourage local businesses. Critics, however, are concerned about deliveries and access for people with limited mobility.',q:'What is one concern raised by critics?',a:['Access and delivery arrangements','A lack of historic buildings','Too many new parks'],correct:0,why:'Critics are concerned about deliveries and access for people with limited mobility.'}
    };
    function renderListening(){
      const item=listeningBank[currentLevel], host=document.getElementById('listening-list');
      host.replaceChildren();
      const listenText=document.createElement('p');listenText.className='listening-instruction';listenText.textContent='Listen to the short passage. You can play it again before answering.';
      const play=document.createElement('button');play.type='button';play.className='button';play.textContent='▶ Play audio';
      const replay=document.createElement('button');replay.type='button';replay.className='button secondary';replay.textContent='↻ Play again';
      const question=document.createElement('p');question.className='activity-question';question.textContent=item.q;
      const answers=document.createElement('div');answers.className='answer-grid';
      const feedback=document.createElement('p');feedback.className='activity-feedback';feedback.setAttribute('aria-live','polite');feedback.textContent='Listen first, then choose your answer.';
      function speak(){if(!('speechSynthesis' in window)){feedback.textContent='Audio playback is not supported in this browser. Please read the passage: '+item.text;return;}window.speechSynthesis.cancel();const utterance=new SpeechSynthesisUtterance(item.text);utterance.lang='en-US';utterance.rate=.88;window.speechSynthesis.speak(utterance);}
      play.addEventListener('click',speak);replay.addEventListener('click',speak);
      item.a.forEach((answer,i)=>{const b=document.createElement('button');b.type='button';b.className='answer-option';b.textContent=answer;b.addEventListener('click',()=>{if(b.disabled)return;[...answers.children].forEach((x,k)=>{x.disabled=true;if(k===item.correct)x.classList.add('correct');});if(i!==item.correct)b.classList.add('incorrect');feedback.textContent=(i===item.correct?'Correct! ':'Not quite. ')+item.why;feedback.className='activity-feedback '+(i===item.correct?'good':'try-again');recordAnswer(i===item.correct);});answers.appendChild(b);});
      host.append(listenText,play,replay,question,answers,feedback);
    }
    // Speaking prompts and optional browser speech recognition. Typed responses remain available everywhere.
    const speakingPrompts={
      beginner:['Introduce yourself and describe your daily routine.','Talk about your favorite food and explain why you like it.','Describe a place you enjoy visiting.','Tell us about someone who is important to you.'],
      intermediate:['Describe a skill you would like to improve and explain why.','Talk about a memorable journey and what made it special.','Do you prefer working alone or in a team? Give reasons.','Describe a challenge you faced and how you handled it.'],
      advanced:['Should companies prioritize employee well-being over short-term productivity? Explain your view.','How has technology changed the way people communicate? Discuss both benefits and drawbacks.','Is it better to specialize in one area or develop a broad range of skills? Defend your position.','What responsibility do individuals have for protecting the environment?']
    };
    const speakingPrompt=document.getElementById('speaking-prompt'), speakingResponse=document.getElementById('speaking-response'), speakingStatus=document.getElementById('speaking-status');
    let recognition=null, speakingIndex=0;
    function nextSpeakingPrompt(){const list=speakingPrompts[currentLevel];speakingIndex=(speakingIndex+1)%list.length;speakingPrompt.textContent=list[speakingIndex];speakingResponse.value='';document.getElementById('speaking-feedback').textContent='Try to give a clear answer with a reason and an example.';}
    document.getElementById('speaking-new').addEventListener('click',nextSpeakingPrompt);
    document.getElementById('speaking-record').addEventListener('click',()=>{
      const SpeechRecognition=window.SpeechRecognition||window.webkitSpeechRecognition;
      if(!SpeechRecognition){speakingStatus.textContent='Live speech transcription is not available in this browser. You can still type your response in the box.';return;}
      recognition=new SpeechRecognition();recognition.lang='en-US';recognition.interimResults=true;recognition.continuous=true;
      recognition.onresult=e=>{let transcript='';for(let i=0;i<e.results.length;i++)transcript+=e.results[i][0].transcript+' ';speakingResponse.value=transcript.trim();};
      recognition.onerror=()=>{speakingStatus.textContent='Microphone access or speech recognition is unavailable. Check browser permission, or type your answer.';};
      recognition.onend=()=>{document.getElementById('speaking-record').disabled=false;document.getElementById('speaking-stop').disabled=true;};
      recognition.start();document.getElementById('speaking-record').disabled=true;document.getElementById('speaking-stop').disabled=false;speakingStatus.textContent='Listening to your voice… speak clearly, then press Stop.';
    });
    document.getElementById('speaking-stop').addEventListener('click',()=>{if(recognition)recognition.stop();speakingStatus.textContent='Recording stopped. Review your response below.';});
    document.getElementById('speaking-review-button').addEventListener('click',()=>{
      const words=speakingResponse.value.trim().split(/\s+/).filter(Boolean);
      const feedback=document.getElementById('speaking-feedback');
      if(!speakingResponse.value.trim()){feedback.textContent='Please speak or type a response first.';feedback.className='activity-feedback try-again';return;}
      const tips=words.length<25?'Try to develop your answer with more details and an example.':words.length<60?'Good start. Add a clear example and use linking words such as because, however, and for example.':'Nice effort. Check that your ideas are organized and that each point supports your main answer.';
      feedback.textContent='You used about '+words.length+' words. '+tips+' Read your response aloud once more to practise fluency.';
      feedback.className='activity-feedback good';recordAnswer(true);
    });
    function refreshSkillActivities(){renderListening();document.getElementById('speaking-level-label').textContent=levelSelect.options[levelSelect.selectedIndex].text+' practice';speakingIndex=0;speakingPrompt.textContent=speakingPrompts[currentLevel][0];speakingResponse.value='';}
    refreshSkillActivities();

    document.querySelectorAll('[data-open]').forEach(link => link.addEventListener('click', () => {
      document.querySelector('.practice-tab[data-panel="'+link.dataset.open+'"]').click();
    }));


    window.patouGetLocalProgress = function(){
      return { answered: practiceStats.answered, correct: practiceStats.correct };
    };

    window.patouApplyRemoteProgress = function(stats){
      if(!stats || typeof stats.answered !== 'number' || typeof stats.correct !== 'number') return;
      practiceStats = {answered:stats.answered,correct:stats.correct};
      document.getElementById('progress-completed').textContent = practiceStats.answered;
      document.getElementById('progress-accuracy').textContent = practiceStats.answered ? Math.round(practiceStats.correct/practiceStats.answered*100)+'%' : '0%';
      document.getElementById('dashboard-answered').textContent = practiceStats.answered;
      document.getElementById('dashboard-accuracy').textContent = practiceStats.answered ? Math.round(practiceStats.correct/practiceStats.answered*100)+'%' : '0%';
      try { localStorage.setItem('patouPracticeStats',JSON.stringify(practiceStats)); } catch(error) {}
    };


    
    // Let learners choose a tutor from their dashboard and carry that choice into the booking form.
    document.querySelectorAll('[data-tutor]').forEach(link => link.addEventListener('click', () => {
      const tutorSelect = document.querySelector('#booking-form select[name="tutor"]');
      if (tutorSelect) tutorSelect.value = link.dataset.tutor;
    }));
