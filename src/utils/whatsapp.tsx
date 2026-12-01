import { formatPrice, type Product, type ProductVariant } from '../data/products';
import {
  getPaymentMethodLabel,
  type PaymentMethod,
} from '../components/PaymentMethodMarks';

export const STORE_WHATSAPP_NUMBER = '201033427909';

export interface WhatsAppCartLine {
  product: Product;
  variant: ProductVariant;
  quantity: number;
}

export interface WhatsAppCustomerInfo {
  orderNumber?: string;
  customerName?: string;
  phone?: string;
  governorate?: string;
  address?: string;
  paymentMethod?: PaymentMethod;
  notes?: string;
}

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${STORE_WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

export function buildGeneralInquiryMessage(): string {
  return 'أهلاً Asfora beauty tech، حابب أستفسر عن الأجهزة المتاحة وأسعارها.';
}

export function buildProductWhatsAppMessage(
  product: Product,
  variant: ProductVariant,
  quantity: number
): string {
  const unitPrice = product.price + variant.priceDelta;
  const total = unitPrice * quantity;
  return [
    'طلب سريع من متجر Asfora beauty tech',
    `المنتج: ${product.name}`,
    `الإصدار: ${variant.label}`,
    `الكمية: ${quantity}`,
    `السعر الإجمالي: ${formatPrice(total)}`,
    'برجاء تأكيد التوفر وموعد التوصيل.',
  ].join('\n');
}

export function buildCartWhatsAppMessage(
  items: WhatsAppCartLine[],
  subtotal: number,
  shipping: number,
  total: number,
  customer?: WhatsAppCustomerInfo
): string {
  const lines: string[] = [];

  if (customer?.orderNumber) {
    lines.push(`تأكيد طلب رقم #${customer.orderNumber} — Asfora beauty tech`);
  } else {
    lines.push('طلب جديد من متجر Asfora beauty tech');
  }

  if (customer?.customerName?.trim()) {
    lines.push(`الاسم: ${customer.customerName.trim()}`);
  }
  if (customer?.phone?.trim()) {
    lines.push(`الموبايل: ${customer.phone.trim()}`);
  }
  if (customer?.governorate || customer?.address?.trim()) {
    const loc = [customer.governorate, customer.address?.trim()].filter(Boolean).join(' - ');
    lines.push(`العنوان: ${loc}`);
  }
  if (customer?.paymentMethod) {
    lines.push(`طريقة الدفع: ${getPaymentMethodLabel(customer.paymentMethod)}`);
  }
  if (customer?.notes?.trim()) {
    lines.push(`ملاحظات: ${customer.notes.trim()}`);
  }

  lines.push('');
  lines.push('المنتجات:');
  for (const item of items) {
    const lineTotal = (item.product.price + item.variant.priceDelta) * item.quantity;
    lines.push(
      `- ${item.product.name} (${item.variant.label}) × ${item.quantity} = ${formatPrice(lineTotal)}`
    );
  }

  lines.push('');
  lines.push(`المجموع الفرعي: ${formatPrice(subtotal)}`);
  lines.push(`الشحن: ${shipping === 0 ? 'مجاني' : formatPrice(shipping)}`);
  lines.push(`الإجمالي النهائي: ${formatPrice(total)}`);

  return lines.join('\n');
}

export function WhatsAppIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M12.04 2C6.51 2 2.02 6.49 2.02 12.02c0 1.97.57 3.89 1.65 5.53L2 22l4.59-1.61a9.97 9.97 0 0 0 5.45 1.6h.01c5.53 0 10.02-4.49 10.02-10.02C22.07 6.49 17.57 2 12.04 2Zm5.83 14.2c-.25.7-1.44 1.34-2 1.42-.51.08-1.15.11-1.86-.12-.43-.14-.99-.32-1.7-.63-2.99-1.29-4.94-4.3-5.09-4.5-.15-.2-1.21-1.61-1.21-3.07 0-1.46.76-2.18 1.03-2.48.27-.3.59-.37.79-.37.2 0 .39 0 .56.01.18.01.42-.07.66.5.25.6.84 2.06.91 2.21.08.15.13.32.02.52-.1.2-.15.32-.3.5-.15.17-.31.39-.45.52-.15.15-.3.31-.13.61.18.3.78 1.29 1.68 2.09 1.15 1.03 2.13 1.35 2.43 1.5.3.15.47.12.64-.08.18-.2.74-.86.94-1.16.2-.3.4-.25.67-.15.27.1 1.72.81 2.01.96.3.15.49.22.56.35.08.12.08.73-.17 1.43Z" />
    </svg>
  );
}
