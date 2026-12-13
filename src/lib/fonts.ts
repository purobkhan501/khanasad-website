import {
  Cormorant_Garamond,
  Inter,
  Noto_Sans_Bengali,
  Noto_Serif_Bengali,
  Source_Serif_4,
} from "next/font/google";

export const displayFont = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-display",
  display: "swap",
  fallback: ["Georgia", "Times New Roman", "serif"],
});

export const bodyFont = Source_Serif_4({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-body",
  display: "swap",
  fallback: ["Georgia", "serif"],
});

export const uiFont = Inter({
  subsets: ["latin"],
  variable: "--font-ui",
  display: "swap",
  fallback: ["system-ui", "sans-serif"],
});

export const banglaSerif = Noto_Serif_Bengali({
  subsets: ["bengali", "latin"],
  variable: "--font-bangla-serif",
  display: "swap",
  fallback: ["Vrinda", "Shonar Bangla", "serif"],
});

export const banglaSans = Noto_Sans_Bengali({
  subsets: ["bengali", "latin"],
  variable: "--font-bangla-sans",
  display: "swap",
  fallback: ["Vrinda", "Shonar Bangla", "sans-serif"],
});

export const fontVariables = [
  displayFont.variable,
  bodyFont.variable,
  uiFont.variable,
  banglaSerif.variable,
  banglaSans.variable,
].join(" ");
