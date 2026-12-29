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
