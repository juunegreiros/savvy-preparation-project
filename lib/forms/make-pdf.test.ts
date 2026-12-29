import { expect, it } from "vitest";

import type { OnboardingDetails } from "@/lib/onboarding/types";
import { COMPLETE_DETAILS } from "@/testing/onboarding";
import { readPdfText } from "@/testing/read-pdf-text";

import { getFormContent } from "./content";
import { makePdf, type Signature } from "./make-pdf";

async function readFormU4(
  change: Partial<OnboardingDetails> = {},
  signature?: Signature,
): Promise<string[]> {
  const content = getFormContent("form_u4", { ...COMPLETE_DETAILS, ...change });
  return readPdfText(await makePdf(content, signature));
}

it("has the details of its own advisor", async () => {
  const [ana] = await readFormU4();
  const [lukasz] = await readFormU4({
    legalName: "Łukasz Nguyễn",
    dateOfBirth: "1985-11-02",
    crdNumber: null,
    outsideActivities: null,
  });

  const anaDetails = ["Ana Souza", "05/20/1990", "1234567", "Teaches a weekend class"];
  for (const detail of [...anaDetails, "12 Main Street, New York, NY 10001"]) {
    expect(ana).toContain(detail);
  }
  for (const detail of ["Łukasz Nguyễn", "11/02/1985", "None yet"]) {
    expect(lukasz).toContain(detail);
  }
  for (const detail of anaDetails) expect(lukasz).not.toContain(detail);
});

it("says on every page that it is a sample, and has the signature only on the last one", async () => {
  const signature = { name: "Ana Souza", signedAt: new Date("2026-12-29T02:14:00Z") };
  const pages = await readFormU4({}, signature);

  expect(pages).toHaveLength(3);
  for (const [index, page] of pages.entries()) {
    expect(page).toContain("Sample for a demo");
    expect(page).toContain(`Page ${index + 1} of 3`);
    expect(page.includes("Signed by")).toBe(index === 2);
  }
  expect(pages[2]).toContain("Ana Souza");
  expect(pages[2]).toContain("December 28, 2026");
});

it("has the custodian and the previous firm in the custodian package", async () => {
  const readPackage = async (custodian: OnboardingDetails["custodian"]) => {
    const content = getFormContent("custodian_package", { ...COMPLETE_DETAILS, custodian });
    return (await readPdfText(await makePdf(content))).join(" ");
  };

  const schwab = await readPackage("schwab");
  expect(schwab).toContain("Custodian Schwab");
  expect(schwab).toContain("Previous firm Example Wealth");
  expect(schwab).not.toContain("Fidelity");
  expect(await readPackage("fidelity")).toContain("Custodian Fidelity");
});
