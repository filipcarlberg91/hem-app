import React from 'react';

interface ScallopedBadgeProps {
  color: string;
  size?: 'sm' | 'md' | 'lg' | number;
  className?: string;
  children: React.ReactNode;
}

/**
 * Material 3 Expressive organic 8-petal scalloped clover/flower badge.
 * Softly contoured SVG backdrop replacing standard rounded squares behind card icons.
 */
export const ScallopedBadge: React.FC<ScallopedBadgeProps> = ({
  color,
  size = 'md',
  className = '',
  children,
}) => {
  const gradId = React.useId();
  const isNumericSize = typeof size === 'number';
  const sizeClass = isNumericSize
    ? ''
    : size === 'sm'
    ? 'h-10 w-10'
    : size === 'lg'
    ? 'h-14 w-14'
    : 'h-12 w-12';

  // Smooth 8-lobe organic scalloped flower path (centered at 50,50, radius ~46)
  const flowerPath =
    'M50 3 C57.2 3 61.5 8.8 66.8 11.2 C72.1 13.6 79.4 12.1 84.4 17.1 C89.4 22.1 87.9 29.4 90.3 34.7 C92.7 40 98.5 44.3 98.5 51.5 C98.5 58.7 92.7 63 90.3 68.3 C87.9 73.6 89.4 80.9 84.4 85.9 C79.4 90.9 72.1 89.4 66.8 91.8 C61.5 94.2 57.2 100 50 100 C42.8 100 38.5 94.2 33.2 91.8 C27.9 89.4 20.6 90.9 15.6 85.9 C10.6 80.9 12.1 73.6 9.7 68.3 C7.3 63 1.5 58.7 1.5 51.5 C1.5 44.3 7.3 40 9.7 34.7 C12.1 29.4 10.6 22.1 15.6 17.1 C20.6 12.1 27.9 13.6 33.2 11.2 C38.5 8.8 42.8 3 50 3 Z';

  return (
    <div
      style={isNumericSize ? { width: `${size}px`, height: `${size}px` } : undefined}
      className={`relative inline-flex ${sizeClass} shrink-0 items-center justify-center select-none ${className}`}
    >
      <svg
        viewBox="0 0 100 103"
        className="absolute inset-0 h-full w-full drop-shadow-[0_3px_8px_rgba(80,40,20,0.12)]"
        aria-hidden="true"
      >
        <path d={flowerPath} fill={color} />
        <path
          d={flowerPath}
          fill={`url(#${gradId})`}
          fillOpacity="0.22"
        />
        <defs>
          <linearGradient id={gradId} x1="15" y1="6" x2="85" y2="96" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.85" />
            <stop offset="55%" stopColor="#FFFFFF" stopOpacity="0.0" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0.28" />
          </linearGradient>
        </defs>
      </svg>
      <span className="relative z-10 flex items-center justify-center text-white">
        {children}
      </span>
    </div>
  );
};

interface HeroWeatherIllustrationProps {
  code: number;
}

/**
 * Focal semi-3D weather illustration seated inside an organic translucent
 * Material 3 Expressive scalloped flower medallion with warm soft aura.
 */
