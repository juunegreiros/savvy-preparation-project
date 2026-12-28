import { Inter, Poppins } from "next/font/google";

/** Inter, the body font. The Toraline tokens read it from `--font-inter`. */
export const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

/** Poppins, the heading and button font. The Toraline tokens read it from `--font-poppins`. */
export const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-poppins",
});
