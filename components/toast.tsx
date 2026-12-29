"use client";

import { Button } from "@toraline.tech/ui";
import type { ReactNode } from "react";

type ToastProps = {
  title: string;
  description: string;
  /** A button under the text, for example one that tries again. */
  action?: ReactNode;
  onClose: () => void;
};

/** A message over the page, at the bottom, that says something failed. The page under it stays as it is. */
export function Toast({ title, description, action, onClose }: ToastProps) {
  return (
    <div
      role="alert"
      className="border-strong bg-surface fixed inset-x-4 bottom-4 z-50 flex flex-col items-start gap-3 rounded-lg border p-5 shadow-xl sm:left-auto sm:w-100"
    >
      <div className="flex w-full items-center justify-between gap-3">
        <p className="label-lg">{title}</p>
        <Button variant="ghost" size="sm" onClick={onClose}>
          Close
        </Button>
      </div>
      <p className="text-body text-sm">{description}</p>
      {action}
    </div>
  );
}
