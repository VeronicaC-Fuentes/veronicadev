"use client";
import { useState } from "react";
import { EMAIL } from "../../content";
import { Arrow } from "./ui";
import { track } from "./Analytics";

// Envía el mensaje al correo con FormSubmit (como el formulario de la web anterior).
export default function ContactForm({ f }) {
  const [data, setData] = useState({ name: "", email: "", company: "", message: "" });
  const [status, setStatus] = useState("idle"); // idle | sending | ok | error

  const onChange = (e) => setData({ ...data, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    if (e.target.elements._honey?.value) return;
    setStatus("sending");
    try {
      const res = await fetch(`https://formsubmit.co/ajax/${EMAIL}`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          name: data.name,
          email: data.email,
          empresa: data.company,
          message: data.message,
          _subject: `Nuevo mensaje de veronicadev.com de ${data.name}`,
          _replyto: data.email,
          _template: "table",
          _captcha: "false",
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || json.success === "false" || json.success === false) throw new Error("send");
      setData({ name: "", email: "", company: "", message: "" });
      track("generate_lead", { method: "form" });
      setStatus("ok");
    } catch {
      setStatus("error");
    }
  };

  if (status === "ok") {
    return (
      <div className="cform-ok" role="status">
        <b>{f.okTitle}</b>
        <p>{f.okText}</p>
        <button type="button" className="btn btn-line" onClick={() => setStatus("idle")}>{f.again}</button>
      </div>
    );
  }

  return (
    <form className="cform" onSubmit={onSubmit} noValidate={false}>
      <div className="cform-row">
        <label htmlFor="cf-name">
          <span>{f.name}</span>
          <input id="cf-name" name="name" required autoComplete="name" value={data.name} onChange={onChange} />
        </label>
        <label htmlFor="cf-email">
          <span>{f.email}</span>
          <input id="cf-email" name="email" type="email" required autoComplete="email" value={data.email} onChange={onChange} />
        </label>
      </div>
      <label htmlFor="cf-company">
        <span>{f.company}</span>
        <input id="cf-company" name="company" autoComplete="organization" value={data.company} onChange={onChange} />
      </label>
      <label htmlFor="cf-message">
        <span>{f.message}</span>
        <textarea id="cf-message" name="message" required rows={4} placeholder={f.messagePh} value={data.message} onChange={onChange} />
      </label>
      <input type="text" name="_honey" tabIndex={-1} autoComplete="off" className="cform-hp" aria-hidden="true" />
      {status === "error" && <p className="cform-err" role="alert">{f.error}</p>}
      <button type="submit" className="btn btn-light" disabled={status === "sending"}>
        {status === "sending" ? f.sending : f.send} <Arrow />
      </button>
    </form>
  );
}
