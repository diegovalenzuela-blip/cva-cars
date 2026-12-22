import "./marcas.css";
import Link from "next/link";
import { marcasEnVenta } from "@/lib/ciudades";
import { tiposEnVenta } from "@/lib/tipos-vehiculo";

const VISIBLES = 8;

function lista(marcas: ReturnType<typeof marcasEnVenta>) {
  return (
    <ul>
      {marcas.map((m) => (
        <li key={m.slug}>
          <Link href={"/catalogo/" + m.slug}>{m.nombre} usados</Link>
        </li>
      ))}
    </ul>
  );
}

// Enlaces a las páginas por tipo y por marca, para que Google y los compradores lleguen a ellas.
export default function EnlacesMarcas({ autos }: { autos: { marca: string; tipo?: string | null }[] }) {
  const marcas = marcasEnVenta(autos);
  if (!marcas.length) return null;
  return (
    <nav className="wrap marcas-enlaces" aria-labelledby="marcas-titulo">
      <h2 id="marcas-titulo">Autos usados por tipo y marca</h2>
      <ul className="marcas-tipos">
        {tiposEnVenta(autos).map((t) => (
          <li key={t.slug}>
            <Link href={"/catalogo/" + t.slug}>{t.enlace}</Link>
          </li>
        ))}
      </ul>
      {lista(marcas.slice(0, VISIBLES))}
      {/* El resto queda plegado: sigue en la página para Google sin llenar la pantalla. */}
      {marcas.length > VISIBLES && (
        <details>
          <summary>Ver todas las marcas</summary>
          {lista(marcas.slice(VISIBLES))}
        </details>
      )}
    </nav>
  );
}