export const HeroWeatherIllustration: React.FC<HeroWeatherIllustrationProps> = ({ code }) => {
  const isClear = code === 0;
  const isRain = (code >= 51 && code <= 67) || (code >= 80 && code <= 82);
  const isSnow = code >= 71 && code <= 77;
  const isThunder = code >= 95;

  // 10-lobe scalloped medallion path
  const medallionPath =
    'M50 4 C56.2 4 60.4 9.2 65.4 10.9 C70.5 12.6 76.8 10.4 81.8 14.1 C86.8 17.8 86.7 24.4 89.8 28.8 C92.9 33.2 98.8 36 99 42.2 C99.2 48.4 94.4 52.8 94.4 58 C94.4 63.2 98.8 68.2 96.4 74 C94 79.8 87.6 80.5 84 84.5 C80.4 88.5 79.2 94.8 73.2 96.6 C67.2 98.4 62.2 94.4 56.8 95.3 C51.4 96.2 48.6 96.2 43.2 95.3 C37.8 94.4 32.8 98.4 26.8 96.6 C20.8 94.8 19.6 88.5 16 84.5 C12.4 80.5 6 79.8 3.6 74 C1.2 68.2 5.6 63.2 5.6 58 C5.6 52.8 0.8 48.4 1 42.2 C1.2 36 7.1 33.2 10.2 28.8 C13.3 24.4 13.2 17.8 18.2 14.1 C23.2 10.4 29.5 12.6 34.6 10.9 C39.6 9.2 43.8 4 50 4 Z';

  return (
    <div className="relative flex h-[74px] w-[74px] sm:h-[84px] sm:w-[84px] shrink-0 items-center justify-center select-none">
      {/* Subtle warm radial glow behind medallion */}
      <div
        className="pointer-events-none absolute -inset-2 rounded-full opacity-55 blur-lg"
        style={{
          background: isRain || isThunder
            ? 'radial-gradient(circle, rgba(165,216,255,0.45) 0%, transparent 70%)'
            : 'radial-gradient(circle, rgba(255,204,112,0.52) 0%, transparent 72%)',
        }}
      />

      {/* Organic scalloped frosted flower container */}
      <svg
        viewBox="0 0 100 100"
        className="absolute inset-0 h-full w-full drop-shadow-[0_6px_14px_rgba(40,15,5,0.22)]"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="medallionFill" x1="12" y1="8" x2="88" y2="92" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFF7ED" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#FFF7ED" stopOpacity="0.09" />
          </linearGradient>
        </defs>
        <path
          d={medallionPath}
          fill="url(#medallionFill)"
          stroke="rgba(255,255,255,0.34)"
          strokeWidth="1.5"
        />
      </svg>

      {/* Semi-3D colorful weather glyph */}
      <svg
        viewBox="0 0 80 80"
        className="relative z-10 h-14 w-14 sm:h-16 sm:w-16 overflow-visible drop-shadow-[0_4px_8px_rgba(60,24,10,0.28)]"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id="sunSphere" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#FFF2A6" />
            <stop offset="42%" stopColor="#FFD24C" />
            <stop offset="100%" stopColor="#EA8C1E" />
          </radialGradient>
          <linearGradient id="cloudBody" x1="20" y1="30" x2="55" y2="68" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="55%" stopColor="#F5ECE6" />
            <stop offset="100%" stopColor="#D7C5BC" />
          </linearGradient>
          <linearGradient id="stormCloud" x1="20" y1="26" x2="58" y2="64" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F2EBF0" />
            <stop offset="60%" stopColor="#CFC6D4" />
            <stop offset="100%" stopColor="#9C93A8" />
          </linearGradient>
          <linearGradient id="rainDrop" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#BAE6FD" />
            <stop offset="100%" stopColor="#38BDF8" />
          </linearGradient>
          <linearGradient id="boltGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FEF08A" />
            <stop offset="100%" stopColor="#F59E0B" />
          </linearGradient>
        </defs>

        {isClear ? (
          /* Sunny clear sky: volumetric golden sun with soft warm rays */
          <g>
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
              <line
                key={deg}
                x1="40"
                y1="10"
                x2="40"
                y2="16"
                stroke="#FFE082"
                strokeWidth="3.5"
                strokeLinecap="round"
                transform={`rotate(${deg} 40 40)`}
              />
            ))}
            <circle cx="40" cy="40" r="18" fill="url(#sunSphere)" />
            <ellipse cx="34" cy="33" rx="6" ry="4" fill="#FFFFFF" fillOpacity="0.4" transform="rotate(-24 34 33)" />
          </g>
        ) : isRain ? (
          /* Rain: volumetric cloud + blue droplets */
          <g>
            <path
              d="M24 50 H56 C62.5 50 67.5 45.2 67.5 39 C67.5 33.4 63.3 28.8 57.8 28.1 C56 20.6 49.3 15 41.2 15 C32.3 15 25 21.8 24.3 30.5 C18.5 31.3 14 36.2 14 42.2 C14 46.7 18.4 50 24 50 Z"
              fill="url(#cloudBody)"
            />
            <ellipse cx="36" cy="24" rx="8" ry="4.5" fill="#FFFFFF" fillOpacity="0.6" />
            <path d="M27 56 C27 56 23 62 23 64.8 C23 67 24.8 68.5 27 68.5 C29.2 68.5 31 67 31 64.8 C31 62 27 56 27 56 Z" fill="url(#rainDrop)" />
            <path d="M41 58 C41 58 37 64 37 66.8 C37 69 38.8 70.5 41 70.5 C43.2 70.5 45 69 45 66.8 C45 64 41 58 41 58 Z" fill="url(#rainDrop)" />
            <path d="M55 56 C55 56 51 62 51 64.8 C51 67 52.8 68.5 55 68.5 C57.2 68.5 59 67 59 64.8 C59 62 55 56 55 56 Z" fill="url(#rainDrop)" />
          </g>
        ) : isSnow ? (
          /* Snow: volumetric cloud + crisp glowing snow crystals */
          <g>
            <path
              d="M24 50 H56 C62.5 50 67.5 45.2 67.5 39 C67.5 33.4 63.3 28.8 57.8 28.1 C56 20.6 49.3 15 41.2 15 C32.3 15 25 21.8 24.3 30.5 C18.5 31.3 14 36.2 14 42.2 C14 46.7 18.4 50 24 50 Z"
              fill="url(#cloudBody)"
            />
            <circle cx="27" cy="60" r="3.5" fill="#E0F2FE" />
            <circle cx="41" cy="65" r="4" fill="#FFFFFF" />
            <circle cx="55" cy="60" r="3.5" fill="#E0F2FE" />
          </g>
        ) : isThunder ? (
          /* Thunder: layered cloud + warm lightning bolt */
          <g>
            <path
              d="M23 48 H57 C63 48 68 43.3 68 37.5 C68 32 63.8 27.6 58.3 27 C56.5 19.8 50 14.5 42 14.5 C33.2 14.5 26 21.1 25.3 29.6 C19.5 30.4 15 35.1 15 41 C15 45.2 18.5 48 23 48 Z"
              fill="url(#stormCloud)"
            />
            <polygon points="43,44 33,59 41,59 37,72 51,54 43,54" fill="url(#boltGrad)" />
          </g>
        ) : (
          /* Partly cloudy / Overcast (Signature warm sun behind volumetric cloud, matching reference) */
          <g>
            {/* Soft sun rays peeking top-left */}
            {[-45, -15, 15, 45, 75, 225, 255, 285].map((deg) => (
              <line
                key={deg}
                x1="34"
                y1="12"
                x2="34"
                y2="17"
                stroke="#FFE082"
                strokeWidth="2.8"
                strokeLinecap="round"
                transform={`rotate(${deg} 34 33)`}
              />
            ))}
            {/* Warm 3D Sun sphere */}
            <circle cx="34" cy="33" r="14.5" fill="url(#sunSphere)" />
            <ellipse cx="29" cy="27.5" rx="5" ry="3.2" fill="#FFFFFF" fillOpacity="0.45" transform="rotate(-24 29 27.5)" />

            {/* Soft volumetric 3D cloud tucked at lower right */}
            <path
              d="M32 59 H61 C66.8 59 71 54.8 71 49.4 C71 44.5 67.3 40.5 62.5 39.9 C60.9 33.4 55.1 28.6 48.2 28.6 C40.5 28.6 34.2 34.4 33.6 41.9 C28.6 42.6 24.8 46.8 24.8 51.8 C24.8 55.9 28.1 59 32 59 Z"
              fill="url(#cloudBody)"
            />
            {/* Cloud soft specular top highlight */}
            <ellipse cx="47" cy="36" rx="8.5" ry="4" fill="#FFFFFF" fillOpacity="0.65" />
          </g>
        )}
      </svg>
    </div>
  );
};
