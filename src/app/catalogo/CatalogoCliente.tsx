"use client";

import Link from "next/link";
import "@/components/cta-consigna.css";
import Aparece from "@/components/Aparece";
import CompartirAuto from "@/components/CompartirAuto";
import PrecioOferta, { CintaOferta } from "@/components/PrecioOferta";
import { enOferta } from "@/lib/oferta";
import { useEffect, useMemo, useState } from "react";
import { wa } from "@/lib/datos";
import { waAuto } from "@/lib/wa-auto";
import { imgSrc, imgSrcSet } from "@/lib/img";
import { PRESUPUESTOS } from "@/lib/presupuestos";

type Auto = {
  id: string;
  codigo: string;
  marca: string;
  modelo: string;
  anio: number;
  km: number | null;
  precio: number;
  precio_antes?: number | null;
  estado: string;
  fotos: string[];
  ubicacion: string | null;
  tipo: string | null;
  acepta_parte_pago?: boolean;
  precio_negociable?: boolean;
};

const plata = (n: number) => "$" + n.toLocaleString("es-CL");
const POCOS = 8;

function numero(t: string): number | null {
  const n = Number(t.replace(/\D/g, ""));
  return t.trim() && n > 0 ? n : null;
}

export default function CatalogoCliente({
  autosInicial,
  titulo = "Catálogo de autos en Chillán",
  bajada,
  esOfertas = false,
  filtrosAvanzados = false,
  textoVacio = "Pronto publicaremos nuevos autos.",
}: {
  autosInicial: Auto[];
  titulo?: string;
  bajada?: string;
  esOfertas?: boolean;
  filtrosAvanzados?: boolean;
  textoVacio?: string;
}) {
  const autos = autosInicial;
  const cargando = false;
  const [q, setQ] = useState("");
  const [marca, setMarca] = useState("");
  const [modelo, setModelo] = useState("");
  const [anioDesde, setAnioDesde] = useState("");
  const [kmHasta, setKmHasta] = useState("");
  const [ubic, setUbic] = useState("");
  const [tipo, setTipo] = useState("");
  const [min, setMin] = useState("");
  const [max, setMax] = useState("");
  const [partePago, setPartePago] = useState(false);
  const [negociable, setNegociable] = useState(false);
  const [orden, setOrden] = useState("recientes");
  // En el teléfono los filtros van plegados para que los autos se vean de inmediato.
  const [verFiltros, setVerFiltros] = useState(false);

  // El buscador de la portada llega con ?tipo=SUV&max=10000000.
  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    const t = p.get("tipo") ?? "";
    const m = (p.get("max") ?? "").replace(/\D/g, "");
    /* eslint-disable react-hooks/set-state-in-effect -- filtros iniciales desde la dirección */
    if (t) setTipo(t);
    if (m) setMax(m);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  const marcas = useMemo(
    () => Array.from(new Set(autos.map((a) => a.marca))).sort(),
    [autos]
  );
  const modelos = useMemo(
    () => Array.from(new Set(autos.filter((a) => !marca || a.marca === marca).map((a) => a.modelo))).sort(),
    [autos, marca]
  );
  const anios = useMemo(
    () => Array.from(new Set(autos.map((a) => a.anio).filter((n) => n > 0))).sort((a, b) => b - a),
    [autos]
  );
  const ubicaciones = useMemo(
    () => Array.from(new Set(autos.map((a) => a.ubicacion ?? "").filter(Boolean))).sort(),
    [autos]
  );
  const tipos = useMemo(
    () => Array.from(new Set(autos.map((a) => a.tipo ?? "").filter(Boolean))).sort(),
    [autos]
  );
  const rango = useMemo(() => {
    if (!autos.length) return null;
    const p = autos.map((a) => a.precio);
    return { menor: Math.min(...p), mayor: Math.max(...p) };
  }, [autos]);

  const desde = numero(min);
  const hasta = numero(max);
  const kmMax = numero(kmHasta);

  const lista = useMemo(() => {
    const t = q.trim().toLowerCase();
    let r = autos.filter(
      (a) =>
        (!marca || a.marca === marca) &&
        (!modelo || a.modelo === modelo) &&
        (!anioDesde || a.anio >= Number(anioDesde)) &&
        (kmMax === null || (a.km !== null && a.km <= kmMax)) &&
        (!ubic || (a.ubicacion ?? "") === ubic) &&
        (!tipo || (a.tipo ?? "") === tipo) &&
        (desde === null || a.precio >= desde) &&
        (hasta === null || a.precio <= hasta) &&
        (!partePago || a.acepta_parte_pago === true) &&
        (!negociable || a.precio_negociable === true) &&
        (!t ||
          (a.marca + " " + a.modelo + " " + a.anio + " " + a.codigo + " " + (a.ubicacion ?? "") + " " + (a.tipo ?? ""))
            .toLowerCase()
            .includes(t))
    );
    // Por defecto, los autos con precio rebajado van primero (el orden entre ellos se mantiene).
    if (orden === "recientes") r = [...r].sort((a, b) => Number(enOferta(b)) - Number(enOferta(a)));
    if (orden === "precio_asc") r = [...r].sort((a, b) => a.precio - b.precio);
    if (orden === "precio_desc") r = [...r].sort((a, b) => b.precio - a.precio);
    if (orden === "anio_desc") r = [...r].sort((a, b) => b.anio - a.anio);
    return r;
  }, [autos, q, marca, modelo, anioDesde, kmMax, ubic, tipo, desde, hasta, partePago, negociable, orden]);

  const hayFiltros = Boolean(q || marca || modelo || anioDesde || kmHasta || ubic || tipo || min || max || partePago || negociable);
  const plegados = [ubic, marca, modelo, anioDesde, kmHasta, min, max, partePago ? "pago" : "", negociable ? "negociable" : "", orden !== "recientes" ? orden : ""].filter(Boolean).length;

  function limpiar() {
    setQ("");
    setMarca("");
    setModelo("");
    setAnioDesde("");
    setKmHasta("");
    setUbic("");
    setTipo("");
    setMin("");
    setMax("");
    setPartePago(false);
    setNegociable(false);
    setOrden("recientes");
  }

  return (
    <main className="det catalogo-fondo">
      {/* Fondo liso: sin foto detrás para que los autos resalten. */}
      <div className="catalogo-contenido">
      <h1>{titulo}</h1>
      {bajada && <p className="sub catalogo-bajada">{bajada}</p>}
      {!esOfertas && autos.some(enOferta) && (
        <Link className="of-enlace" href="/ofertas">Ver los autos en oferta →</Link>
      )}
      <p className="sub">
        {rango
          ? "Precios desde " + plata(rango.menor) + " hasta " + plata(rango.mayor)
          : cargando
          ? "Cargando..."
          : ""}
      </p>

      {autos.length === 0 && (
        <div className="catalogo-vacio">
          <p>{textoVacio}</p>
          <a className="btn fill" href={wa("Hola, quiero consultar qué " + titulo.toLowerCase() + " tienen disponibles.")}>
            Consultar por WhatsApp
          </a>
        </div>
      )}

      {autos.length > 0 && tipos.length > 1 && (
        <div className="chips" role="group" aria-label="Tipo de vehículo">
          <button type="button" className={"chip" + (tipo === "" ? " on" : "")} aria-pressed={tipo === ""} onClick={() => setTipo("")}>
            Todos
          </button>
          {tipos.map((t) => (
            <button type="button" key={t} className={"chip" + (tipo === t ? " on" : "")} aria-pressed={tipo === t} onClick={() => setTipo(t)}>
              {t}
            </button>
          ))}
        </div>
      )}

      {autos.length > POCOS && (
        <div className="chips" role="group" aria-label="Presupuesto">
          {PRESUPUESTOS.map((p) => {
            const activo = min === p.min && max === p.max;
            return (
              <button
                type="button"
                key={p.nombre}
                className={"chip" + (activo ? " on" : "")}
                aria-pressed={activo}
                onClick={() => {
                  setMin(activo ? "" : p.min);
                  setMax(activo ? "" : p.max);
                }}
              >
                {p.nombre}
              </button>
            );
          })}
        </div>
      )}

      {/* Con pocos vehículos bastan los botones por tipo: los filtros solo estorban. */}
      {autos.length > POCOS && <div className={"filtros2" + (verFiltros ? " abiertos" : "")}>
        <input
          className="f-buscar"
          type="search"
          placeholder="Buscar por marca, modelo, año, código o ubicación"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          aria-label="Buscar"
        />
        <button
          type="button"
          className="btn f-toggle"
          aria-expanded={verFiltros}
          onClick={() => setVerFiltros((v) => !v)}
        >
          {verFiltros ? "Ocultar filtros" : "Más filtros" + (plegados ? " (" + plegados + ")" : "")}
        </button>
        <select value={ubic} onChange={(e) => setUbic(e.target.value)} aria-label="Ubicación">
          <option value="">Todas las ubicaciones</option>
          {ubicaciones.map((u) => (
            <option key={u} value={u}>{u}</option>
          ))}
        </select>
        <select
          value={marca}
          onChange={(e) => {
            setMarca(e.target.value);
            setModelo("");
          }}
          aria-label="Marca"
        >
          <option value="">Todas las marcas</option>
          {marcas.map((m) => (
            <option key={m} value={m}>{m}</option>
          ))}
        </select>
        {filtrosAvanzados && (
          <>
            <select value={modelo} onChange={(e) => setModelo(e.target.value)} aria-label="Modelo">
              <option value="">Todos los modelos</option>
              {modelos.map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
            <select value={anioDesde} onChange={(e) => setAnioDesde(e.target.value)} aria-label="Año desde">
              <option value="">Cualquier año</option>
              {anios.map((a) => (
                <option key={a} value={a}>Desde {a}</option>
              ))}
            </select>
            <input
              type="text"
              inputMode="numeric"
              placeholder="Kilometraje hasta"
              value={kmHasta}
              onChange={(e) => setKmHasta(e.target.value)}
              aria-label="Kilometraje hasta"
            />
          </>
        )}
        <input
          type="text"
          inputMode="numeric"
          placeholder={rango ? "Precio desde (" + plata(rango.menor) + ")" : "Precio desde"}
          value={min}
          onChange={(e) => setMin(e.target.value)}
          aria-label="Precio desde"
        />
        <input
          type="text"
          inputMode="numeric"
          placeholder={rango ? "Precio hasta (" + plata(rango.mayor) + ")" : "Precio hasta"}
          value={max}
          onChange={(e) => setMax(e.target.value)}
          aria-label="Precio hasta"
        />
        <label className="f-check">
          <input type="checkbox" checked={partePago} onChange={(e) => setPartePago(e.target.checked)} />
          Acepta parte de pago
        </label>
        <label className="f-check">
          <input type="checkbox" checked={negociable} onChange={(e) => setNegociable(e.target.checked)} />
          Precio negociable
        </label>
        <select value={orden} onChange={(e) => setOrden(e.target.value)} aria-label="Ordenar">
          <option value="recientes">Más recientes</option>
          <option value="precio_asc">Precio: menor a mayor</option>
          <option value="precio_desc">Precio: mayor a menor</option>
          <option value="anio_desc">Año: más nuevos</option>
        </select>
      </div>}

      {hayFiltros && (
        <div className="filtros-pie">
          <button type="button" className="btn" onClick={limpiar}>Limpiar filtros</button>
        </div>
      )}

      <div className="grid">
        {lista.map((x, i) => (
          <Aparece key={x.id} retraso={(i % 4) * 45} className={i === 0 ? "in" : ""}>
            <article className="car">
            <Link href={"/autos/" + x.codigo} style={{ display: "block" }}>
              <span className="vit-brillo" aria-hidden="true" />
              {x.fotos && x.fotos[0] ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  className="foto"
                  src={imgSrc(x.fotos[0], 640, 60)}
                  srcSet={imgSrcSet(x.fotos[0], 60)}
                  sizes="(max-width: 760px) 100vw, 360px"
                  alt={x.marca + " " + x.modelo}
                  loading={i === 0 ? "eager" : "lazy"}
                  fetchPriority={i === 0 ? "high" : "auto"}
                  decoding="async"
                  style={{ objectFit: "cover", width: "100%", display: "block" }}
                />
              ) : (
                <div className="foto">Foto próximamente</div>
              )}
            </Link>
            <CintaOferta auto={x} />
            <CompartirAuto codigo={x.codigo} titulo={x.marca + " " + x.modelo + " " + x.anio} />
            <div className="in">
              <h3><Link href={"/autos/" + x.codigo}>{x.marca} {x.modelo}</Link></h3>
              {x.tipo && <span className="tipo-tag">{x.tipo}</span>}
              <p className="dat">
                {x.anio} · {x.km ? x.km.toLocaleString("es-CL") + " km" : "km por confirmar"} · <span className="ref">Ref {x.codigo}</span>
                {x.estado === "reservado" ? " · RESERVADO" : ""}
              </p>
              {x.ubicacion && (
                <p className="ubic">
                  <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 0 1 0-5 2.5 2.5 0 0 1 0 5z" /></svg>
                  {x.ubicacion}
                </p>
              )}
              <PrecioOferta auto={x} />
              <Link className="btn" href={"/autos/" + x.codigo}>Ver fotos y detalles</Link>
              <a
                className="btn btn-wsp"
                href={waAuto("Hola, me interesa el " + x.marca + " " + x.modelo + " " + x.anio + " (Ref " + x.codigo + ")", x.codigo)}
              >
                Consultar por WhatsApp
              </a>
            </div>
            </article>
          </Aparece>
        ))}
      </div>
      {!cargando && autos.length > 0 && lista.length === 0 && (
        <p className="sub">No encontramos autos con esos filtros. Prueba ampliando el rango de precio o la ubicación.</p>
      )}
      {!cargando && autos.length > 0 && (
        <aside className="cta-consigna">
          <div>
            <strong>¿Tienes un auto para vender?</strong>
            <span>Lo publicamos, atendemos a los interesados y coordinamos las visitas.</span>
          </div>
          <Link className="btn fill" href="/consignacion">Conocer la consignación</Link>
        </aside>
      )}
      </div>
    </main>
  );
}