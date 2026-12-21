// Vehículos publicados en Partner Chile (colaboración). Solo se lee su lista pública; el contacto con el vendedor
// ocurre en la ficha de Partner Chile. No se guardan copias en nuestra base.
import Image from "next/image";

const FUENTE = "https://www.peugeotpartnerchile.cl/api/catalogo/vehiculos";

type VehiculoPartner = {
  id: string;
  title: string;
  year: number | null;
  mileageKm: number | null;
  priceClp: number | null;
  fuel: string | null;
  transmission: string | null;
  region: string | null;
  commune: string | null;
  photoUrl: string | null;
  url: string;
};

const ETIQUETAS: Record<string, string> = { diesel: "Diésel", gasoline: "Bencina", petrol: "Bencina", manual: "Manual", automatic: "Automática", automatica: "Automática" };
const etiqueta = (v: string | null) => (v ? ETIQUETAS[v.toLowerCase()] ?? v : null);

async function cargar(): Promise<VehiculoPartner[]> {
  try {
    const r = await fetch(FUENTE, { next: { revalidate: 600 }, signal: AbortSignal.timeout(4000) });
    if (!r.ok) return [];
    const j = (await r.json()) as { vehicles?: VehiculoPartner[] };
    // Solo enlaces a Partner Chile: nada más sale de esta lista hacia el navegador.
    return (j.vehicles ?? []).filter((v) => typeof v.url === "string" && v.url.startsWith("https://www.peugeotpartnerchile.cl/")).slice(0, 24);
  } catch {
    return []; // sin respuesta: la sección simplemente no se muestra
  }
}

export default async function VehiculosPartnerChile() {
  const vehiculos = await cargar();
  if (vehiculos.length === 0) return null;
  // El catálogo de arriba deja un colchón inferior grande (para la barra de WhatsApp); se compensa para que la sección quede junto a él.
  return (
    <section className="det" style={{ marginTop: -56, paddingTop: 0 }} aria-labelledby="partner-chile-titulo">
      <div className="catalogo-contenido">
        <h2 id="partner-chile-titulo">Publicados en Partner Chile</h2>
        <p className="sub">Vehículos de trabajo de nuestros socios de Partner Chile. Habla directo con el vendedor en su sitio.</p>
        <div className="grid">
          {vehiculos.map((v) => (
            <article className="car" key={v.id}>
              <a href={v.url} target="_blank" rel="noopener" style={{ display: "block" }}>
                {v.photoUrl ? (
                  <Image className="foto" src={v.photoUrl} alt={v.title} width={640} height={480} quality={60} sizes="(max-width: 760px) 100vw, 360px" style={{ objectFit: "cover", width: "100%", height: "auto", display: "block" }} />
                ) : (
                  <div className="foto">Foto próximamente</div>
                )}
              </a>
              <div className="in">
                <h3>{v.title}</h3>
                <span className="tipo-tag">Publicado en Partner Chile</span>
                <p className="dat">
                  {[v.year, v.mileageKm ? v.mileageKm.toLocaleString("es-CL") + " km" : null, etiqueta(v.fuel), etiqueta(v.transmission)].filter(Boolean).join(" · ")}
                </p>
                {(v.commune || v.region) && <p className="ubic">{[v.commune, v.region].filter(Boolean).join(", ")}</p>}
                {v.priceClp ? <p className="precio">{new Intl.NumberFormat("es-CL", { style: "currency", currency: "CLP", maximumFractionDigits: 0 }).format(v.priceClp)}</p> : null}
                <a className="btn fill" href={v.url} target="_blank" rel="noopener">Hablar con el vendedor</a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
