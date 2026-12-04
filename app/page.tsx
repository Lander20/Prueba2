import Link from "next/link";
import { APP_NAME, APP_VERSION } from "@/lib/app-info";

export default function HomePage() {
  return (
    <main>
      <h1>{APP_NAME}</h1>
      <p>Gestiona las tareas de tu equipo en un solo lugar.</p>
      <p>Versión {APP_VERSION}</p>
      <p>
        <Link href="/contacto">Contacto</Link>
      </p>
    </main>
  );
}
