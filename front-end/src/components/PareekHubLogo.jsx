import React from "react";

const PareekHubLogo = ({ variant = "dark", size = "md" }) => {
  const sizes = {
    sm: { box: "w-7 h-7", text: "text-xl" },
    md: { box: "w-9 h-9", text: "text-2xl" },
    lg: { box: "w-14 h-14", text: "text-4xl" },
  };
  const current = sizes[size] || sizes.md;
  const primaryText = variant === "light" ? "text-white" : "text-gray-900";
  const accentText = variant === "light" ? "text-blue-400" : "text-blue-600";

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 64 64"
        className={`${current.box} shrink-0 drop-shadow-sm`}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="pareekhubLogoGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#1d4ed8" />
            <stop offset="100%" stopColor="#3b82f6" />
          </linearGradient>
        </defs>
        <rect width="64" height="64" rx="14" fill="url(#pareekhubLogoGrad)" />
        <path
          d="M18 16h18c8.5 0 14 4.8 14 12.2S44.5 40.4 36 40.4H26V48h-8V16zm8 7v10.4h9.5c4.2 0 6.5-2 6.5-5.2s-2.3-5.2-6.5-5.2H26z"
          fill="#ffffff"
        />
      </svg>
      <span className={`${current.text} font-extrabold tracking-tight ${primaryText}`}>
        Pareek<span className={accentText}>Hub</span>
      </span>
    </span>
  );
};

export default PareekHubLogo;
