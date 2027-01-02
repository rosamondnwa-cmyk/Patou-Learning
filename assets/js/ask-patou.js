// Ask Patou: guided help centre plus conversational English-learning assistant.
(() => {
  const launcher = document.getElementById("ask-patou-launcher");
  const panel = document.getElementById("ask-patou-panel");
  const close = document.getElementById("ask-patou-close");
  const form = document.getElementById("ask-patou-form");
  const input = document.getElementById("ask-patou-input");
  const messagesBox = document.getElementById("ask-patou-messages");
  if (!launcher || !panel || !form || !input || !messagesBox || !close) return;

  const history = [];
  const topics = {
    study: { title:"Study and practise", body:"You can learn independently on Patou Learning. Explore self-study activities, practise vocabulary and grammar, work on listening and reading, and build your confidence at your own pace. You can start practising before booking a tutor.", links:[["Explore free practice","#practice"]], next:[["practice","What can I practise?"],["progress","Can I track my progress?"],["tutor","Can I get help from a tutor?"]] },
    practice: { title:"Practice activities", body:"The practice area includes guided activities and learning materials to help you develop your English. Choose an activity, work through it, and keep practising regularly.", links:[["Go to free practice","#practice"]] },
    progress: { title:"Learning progress", body:"Your learner dashboard brings your learning information together, including your practice progress and learning activity. Sign in to access your dashboard.", links:[["Go to Log in","#login"]] },
    tutor: { title:"Tutors and lessons", body:"You can explore tutor profiles, learn about their teaching, and send a lesson request. You can choose a tutor from the tutor section. The booking form sends a request; it does not instantly confirm a booking.", links:[["Meet our tutors","#demo"],["See sessions and packages","#sessions"]], next:[["demo","How do I choose a tutor?"],["booking","How does booking work?"]] },
    demo: { title:"Choosing a tutor", body:"Visit Our tutors to compare the available profiles. Open a profile to learn more, then use the booking option to request a lesson with that tutor.", links:[["View our tutors","#demo"]] },
    booking: { title:"Booking a lesson", body:"Choose the tutor and lesson option that suit you, then complete the booking request form with your details and goals. Your request is sent for follow-up; submitting the form does not mean the lesson is instantly confirmed.", links:[["Start a booking request","#book"]] },
    prices: { title:"Prices and packages", body:"Current published lesson prices:\n• Individual 50-minute lesson: $12\n• 3 lessons: $33\n• 5 lessons: $50\n• 10 lessons: $90\n• Group conversation class: $5 per person for 60 minutes.\nThe introductory demo is free for 25 minutes. After the demo, learners receive 50% off their first paid individual lesson.", links:[["View sessions and packages","#sessions"]] },
    account: { title:"Account and sign-in", body:"Choose Sign up to create an account or Log in if you already have one. Once signed in, you can access your learner dashboard. Never share your password with anyone, including Patou.", links:[["Open Log in","#login"],["Open Sign up","#signup"]] },
    technical: { title:"Technical help", body:"If something is not working, try refreshing the page and checking your internet connection. If the issue continues, tell our support team what you were trying to do and which device or browser you are using.", links:[["Contact support","#contact"]] },
    becomeTutor: { title:"Become a tutor", body:"If you are interested in teaching with Patou Learning, visit the Become a Tutor page to read the information and submit your interest.", links:[["Become a tutor","become-a-tutor.html"]] }
  };

  function toggle(open) {
    panel.hidden = !open;
    launcher.setAttribute("aria-expanded", String(open));
    // On phones and touch-first devices, do not open the on-screen keyboard
    // automatically. Keep the guided help choices visible when the panel opens.
    const desktopPointer = window.matchMedia("(min-width: 701px) and (hover: hover) and (pointer: fine)").matches;
    if (open && desktopPointer) input.focus();
  }
  launcher.addEventListener("click", () => toggle(panel.hidden));
  close.addEventListener("click", () => toggle(false));

  function addMessage(text, role, extraClass = "") {
    const node = document.createElement("div");
    node.className = "ask-patou-message " + role + (extraClass ? " " + extraClass : "");
    node.textContent = String(text).replace(/\*{1,3}/g, "").replace(/^\s*[-•]\s+/gm, "• ");
    messagesBox.appendChild(node);
    messagesBox.scrollTop = messagesBox.scrollHeight;
    return node;
  }
  function addChoices(items, className = "") {
    const wrap = document.createElement("div");
    wrap.className = "ask-patou-choices" + (className ? " " + className : "");
    items.forEach(([key,label]) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "ask-patou-choice";
      button.dataset.patouChoice = key;
      button.textContent = label;
      wrap.appendChild(button);
    });
    messagesBox.appendChild(wrap);
    messagesBox.scrollTop = messagesBox.scrollHeight;
  }
  function addLinks(links) {
    if (!links?.length) return;
    const wrap = document.createElement("div");
    wrap.className = "ask-patou-links";
    links.forEach(([label,href]) => {
      const a = document.createElement("a");
      a.className = "ask-patou-link";
      a.href = href;
      a.textContent = label;
      if (href === "#login") a.dataset.patouAction = "login";
      if (href === "#signup") a.dataset.patouAction = "signup";
      wrap.appendChild(a);
    });
    messagesBox.appendChild(wrap);
  }
  function showHome() {
    addMessage("Hello! 👋 Welcome to Patou Learning. I'm Patou, your learning assistant. How can I help you today?", "assistant");
    addChoices([["study","📚 Study and practise"],["tutor","👩‍🏫 Tutors and lessons"],["prices","💳 Prices and packages"],["account","🔐 Account and sign-in"],["technical","🛠️ Technical help"],["becomeTutor","🌟 Become a tutor"],["other","💬 Something else"]]);
  }
  function showTopic(key) {
    if (key === "other") { addMessage("Of course. Type your question below and I'll do my best to help.", "assistant"); return; }
    const topic = topics[key];
    if (!topic) return;
    addMessage(topic.title, "user");
    addMessage(topic.body, "assistant");
    addLinks(topic.links);
    if (topic.next) addChoices(topic.next, "ask-patou-subtopics");
    addChoices([["yes","Yes, that helped"],["no","No, I still need help"],["home","← Back to help topics"]], "ask-patou-feedback");
  }
  function showSupport() {
    addMessage("I'm sorry I haven't been able to help yet. You can ask me to explain the information in more detail, or you can contact our customer service team. Choose what you'd like to do:", "assistant");
    addChoices([["more","Please explain in more detail"],["contact","Speak to customer service"],["home","Back to help topics"]]);
  }
  messagesBox.addEventListener("click", event => {
    const choice = event.target.closest("[data-patou-choice]");
    if (choice) {
      const key = choice.dataset.patouChoice;
      if (key === "home") return showHome();
      if (key === "yes") {
        addMessage("I'm glad I could help! 😊 You can choose another topic whenever you need.", "assistant");
        addChoices([["home","Explore another topic"],["other","Ask another question"]]);
        return;
      }
      if (key === "no") return showSupport();
      if (key === "more") {
        addMessage("Of course. Tell me which part you'd like me to explain, or type your question below. I'll do my best to make it clearer.", "assistant");
        input.focus();
        return;
      }
      if (key === "contact") {
        addMessage("I'll connect you with the Patou Learning customer support team. Please sign in with your learner account to start a private conversation.", "assistant");
        window.location.href = "support-chat.html";
        return;
      }
      if (key === "openContact") {
        document.getElementById("contact")?.scrollIntoView({behavior:"smooth",block:"start"});
        return;
      }
      return showTopic(key);
    }
    const action = event.target.closest("[data-patou-action]");
    if (action) event.preventDefault();
    if (action?.dataset.patouAction === "login") document.getElementById("login-button")?.click();
    if (action?.dataset.patouAction === "signup") document.getElementById("signup-button")?.click();
  });

  form.addEventListener("submit", async event => {
    event.preventDefault();
    const question = input.value.trim();
    if (!question || input.disabled) return;
    addMessage(question, "user");
    const greeting = /^(hi|hello|hey|good morning|good afternoon|good evening)[!.\s]*$/i.test(question);
    if (greeting) {
      input.value = "";
      addMessage("Hello! 👋 Lovely to hear from you. What can I help you with today?", "assistant");
      addChoices([["study","📚 Study and practise"],["tutor","👩‍🏫 Tutors and lessons"],["prices","💳 Prices and packages"],["account","🔐 Account and sign-in"],["technical","🛠️ Technical help"],["other","💬 Something else"]]);
      return;
    }
    history.push({role:"user",text:question});
    input.value = "";
    input.disabled = true;
    const send = form.querySelector("button");
    send.disabled = true;
    const originalSendLabel = send.textContent;
    send.textContent = "…";
    const pending = addMessage("Patou is thinking…", "assistant", "pending");
    const controller = new AbortController();
    const requestTimeout = window.setTimeout(() => controller.abort(), 50000);
    const slowNoticeTimer = window.setTimeout(() => { pending.textContent = "Patou is taking a little longer than usual…"; }, 12000);
    try {
      const response = await fetch("/api/ask-patou", {
        method:"POST",
        headers:{"Content-Type":"application/json"},
        body:JSON.stringify({messages:history.slice(-12)}),
        signal:controller.signal
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || "Patou couldn't answer just now. Please try again.");
      if (!data.reply || typeof data.reply !== "string") throw new Error("Patou didn't receive an answer. Please try again.");
      pending.textContent = data.reply;
      pending.classList.remove("pending");
      history.push({role:"assistant",text:data.reply});
      addChoices([["yes","Yes, that helped"],["no","No, I still need help"]], "ask-patou-feedback");
    } catch (error) {
      if (history[history.length-1]?.role === "user" && history[history.length-1]?.text === question) history.pop();
      pending.textContent = error.name === "AbortError" ? "Patou is taking too long to respond. Please check your connection and try again." : (error.message || "Sorry, Patou is unavailable. Please try again.");
      pending.classList.remove("pending");
      pending.classList.add("error");
      addChoices([["home","Browse help topics"],["no","Contact customer service"]]);
    } finally {
      window.clearTimeout(requestTimeout);
      window.clearTimeout(slowNoticeTimer);
      input.disabled = false;
      send.disabled = false;
      send.textContent = originalSendLabel || "➤";
      input.focus();
      messagesBox.scrollTop = messagesBox.scrollHeight;
    }
  });
  showHome();
})();