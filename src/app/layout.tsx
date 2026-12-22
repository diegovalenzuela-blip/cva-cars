import type { Metadata } from "next";
import Script from "next/script";
import { Oswald, Archivo } from "next/font/google";
import "./globals.css";
import Menu from "@/components/Menu";
import WhatsAppFlotante from "@/components/WhatsAppFlotante";
import InstagramFlotante from "@/components/InstagramFlotante";
import TikTokFlotante from "@/components/TikTokFlotante";
import { JsonLd, automotora } from "@/lib/seo";
import Suscripcion from "@/components/Suscripcion";
import PiePagina from "@/components/PiePagina";
import PixelMeta from "@/components/PixelMeta";

const oswald = Oswald({ subsets: ["latin"], weight: ["500", "700"], display: "swap", variable: "--f-titulo" });
const archivo = Archivo({ subsets: ["latin"], weight: ["400", "600"], display: "swap", variable: "--f-texto" });

// Título y descripción con lo que la gente busca en Google: "autos usados Chillán",
// "camionetas en venta Ñuble", "consignación de autos".
// Google Analytics 4 (gtag.js). Se carga una sola vez para todo el sitio, después
// de que la página ya es interactiva, para no hacerla más lenta. Las visitas al
// cambiar de página sin recargar las registra GA4 solo ("Medición mejorada").
const GA_ID = "G-HJNYPKHK2D";
// Píxel de Meta (cuenta publicitaria de Chillán Vende Autos). Los eventos los envía PixelMeta.
const PIXEL_ID = "1658146112730849";

const TITULO = "Autos y camionetas usados en Chillán | Chillán Vende Autos";
const DESCRIPCION =
  "Autos y camionetas usados en Chillán y Ñuble: fotos reales, precio claro y mantenciones informadas. Compramos, vendemos, recibimos tu auto en parte de pago o en consignación, con financiamiento en autos 2014 en adelante. Escríbenos por WhatsApp.";

export const metadata: Metadata = {
  title: TITULO,
  description: DESCRIPCION,
  keywords: [
    "autos usados Chillán",
    "camionetas usadas Chillán",
    "venta de autos Ñuble",
    "automotora Chillán",
    "consignación de autos Chillán",
    "autos en venta Chillán",
    "autos usados Ñuble",
    "camionetas usadas Ñuble",
    "compra de autos usados Chillán",
    "vender mi auto en Chillán",
    "auto en parte de pago Chillán",
    "consignar auto Chillán",
    "vehículos de trabajo Chillán",
    "revisión técnica Chillán",
    "autos usados baratos Chillán",
    "financiamiento autos usados Chillán",
    "Chillán Vende Autos",
  ],
  metadataBase: new URL("https://www.chillanvendeautos.cl"),
  robots: { index: true, follow: true },
  // Prueba de que la página es nuestra para Google Search Console. No borrar:
  // si se quita, Google deja de mostrar los datos de búsqueda.
  verification: { google: "Y2aGTzYc-mFUFdYR9PudKnKCHzFyjKwM61uC8G8fKbA" },
  // Vista previa al compartir el link por WhatsApp, Facebook, etc.
  openGraph: {
    title: TITULO,
    description: DESCRIPCION,
    url: "/",
    siteName: "Chillán Vende Autos",
    locale: "es_CL",
    type: "website",
    images: [{ url: "/logo.jpg", width: 1024, height: 1024, alt: "Chillán Vende Autos" }],
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es" className={oswald.variable + " " + archivo.variable}>
      <body>
        <JsonLd datos={automotora} />
        <Menu />
        {children}
        <PiePagina />
        <InstagramFlotante />
        <TikTokFlotante />
        <WhatsAppFlotante />
        <Suscripcion />
        {/* Solo en la web publicada: las pruebas en el computador no deben contar como visitas. */}
        {process.env.NODE_ENV === "production" && (
          <>
            <Script src={"https://www.googletagmanager.com/gtag/js?id=" + GA_ID} strategy="afterInteractive" />
            <Script id="ga4" strategy="afterInteractive">
              {`window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    window['ga-disable-${GA_ID}']=location.pathname.indexOf('/admin')===0;
    gtag('js', new Date());
    gtag('config', '${GA_ID}');`}
            </Script>
            <Script id="meta-pixel" strategy="afterInteractive">
              {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
    fbq('init', '${PIXEL_ID}');`}
            </Script>
          </>
        )}
        <PixelMeta />
      </body>
    </html>
  );
}
