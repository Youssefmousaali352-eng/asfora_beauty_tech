export type PaymentMethod = 'cod' | 'instapay' | 'vodafone_cash' | 'wallet';

export const STORE_PAYMENT_NUMBER = '01033427909';

export function getPaymentMethodLabel(method: PaymentMethod): string {
  switch (method) {
    case 'cod':
      return 'الدفع عند الاستلام';
    case 'instapay':
      return 'InstaPay (إنستاباي)';
    case 'vodafone_cash':
      return 'Vodafone Cash (فودافون كاش)';
    case 'wallet':
      return 'تحويل إلكتروني (فودافون كاش / إنستاباي)';
  }
}

export function InstaPayMark({ className = 'h-4 w-auto' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 88 22"
      className={`${className} shrink-0`}
      role="img"
      aria-label="InstaPay"
      fill="none"
    >
      {/* Purple InstaPay badge */}
      <rect x="0.5" y="1" width="18" height="20" rx="5" fill="#5B21B6" />
      <path
        d="M11.2 4.8L6.2 11.6H9.6L8.2 17.2L13.6 10.2H10.1L11.2 4.8Z"
        fill="#FFFFFF"
      />
      <text
        x="23"
        y="15"
        fill="currentColor"
        fontFamily="system-ui, -apple-system, 'Segoe UI', sans-serif"
        fontWeight="800"
        fontSize="12.5"
        letterSpacing="0.2"
      >
        Insta
      </text>
      <text
        x="55"
        y="15"
        fill="#7C3AED"
        fontFamily="system-ui, -apple-system, 'Segoe UI', sans-serif"
        fontWeight="800"
        fontSize="12.5"
        letterSpacing="0.2"
      >
        Pay
      </text>
    </svg>
  );
}

export function VodafoneCashMark({ className = 'h-4 w-auto' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 116 22"
      className={`${className} shrink-0`}
      role="img"
      aria-label="Vodafone Cash"
      fill="none"
    >
      {/* Vodafone red circle + speech-mark teardrop */}
      <circle cx="10.5" cy="11" r="9.5" fill="#E60000" />
      <path
        d="M11.7 5.2C8.9 5.5 7 7.6 7 10.5C7 13.4 9 15.3 11.4 15.3C13.4 15.3 14.9 13.9 14.9 12.1C14.9 10.6 13.8 9.5 12.2 9.5C11.3 9.5 10.7 9.9 10.4 10.4C10.3 8.4 11.2 6.8 12.6 5.8C12.3 5.4 12 5.2 11.7 5.2Z"
        fill="#FFFFFF"
      />
      <text
        x="24"
        y="14.8"
        fill="currentColor"
        fontFamily="system-ui, -apple-system, 'Segoe UI', sans-serif"
        fontWeight="700"
        fontSize="11.5"
      >
        Vodafone
      </text>
      <text
        x="82"
        y="14.8"
        fill="#DC2626"
        fontFamily="system-ui, -apple-system, 'Segoe UI', sans-serif"
        fontWeight="800"
        fontSize="11.5"
      >
        Cash
      </text>
    </svg>
  );
}

export function PaymentMethodsRow({
  variant = 'light',
  className = '',
}: {
  variant?: 'light' | 'dark';
  className?: string;
}) {
  const chipClass =
    variant === 'dark'
      ? 'bg-zinc-800/90 border border-zinc-700 text-zinc-100'
      : 'bg-white border border-stone-200/90 text-zinc-900';

  return (
    <div
      dir="ltr"
      className={`flex flex-wrap items-center gap-1.5 ${className}`}
      aria-label="طرق الدفع المتاحة: الدفع عند الاستلام، InstaPay، Vodafone Cash"
    >
      <span className={`${chipClass} inline-flex items-center px-2 py-1 rounded-md`}>
        <InstaPayMark className="h-3.5 w-auto" />
      </span>
      <span className={`${chipClass} inline-flex items-center px-2 py-1 rounded-md`}>
        <VodafoneCashMark className="h-3.5 w-auto" />
      </span>
    </div>
  );
}
