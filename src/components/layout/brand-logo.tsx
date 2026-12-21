import { cn } from "@/lib/utils";

interface BrandLogoProps {
  siteName?: string;
  tagline?: string;
  showTagline?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function BrandLogoMark({
  className,
  darkBg = false,
}: {
  className?: string;
  darkBg?: boolean;
}) {
  const leftColor = darkBg ? "#FFFFFF" : "#14213D";
  const rightColor = "#F77F00";

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 120 68"
      fill="none"
      aria-hidden="true"
      className={cn("h-7 w-auto shrink-0", className)}
    >
      {/* Left Loop */}
      <path
        d="M52 24 L42 14 C33.5 5.5 19.5 5.5 11 14 C2.5 22.5 2.5 36.5 11 45 L19 53 C27.5 61.5 41.5 61.5 50 53 L64 39"
        stroke={leftColor}
        strokeWidth="11"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Right Loop */}
      <path
        d="M68 44 L78 54 C86.5 62.5 100.5 62.5 109 54 C117.5 45.5 117.5 31.5 109 23 L101 15 C92.5 6.5 78.5 6.5 70 15 L56 29"
        stroke={rightColor}
        strokeWidth="11"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Interlock Over-weaves */}
      <path
        d="M50 53 L64 39"
        stroke={leftColor}
        strokeWidth="11"
        strokeLinecap="round"
      />
      <path
        d="M60 25 L70 15"
        stroke={rightColor}
        strokeWidth="11"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function BrandLogo({
  siteName = "con-nect",
  tagline,
  showTagline = false,
  size = "md",
  className,
}: BrandLogoProps) {
  const parts = siteName.split("-");
  const markSize =
    size === "sm" ? "h-6" : size === "lg" ? "h-10" : "h-7";
  const textSize =
    size === "sm" ? "text-base" : size === "lg" ? "text-2xl" : "text-xl";

  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <BrandLogoMark className={markSize} />
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            "font-extrabold tracking-tight text-[#14213D] uppercase",
            textSize
          )}
        >
          {parts.length === 2 ? (
            <>
              {parts[0]}
              <span className="mx-0.5 text-[#F77F00]">-</span>
              {parts[1]}
            </>
          ) : (
            siteName
          )}
        </span>
        {showTagline && tagline && (
          <span className="mt-1 text-[10px] font-medium tracking-wide text-[#64736B]">
            {tagline}
          </span>
        )}
      </span>
    </span>
  );
}
