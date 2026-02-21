import { cn } from "../../lib/utils";

/**
 * SecureScan logo — Shield + scan rays. Professional, scalable, market-ready.
 * Uses semantic colors for theme compatibility.
 */
export function Logo({
  className,
  size = "md",
}: {
  className?: string;
  size?: "sm" | "md" | "lg";
}) {
  const sizes = { sm: 32, md: 40, lg: 48 };
  const s = sizes[size];

  return (
    <svg
      width={s}
      height={s}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("shrink-0", className)}
      aria-hidden
    >
      {/* Shield */}
      <path
        d="M24 4L8 10v10c0 9.94 6.5 18.5 16 21 9.5-2.5 16-11.06 16-21V10L24 4z"
        className="fill-blue-600 dark:fill-blue-500"
        stroke="currentColor"
        strokeWidth="0.5"
        strokeOpacity="0.3"
        strokeLinejoin="round"
      />
      {/* Scan arc */}
      <path
        d="M24 14a8 8 0 0 1 8 8"
        className="stroke-blue-400 dark:stroke-blue-300"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <path
        d="M24 18a4 4 0 0 1 4 4"
        className="stroke-blue-500 dark:stroke-blue-400"
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.8"
      />
      <circle cx="24" cy="22" r="2" className="fill-blue-600 dark:fill-blue-400" />
    </svg>
  );
}
