/* Consentimento e eventos do Meta Pixel da landing page. Nenhum dado do formulário é enviado ao Pixel. */
(function () {
  "use strict";

  const config = window.LIVE_CONFIG || {};
  const pixelId = config.metaPixelId;
  const consentKey = "pjp-meta-pixel-consent";
  const leadKey = "pjp-meta-pixel-lead";
  let consentState = readConsent();
  let pageViewTracked = false;
  let leadTracked = false;
  let whatsappClickTracked = false;
  let pixelInitialized = false;

  const banner = document.querySelector("#tracking-consent");
  const acceptButton = document.querySelector("#accept-tracking");
  const rejectButton = document.querySelector("#reject-tracking");
  const preferencesButton = document.querySelector("#privacy-preferences");

  bindConsentControls();
  applyInitialConsent();

  window.PJPMetaPixel = {
    trackLead,
    trackWhatsAppGroupClick,
    hasConsent: () => consentState === "accepted"
  };

  function bindConsentControls() {
    if (acceptButton) acceptButton.addEventListener("click", () => setConsent("accepted"));
    if (rejectButton) rejectButton.addEventListener("click", () => setConsent("denied"));
    if (preferencesButton) preferencesButton.addEventListener("click", openPreferences);
  }

  function applyInitialConsent() {
    if (consentState === "accepted") {
      hideBanner();
      trackPageView();
    } else if (consentState === "denied") {
      hideBanner();
    } else {
      showBanner();
    }
  }

  function setConsent(value) {
    consentState = value;
    try { window.localStorage.setItem(consentKey, value); } catch (error) { /* Preferência permanece apenas nesta visita. */ }
    hideBanner();
    if (value === "accepted") trackPageView();
  }

  function openPreferences() {
    showBanner();
    if (acceptButton) acceptButton.focus();
  }

  function showBanner() {
    if (banner) banner.hidden = false;
  }

  function hideBanner() {
    if (banner) banner.hidden = true;
  }

  function readConsent() {
    try {
      const value = window.localStorage.getItem(consentKey);
      return value === "accepted" || value === "denied" ? value : "";
    } catch (error) {
      return "";
    }
  }

  function canTrack() {
    return consentState === "accepted" && Boolean(pixelId);
  }

  function trackPageView() {
    if (pageViewTracked || !canTrack()) return;
    initializePixel();
    window.fbq("track", "PageView");
    pageViewTracked = true;
  }

  function trackLead() {
    if (!canTrack() || leadTracked || readSessionFlag(leadKey)) return;
    initializePixel();
    window.fbq("track", "Lead");
    leadTracked = true;
    writeSessionFlag(leadKey);
  }

  function trackWhatsAppGroupClick() {
    if (whatsappClickTracked || !canTrack()) return;
    initializePixel();
    window.fbq("trackCustom", "WhatsAppGroupClick");
    whatsappClickTracked = true;
  }

  function initializePixel() {
    if (pixelInitialized || typeof window.fbq === "function") {
      pixelInitialized = true;
      return;
    }
    const script = document.createElement("script");
    window.fbq = function () {
      window.fbq.callMethod ? window.fbq.callMethod.apply(window.fbq, arguments) : window.fbq.queue.push(arguments);
    };
    if (!window._fbq) window._fbq = window.fbq;
    window.fbq.push = window.fbq;
    window.fbq.loaded = true;
    window.fbq.version = "2.0";
    window.fbq.queue = [];
    window.fbq("init", pixelId);
    script.async = true;
    script.src = "https://connect.facebook.net/en_US/fbevents.js";
    document.head.appendChild(script);
    pixelInitialized = true;
  }

  function readSessionFlag(key) {
    try { return window.sessionStorage.getItem(key) === "1"; } catch (error) { return false; }
  }

  function writeSessionFlag(key) {
    try { window.sessionStorage.setItem(key, "1"); } catch (error) { /* Evento continua sem persistência local. */ }
  }
})();
