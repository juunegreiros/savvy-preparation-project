/** The space around the pages that open after the submit. Each page has its own width. Their links are in the bar at the top. */
export default function SubmittedLayout({ children }: LayoutProps<"/">) {
  return <main className="px-4 py-6 md:py-10">{children}</main>;
}
