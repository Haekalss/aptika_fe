import * as React from "react";

import { cn } from "@/lib/utils";

export interface SmkiShieldIllustrationProps
  extends React.SVGProps<SVGSVGElement> {
  /** Prefix unik untuk id gradient bila ilustrasi dirender lebih dari sekali. */
  id?: string;
}

/**
 * Atom: ilustrasi perisai + gembok SMKI berbasis SVG (tanpa aset biner).
 * Dekoratif — seluruh informasi tersampaikan lewat teks hero.
 */
export function SmkiShieldIllustration({
  id = "smki-shield",
  className,
  ...rest
}: SmkiShieldIllustrationProps) {
  const shieldGradient = `${id}-shield-gradient`;
  const faceGradient = `${id}-face-gradient`;

  return (
    <svg
      viewBox="0 0 280 220"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={cn("h-full w-full", className)}
      {...rest}
    >
      <defs>
        <linearGradient
          id={shieldGradient}
          x1="70"
          y1="26"
          x2="212"
          y2="196"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#A78BFA" />
          <stop offset="1" stopColor="#6D28D9" />
        </linearGradient>
        <linearGradient
          id={faceGradient}
          x1="96"
          y1="60"
          x2="184"
          y2="176"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#FFFFFF" stopOpacity="0.42" />
          <stop offset="1" stopColor="#DDD6FE" stopOpacity="0.12" />
        </linearGradient>
      </defs>

      {/* Orbit halus di belakang perisai */}
      <ellipse
        cx="140"
        cy="116"
        rx="118"
        ry="46"
        stroke="#DDD6FE"
        strokeOpacity="0.75"
        strokeWidth="1.5"
        transform="rotate(-14 140 116)"
      />
      <ellipse
        cx="140"
        cy="116"
        rx="96"
        ry="36"
        stroke="#E9D5FF"
        strokeOpacity="0.7"
        strokeWidth="1.5"
        transform="rotate(18 140 116)"
      />

      {/* Badan perisai */}
      <path
        d="M140 22 214 48V110C214 154 182 185 140 199 98 185 66 154 66 110V48L140 22Z"
        fill={`url(#${shieldGradient})`}
        stroke="#6D28D9"
        strokeOpacity="0.55"
        strokeWidth="2"
      />
      <path
        d="M140 38 198 59V109C198 145 173 171 140 183 107 171 82 145 82 109V59L140 38Z"
        fill={`url(#${faceGradient})`}
        stroke="#FFFFFF"
        strokeOpacity="0.35"
      />

      {/* Gembok */}
      <path
        d="M122 106V94C122 83 131 76 140 76C149 76 158 83 158 94V106"
        stroke="#FFFFFF"
        strokeWidth="8"
        strokeLinecap="round"
      />
      <rect
        x="112"
        y="104"
        width="56"
        height="44"
        rx="10"
        fill="#FFFFFF"
        fillOpacity="0.95"
      />
      <circle cx="140" cy="124" r="5" fill="#6D28D9" />
      <path
        d="M140 127V135"
        stroke="#6D28D9"
        strokeWidth="4"
        strokeLinecap="round"
      />

      {/* Tiga tanda centang kecil */}
      <g fill="#F3EEFF" stroke="#8B5CF6" strokeWidth="1.5">
        <circle cx="228" cy="62" r="15" />
        <circle cx="236" cy="104" r="15" />
        <circle cx="228" cy="146" r="15" />
      </g>
      <g
        stroke="#6D28D9"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="m223 62 4 4 7-8" />
        <path d="m231 104 4 4 7-8" />
        <path d="m223 146 4 4 7-8" />
      </g>
    </svg>
  );
}
