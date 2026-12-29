import { APP_NAME } from "@/app/constants";

/** The bar at the top of every page, with the name of the app. */
export function AppHeader() {
  return (
    <header className="bg-inverse px-4 py-4 sm:px-10">
      <p className="label-lg text-inverse">{APP_NAME}</p>
    </header>
  );
}
