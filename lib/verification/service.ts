import "server-only";

import { after } from "next/server";

import { documentRepository } from "@/lib/documents/repository";
import type { DocumentToCheck } from "@/lib/onboarding/repository";

import { mockProvider } from "./mock";
import type { VerificationProvider } from "./provider";

const provider: VerificationProvider = mockProvider;

/** Checks each document after the answer of the request, so nobody waits for it. A check that fails changes no status. */
export function startChecks(documents: DocumentToCheck[]): void {
  for (const document of documents) {
    after(async () => {
      try {
        await documentRepository.finishCheck(document.id, await provider.check(document));
      } catch (error) {
        console.error(error);
      }
    });
  }
}
