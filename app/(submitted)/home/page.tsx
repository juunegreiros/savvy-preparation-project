import { Suspense } from "react";

import { HomeScreen, HomeSkeleton } from "@/components/home/home-screen";
import { PAGES } from "@/lib/onboarding/constants";
import { openPage } from "@/lib/onboarding/gate";

/** Home: where the onboarding is after the submit. */
export default function HomePage() {
  return (
    <div className="mx-auto flex max-w-225 flex-col gap-6">
      <Suspense fallback={<HomeSkeleton />}>
        <SavedHome />
      </Suspense>
    </div>
  );
}

async function SavedHome() {
  return <HomeScreen initialState={await openPage(PAGES.home)} />;
}
