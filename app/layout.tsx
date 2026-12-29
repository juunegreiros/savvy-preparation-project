import type { Metadata } from "next";

import { AppHeader } from "@/components/app-header";

import { APP_TITLE } from "./constants";
import { caslon, inter } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: APP_TITLE,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} ${caslon.variable}`}>
      <body className="bg-page text-primary font-body">
        <AppHeader />
        {children}
      </body>
    </html>
  );
}
