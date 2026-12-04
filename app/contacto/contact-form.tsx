"use client";

import { useState, type FormEvent } from "react";
import { ContactConfirmation } from "./confirmation";

const NAME_MAX_LENGTH = 100;

interface FieldErrors {
  name?: string;
  email?: string;
}

type FormState =
  | { kind: "idle" }
  | { kind: "sending" }
  | { kind: "success"; name: string }
  | { kind: "error"; message: string; fields: FieldErrors };

interface ErrorBody {
  error?: unknown;
  fields?: { name?: unknown; email?: unknown };
}

function asText(value: unknown): string | undefined {
  return typeof value === "string" ? value : undefined;
}

export function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [state, setState] = useState<FormState>({ kind: "idle" });

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setState({ kind: "sending" });

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ name, email }),
      });

      if (response.status === 201) {
        setState({ kind: "success", name: name.trim() });
        setName("");
        setEmail("");
        return;
      }

      const body = (await response.json().catch(() => ({}))) as ErrorBody;
      setState({
        kind: "error",
        message: asText(body.error) ?? "No se pudo enviar el formulario.",
        fields: { name: asText(body.fields?.name), email: asText(body.fields?.email) },
      });
    } catch {
      setState({
        kind: "error",
        message: "No se pudo enviar el formulario. Revisa tu conexión e inténtalo de nuevo.",
        fields: {},
      });
    }
  }

  const fields = state.kind === "error" ? state.fields : {};
  const sending = state.kind === "sending";

  return (
    <form onSubmit={handleSubmit}>
      <div>
        <label htmlFor="contact-name">Nombre</label>
        <input
          id="contact-name"
          name="name"
          type="text"
          autoComplete="name"
          required
          maxLength={NAME_MAX_LENGTH}
          value={name}
          onChange={(event) => setName(event.target.value)}
          aria-invalid={fields.name ? true : undefined}
          aria-describedby={fields.name ? "contact-name-error" : undefined}
        />
        {fields.name && <p id="contact-name-error">{fields.name}</p>}
      </div>

      <div>
        <label htmlFor="contact-email">Email</label>
        <input
          id="contact-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          aria-invalid={fields.email ? true : undefined}
          aria-describedby={fields.email ? "contact-email-error" : undefined}
        />
        {fields.email && <p id="contact-email-error">{fields.email}</p>}
      </div>

      <button type="submit" disabled={sending}>
        {sending ? "Enviando…" : "Enviar"}
      </button>

      <div aria-live="polite">
        {state.kind === "success" && <ContactConfirmation name={state.name} />}
        {state.kind === "error" && <p role="alert">{state.message}</p>}
      </div>
    </form>
  );
}
