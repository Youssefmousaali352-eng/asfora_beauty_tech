interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
}

export default function BrandLogo({ size = 'sm' }: BrandLogoProps) {
  const sizeClasses =
    size === 'lg'
      ? 'w-14 h-14'
      : size === 'md'
      ? 'w-11 h-11'
      : 'w-8 h-8';

  return (
    <span
      className={`${sizeClasses} rounded-full overflow-hidden bg-white border border-stone-200/90 inline-flex items-center justify-center shrink-0 shadow-2xs`}
    >
      <img
        src="/assets/aistudio/IMG_3574_65b7d8f6.jpeg"
        alt="شعار Asfora beauty tech"
        referrerPolicy="no-referrer"
        className="w-full h-full object-cover object-center scale-[1.08]"
      />
    </span>
  );
}
