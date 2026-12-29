import { MAX_FILE_MEGABYTES } from "./constants";

const BYTES_IN_A_MEGABYTE = 1024 * 1024;
const PDF_MARK = "%PDF-";
/** The mark is not always the first thing in a file. PDF readers accept it anywhere in the first 1024 bytes. */
const PDF_MARK_AREA_IN_BYTES = 1024;

/** Returns the size in megabytes with one decimal, rounded up, so a file over the limit never reads as "4 MB". */
function toMegabytes(bytes: number): number {
  return Math.ceil((bytes / BYTES_IN_A_MEGABYTE) * 10) / 10;
}

/** Writes the size of a file: "2.4 MB". */
export function formatSize(bytes: number): string {
  return `${toMegabytes(bytes)} MB`;
}

function getExtension(fileName: string): string | undefined {
  return /\.([a-z0-9]{1,5})$/i.exec(fileName)?.[1].toUpperCase();
}

function describeWrongType(extension: string | undefined): string {
  if (!extension || extension === "PDF") return "This file is not a PDF. Choose a PDF.";
  return `This file is a ${extension}. Choose a PDF.`;
}

/** Returns the message about a file over the limit, or null. */
export function getSizeProblem({ size }: File): string | null {
  if (size <= MAX_FILE_MEGABYTES * BYTES_IN_A_MEGABYTE) return null;
  return `This file has ${formatSize(size)}. The limit is ${MAX_FILE_MEGABYTES} MB.`;
}

/** Returns what is wrong with a file, or null. The browser and the server use the same rules. */
export async function findFileProblem(file: File): Promise<string | null> {
  const extension = getExtension(file.name);
  if (extension !== "PDF") return describeWrongType(extension);

  const sizeProblem = getSizeProblem(file);
  if (sizeProblem) return sizeProblem;

  // A photo that was renamed to ".pdf" has a PDF name and no PDF content.
  const start = await file.slice(0, PDF_MARK_AREA_IN_BYTES).text();
  return start.includes(PDF_MARK) ? null : describeWrongType(extension);
}
