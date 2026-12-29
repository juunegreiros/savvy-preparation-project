import { Suspense } from "react";

import { NAVIGATION, PAGES } from "@/lib/onboarding/constants";
import { openPage } from "@/lib/onboarding/gate";

/** The documents after the submit. */
export default function DocumentsPage() {
  return (
    <>
      <h1 className="page-title">{NAVIGATION.documents}</h1>
      <Suspense>
        <Gate />
      </Suspense>
    </>
  );
}

async function Gate() {
  await openPage(PAGES.documents);
  return null;
}
