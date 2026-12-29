"use client";

import "react-pdf/dist/Page/TextLayer.css";

import { useEffect, useEffectEvent, useRef, useState, type ReactNode } from "react";
import { Document, Page, pdfjs } from "react-pdf";

// The PDF is drawn outside the main thread, so the page doesn't stop while it draws.
pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.min.mjs",
  import.meta.url,
).toString();

/** The page in the middle of the window is the one that the person reads. */
const MIDDLE_OF_WINDOW = "-50% 0px -50% 0px";

export type PagePosition = { page: number; pageCount: number };

type PdfReaderProps = {
  file: Blob;
  /** Every page is on the screen. */
  onReady: () => void;
  onError: () => void;
  onPageChange: (position: PagePosition) => void;
};

/** Returns a reference for an element, and its width. It follows the size of the window. */
function useWidth() {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);

  useEffect(() => {
    if (!ref.current) return;
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return { ref, width };
}

type ReadablePageProps = {
  /** The page came to the middle of the window. */
  onRead: () => void;
  children: ReactNode;
};

function ReadablePage({ onRead, children }: ReadablePageProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reportRead = useEffectEvent(onRead);

  useEffect(() => {
    if (!ref.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) reportRead();
      },
      { rootMargin: MIDDLE_OF_WINDOW },
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className="border-default overflow-hidden border">
      {children}
    </div>
  );
}

/** Shows every page of a PDF, one under the other. Import it with `dynamic` and `ssr: false`: it works only in a browser. */
export function PdfReader({ file, onReady, onError, onPageChange }: PdfReaderProps) {
  const { ref, width } = useWidth();
  const [pageCount, setPageCount] = useState(0);
  const [drawnPages, setDrawnPages] = useState<ReadonlySet<number>>(new Set());
  const isReady = pageCount > 0 && drawnPages.size === pageCount;
  const reportReady = useEffectEvent(onReady);

  useEffect(() => {
    if (isReady) reportReady();
  }, [isReady]);

  return (
    <div ref={ref}>
      <Document
        file={file}
        suspense={false}
        loading={null}
        error={null}
        onLoadSuccess={({ numPages }) => setPageCount(numPages)}
        onLoadError={onError}
        onSourceError={onError}
        className="flex flex-col gap-4"
      >
        {width > 0 &&
          Array.from({ length: pageCount }, (_, index) => index + 1).map((page) => (
            <ReadablePage key={page} onRead={() => onPageChange({ page, pageCount })}>
              <Page
                pageNumber={page}
                width={width}
                loading={null}
                error={null}
                renderAnnotationLayer={false}
                onLoadError={onError}
                onRenderError={onError}
                onRenderSuccess={() => setDrawnPages((drawn) => new Set(drawn).add(page))}
              />
            </ReadablePage>
          ))}
      </Document>
    </div>
  );
}
