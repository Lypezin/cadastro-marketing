import React from 'react';

export function BrandLogo({ className = 'h-10 w-10' }: { className?: string }) {
  return (
    <div
      className={`relative flex shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#2B68E8] via-[#1E4BB8] to-[#0E2460] shadow-[0_0_0_1px_rgba(255,255,255,0.16),0_10px_30px_rgba(43,104,232,0.45)] ${className}`}
    >
      <svg
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-[68%] w-[68%]"
        aria-hidden="true"
      >
        <path
          d="M24 6L39 14.5V33.5L24 42L9 33.5V14.5L24 6Z"
          stroke="rgba(255,255,255,0.28)"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <path
          d="M15 24.5C15 19.5 18.9 15.5 24 15.5C27.2 15.5 29.8 17 31.3 19.2M33 24.5C33 29.5 29.1 33.5 24 33.5C19.5 33.5 16.2 30.6 15.3 26.8"
          stroke="#FFFFFF"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <path
          d="M24 24.5H33V29.5"
          stroke="#2EE59D"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}
