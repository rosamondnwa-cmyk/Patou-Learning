// Patou Learning cookie and browser-storage preferences.
(() => {
  const KEY = "patouCookieConsent";
  const banner = document.getElementById("cookie-consent");
  const accept = document.getElementById("cookie-accept");
  const reject = document.getElementById("cookie-reject");
  const settings = document.getElementById("cookie-settings-open");
  if (!banner || !accept || !reject) return;

  function readChoice() {
    try { return localStorage.getItem(KEY); } catch (error) { return null; }
  }
  function show() { banner.hidden = false; }
  function hide() { banner.hidden = true; }
  function saveChoice(choice) {
    try {
      localStorage.setItem(KEY, JSON.stringify({
        choice,
        essential: true,
        optional: choice === "accepted",
        savedAt: new Date().toISOString()
      }));
    } catch (error) {
      // The notice can still be dismissed for this visit if browser storage is unavailable.
    }
    hide();
  }

  if (!readChoice()) show();
  accept.addEventListener("click", () => saveChoice("accepted"));
  reject.addEventListener("click", () => saveChoice("rejected"));
  settings?.addEventListener("click", show);
})();