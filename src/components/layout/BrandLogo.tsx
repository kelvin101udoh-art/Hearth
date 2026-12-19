import React from "react";

interface BrandLogoProps {
  variant?: "dark" | "light";
  showTagline?: boolean;
}

export function BrandLogo({
  variant = "dark",
  showTagline = false,
}: BrandLogoProps) {
  const isLight = variant === "light";

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      {/* Hearth Shield + Arch SVG Mark */}
      <svg
        width="38"
        height="38"
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <path
          d="M16 2.5L5.5 6.8V15.4C5.5 22.1 10 27.6 16 29.5C22 27.6 26.5 22.1 26.5 15.4V6.8L16 2.5Z"
          fill={isLight ? "#FFFFFF" : "#11382C"}
        />
        <path
          d="M11.2 22V15.4C11.2 12.75 13.35 10.6 16 10.6C18.65 10.6 20.8 12.75 20.8 15.4V22H18.1V15.5C18.1 14.34 17.16 13.4 16 13.4C14.84 13.4 13.9 14.34 13.9 15.5V22H11.2Z"
          fill={isLight ? "#11382C" : "#FFFFFF"}
        />
        <circle cx="16" cy="18.6" r="2.1" fill="#D96B27" />
      </svg>

      <div className="flex flex-col justify-center leading-none">
        <span
          className={`text-[24px] font-extrabold tracking-[-0.03em] ${
            isLight ? "text-white" : "text-[#11382C]"
          }`}
        >
          Hearth
        </span>
        {showTagline && (
          <span
            className={`text-[10px] font-semibold uppercase tracking-[0.14em] mt-1 ${
              isLight ? "text-white/75" : "text-[#5C6963]"
            }`}
          >
            Business Cover
          </span>
        )}
      </div>
    </div>
  );
}