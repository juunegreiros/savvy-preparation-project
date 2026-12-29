"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { NAVIGATION, PAGES } from "@/lib/onboarding/constants";

const LINKS = [
  { url: PAGES.home, name: NAVIGATION.home },
  { url: PAGES.documents, name: NAVIGATION.documents },
];

/** The links to Home and Document Manager. Only these two pages show them, and they open only after the submit. */
export function AppNavigation() {
  const pathname = usePathname();
  if (!LINKS.some(({ url }) => url === pathname)) return null;

  return (
    <nav aria-label={NAVIGATION.label}>
      <ul className="flex gap-6">
        {LINKS.map(({ url, name }) => (
          <li key={url}>
            <Link
              href={url}
              aria-current={url === pathname ? "page" : undefined}
              className="text-inverse focus-visible:outline-focus rounded-xs text-sm underline-offset-4 hover:underline focus-visible:outline-2 aria-[current=page]:font-medium aria-[current=page]:underline"
            >
              {name}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
