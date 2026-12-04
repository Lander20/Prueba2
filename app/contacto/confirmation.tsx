interface ContactConfirmationProps {
  name: string;
}

// Rendered as JSX text: React escapes it, so a name with HTML is shown and never executed.
export function ContactConfirmation({ name }: ContactConfirmationProps) {
  return <p role="status">¡Gracias, {name}! Te escribiremos pronto.</p>;
}
