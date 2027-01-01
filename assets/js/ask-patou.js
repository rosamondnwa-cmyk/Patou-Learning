// Ask Patou frontend. The Gemini key stays in Supabase Edge Function secrets.
(() => {
  const launcher = document.getElementById("ask-patou-launcher");
  const panel = document.getElementById("ask-patou-panel");
  const close = document.getElementById("ask-patou-close");
  const form = document.getElementById("ask-patou-form");
  const input = document.getElementById("ask-patou-input");
  const messagesBox = document.getElementById("ask-patou-messages");
  if (!launcher || !panel || !form) return;

  const SUPABASE_URL = "https://mcsybdxscrneoqwiabas.supabase.co";
  const SUPABASE_ANON_KEY = "sb_publishable_Qit_F6PsFHIDrPhjp_8BJQ_1m6V77O8";
  const history = [];

  function toggle(open) {
    panel.hidden = !open;
    launcher.setAttribute("aria-expanded", String(open));
    if (open) input.focus();
  }
  launcher.addEventListener("click", () => toggle(panel.hidden));
  close.addEventListener("click", () => toggle(false));

  function addMessage(text, role, extraClass = "") {
    const node = document.createElement("div");
    node.className = "ask-patou-message " + role + (extraClass ? " " + extraClass : "");
    node.textContent = text;
    messagesBox.appendChild(node);
    messagesBox.scrollTop = messagesBox.scrollHeight;
    return node;
  }

  form.addEventListener("submit", async event => {
    event.preventDefault();
    const question = input.value.trim();
    if (!question) return;
    addMessage(question, "user");
    history.push({ role: "user", text: question });
    input.value = "";
    input.disabled = true;
    const send = form.querySelector("button");
    send.disabled = true;
    const pending = addMessage("Patou is thinking…", "assistant", "pending");

    try {
      const response = await fetch(SUPABASE_URL + "/functions/v1/ask-patou", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "apikey": SUPABASE_ANON_KEY,
          "Authorization": "Bearer " + SUPABASE_ANON_KEY
        },
        body: JSON.stringify({ messages: history.slice(-12) })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Patou couldn't answer just now.");
      pending.textContent = data.reply;
      pending.classList.remove("pending");
      history.push({ role: "assistant", text: data.reply });
    } catch (error) {
      pending.textContent = error.message || "Sorry, Patou is unavailable. Please try again.";
      pending.classList.remove("pending");
    } finally {
      input.disabled = false;
      send.disabled = false;
      input.focus();
      messagesBox.scrollTop = messagesBox.scrollHeight;
    }
  });
})();
