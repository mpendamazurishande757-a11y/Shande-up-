import React, { useId } from 'react';

interface ShandeUpIconProps {
  size?: number;
  className?: string;
}

export const ShandeUpIcon: React.FC<ShandeUpIconProps> = ({ size = 40, className = '' }) => {
  const uid = useId();
  const noteId = `shande-note-${uid}`;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 512 512"
      width={size}
      height={size}
      role="img"
      aria-label="SHANDE UP"
      className={`shrink-0 shadow-lg ${className}`}
    >
      <defs>
        <path
          id={noteId}
          d="M274 78h46c5 42 29 73 72 78v47c-28 0-53-9-72-24v102c0 54-43 96-98 96-54 0-96-42-96-96 0-52 40-94 92-96v49c-24 2-43 22-43 47 0 27 21 48 47 48 27 0 49-20 51-47l1-204z"
        />
      </defs>

      {/* Rounded-square pure black background */}
      <rect
        x="4"
        y="4"
        width="504"
        height="504"
        rx="112"
        ry="112"
        fill="#000000"
        stroke="rgba(255,255,255,0.2)"
        strokeWidth="6"
      />

      {/* TikTok-style chromatic music note: Blue/Cyan, Red, White */}
      <use href={`#${noteId}`} transform="translate(-14, -12)" fill="#25F4EE" />
      <use href={`#${noteId}`} transform="translate(14, 12)" fill="#FE2C55" />
      <use href={`#${noteId}`} fill="#FFFFFF" />

      {/* Large white uppercase SHANDE UP text */}
      <text
        x="256"
        y="448"
        textAnchor="middle"
        fill="#FFFFFF"
        fontFamily="'Plus Jakarta Sans', 'DM Sans', system-ui, -apple-system, sans-serif"
        fontWeight="900"
        fontSize="62"
        letterSpacing="1.5"
      >
        SHANDE UP
      </text>
    </svg>
  );
};
