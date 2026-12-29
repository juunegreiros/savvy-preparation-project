/** The space around the pages that open after the submit. Their links are in the bar at the top. */
export default function SubmittedLayout({ children }: LayoutProps<"/">) {
  return (
    <main className="mx-auto flex max-w-[58.25rem] flex-col gap-6 px-4 py-6 md:py-10">
      {children}
    </main>
  );
}
