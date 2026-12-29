"use client";

import { Button } from "@toraline.tech/ui";
import { useState } from "react";

import { ADD_DOCUMENT } from "@/lib/documents/constants";

import { AddDocumentModal } from "./add-document-modal";
import type { AddDocumentOptions } from "./use-add-document";

/** The button that opens the form of a new document. */
export function AddDocument({ onAdded, ...options }: AddDocumentOptions) {
  const [isOpen, setIsOpen] = useState(false);

  function handleAdded(): void {
    setIsOpen(false);
    onAdded();
  }

  return (
    <>
      <Button className="max-sm:w-full" onClick={() => setIsOpen(true)}>
        {ADD_DOCUMENT.open}
      </Button>
      {isOpen && (
        <AddDocumentModal {...options} onAdded={handleAdded} onClose={() => setIsOpen(false)} />
      )}
    </>
  );
}
