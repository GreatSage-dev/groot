import React from "react";

interface BrandMarkProps {
  size?: number;
  className?: string;
}

// Concept 5: Twin-Rail Switch Stack (3 integer primitives on 24x24 viewBox, flat currentColor)
export const BrandMark: React.FC<BrandMarkProps> = ({ size = 24, className }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    className={className}
    aria-hidden="true"
  >
    <polygon points="5,3 21,3 17,9.5 1,9.5" fill="currentColor" />
    <polygon points="7,12 23,12 19,18.5 3,18.5" fill="currentColor" />
    <rect x="3" y="19.5" width="7" height="2.5" rx="1.25" fill="currentColor" />
  </svg>
);

// Bespoke machined titanium Brake Stop-Caliper artifact (matches studio hardware language)
export const BrakeArtifact: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 128 128" fill="none" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="metalBody" x1="16" y1="16" x2="112" y2="112" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#353840" />
        <stop offset="50%" stopColor="#16181c" />
        <stop offset="100%" stopColor="#282b32" />
      </linearGradient>
      <linearGradient id="signalEdge" x1="24" y1="64" x2="104" y2="64" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FF4D1C" />
        <stop offset="100%" stopColor="#D98A00" />
      </linearGradient>
    </defs>
    <rect x="14" y="20" width="100" height="88" rx="18" fill="url(#metalBody)" stroke="rgba(255,255,255,0.18)" strokeWidth="1.5" />
    <rect x="26" y="34" width="76" height="60" rx="10" fill="#0B0C0E" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
    <rect x="36" y="57" width="56" height="14" rx="4" fill="url(#signalEdge)" />
    <circle cx="30" cy="30" r="2.5" fill="#52565E" />
    <circle cx="98" cy="30" r="2.5" fill="#52565E" />
    <circle cx="30" cy="98" r="2.5" fill="#52565E" />
    <circle cx="98" cy="98" r="2.5" fill="#52565E" />
  </svg>
);
