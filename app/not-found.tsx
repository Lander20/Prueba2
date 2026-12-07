import Link from "next/link";
import { APP_NAME } from "@/lib/app-info";

// Next serves this page with HTTP 404 for any URL that doesn't match a route.
export default function NotFound() {
  return (
    <main>
      <h1>Página no encontrada</h1>
      <p>La dirección que buscas no existe en {APP_NAME}.</p>
      <p>
        <Link href="/">Volver al inicio</Link>
      </p>
    </main>
  );
}
