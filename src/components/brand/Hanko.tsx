/**
 * Hanko — a subtle red seal stamp accent used across the brand.
 * Original abstract mark (a stylized 未 "mirai/future" inspired glyph),
 * not a real stamp or copyrighted symbol.
 */
export function Hanko({
  size = 48,
  className = "",
}: {
  size?: number;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <rect
        x="6"
        y="6"
        width="88"
        height="88"
        rx="10"
        stroke="var(--muted-red)"
        strokeWidth="4"
      />
      <path
        d="M50 22v56M28 40h44M34 58c6 6 22 6 32 0"
        stroke="var(--muted-red)"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <path
        d="M50 22l-9 12M50 22l9 12"
        stroke="var(--muted-red)"
        strokeWidth="5"
        strokeLinecap="round"
      />
      {/* ink imperfection */}
      <circle cx="76" cy="24" r="2.4" fill="var(--muted-red)" opacity="0.5" />
      <circle cx="22" cy="74" r="1.8" fill="var(--muted-red)" opacity="0.4" />
    </svg>
  );
}
