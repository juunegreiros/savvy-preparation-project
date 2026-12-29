"use client";

import { Button, ButtonLink, Drawer, StateMessage } from "@toraline.tech/ui";
import dynamic from "next/dynamic";
import { useState } from "react";

import { DOCUMENTS, type FormType } from "@/lib/documents/constants";
import { getFormDownloadUrl } from "@/lib/forms/client";
import { SIGN_DRAWER } from "@/lib/forms/constants";

import { TEXT_ACTION_CLASS } from "./file-links";
import type { PagePosition } from "./pdf-reader";
import { Signature } from "./signature";
import { useForm, useSignForm } from "./use-form";

const PdfReader = dynamic(() => import("./pdf-reader").then((module) => module.PdfReader), {
  ssr: false,
});

type ReaderStatus = "loading" | "ready" | "failed";

type SignDrawerProps = {
  type: FormType;
  onClose: () => void;
};

/** The whole form, and the signature after its last page. Nobody can sign a form that didn't open. */
export function SignDrawer({ type, onClose }: SignDrawerProps) {
  const [readerStatus, setReaderStatus] = useState<ReaderStatus>("loading");
  const [position, setPosition] = useState<PagePosition | null>(null);
  const form = useForm(type);
  const { sign, isSigning, nameProblem, problem, hasFormChanged } = useSignForm(type, {
    onSigned: onClose,
    onFormChanged: openAgain,
  });

  function openAgain(): void {
    setReaderStatus("loading");
    setPosition(null);
    form.refetch();
  }

  const hasFailed = !form.isFetching && (form.isError || readerStatus === "failed");
  const isReady = !form.isFetching && !form.isError && readerStatus === "ready";
  const isAtTheEnd = position?.page === position?.pageCount;

  return (
    <Drawer
      wide
      title={DOCUMENTS[type].name}
      onClose={onClose}
      footer={
        isReady && !isAtTheEnd ? (
          <p className="text-tertiary mr-auto text-sm">{SIGN_DRAWER.hint}</p>
        ) : null
      }
    >
      <div className="flex flex-col gap-4">
        {hasFormChanged && (
          <p role="alert" className="text-error text-sm">
            {SIGN_DRAWER.formChanged}
          </p>
        )}
        {hasFailed && (
          <StateMessage
            kind="error"
            action={<Button onClick={openAgain}>{SIGN_DRAWER.tryAgain}</Button>}
          >
            {SIGN_DRAWER.loadFailed}
          </StateMessage>
        )}
        {!hasFailed && !isReady && (
          <StateMessage kind="loading">{SIGN_DRAWER.loading}</StateMessage>
        )}
        {position && !hasFailed && (
          <div className="bg-surface border-default sticky -top-4 z-10 flex items-center justify-between border-b py-2 md:-top-6">
            <p className="text-tertiary text-sm">{`Page ${position.page} of ${position.pageCount}`}</p>
            <ButtonLink
              variant="ghost"
              size="sm"
              className={TEXT_ACTION_CLASS}
              href={getFormDownloadUrl(type)}
            >
              {SIGN_DRAWER.download}
            </ButtonLink>
          </div>
        )}
        {form.data && !form.isFetching && !hasFailed && (
          <div className="md:bg-muted flex flex-col gap-4 md:rounded-lg md:p-5">
            <PdfReader
              file={form.data.file}
              onReady={() => setReaderStatus("ready")}
              onError={() => setReaderStatus("failed")}
              onPageChange={setPosition}
            />
            {isReady && (
              <Signature
                type={type}
                isSigning={isSigning}
                nameProblem={nameProblem}
                problem={problem}
                onSign={(name) => sign({ name, agreed: true, version: form.data.version })}
                onCancel={onClose}
              />
            )}
          </div>
        )}
      </div>
    </Drawer>
  );
}
