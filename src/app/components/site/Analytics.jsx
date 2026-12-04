"use client";
import { useEffect, useState } from "react";
import Script from "next/script";
import { ANALYTICS } from "../../content";
import { useLang } from "../LanguageProvider";

const KEY = "cookie-consent"; // "granted" | "denied"

// Envía un evento a Google Analytics / Google Ads si están cargados y aceptados.
export function track(name, params = {}) {
  if (typeof window === "undefined" || typeof window.gtag !== "function") return;
  window.gtag("event", name, params);
  if (name === "generate_lead" && ANALYTICS.ADS_ID && ANALYTICS.ADS_LEAD_LABEL) {
    window.gtag("event", "conversion", { send_to: `${ANALYTICS.ADS_ID}/${ANALYTICS.ADS_LEAD_LABEL}` });
  }
}

const TXT = {
  es: { text: "Uso cookies de medición para saber cómo se usa la web y mejorarla. ¿Me das permiso?", ok: "Aceptar", no: "Rechazar" },
  en: { text: "I use measurement cookies to understand how the site is used and improve it. Is that OK?", ok: "Accept", no: "Decline" },
};

export default function Analytics() {
  const { lang } = useLang();
  const ids = [ANALYTICS.GA_ID, ANALYTICS.ADS_ID].filter(Boolean);
  const [choice, setChoice] = useState("unknown");

  useEffect(() => {
    let v = null;
    try { v = localStorage.getItem(KEY); } catch {}
    setChoice(v || "ask");
  }, []);

  // Clics en WhatsApp y email como conversiones secundarias
  useEffect(() => {
    if (!ids.length) return;
    const onClick = (e) => {
      const a = e.target.closest && e.target.closest("a[href]");
      if (!a) return;
      const href = a.getAttribute("href") || "";
      if (href.includes("wa.me")) track("click_whatsapp", { link_text: a.textContent.trim().slice(0, 40) });
      else if (href.startsWith("mailto:")) track("click_email");
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [ids.length]);

  const decide = (v) => {
    try { localStorage.setItem(KEY, v); } catch {}
    setChoice(v);
    if (typeof window.gtag === "function") {
      const g = v === "granted" ? "granted" : "denied";
      window.gtag("consent", "update", { analytics_storage: g, ad_storage: g, ad_user_data: g, ad_personalization: g });
    }
  };

  if (!ids.length) return null;
  const t = TXT[lang] || TXT.es;

  return (
    <>
      <Script id="gtag-consent" strategy="afterInteractive">{`
        window.dataLayer = window.dataLayer || [];
        function gtag(){dataLayer.push(arguments);}
        window.gtag = gtag;
        var c = null; try { c = localStorage.getItem('${KEY}'); } catch(e) {}
        var g = c === 'granted' ? 'granted' : 'denied';
        gtag('consent', 'default', { analytics_storage: g, ad_storage: g, ad_user_data: g, ad_personalization: g, wait_for_update: 500 });
        gtag('js', new Date());
        ${ids.map((id) => `gtag('config', '${id}');`).join("\n        ")}
      `}</Script>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${ids[0]}`} strategy="afterInteractive" />
      {choice === "ask" && (
        <div className="cookie" role="dialog" aria-label="Cookies">
          <p>{t.text}</p>
          <div>
            <button type="button" className="btn btn-line" onClick={() => decide("denied")}>{t.no}</button>
            <button type="button" className="btn btn-ink" onClick={() => decide("granted")}>{t.ok}</button>
          </div>
        </div>
      )}
    </>
  );
}
