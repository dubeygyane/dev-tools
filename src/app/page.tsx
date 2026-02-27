import type { Metadata } from "next";
import ClampCalculatorClient from "./clamp-calculater/ClampCalculatorClient";

export const metadata: Metadata = {
  title: "CSS Clamp Calculator — Fluid Typography Generator",
  description:
    "Free online CSS clamp() calculator for fluid typography. Generate responsive font-size clamp values in px or rem, targeting viewport (vw) or container (cqw) widths. Supports auto-copy and real-time output.",
  keywords: [
    "CSS clamp calculator",
    "fluid typography",
    "responsive font size",
    "clamp() generator",
    "CSS clamp vw",
    "CSS clamp cqw",
    "container query typography",
    "fluid type scale",
    "rem px converter",
    "CSS fluid design",
    "viewport units",
    "font-size clamp",
  ],
  authors: [{ name: "CSS Clamp Calculator" }],
  openGraph: {
    title: "CSS Clamp Calculator — Fluid Typography Generator",
    description:
      "Generate responsive CSS clamp() values instantly. Enter min/max font sizes, viewport range, and get a ready-to-paste clamp() string with support for vw, cqw, px and rem.",
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "CSS Clamp Calculator — Fluid Typography Generator",
    description:
      "Generate responsive CSS clamp() values instantly. Supports vw, cqw, px, rem — auto-copy to clipboard included.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-snippet": -1,
      "max-image-preview": "large",
    },
  },
  alternates: {
    canonical: "/",
  },
};

export default function Home() {
  return <ClampCalculatorClient />;
}
