import { Suspense } from "react";

import { InitialScreen } from "@/components/onboarding/initial-screen";
import { PAGES } from "@/lib/onboarding/constants";
import { openPage } from "@/lib/onboarding/gate";

/** The initial screen. With an onboarding, it opens the step where the advisor stopped, or Home. */
export default function Home() {
  return (
    <Suspense>
      <Start />
    </Suspense>
  );
}

async function Start() {
  await openPage(PAGES.start);
  return <InitialScreen />;
}
