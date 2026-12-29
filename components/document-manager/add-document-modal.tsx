"use client";

import { Button, Field, Modal, Select, TextInput } from "@toraline.tech/ui";

import { FileButton } from "@/components/documents/file-button";
import { ADD_DOCUMENT, ADDABLE_TYPES, DOCUMENTS, UPLOAD } from "@/lib/documents/constants";
import { formatSize } from "@/lib/documents/upload";

import { DropZone } from "./drop-area";
import { RemoveButton } from "./file-actions";
import { FileBox } from "./file-line";
import { useAddDocument, type AddDocumentOptions } from "./use-add-document";

const TYPE_OPTIONS = [
  { value: "", label: ADD_DOCUMENT.chooseType },
  ...ADDABLE_TYPES.map((type) => ({ value: type, label: DOCUMENTS[type].name })),
];

/** The form of a new document: its type, its name when the type has none, and its file. */
export function AddDocumentModal({
  onClose,
  ...options
}: AddDocumentOptions & { onClose: () => void }) {
  const { formRef, file, errors, hasName, getFieldProps, chooseFile, removeFile, submit } =
    useAddDocument(options);

  return (
    <Modal
      title={ADD_DOCUMENT.title}
      onClose={onClose}
      // The design has one card of 480 pixels, with no line under the title.
      className="md:max-w-120! [&>[data-slot=body]]:pt-1! [&>[data-slot=header]]:border-b-0"
    >
      <form
        ref={formRef}
        noValidate
        className="flex flex-col gap-5"
        onSubmit={(event) => {
          event.preventDefault();
          submit();
        }}
      >
        <Field label={ADD_DOCUMENT.type} error={errors.type}>
          <Select options={TYPE_OPTIONS} {...getFieldProps("type")} />
        </Field>
        {hasName && (
          <Field label={ADD_DOCUMENT.name} error={errors.name}>
            <TextInput autoComplete="off" {...getFieldProps("name")} />
          </Field>
        )}
        <div className="flex flex-col gap-1.5">
          {file ? (
            <FileBox
              fileName={file.name}
              text={formatSize(file.size)}
              actions={<RemoveButton fileName={file.name} refusal={null} onClick={removeFile} />}
            />
          ) : (
            <DropZone onChoose={chooseFile}>
              <FileButton
                className="mt-2"
                size="sm"
                variant="secondary"
                label={UPLOAD.chooseFile}
                documentName={ADD_DOCUMENT.file}
                isUploading={false}
                onChoose={chooseFile}
              />
            </DropZone>
          )}
          {errors.file && (
            <p role="alert" className="text-error text-sm">
              {errors.file}
            </p>
          )}
        </div>
        <div className="flex flex-wrap justify-end gap-3">
          <Button variant="secondary" onClick={onClose}>
            {ADD_DOCUMENT.cancel}
          </Button>
          <Button type="submit">{ADD_DOCUMENT.submit}</Button>
        </div>
      </form>
    </Modal>
  );
}
