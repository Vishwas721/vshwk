/**
 * Typefaces for the per-project case-study designs.
 * Self-hosted by next/font; `preload: false` so a page only downloads the
 * faces its design actually renders.
 */
import {
  Newsreader,
  IBM_Plex_Mono,
  VT323,
  JetBrains_Mono,
  Archivo_Black,
  Archivo,
  Noto_Sans_Kannada,
  Big_Shoulders,
  Instrument_Serif,
  Hanken_Grotesk,
  Special_Elite,
  Courier_Prime,
  Geist,
  Geist_Mono,
  Inter_Tight,
  UnifrakturMaguntia,
  Playfair_Display,
  Libre_Caslon_Text,
  Fraunces,
  Caveat,
  Tiro_Devanagari_Hindi,
  Crimson_Pro,
  Kalam,
  Syne,
} from "next/font/google";

export const newsreader = Newsreader({ display: "swap", preload: false, subsets: ["latin"], style: ["normal", "italic"], variable: "--f-newsreader" });
export const plexMono = IBM_Plex_Mono({ display: "swap", preload: false, subsets: ["latin"], weight: ["400", "500", "600"], variable: "--f-plex-mono" });
export const vt323 = VT323({ display: "swap", preload: false, subsets: ["latin"], weight: "400", variable: "--f-vt323" });
export const jetbrains = JetBrains_Mono({ display: "swap", preload: false, subsets: ["latin"], variable: "--f-jetbrains" });
export const archivoBlack = Archivo_Black({ display: "swap", preload: false, subsets: ["latin"], weight: "400", variable: "--f-archivo-black" });
export const archivo = Archivo({ display: "swap", preload: false, subsets: ["latin"], axes: ["wdth"], variable: "--f-archivo" });
export const kannada = Noto_Sans_Kannada({ display: "swap", preload: false, subsets: ["kannada"], weight: ["700", "900"], variable: "--f-kannada" });
export const bigShoulders = Big_Shoulders({ display: "swap", preload: false, subsets: ["latin"], variable: "--f-big-shoulders" });
export const instrumentSerif = Instrument_Serif({ display: "swap", preload: false, subsets: ["latin"], weight: "400", style: ["normal", "italic"], variable: "--f-instrument" });
export const hanken = Hanken_Grotesk({ display: "swap", preload: false, subsets: ["latin"], variable: "--f-hanken" });
export const specialElite = Special_Elite({ display: "swap", preload: false, subsets: ["latin"], weight: "400", variable: "--f-special-elite" });
export const courierPrime = Courier_Prime({ display: "swap", preload: false, subsets: ["latin"], weight: ["400", "700"], variable: "--f-courier" });
export const geist = Geist({ display: "swap", preload: false, subsets: ["latin"], variable: "--f-geist" });
export const geistMono = Geist_Mono({ display: "swap", preload: false, subsets: ["latin"], variable: "--f-geist-mono" });
export const interTight = Inter_Tight({ display: "swap", preload: false, subsets: ["latin"], variable: "--f-inter-tight" });
export const fraktur = UnifrakturMaguntia({ display: "swap", preload: false, subsets: ["latin"], weight: "400", variable: "--f-fraktur" });
export const playfair = Playfair_Display({ display: "swap", preload: false, subsets: ["latin"], style: ["normal", "italic"], variable: "--f-playfair" });
export const caslon = Libre_Caslon_Text({ display: "swap", preload: false, subsets: ["latin"], weight: ["400", "700"], style: ["normal", "italic"], variable: "--f-caslon" });
export const fraunces = Fraunces({ display: "swap", preload: false, subsets: ["latin"], style: ["normal", "italic"], axes: ["SOFT", "WONK", "opsz"], variable: "--f-fraunces" });
export const caveat = Caveat({ display: "swap", preload: false, subsets: ["latin"], variable: "--f-caveat" });
export const tiroDeva = Tiro_Devanagari_Hindi({ display: "swap", preload: false, subsets: ["devanagari"], weight: "400", variable: "--f-tiro-deva" });
export const crimson = Crimson_Pro({ display: "swap", preload: false, subsets: ["latin"], style: ["normal", "italic"], variable: "--f-crimson" });
export const kalam = Kalam({ display: "swap", preload: false, subsets: ["latin"], weight: ["400", "700"], variable: "--f-kalam" });

export const syne = Syne({ display: "swap", preload: false, subsets: ["latin"], variable: "--f-syne" });

/** Join font variable classes for a design root */
export const fontVars = (...fonts: { variable: string }[]) => fonts.map((f) => f.variable).join(" ");
