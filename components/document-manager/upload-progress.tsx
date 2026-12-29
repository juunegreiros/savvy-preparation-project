"use client";

import { ProgressBar } from "@toraline.tech/ui";

import { REMOVE_REFUSALS, UPLOAD } from "@/lib/documents/constants";
import { formatPercent, type Upload } from "@/lib/documents/table";
import { formatSize } from "@/lib/documents/upload";

import { RemoveButton } from "./file-actions";
import { FileBox } from "./file-line";

type UploadProgressProps = {
  upload: Upload;
  /** Forgets an upload that failed. */
  onRemove: () => void;
};

/** A file that is not saved yet: how much of it was sent, or that the upload failed. */
export function UploadProgress({ upload, onRemove }: UploadProgressProps) {
  const { file, sentPart, hasFailed } = upload;
  const size = formatSize(file.size);

  if (hasFailed) {
    return (
      <FileBox
        fileName={file.name}
        text={`${size}, ${UPLOAD.notUploaded}`}
        actions={<RemoveButton fileName={file.name} refusal={null} onClick={onRemove} />}
      />
    );
  }

  const percent = formatPercent(upload);
  return (
    <FileBox
      fileName={file.name}
      text={`${formatSize(file.size * sentPart)} of ${size}`}
      actions={
        <>
          <span className="mr-2 text-sm font-medium tabular-nums">{percent}</span>
          <RemoveButton fileName={file.name} refusal={REMOVE_REFUSALS.uploading} />
        </>
      }
    >
      <ProgressBar
        hideLabel
        label={UPLOAD.getProgressLabel(file.name)}
        value={sentPart * 100}
        valueText={percent}
        className="mt-2 pr-1 [&_[data-slot=fill]]:bg-primary!"
      />
    </FileBox>
  );
}
