import type { ReactNode } from "react";

type IconProps = { className?: string; "aria-hidden"?: boolean | "true" | "false" };

/** Draws an icon of the design. It takes its color from the text around it. */
function createIcon(size: number, shape: ReactNode) {
  return function Icon(props: IconProps) {
    return (
      <svg
        aria-hidden
        {...props}
        viewBox={`0 0 ${size} ${size}`}
        fill="none"
        stroke="currentColor"
        strokeWidth={size / 12}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {shape}
      </svg>
    );
  };
}

export const SortIcon = createIcon(
  14,
  <path d="M4.083 8.75 7 11.667 9.917 8.75M4.083 5.25 7 2.333 9.917 5.25" />,
);

export const ArrowUpIcon = createIcon(14, <path d="M2.917 7 7 2.917 11.083 7M7 11.083V2.917" />);

export const DownloadIcon = createIcon(
  14,
  <path d="M7 8.75v-7M12.25 8.75v2.333c0 .645-.522 1.167-1.167 1.167H2.917a1.167 1.167 0 0 1-1.167-1.167V8.75M4.083 5.833 7 8.75l2.917-2.917" />,
);

export const EyeIcon = createIcon(
  16,
  <>
    <path d="M1.373 8.233a.667.667 0 0 1 0-.466 7.167 7.167 0 0 1 13.254 0 .667.667 0 0 1 0 .466 7.167 7.167 0 0 1-13.254 0Z" />
    <circle cx="8" cy="8" r="2" />
  </>,
);

export const UploadIcon = createIcon(
  16,
  <path d="M8 2v8M11.333 5.333 8 2 4.667 5.333M14 10v2.667A1.333 1.333 0 0 1 12.667 14H3.333A1.333 1.333 0 0 1 2 12.667V10" />,
);

export const SendIcon = createIcon(
  16,
  <path d="M14.667 1.333 10 14.667 7.333 8.667 1.333 6l13.334-4.667ZM14.667 1.333 7.333 8.667" />,
);

export const TrashIcon = createIcon(
  16,
  <path d="M2 4h12M12.667 4v9.333c0 .737-.597 1.334-1.334 1.334H4.667a1.333 1.333 0 0 1-1.334-1.334V4M5.333 4V2.667c0-.737.597-1.334 1.334-1.334h2.666c.737 0 1.334.597 1.334 1.334V4M6.667 7.333v4M9.333 7.333v4" />,
);

export const FileIcon = createIcon(
  22,
  <path d="M13.75 1.833H5.5a1.833 1.833 0 0 0-1.833 1.834v14.666c0 1.013.82 1.834 1.833 1.834h11a1.833 1.833 0 0 0 1.833-1.834V6.417L13.75 1.833ZM12.833 1.833V5.5c0 1.013.821 1.833 1.834 1.833h3.666M14.667 11.917H7.333M14.667 15.583H7.333" />,
);

export const AlertIcon = createIcon(
  18,
  <path d="m16.298 13.5-6-10.5a1.5 1.5 0 0 0-2.61 0l-6 10.5A1.5 1.5 0 0 0 3 15.75h12a1.5 1.5 0 0 0 1.298-2.25ZM9 6.75v3M9 12.75h.008" />,
);

export const InfoIcon = createIcon(
  18,
  <>
    <circle cx="9" cy="9" r="7.5" />
    <path d="M9 12V9M9 6h.008" />
  </>,
);
