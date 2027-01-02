// Ask Patou frontend. The Gemini key stays in Vercel Environment Variables.
(() => {
  const launcher = document.getElementById("ask-patou-launcher");
  const panel = document.getElementById("ask-patou-panel");
  const close = document.getElementById("ask-patou-close");
  const form = document.getElementById("ask-patou-form");
  const input = document.getElementById("ask-patou-input");
  const messagesBox = document.getElementById("ask-patou-messages");
  if (!launcher || !panel || !form) return;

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
    node.textContent = String(text).replace(/\*{1,3}/g, "").replace(/^\s*[-•]\s+/gm, "• ");
    messagesBox.appendChild(node);
    messagesBox.scrollTop = messagesBox.scrollHeight;
    return node;
  }

  form.addEventListener("submit", async event => {
    event.preventDefault();
    const question = input.value.trim();
    if (!question || input.disabled) return;

    addMessage(question, "user");
    history.push({ role: "user", text: question });
    input.value = "";
    input.disabled = true;

    const send = form.querySelector("button");
    send.disabled = true;
    const originalSendLabel = send.textContent;
    send.textContent = "…";
    const pending = addMessage("Patou is thinking…", "assistant", "pending");
    const controller = new AbortController();
    let slowNotice;

    // Give the server enough time to answer, but never leave the chat locked indefinitely.
    const requestTimeout = window.setTimeout(() => controller.abort(), 50000);
    const slowNoticeTimer = window.setTimeout(() => {
      pending.textContent = "Patou is taking a little longer than usual…";
    }, 12000);

    try {
      const response = await fetch("/api/ask-patou", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history.slice(-12) }),
        signal: controller.signal
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.error || "Patou couldn't answer just now. Please try again.");
      }
      if (!data.reply || typeof data.reply !== "string") {
        throw new Error("Patou didn't receive an answer. Please try again.");
      }

      pending.textContent = data.reply;
      pending.classList.remove("pending");
      history.push({ role: "assistant", text: data.reply });
    } catch (error) {
      // Do not keep an unanswered message in the conversation history.
      if (history[history.length - 1]?.role === "user" && history[history.length - 1]?.text === question) {
        history.pop();
      }

      pending.textContent = error.name === "AbortError"
        ? "Patou is taking too long to respond. Please check your connection and try sending your message again."
        : (error.message || "Sorry, Patou is unavailable. Please try again.");
      pending.classList.remove("pending");
      pending.classList.add("error");
    } finally {
      window.clearTimeout(requestTimeout);
      window.clearTimeout(slowNoticeTimer);
      input.disabled = false;
      send.disabled = false;
      send.textContent = originalSendLabel || "➤";
      input.focus();
      messagesBox.scrollTop = messagesBox.scrollHeight;
    }
  });;
})();
