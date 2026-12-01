export type PartnerBrandId = 'SOKANY' | 'VGR' | 'KEMEI';

interface PartnerBrandMarksProps {
  variant?: 'dark' | 'light';
  size?: 'sm' | 'md' | 'lg';
  onSelectBrand?: (brand: PartnerBrandId) => void;
  className?: string;
}

const BRANDS: { id: PartnerBrandId; subtitle: string }[] = [
  { id: 'SOKANY', subtitle: 'أجهزة تصفيف وعناية' },
  { id: 'VGR', subtitle: 'ماكينات حلاقة احترافية' },
  { id: 'KEMEI', subtitle: 'أدوات حلاقة وتدريج' },
];

export function SokanyMark({ variant, size }: { variant: 'dark' | 'light'; size: 'sm' | 'md' | 'lg' }) {
  const emblemFill = variant === 'dark' ? '#9BE41C' : '#6FB80E';
  const textFill = variant === 'dark' ? '#FFFFFF' : '#18181B';
  const hClass = size === 'lg' ? 'h-7 sm:h-8' : size === 'md' ? 'h-6' : 'h-5';

  return (
    <svg
      viewBox="0 0 146 34"
      className={`${hClass} w-auto max-w-full shrink-0`}
      role="img"
      aria-label="SOKANY"
      fill="none"
    >
      {/* Official SOKANY lime-green geometric interlocking S emblem */}
      <g fill={emblemFill}>
        <path d="M 23.8 6.0 H 9.6 C 5.2 6.0, 2.5 8.8, 4.4 12.8 L 7.6 18.4 L 11.8 16.6 L 9.2 11.6 C 8.7 10.6, 9.3 10.0, 10.6 10.0 H 22.2 L 21.3 12.2 H 25.7 L 26.9 9.5 C 27.7 7.6, 26.3 6.0, 23.8 6.0 Z" />
        <path d="M 7.2 28.0 H 21.4 C 25.8 28.0, 28.5 25.2, 26.6 21.2 L 23.4 15.6 L 19.2 17.4 L 21.8 22.4 C 22.3 23.4, 21.7 24.0, 20.4 24.0 H 8.8 L 9.7 21.8 H 5.3 L 4.1 24.5 C 3.3 26.4, 4.7 28.0, 7.2 28.0 Z" />
      </g>
      <text
        x="33"
        y="23.8"
        fill={textFill}
        fontFamily="Georgia, 'Times New Roman', Times, serif"
        fontWeight="700"
        fontSize="21"
        letterSpacing="1.1"
      >
        SOKANY
      </text>
      <circle cx="139.5" cy="10.8" r="2.6" stroke={textFill} strokeWidth="0.65" />
      <text
        x="139.5"
        y="11.8"
        textAnchor="middle"
        fill={textFill}
        fontFamily="system-ui, sans-serif"
        fontWeight="700"
        fontSize="3.3"
      >
        R
      </text>
    </svg>
  );
}

export function VgrMark({ variant, size }: { variant: 'dark' | 'light'; size: 'sm' | 'md' | 'lg' }) {
  const brandFill = variant === 'dark' ? '#14C8C5' : '#009B97';
  const hClass = size === 'lg' ? 'h-7 sm:h-8' : size === 'md' ? 'h-6' : 'h-5';

  return (
    <svg
      viewBox="0 0 112 34"
      className={`${hClass} w-auto max-w-full shrink-0`}
      role="img"
      aria-label="VGR"
      fill="none"
    >
      {/* Official VGR italicized geometric turquoise wordmark */}
      <g transform="translate(10 0) skewX(-15)" fill={brandFill}>
        {/* V */}
        <path d="M 2 6.5 H 7.6 L 15.0 22.0 L 22.4 6.5 H 28.0 L 17.7 27.5 H 12.3 Z" />
        {/* G */}
        <path d="M 59.5 6.5 H 41.0 C 34.5 6.5, 31.0 10.2, 31.0 17.0 C 31.0 23.8, 34.5 27.5, 41.0 27.5 H 52.0 C 57.2 27.5, 59.5 24.8, 59.5 20.5 V 15.8 H 45.8 V 19.8 H 54.6 V 20.6 C 54.6 22.4, 53.5 23.3, 51.2 23.3 H 41.4 C 37.6 23.3, 35.9 21.1, 35.9 17.0 C 35.9 12.9, 37.6 10.7, 41.4 10.7 H 59.5 Z" />
        {/* R */}
        <path
          fillRule="evenodd"
          d="M 64.5 6.5 H 83.2 C 88.8 6.5, 91.5 9.2, 91.5 13.0 C 91.5 16.6, 89.0 18.8, 84.5 19.2 L 91.8 27.5 H 85.4 L 78.6 19.4 H 69.5 V 27.5 H 64.5 Z M 69.5 10.6 V 15.4 H 82.4 C 85.4 15.4, 86.7 14.5, 86.7 13.0 C 86.7 11.5, 85.4 10.6, 82.4 10.6 Z"
        />
      </g>
      <circle cx="105.5" cy="9.2" r="2.6" stroke={brandFill} strokeWidth="0.65" />
      <text
        x="105.5"
        y="10.2"
        textAnchor="middle"
        fill={brandFill}
        fontFamily="system-ui, sans-serif"
        fontWeight="700"
        fontSize="3.3"
      >
        R
      </text>
    </svg>
  );
}

