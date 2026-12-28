import type { Metadata } from "next";

import { APP_TITLE } from "./constants";
import { inter, poppins } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: APP_TITLE,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} ${poppins.variable}`}>
      <body className="bg-page text-primary font-body">{children}</body>
    </html>
  );
}
