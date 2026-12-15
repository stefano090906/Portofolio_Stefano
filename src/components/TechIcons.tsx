import React from 'react';

export const TechIcon: React.FC<{ iconKey: string; size?: number }> = ({
  iconKey,
  size = 44,
}) => {
  switch (iconKey) {
    case 'react':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
          <circle cx="32" cy="32" r="5.5" fill="#61DAFB" />
          <ellipse cx="32" cy="32" rx="26" ry="10.2" stroke="#61DAFB" strokeWidth="2.8" />
          <ellipse
            cx="32"
            cy="32"
            rx="26"
            ry="10.2"
            transform="rotate(60 32 32)"
            stroke="#61DAFB"
            strokeWidth="2.8"
          />
          <ellipse
            cx="32"
            cy="32"
            rx="26"
            ry="10.2"
            transform="rotate(120 32 32)"
            stroke="#61DAFB"
            strokeWidth="2.8"
          />
        </svg>
      );
    case 'typescript':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
          <rect x="8" y="8" width="48" height="48" rx="8" fill="#3178C6" />
          <text
            x="33"
            y="45"
            textAnchor="middle"
            fill="#FFFFFF"
            fontFamily="Plus Jakarta Sans, sans-serif"
            fontWeight="800"
            fontSize="24"
          >
            TS
          </text>
        </svg>
      );
    case 'javascript':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
          <rect x="8" y="8" width="48" height="48" rx="8" fill="#F7DF1E" />
          <text
            x="35"
            y="46"
            textAnchor="middle"
            fill="#0F172A"
            fontFamily="Plus Jakarta Sans, sans-serif"
            fontWeight="800"
            fontSize="24"
          >
            JS
          </text>
        </svg>
      );
    case 'laravel':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
          <path
            d="M14 20L26 13L38 20V34L50 27V41L32 52L14 41V20Z"
            stroke="#FF2D20"
            strokeWidth="3.2"
            strokeLinejoin="round"
            fill="rgba(255,45,32,0.12)"
          />
          <path d="M14 20L26 27L38 20M26 27V48M38 34L50 41" stroke="#FF2D20" strokeWidth="2.6" />
        </svg>
      );
    case 'nodejs':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
          <path
            d="M32 8L53 20V44L32 56L11 44V20L32 8Z"
            fill="rgba(95, 160, 78, 0.16)"
            stroke="#5FA04E"
            strokeWidth="3"
          />
          <text
            x="32"
            y="38"
            textAnchor="middle"
            fill="#76C861"
            fontFamily="Plus Jakarta Sans, sans-serif"
            fontWeight="800"
            fontSize="16"
          >
            Node
          </text>
        </svg>
      );
    case 'flutter':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
          <path d="M37 10L15 32L22 39L51 10H37Z" fill="#38BDF8" />
          <path d="M37 30L25 42L37 54H51L39 42L51 30H37Z" fill="#0284C7" />
          <path d="M25 42L32 35L39 42L32 49L25 42Z" fill="#7DD3FC" />
        </svg>
      );
    case 'dart':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
          <path d="M14 22L28 10H46L54 26L36 52H20L14 38V22Z" fill="#0175C2" />
          <path d="M28 10L48 30V48H30L14 32V22L28 10Z" fill="#29B6F6" fillOpacity="0.85" />
        </svg>
      );
    case 'php':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
          <ellipse cx="32" cy="32" rx="26" ry="15" fill="#777BB4" />
          <text
            x="32"
            y="37"
            textAnchor="middle"
            fill="#FFFFFF"
            fontFamily="Plus Jakarta Sans, sans-serif"
            fontStyle="italic"
            fontWeight="800"
            fontSize="17"
          >
            php
          </text>
        </svg>
      );
    case 'firebase':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
          <path d="M15 47L22 13L31 29L15 47Z" fill="#FFA000" />
          <path d="M15 47L33 18L41 32L15 47Z" fill="#F57C00" />
          <path d="M15 47L45 23L49 47L32 56L15 47Z" fill="#FFCA28" />
        </svg>
      );
    case 'mysql':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
          <ellipse cx="32" cy="18" rx="18" ry="7" stroke="#38BDF8" strokeWidth="3" />
          <path d="M14 18V44C14 48 22 51 32 51C42 51 50 48 50 44V18" stroke="#38BDF8" strokeWidth="3" />
          <path d="M14 31C14 35 22 38 32 38C42 38 50 35 50 31" stroke="#F59E0B" strokeWidth="2.8" />
        </svg>
      );
    case 'sqlite':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
          <rect x="12" y="10" width="40" height="44" rx="9" fill="rgba(59,130,246,0.18)" stroke="#60A5FA" strokeWidth="2.8" />
          <path d="M22 24H42M22 33H38M22 42H33" stroke="#93C5FD" strokeWidth="3.2" strokeLinecap="round" />
        </svg>
      );
    case 'express':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
          <circle cx="32" cy="32" r="23" stroke="#CBD5E1" strokeWidth="2.4" fill="rgba(255,255,255,0.04)" />
          <text
            x="32"
            y="38"
            textAnchor="middle"
            fill="#F8FAFC"
            fontFamily="Plus Jakarta Sans, sans-serif"
            fontWeight="700"
            fontSize="19"
          >
            ex
          </text>
        </svg>
      );
    case 'html5':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
          <path d="M13 10H51L47.5 48L32 54L16.5 48L13 10Z" fill="#E34F26" />
          <path d="M32 14V50L44 45.5L47 14H32Z" fill="#EF652A" />
          <text
            x="32"
            y="39"
            textAnchor="middle"
            fill="#FFFFFF"
            fontFamily="Plus Jakarta Sans, sans-serif"
            fontWeight="800"
            fontSize="22"
          >
            5
          </text>
        </svg>
      );
    case 'css3':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
          <path d="M13 10H51L47.5 48L32 54L16.5 48L13 10Z" fill="#1572B6" />
          <path d="M32 14V50L44 45.5L47 14H32Z" fill="#33A9DC" />
          <text
            x="32"
            y="39"
            textAnchor="middle"
            fill="#FFFFFF"
            fontFamily="Plus Jakarta Sans, sans-serif"
            fontWeight="800"
            fontSize="22"
          >
            3
          </text>
        </svg>
      );
    case 'appsscript':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
          <path d="M14 20L34 12V26H50L30 52V36H14L14 20Z" fill="#4285F4" />
          <path d="M34 26H50L30 52V36L34 26Z" fill="#34A853" />
        </svg>
      );
    case 'git':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
          <rect
            x="32"
            y="8"
            width="34"
            height="34"
            rx="6"
            transform="rotate(45 32 8)"
            fill="#F05032"
          />
          <circle cx="32" cy="24" r="3.6" fill="#FFFFFF" />
          <circle cx="32" cy="40" r="3.6" fill="#FFFFFF" />
          <circle cx="41" cy="32" r="3.6" fill="#FFFFFF" />
          <path d="M25 17L41 32M32 24V40" stroke="#FFFFFF" strokeWidth="2.8" />
        </svg>
      );
    case 'github':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M32 10C19.85 10 10 19.85 10 32C10 41.73 16.3 49.97 25.04 52.88C26.14 53.08 26.54 52.4 26.54 51.82C26.54 51.3 26.52 49.92 26.51 48.08C20.39 49.41 19.1 45.13 19.1 45.13C18.1 42.59 16.65 41.91 16.65 41.91C14.65 40.55 16.8 40.58 16.8 40.58C19.01 40.73 20.17 42.85 20.17 42.85C22.14 46.22 25.33 45.25 26.59 44.68C26.79 43.26 27.36 42.29 27.99 41.74C23.11 41.18 17.98 39.3 17.98 30.88C17.98 28.48 18.84 26.52 20.24 24.98C20.01 24.42 19.26 22.19 20.46 19.16C20.46 19.16 22.3 18.57 26.5 21.41C28.25 20.92 30.13 20.68 32 20.67C33.87 20.68 35.75 20.92 37.5 21.41C41.7 18.57 43.54 19.16 43.54 19.16C44.74 22.19 43.99 24.42 43.76 24.98C45.16 26.52 46.02 28.48 46.02 30.88C46.02 39.32 40.88 41.18 35.98 41.72C36.77 42.4 37.47 43.74 37.47 45.8C37.47 48.74 37.44 51.11 37.44 51.82C37.44 52.41 37.84 53.1 38.96 52.88C47.7 49.97 54 41.73 54 32C54 19.85 44.15 10 32 10Z"
            fill="#F8FAFC"
          />
        </svg>
      );
    case 'vite':
    default:
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
          <path d="M52 14L33 53L12 14L32 20L52 14Z" fill="url(#viteGrad)" />
          <path d="M37 11L25 33H34L30 46L44 25H34L37 11Z" fill="#FACC15" />
          <defs>
            <linearGradient id="viteGrad" x1="12" y1="14" x2="52" y2="53" gradientUnits="userSpaceOnUse">
              <stop stopColor="#38BDF8" />
              <stop offset="1" stopColor="#A855F7" />
            </linearGradient>
          </defs>
        </svg>
      );
  }
};
