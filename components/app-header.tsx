import { APP_NAME } from "@/app/constants";

import { AppNavigation } from "./app-navigation";

/** The bar at the top of every page, with the name of the app. After the submit, it also has the links to the pages. */
export function AppHeader() {
  return (
    <header className="bg-inverse flex items-center gap-8 px-4 py-4 sm:px-10">
      <p className="label-lg text-inverse">{APP_NAME}</p>
      <AppNavigation />
    </header>
  );
}
