import "server-only";

import { readFile } from "node:fs/promises";
import path from "node:path";

import fontkit from "@pdf-lib/fontkit";
import { PDFDocument, rgb, type PDFFont, type PDFPage } from "pdf-lib";

import type { FormContent, FormSection } from "./content";

export type Signature = { name: string; signedAt: Date };

type Fonts = { regular: PDFFont; bold: PDFFont };

/** Every measure is in points. A page is US Letter. */
const PAGE = { width: 612, height: 792, margin: 56 } as const;
const VALUE_COLUMN = 200;
const TEXT_WIDTH = PAGE.width - 2 * PAGE.margin;
const SIZE = { title: 20, heading: 13, text: 11, note: 9 } as const;
const LINE_HEIGHT = 1.45;
const DARK = rgb(0.1, 0.1, 0.09);
const GRAY = rgb(0.4, 0.4, 0.38);

const DEMO_NOTE = "Sample for a demo";
const NOT_SIGNED = "Not signed yet";

const FONTS_FOLDER = path.join(process.cwd(), "node_modules/@expo-google-fonts/inter");

const SIGNED_AT_FORMAT = new Intl.DateTimeFormat("en-US", {
  dateStyle: "long",
  timeStyle: "long",
  timeZone: "America/New_York",
});

/** Embeds Inter. The fonts that every PDF reader has can't write names such as “Łukasz” or “Nguyễn”. */
async function embedFonts(pdf: PDFDocument): Promise<Fonts> {
  pdf.registerFontkit(fontkit);
  const [regular, bold] = await Promise.all([
    readFile(path.join(FONTS_FOLDER, "400Regular/Inter_400Regular.ttf")),
    readFile(path.join(FONTS_FOLDER, "600SemiBold/Inter_600SemiBold.ttf")),
  ]);
  // The whole font, not a part of it: with `subset: true`, pdf-lib loses some letters.
  return { regular: await pdf.embedFont(regular), bold: await pdf.embedFont(bold) };
}

/** Cuts a word that is wider than the line. */
function splitWord(word: string, fits: (text: string) => boolean): string[] {
  const parts = [""];
  for (const character of word) {
    const longer = parts[parts.length - 1] + character;
    if (fits(longer)) parts[parts.length - 1] = longer;
    else parts.push(character);
  }
  return parts;
}

function wrapText(text: string, fits: (text: string) => boolean): string[] {
  const words = text.split(/\s+/).flatMap((word) => splitWord(word, fits));
  const lines = [""];
  for (const word of words) {
    const longer = `${lines[lines.length - 1]} ${word}`.trim();
    if (fits(longer)) lines[lines.length - 1] = longer;
    else lines.push(word);
  }
  return lines;
}

type TextStyle = { font: PDFFont; size: number; color?: typeof DARK; x?: number };

/** Writes on a page from the top to the bottom. */
class PageWriter {
  private y = PAGE.height - PAGE.margin;

  constructor(
    private readonly page: PDFPage,
    private readonly fonts: Fonts,
  ) {}

  private addSpace(points: number): void {
    this.y -= points;
  }

  /** Writes a text in as many lines as it needs, and returns where the last one ends. */
  private write(text: string, { font, size, color = DARK, x = PAGE.margin }: TextStyle): number {
    const width = PAGE.width - PAGE.margin - x;
    let y = this.y;
    for (const line of wrapText(text, (part) => font.widthOfTextAtSize(part, size) <= width)) {
      y -= size * LINE_HEIGHT;
      this.page.drawText(line, { x, y, size, font, color });
    }
    return y;
  }

  writeTitle(title: string, subtitle: string): void {
    this.y = this.write(title, { font: this.fonts.bold, size: SIZE.title });
    this.addSpace(4);
    this.y = this.write(subtitle, { font: this.fonts.regular, size: SIZE.text, color: GRAY });
    this.addSpace(16);
  }

  writeRow(label: string, value: string): void {
    const style = { font: this.fonts.regular, size: SIZE.text };
    this.write(label, { ...style, color: GRAY });
    this.y = this.write(value, { ...style, x: VALUE_COLUMN });
    this.addSpace(8);
  }

  writeSection({ title, rows = [], paragraphs = [] }: FormSection): void {
    this.y = this.write(title, { font: this.fonts.bold, size: SIZE.heading });
    this.addSpace(8);
    for (const [label, value] of rows) this.writeRow(label, value);
    for (const paragraph of paragraphs) {
      this.y = this.write(paragraph, { font: this.fonts.regular, size: SIZE.text });
      this.addSpace(8);
    }
    this.addSpace(12);
  }

  writeFooter(pageText: string): void {
    const style = { y: PAGE.margin / 2, size: SIZE.note, font: this.fonts.regular, color: GRAY };
    this.page.drawText(DEMO_NOTE, { ...style, x: PAGE.margin });
    const x = PAGE.margin + TEXT_WIDTH - style.font.widthOfTextAtSize(pageText, style.size);
    this.page.drawText(pageText, { ...style, x });
  }
}

/** Makes the PDF of a form. With a signature, its last page has the name and the date. */
export async function makePdf(content: FormContent, signature?: Signature): Promise<Buffer> {
  const pdf = await PDFDocument.create();
  pdf.setTitle(content.title, { showInWindowTitleBar: true });
  pdf.setLanguage("en-US");
  const fonts = await embedFonts(pdf);

  const writers = content.pages.map((sections, index) => {
    const writer = new PageWriter(pdf.addPage([PAGE.width, PAGE.height]), fonts);
    if (index === 0) writer.writeTitle(content.title, content.subtitle);
    for (const section of sections) writer.writeSection(section);
    writer.writeFooter(`Page ${index + 1} of ${content.pages.length}`);
    return writer;
  });

  const lastPage = writers[writers.length - 1];
  if (signature) {
    lastPage.writeRow("Signed by", signature.name);
    lastPage.writeRow("Signed on", SIGNED_AT_FORMAT.format(signature.signedAt));
  } else {
    lastPage.writeRow("Signature", NOT_SIGNED);
  }
  return Buffer.from(await pdf.save());
}
