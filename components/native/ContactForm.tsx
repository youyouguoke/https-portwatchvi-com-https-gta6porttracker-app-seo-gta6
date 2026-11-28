"use client";

import { useState, type FormEvent } from "react";
import type { UiStrings } from "@/lib/ui-strings";
import { reportEvent } from "@/lib/telemetry";

type SendState = "empty" | "sending" | "ok" | "error";
type FieldError = "" | "message" | "email";

const TOPIC_VALUES = [
  ["correction", "topicCorrection"],
  ["dead-source", "topicDeadSource"],
  ["new-project", "topicNewProject"],
  ["other", "topicOther"],
] as const;

/** The site's contact form. Posts JSON to the Worker's /api/_site/contact,
 * which stores the message in D1 and answers so the status line can tell the
 * visitor whether the message was stored. */
export function ContactForm({ t, path }: { t: UiStrings; path: string }) {
  const [topic, setTopic] = useState("");
  const [message, setMessage] = useState("");
  const [email, setEmail] = useState("");
  const [state, setState] = useState<SendState>("empty");
  const [fieldError, setFieldError] = useState<FieldError>("");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!message.trim()) {
      setFieldError("message");
      return;
    }
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setFieldError("email");
      return;
    }
    setFieldError("");
    setState("sending");
    try {
      const response = await fetch("/api/_site/contact", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ topic, message: message.trim(), email: email.trim(), path }),
      });
      if (!response.ok) throw new Error(`contact ${response.status}`);
      setState("ok");
      setMessage("");
      setEmail("");
      setTopic("");
      reportEvent("correction_submit", { route: path });
    } catch {
      setState("error");
    }
  }

  return (
    <form className="formcard" data-shipsite-contact onSubmit={onSubmit} noValidate aria-busy={state === "sending"}>
      <h2>{t.formHeading}</h2>
      <div className="field">
        <label htmlFor="cf-topic">{t.topicLabel}</label>
        <select
          id="cf-topic"
          name="topic"
          className="select"
          value={topic}
          onChange={(event) => setTopic(event.target.value)}
        >
          <option value="">{t.topicPlaceholder}</option>
          {TOPIC_VALUES.map(([value, key]) => (
            <option key={value} value={value}>
              {t[key]}
            </option>
          ))}
        </select>
      </div>
      <div className="field">
        <label htmlFor="cf-message">{t.messageLabel}</label>
        <textarea
          id="cf-message"
          name="message"
          className="textarea"
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          placeholder={t.messagePlaceholder}
          aria-invalid={fieldError === "message" || undefined}
          aria-describedby={fieldError === "message" ? "cf-message-error" : undefined}
        />
        {fieldError === "message" ? (
          <p className="field-error" id="cf-message-error">{t.messageRequired}</p>
        ) : null}
      </div>
      <div className="field">
        <label htmlFor="cf-email">{t.emailLabel}</label>
        <p className="help">{t.emailHelp}</p>
        <input
          id="cf-email"
          name="email"
          type="email"
          className="input"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          aria-invalid={fieldError === "email" || undefined}
          aria-describedby={fieldError === "email" ? "cf-email-error" : undefined}
        />
        {fieldError === "email" ? (
          <p className="field-error" id="cf-email-error">{t.emailInvalid}</p>
        ) : null}
      </div>
      <button type="submit" className="btn btn-primary" disabled={state === "sending"} style={{ marginTop: 16 }}>
        {state === "sending" ? t.sending : t.send}
      </button>
      <p
        className="formstatus"
        data-shipsite-status
        role="status"
        aria-live="polite"
        data-kind={state === "ok" ? "ok" : state === "error" ? "error" : undefined}
      >
        {state === "ok" ? t.sentOk : state === "error" ? t.sentFail : ""}
      </p>
    </form>
  );
}
