const GA4_ID = process.env.REACT_APP_GA4_MEASUREMENT_ID || "";
const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || "";
const CONSENT_KEY = "invitecraft_analytics_consent";
const EVENT_NAMES = new Set([
  "landing_page_view",
  "template_view",
  "editor_start",
  "invitation_save",
  "invitation_download",
  "invitation_share",
  "public_invite_view",
  "rsvp_submit",
]);
const SAFE_KEYS = new Set(["source", "audience", "template_category", "language", "share_method", "file_type", "status"]);

function safeParams(params = {}) {
  return Object.fromEntries(
    Object.entries(params).filter(([key, value]) => SAFE_KEYS.has(key) && ["string", "number", "boolean"].includes(typeof value)),
  );
}

function eventId() {
  if (window.crypto?.randomUUID) return window.crypto.randomUUID();
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export function getAnalyticsConsent() {
  try { return window.localStorage.getItem(CONSENT_KEY) || "unknown"; } catch { return "unknown"; }
}

function gtag(...args) {
  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function pushToDataLayer() { window.dataLayer.push(arguments); };
  window.gtag(...args);
}

export function hasAnalyticsConfigured() {
  return Boolean(GA4_ID);
}

export function loadGoogleTag() {
  if (!GA4_ID || document.getElementById("invitecraft-google-tag")) return;
  gtag("js", new Date());
  gtag("consent", "default", {
    analytics_storage: "denied",
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
    wait_for_update: 500,
  });
  gtag("config", GA4_ID, { send_page_view: false });
  const script = document.createElement("script");
  script.id = "invitecraft-google-tag";
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA4_ID)}`;
  document.head.appendChild(script);
}

export function setAnalyticsConsent(value) {
  try { window.localStorage.setItem(CONSENT_KEY, value); } catch { return; }
  if (!GA4_ID) return;
  if (value !== "granted") {
    if (document.getElementById("invitecraft-google-tag")) {
      gtag("consent", "update", {
        analytics_storage: "denied",
        ad_storage: "denied",
        ad_user_data: "denied",
        ad_personalization: "denied",
      });
    }
    return;
  }
  loadGoogleTag();
  gtag("consent", "update", {
    analytics_storage: "granted",
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
  });
}

function sendBuiltInEvent(name, params) {
  if (!BACKEND_URL || !EVENT_NAMES.has(name)) return;
  const token = window.localStorage.getItem("ic_token");
  fetch(`${BACKEND_URL}/api/growth-events`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({ event_id: eventId(), name, params }),
    keepalive: true,
  }).catch(() => {});
}

export function trackEvent(name, params = {}) {
  if (!EVENT_NAMES.has(name)) return;
  const safe = safeParams(params);
  sendBuiltInEvent(name, safe);
  if (getAnalyticsConsent() !== "granted" || !GA4_ID) return;
  loadGoogleTag();
  gtag("event", name, { ...safe, transport_type: "beacon" });
}

export function trackPageView() {
  if (getAnalyticsConsent() !== "granted" || !GA4_ID) return;
  loadGoogleTag();
  gtag("event", "page_view", {
    page_path: window.location.pathname,
    page_title: document.title,
    page_location: `${window.location.origin}${window.location.pathname}`,
    transport_type: "beacon",
  });
}
