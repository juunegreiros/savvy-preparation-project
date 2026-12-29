import type { DocumentFile } from "./repository";

/** Writes a file name for a header, which accepts only plain letters: every other one is encoded. */
function encodeFileName(fileName: string): string {
  return encodeURIComponent(fileName.toWellFormed()).replace(
    /['()*]/g,
    (character) => `%${character.charCodeAt(0).toString(16).toUpperCase()}`,
  );
}

/** Answers a PDF, to show in the browser or to save. It is personal, so nothing on the way keeps a copy. */
export function createPdfResponse(
  { file, fileName }: DocumentFile,
  disposition: "inline" | "attachment",
): Response {
  return new Response(new Uint8Array(file), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `${disposition}; filename*=UTF-8''${encodeFileName(fileName)}`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
