    const menuToggle = document.getElementById('menuToggle');
    const navlinks = document.getElementById('navlinks');
    menuToggle.addEventListener('click', () => {
      const isOpen = navlinks.classList.toggle('open');
      menuToggle.setAttribute('aria-expanded', String(isOpen));
      menuToggle.textContent = isOpen ? '×' : '☰';
    });
    navlinks.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
      navlinks.classList.remove('open');
      menuToggle.setAttribute('aria-expanded', 'false');
      menuToggle.textContent = '☰';
    }));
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
    }
    function recordAnswer(isCorrect){practiceStats.answered++;if(isCorrect)practiceStats.correct++;saveStats();}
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
      currentLevel=levelSelect.value;vocabIndex=0;vocabScore=0;
      document.getElementById('level-description').textContent=levelDescriptions[currentLevel];
      document.getElementById('dashboard-level').textContent=levelSelect.options[levelSelect.selectedIndex].text;
      document.getElementById('vocab-score').textContent='Score: 0';renderVocab();
    });

    document.querySelectorAll('.grammar-answer').forEach(button => button.addEventListener('click', () => {
      if(button.disabled) return;
      const correct = button.dataset.correct === 'true';recordAnswer(correct);
      document.querySelectorAll('.grammar-answer').forEach(option => {option.disabled=true;if(option.dataset.correct==='true')option.classList.add('correct');else if(option===button)option.classList.add('incorrect');});
      const feedback=document.getElementById('grammar-feedback');feedback.textContent=correct?'Correct! This is the second conditional: “If I had more time, I would…”':'Not quite. The correct answer is “had”. This is the second conditional.';feedback.className='activity-feedback '+(correct?'good':'try-again');
    }));
    document.querySelectorAll('.reading-answer').forEach(button => button.addEventListener('click', () => {
      if(button.disabled) return;
      const correct = button.dataset.correct === 'true';recordAnswer(correct);
      document.querySelectorAll('.reading-answer').forEach(option => {option.disabled=true;if(option.dataset.correct==='true')option.classList.add('correct');else if(option===button)option.classList.add('incorrect');});
      const feedback=document.getElementById('reading-feedback');feedback.textContent=correct?'That’s right! The first sentence tells us she is starting a new job.':'Look at the first sentence again. It explains why Maya is practising.';feedback.className='activity-feedback '+(correct?'good':'try-again');
    }));


    document.querySelectorAll('[data-open]').forEach(link => link.addEventListener('click', () => {
      document.querySelector('.practice-tab[data-panel="'+link.dataset.open+'"]').click();
    }));
