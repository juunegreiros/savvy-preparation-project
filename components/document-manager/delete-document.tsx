"use client";

import { DeleteOverlay } from "@toraline.tech/ui";
import { useMutation } from "@tanstack/react-query";

import { useHideDeletedDocument } from "@/components/onboarding/use-onboarding";
import { deleteDocument } from "@/lib/documents/client";
import { DELETE_DOCUMENT } from "@/lib/documents/constants";
import type { DocumentState } from "@/lib/documents/types";

type DeleteDocumentProps = {
  document: Pick<DocumentState, "key" | "name">;
  onClose: () => void;
};

/** Asks before it deletes a document. When that fails, it stays open and says so. */
export function DeleteDocument({ document: { key, name }, onClose }: DeleteDocumentProps) {
  const { mutate, isPending, isError } = useMutation({
    mutationFn: () => deleteDocument(key),
    onSuccess: useHideDeletedDocument(key),
  });

  return (
    <DeleteOverlay
      title={DELETE_DOCUMENT.getTitle(name)}
      cancelLabel={DELETE_DOCUMENT.cancel}
      deleteLabel={DELETE_DOCUMENT.label}
      closeLabel={DELETE_DOCUMENT.close}
      pending={isPending}
      error={isError ? DELETE_DOCUMENT.failed : undefined}
      onDelete={() => mutate()}
      onClose={onClose}
    >
      {DELETE_DOCUMENT.description}
    </DeleteOverlay>
  );
}
