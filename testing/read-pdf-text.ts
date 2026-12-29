import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";

/** Returns the text of each page of a PDF. */
export async function readPdfText(file: Uint8Array): Promise<string[]> {
  const pdf = await getDocument({ data: new Uint8Array(file) }).promise;
  const readPage = async (_item: unknown, index: number) => {
    const page = await pdf.getPage(index + 1);
    const { items } = await page.getTextContent();
    return items
      .map((item) => ("str" in item ? item.str : ""))
      .join(" ")
      .replace(/\s+/g, " ");
  };
  return Promise.all(Array.from({ length: pdf.numPages }, readPage));
}
