import { Suspense } from "react";

import { InitialScreen } from "@/components/onboarding/initial-screen";
import { continueOnboarding } from "@/lib/onboarding/gate";

/** The initial screen, or the step where the advisor stopped. */
export default function Home() {
  return (
    <Suspense>
      <Start />
    </Suspense>
  );
}

async function Start() {
  await continueOnboarding();
  return <InitialScreen />;
}