export function KemeiMark({ variant, size }: { variant: 'dark' | 'light'; size: 'sm' | 'md' | 'lg' }) {
  const brandFill = variant === 'dark' ? '#7EB6FF' : '#0B1654';
  const hClass = size === 'lg' ? 'h-7 sm:h-8' : size === 'md' ? 'h-6' : 'h-5';

  return (
    <svg
      viewBox="0 0 116 34"
      className={`${hClass} w-auto max-w-full shrink-0`}
      role="img"
      aria-label="Kemei"
      fill="none"
    >
      {/* Official Kemei® geometric mixed-case wordmark */}
      <g fill={brandFill}>
        {/* K */}
        <path d="M 19.0 6.5 H 24.6 L 14.8 16.8 L 25.2 28.5 H 19.4 L 11.4 18.8 L 9.5 20.6 V 28.5 H 5.0 V 6.5 H 9.5 V 15.8 Z" />
        {/* First e */}
        <path d="M 43.2 12.8 H 34.5 C 29.2 12.8, 27.0 15.8, 27.0 20.65 C 27.0 25.5, 29.2 28.5, 34.5 28.5 H 43.2 V 25.0 H 34.8 C 32.0 25.0, 31.1 23.5, 31.0 22.0 H 42.0 V 19.1 H 31.0 C 31.1 17.6, 32.0 16.3, 34.8 16.3 H 43.2 Z" />
        {/* m */}
        <path d="M 47.0 12.8 H 68.2 C 72.2 12.8, 74.0 14.8, 74.0 18.6 V 28.5 H 70.0 V 19.0 C 70.0 16.8, 68.5 16.2, 66.2 16.2 C 63.9 16.2, 62.5 16.8, 62.5 19.0 V 28.5 H 58.5 V 19.0 C 58.5 16.8, 57.0 16.2, 54.7 16.2 C 52.4 16.2, 51.0 16.8, 51.0 19.0 V 28.5 H 47.0 Z" />
        {/* Second e */}
        <path
          transform="translate(50.5 0)"
          d="M 43.2 12.8 H 34.5 C 29.2 12.8, 27.0 15.8, 27.0 20.65 C 27.0 25.5, 29.2 28.5, 34.5 28.5 H 43.2 V 25.0 H 34.8 C 32.0 25.0, 31.1 23.5, 31.0 22.0 H 42.0 V 19.1 H 31.0 C 31.1 17.6, 32.0 16.3, 34.8 16.3 H 43.2 Z"
        />
        {/* i */}
        <rect x="97.2" y="6.5" width="4.4" height="4.1" />
        <rect x="97.2" y="12.8" width="4.4" height="15.7" />
      </g>
      <circle cx="109.2" cy="9.2" r="2.7" stroke={brandFill} strokeWidth="0.7" />
      <text
        x="109.2"
        y="10.25"
        textAnchor="middle"
        fill={brandFill}
        fontFamily="system-ui, sans-serif"
        fontWeight="700"
        fontSize="3.4"
      >
        R
      </text>
    </svg>
  );
}

function BrandSvg({
  brand,
  variant,
  size,
}: {
  brand: PartnerBrandId;
  variant: 'dark' | 'light';
  size: 'sm' | 'md' | 'lg';
}) {
  if (brand === 'SOKANY') return <SokanyMark variant={variant} size={size} />;
  if (brand === 'VGR') return <VgrMark variant={variant} size={size} />;
  return <KemeiMark variant={variant} size={size} />;
}

export default function PartnerBrandMarks({
  variant = 'light',
  size = 'md',
  onSelectBrand,
  className = '',
}: PartnerBrandMarksProps) {
  const containerClass =
    variant === 'dark'
      ? 'bg-zinc-900/90 border border-zinc-700/80 text-white'
      : 'bg-white border border-stone-200/90 text-zinc-900';

  return (
    <div
      dir="ltr"
      className={`grid grid-cols-3 gap-2 sm:gap-3 ${className}`}
      aria-label="العلامات التجارية المعتمدة: SOKANY, VGR, KEMEI"
    >
      {BRANDS.map((brand) =>
        onSelectBrand ? (
          <button
            key={brand.id}
            type="button"
            onClick={() => onSelectBrand(brand.id)}
            title={`تصفح منتجات ${brand.id}`}
            className={`${containerClass} rounded-xl px-2 py-2.5 sm:px-4 sm:py-3 flex flex-col items-center justify-center gap-1 hover:border-[#D97706] transition-colors cursor-pointer`}
          >
            <BrandSvg brand={brand.id} variant={variant} size={size} />
            <span
              dir="rtl"
              className={`text-[10px] sm:text-[11px] font-medium whitespace-nowrap ${
                variant === 'dark' ? 'text-zinc-400' : 'text-zinc-500'
              }`}
            >
              {brand.subtitle}
            </span>
          </button>
        ) : (
          <div
            key={brand.id}
            className={`${containerClass} rounded-xl px-2 py-2.5 sm:px-4 sm:py-3 flex flex-col items-center justify-center gap-1`}
          >
            <BrandSvg brand={brand.id} variant={variant} size={size} />
            <span
              dir="rtl"
              className={`text-[10px] sm:text-[11px] font-medium whitespace-nowrap ${
                variant === 'dark' ? 'text-zinc-400' : 'text-zinc-500'
              }`}
            >
              {brand.subtitle}
            </span>
          </div>
        )
      )}
    </div>
  );
}
