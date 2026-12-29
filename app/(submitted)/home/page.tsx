import { Suspense } from "react";

import { HomeScreen, HomeSkeleton } from "@/components/home/home-screen";
import { PAGES } from "@/lib/onboarding/constants";
import { openPage } from "@/lib/onboarding/gate";

/** Home: where the onboarding is after the submit. */
export default function HomePage() {
  return (
    <Suspense fallback={<HomeSkeleton />}>
      <SavedHome />
    </Suspense>
  );
}

async function SavedHome() {
  return <HomeScreen initialState={await openPage(PAGES.home)} />;
}
