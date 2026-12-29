import { Inter, Libre_Caslon_Text } from "next/font/google";

/** Inter, the font of everything except page titles. The Toraline tokens read it from `--font-inter`. */
export const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

/** Libre Caslon, the font of page titles. `app/theme.css` reads it from `--font-caslon`. */
export const caslon = Libre_Caslon_Text({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-caslon",
});
