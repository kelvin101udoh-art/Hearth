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
      {/* Corgi Mark SVG */}
      <svg
        width="38"
        height="38"
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        {/* Left & right ears */}
        <path
          d="M8 14L6 5.5C5.8 4.6 6.8 4 7.5 4.6L13.5 9.5L8 14Z"
          fill={isLight ? "#FFFFFF" : "#FF5C00"}
        />
        <path
          d="M28 14L30 5.5C30.2 4.6 29.2 4 28.5 4.6L22.5 9.5L28 14Z"
          fill={isLight ? "#FFFFFF" : "#FF5C00"}
        />
        {/* Head & body silhouette */}
        <path
          d="M8.5 13C8.5 9.8 12.6 8 18 8C23.4 8 27.5 9.8 27.5 13C27.5 16.5 25.8 19.2 24.8 21.5C24.2 22.9 25 26.5 25 28.5C25 29.6 24.1 30.5 23 30.5H13C11.9 30.5 11 29.6 11 28.5C11 26.5 11.8 22.9 11.2 21.5C10.2 19.2 8.5 16.5 8.5 13Z"
          fill={isLight ? "#FFFFFF" : "#FF5C00"}
        />
        {/* White muzzle & chest blaze */}
        <path
          d="M14 17.5C14 16 15.8 15 18 15C20.2 15 22 16 22 17.5C22 19.8 20.5 21.5 20.5 24.5C20.5 26.8 19.4 28.5 18 28.5C16.6 28.5 15.5 26.8 15.5 24.5C15.5 21.5 14 19.8 14 17.5Z"
          fill={isLight ? "#1D1D1D" : "#FFFFFF"}
        />
        {/* Eyes & nose */}
        <circle cx="14.2" cy="14" r="1.2" fill={isLight ? "#1D1D1D" : "#1D1D1D"} />
        <circle cx="21.8" cy="14" r="1.2" fill={isLight ? "#1D1D1D" : "#1D1D1D"} />
        <ellipse cx="18" cy="17.2" rx="1.6" ry="1.1" fill={isLight ? "#FFFFFF" : "#1D1D1D"} />
      </svg>

      <div className="flex flex-col justify-center leading-none">
        <span
          className={`text-[28px] font-black tracking-[-0.035em] ${
            isLight ? "text-white" : "text-[#FF5C00]"
          }`}
        >
          Corgi
        </span>
        {showTagline && (
          <span
            className={`text-[10px] font-semibold uppercase tracking-[0.14em] mt-1 ${
              isLight ? "text-white/75" : "text-[#5C5C5C]"
            }`}
          >
            Business Insurance
          </span>
        )}
      </div>
    </div>
  );
}