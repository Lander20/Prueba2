import type { Metadata } from "next";
import { APP_NAME } from "@/lib/app-info";
import { ContactForm } from "./contact-form";

export const metadata: Metadata = {
  title: `Contacto | ${APP_NAME}`,
};

export default function ContactPage() {
  return (
    <main>
      <h1>Contacto</h1>
      <p>Déjanos tu nombre y tu email y el equipo te escribirá.</p>
      <ContactForm />
    </main>
  );
}
