import { useState } from 'react';
import { Scissors, Sparkles, Wind } from 'lucide-react';
import type { Product } from '../data/products';

interface ProductStageVisualProps {
  product: Product;
  className?: string;
}

export default function ProductStageVisual({ product, className = '' }: ProductStageVisualProps) {
  const [imgError, setImgError] = useState(false);

  if (product.isSvgIllustration) {
    return (
      <div
        className={`relative w-full aspect-[4/3] bg-gradient-to-b from-[#EDE9E2] to-[#E2DDD4] flex items-center justify-center overflow-hidden ${className}`}
      >
        <svg
          viewBox="0 0 400 300"
          className="w-full h-full transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
          role="img"
          aria-label={product.name}
        >
          <defs>
            <linearGradient id="travertineFloor" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#DFD8CC" />
              <stop offset="100%" stopColor="#CFC6B6" />
            </linearGradient>
            <linearGradient id="ceramicBarrel" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#D69E7E" />
              <stop offset="45%" stopColor="#B87452" />
              <stop offset="100%" stopColor="#7C472E" />
            </linearGradient>
            <linearGradient id="matteHandle" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#323236" />
              <stop offset="50%" stopColor="#1C1C1F" />
              <stop offset="100%" stopColor="#111113" />
            </linearGradient>
          </defs>

          {/* Pedestal Surface */}
          <rect x="0" y="218" width="400" height="82" fill="url(#travertineFloor)" />
          <line x1="0" y1="218" x2="400" y2="218" stroke="#C5BCA9" strokeWidth="1.5" />

          {/* Soft Ground Shadow */}
          <ellipse cx="205" cy="226" rx="135" ry="10" fill="#18181B" opacity="0.14" />

          {/* Curling Wand Body Tilted Gently */}
          <g transform="translate(200, 155) rotate(-14)">
            {/* Swivel Cord Tail */}
            <path
              d="M 118 0 C 145 0, 155 18, 138 34 C 122 48, 150 56, 175 46"
              fill="none"
              stroke="#27272A"
              strokeWidth="5"
              strokeLinecap="round"
            />

            {/* Matte Black Ergonomic Handle */}
            <rect x="26" y="-15" width="96" height="30" rx="8" fill="url(#matteHandle)" />

            {/* Digital LED Display Window */}
            <rect x="46" y="-8" width="34" height="16" rx="3" fill="#09090B" stroke="#3F3F46" strokeWidth="1" />
            <text
              x="63"
              y="4"
              textAnchor="middle"
              fill="#F59E0B"
              fontSize="9"
              fontFamily="monospace"
              fontWeight="600"
            >
              210°C
            </text>

            {/* Control Buttons */}
            <circle cx="94" cy="0" r="4" fill="#B87452" />
            <circle cx="106" cy="0" r="3" fill="#52525B" />

            {/* Copper Collar Ring */}
            <rect x="16" y="-17" width="12" height="34" rx="2" fill="#B87452" />

            {/* 32mm Tourmaline Ceramic Barrel */}
            <rect x="-126" y="-14" width="144" height="28" rx="4" fill="url(#ceramicBarrel)" />

            {/* Subtle Ceramic Specular Highlight */}
            <rect x="-122" y="-9" width="136" height="4" rx="2" fill="#FDE6D8" opacity="0.35" />

            {/* Spring Clamp Lever */}
            <path
              d="M -112 -14 L -8 -14 L 8 -26 L 20 -26 L 12 -14"
              fill="none"
              stroke="#27272A"
              strokeWidth="5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <rect x="-112" y="-18" width="102" height="6" rx="3" fill="#27272A" />

            {/* Cool Touch Insulated Tip */}
            <path
              d="M -126 -14 L -140 -10 C -144 -8, -144 8, -140 10 L -126 14 Z"
              fill="#18181B"
            />
          </g>

          {/* Subtle Technical Callout */}
          <text
            x="24"
            y="28"
            fill="#78716C"
            fontSize="11"
            fontFamily="monospace"
            letterSpacing="1"
          >
            32MM TOURMALINE BARREL
          </text>
        </svg>
      </div>
    );
  }

  if (!product.image || imgError) {
    const FallbackIcon =
      product.category === 'clippers'
        ? Scissors
        : product.category === 'dryers'
        ? Wind
        : Sparkles;

    return (
      <div
        className={`w-full aspect-[4/3] bg-gradient-to-br from-[#F0EDE6] to-[#E2DDD3] flex flex-col items-center justify-center p-6 text-center ${className}`}
      >
        <FallbackIcon className="w-10 h-10 text-zinc-500 mb-3" aria-hidden="true" />
        <span className="text-xs font-medium text-zinc-600">{product.name}</span>
      </div>
    );
  }

  return (
    <div className={`w-full aspect-[4/3] bg-[#EFECE6] overflow-hidden ${className}`}>
      <img
        src={product.image}
        alt={product.name}
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className="w-full h-full object-cover object-center transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.05]"
      />
    </div>
  );
}
