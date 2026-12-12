"use client";

import { useState } from "react";
import styles from "./contact.module.css";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

const SERVICES = [
  "Architecture",
  "Interior design",
  "Construction",
  "Renovation",
  "Online consultation",
  "Not sure yet",
];

type Fields = {
  name: string;
  email: string;
  phone: string;
  service: string;
  location: string;
  message: string;
};

type Props = {
  email: string;
  whatsapp: string | null;
  responseTime: string;
  /** Set when the visitor came from a project page */
  project: { slug: string; title: string } | null;
};

function compose(f: Fields, project: Props["project"]) {
  const lines = [`Name: ${f.name}`, `Email: ${f.email}`];
  if (f.phone) lines.push(`Phone: ${f.phone}`);
  lines.push(`Service: ${f.service || "Not sure yet"}`);
  if (f.location) lines.push(`Project location: ${f.location}`);
  if (project) lines.push(`Seen on the site: ${project.title}`);
  lines.push("", f.message);
  return lines.join("\n");
}

export default function ContactForm({ email, whatsapp, responseTime, project }: Props) {
  const [fields, setFields] = useState<Fields>({
    name: "",
    email: "",
    phone: "",
    service: "",
    location: "",
    message: project ? `I saw “${project.title}” on your website and I'd like something similar. ` : "",
  });
  const [website, setWebsite] = useState(""); // honeypot, hidden from people
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState<string | null>(null);
  const [offline, setOffline] = useState(false);

  const set =
    (key: keyof Fields) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setFields((f) => ({ ...f, [key]: e.target.value }));

  const mailtoHref = `mailto:${email}?subject=${encodeURIComponent(
    `New project: ${fields.service || "enquiry"}${fields.location ? `, ${fields.location}` : ""}`,
  )}&body=${encodeURIComponent(compose(fields, project))}`;
  const whatsappHref = whatsapp ? `https://wa.me/${whatsapp}?text=${encodeURIComponent(compose(fields, project))}` : null;

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setOffline(false);
    setState("sending");
    try {
      const res = await fetch(`${API_URL}/api/inquiries`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...fields,
          phone: fields.phone || undefined,
          service: fields.service || undefined,
          location: fields.location || undefined,
          projectSlug: project?.slug,
          website,
        }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        const message = Array.isArray(body.message) ? body.message.join(". ") : body.message;
        throw new Error(message || "Your message couldn't be sent.");
      }
      setState("sent");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      // Network failure: offer the email app and WhatsApp instead
      setOffline(err instanceof TypeError);
      setError(err instanceof TypeError ? "We couldn't reach our server just now." : (err as Error).message);
      setState("idle");
    }
  };

  if (state === "sent") {
    return (
      <div className={styles.done} role="status">
        <h2>Thank you, {fields.name.split(" ")[0]}. Your message is with us.</h2>
        <p>{responseTime} We&apos;ll write back to {fields.email}.</p>
        {whatsappHref && (
          <p className={styles.doneSmall}>
            In a hurry?{" "}
            <a href={whatsappHref} target="_blank" rel="noopener noreferrer">
              Send it on WhatsApp too
            </a>
            .
          </p>
        )}
        <button
          type="button"
          className="btn btn-outline"
          onClick={() => {
            setFields({ name: fields.name, email: fields.email, phone: fields.phone, service: "", location: "", message: "" });
            setState("idle");
          }}
        >
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form className={styles.form} onSubmit={onSubmit}>
      {project && (
        <p className={styles.context}>
          About a project like <strong>{project.title}</strong>
        </p>
      )}

      <div className={styles.row}>
        <label className={styles.field}>
          <span>Your name</span>
          <input required minLength={2} maxLength={120} autoComplete="name" value={fields.name} onChange={set("name")} />
        </label>
        <label className={styles.field}>
          <span>Email</span>
          <input required type="email" maxLength={160} autoComplete="email" value={fields.email} onChange={set("email")} />
        </label>
      </div>

      <div className={styles.row}>
        <label className={styles.field}>
          <span>
            Phone <em>optional</em>
          </span>
          <input type="tel" maxLength={40} autoComplete="tel" value={fields.phone} onChange={set("phone")} />
        </label>
        <label className={styles.field}>
          <span>
            Project location <em>optional</em>
          </span>
          <input placeholder="City, country" maxLength={120} value={fields.location} onChange={set("location")} />
        </label>
      </div>

      <fieldset className={styles.chips}>
        <legend>What do you need?</legend>
        <div>
          {SERVICES.map((s) => (
            <label key={s} className={fields.service === s ? styles.chipOn : ""}>
              <input type="radio" name="service" value={s} checked={fields.service === s} onChange={set("service")} />
              {s}
            </label>
          ))}
        </div>
      </fieldset>

      <label className={styles.field}>
        <span>About the project</span>
        <textarea
          required
          minLength={10}
          maxLength={5000}
          rows={5}
          placeholder="What you want to build or change, size, budget range, timing…"
          value={fields.message}
          onChange={set("message")}
        />
      </label>

      {/* Bots fill every field; people never see this one */}
      <label className={styles.trap} aria-hidden="true">
        Website
        <input tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
      </label>

      {error && (
        <div className={styles.formError} role="alert">
          <p>{error}</p>
          {offline && (
            <p>
              You can still reach us:{" "}
              <a href={mailtoHref}>send it by email</a>
              {whatsappHref && (
                <>
                  {" "}or{" "}
                  <a href={whatsappHref} target="_blank" rel="noopener noreferrer">
                    on WhatsApp
                  </a>
                </>
              )}
              .
            </p>
          )}
        </div>
      )}

      <div className={styles.submitRow}>
        <button type="submit" className="btn btn-accent" disabled={state === "sending"}>
          {state === "sending" ? "Sending…" : "Send message"}
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        </button>
        {whatsappHref && (
          <a className="btn btn-outline" href={whatsappHref} target="_blank" rel="noopener noreferrer">
            Send on WhatsApp
          </a>
        )}
        <p className={styles.hint}>{responseTime}</p>
      </div>
    </form>
  );
}
