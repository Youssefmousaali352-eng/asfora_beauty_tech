import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  type Timestamp,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { PRODUCTS, type Product, type ProductCategory } from '../data/products';
import type { PaymentMethod } from '../components/PaymentMethodMarks';

export type OrderStatus = 'new' | 'confirmed' | 'shipped' | 'completed' | 'cancelled';

export interface OrderLineItem {
  productId: string;
  productName: string;
  variantLabel: string;
  unitPrice: number;
  quantity: number;
}

export interface StoreOrder {
  id: string;
  orderNumber: string;
  customerName: string;
  phone: string;
  governorate: string;
  address: string;
  notes?: string;
  paymentMethod: PaymentMethod;
  items: OrderLineItem[];
  subtotal: number;
  shipping: number;
  total: number;
  status: OrderStatus;
  createdAt?: Timestamp | null;
}

export interface ProductInput {
  sku: string;
  name: string;
  brand: string;
  category: ProductCategory;
  categoryLabel: string;
  price: number;
  oldPrice?: number;
  stockStatus: 'متوفر في المخزون' | 'كمية محدودة';
  warrantyMonths: number;
  highlight: string;
  description: string;
  image?: string;
  isSvgIllustration?: boolean;
  popularityScore: number;
  variants: { id: string; label: string; priceDelta: number }[];
  specs: { label: string; value: string }[];
  boxContents: string[];
}

function mapDocToProduct(id: string, data: Record<string, unknown>): Product {
  return {
    id,
    sku: String(data.sku || id),
    name: String(data.name || ''),
    brand: String(data.brand || ''),
    category: (data.category as ProductCategory) || 'clippers',
    categoryLabel: String(data.categoryLabel || 'مكن حلاقة'),
    price: Number(data.price || 0),
    oldPrice: typeof data.oldPrice === 'number' && data.oldPrice > 0 ? data.oldPrice : undefined,
    stockStatus:
      data.stockStatus === 'كمية محدودة' ? 'كمية محدودة' : 'متوفر في المخزون',
    warrantyMonths: Number(data.warrantyMonths ?? 24),
    highlight: String(data.highlight || ''),
    description: String(data.description || ''),
    image: typeof data.imageUrl === 'string' && data.imageUrl.length > 0 ? data.imageUrl : undefined,
    isSvgIllustration: Boolean(data.isSvgIllustration),
    popularityScore: Number(data.popularityScore ?? 90),
    variants: Array.isArray(data.variants) && data.variants.length > 0
      ? (data.variants as Product['variants'])
      : [{ id: 'standard', label: 'الإصدار القياسي الأصلي', priceDelta: 0 }],
    specs: Array.isArray(data.specs) ? (data.specs as Product['specs']) : [],
    boxContents: Array.isArray(data.boxContents) ? (data.boxContents as string[]) : [],
  };
}

export function subscribeProducts(
  onData: (products: Product[]) => void,
  onError?: (err: Error) => void
) {
  const path = 'products';
  const q = query(collection(db, path), orderBy('createdAt', 'desc'));
  return onSnapshot(
    q,
    (snapshot) => {
      const list = snapshot.docs.map((d) =>
        mapDocToProduct(d.id, d.data() as Record<string, unknown>)
      );
      onData(list);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError?.(wrapped as Error);
      }
    }
  );
}

export async function createProductInFirestore(
  input: ProductInput,
  ownerUid: string,
  customId?: string
): Promise<string> {
  const id = customId || `prod_${Date.now()}_${Math.floor(100 + Math.random() * 900)}`;
  const path = `products/${id}`;
  const payload: Record<string, unknown> = {
    sku: input.sku.slice(0, 32),
    name: input.name.slice(0, 160),
    brand: input.brand.slice(0, 80),
    category: input.category,
    categoryLabel: input.categoryLabel,
    price: Number(input.price),
    stockStatus: input.stockStatus,
    warrantyMonths: Number(input.warrantyMonths),
    highlight: input.highlight.slice(0, 240),
    description: input.description.slice(0, 2000),
    popularityScore: Number(input.popularityScore),
    variants: input.variants.slice(0, 10),
    specs: input.specs.slice(0, 20),
    boxContents: input.boxContents.slice(0, 15),
    ownerUid,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (typeof input.oldPrice === 'number' && input.oldPrice > 0) {
    payload.oldPrice = input.oldPrice;
  }
  if (input.image && input.image.length <= 350000) {
    payload.imageUrl = input.image;
  }
  if (input.isSvgIllustration) {
    payload.isSvgIllustration = true;
  }

  try {
    await setDoc(doc(db, 'products', id), payload);
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateProductInFirestore(
  productId: string,
  input: ProductInput
): Promise<void> {
  const path = `products/${productId}`;
  const payload: Record<string, unknown> = {
    sku: input.sku.slice(0, 32),
    name: input.name.slice(0, 160),
    brand: input.brand.slice(0, 80),
    category: input.category,
    categoryLabel: input.categoryLabel,
    price: Number(input.price),
    oldPrice:
      typeof input.oldPrice === 'number' && input.oldPrice > 0 ? input.oldPrice : null,
    stockStatus: input.stockStatus,
    warrantyMonths: Number(input.warrantyMonths),
    highlight: input.highlight.slice(0, 240),
    description: input.description.slice(0, 2000),
    imageUrl: input.image && input.image.length <= 350000 ? input.image : null,
    isSvgIllustration: Boolean(input.isSvgIllustration),
    popularityScore: Number(input.popularityScore),
    variants: input.variants.slice(0, 10),
    specs: input.specs.slice(0, 20),
    boxContents: input.boxContents.slice(0, 15),
    updatedAt: serverTimestamp(),
  };

  try {
    await updateDoc(doc(db, 'products', productId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteProductInFirestore(productId: string): Promise<void> {
  const path = `products/${productId}`;
  try {
    await deleteDoc(doc(db, 'products', productId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function seedStarterCatalogInFirestore(ownerUid: string): Promise<void> {
  for (const p of PRODUCTS) {
    await createProductInFirestore(
      {
        sku: p.sku,
        name: p.name,
        brand: p.brand,
        category: p.category,
        categoryLabel: p.categoryLabel,
        price: p.price,
        oldPrice: p.oldPrice,
        stockStatus: p.stockStatus,
        warrantyMonths: p.warrantyMonths,
        highlight: p.highlight,
        description: p.description,
        image: p.image,
        isSvgIllustration: p.isSvgIllustration,
        popularityScore: p.popularityScore,
        variants: p.variants,
        specs: p.specs,
        boxContents: p.boxContents,
      },
      ownerUid,
      p.id
    );
  }
}

export async function submitOrderToFirestore(order: {
  orderNumber: string;
  customerName: string;
  phone: string;
  governorate: string;
  address: string;
  notes?: string;
  paymentMethod: PaymentMethod;
  items: OrderLineItem[];
  subtotal: number;
  shipping: number;
  total: number;
}): Promise<string> {
  const orderId = `ord_${Date.now()}_${Math.floor(100 + Math.random() * 900)}`;
  const path = `orders/${orderId}`;
  const payload: Record<string, unknown> = {
    orderNumber: order.orderNumber,
    customerName: order.customerName.slice(0, 120),
    phone: order.phone,
    governorate: order.governorate.slice(0, 60),
    address: order.address.slice(0, 400),
    paymentMethod: order.paymentMethod,
    items: order.items.slice(0, 50),
    subtotal: Number(order.subtotal),
    shipping: Number(order.shipping),
    total: Number(order.total),
    status: 'new',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (order.notes && order.notes.trim().length > 0) {
    payload.notes = order.notes.trim().slice(0, 300);
  }

  try {
    await setDoc(doc(db, 'orders', orderId), payload);
    return orderId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export function subscribeOrders(
  onData: (orders: StoreOrder[]) => void,
  onError?: (err: Error) => void
) {
  const path = 'orders';
  const q = query(collection(db, path), orderBy('createdAt', 'desc'));
  return onSnapshot(
    q,
    (snapshot) => {
      const list = snapshot.docs.map((d) => {
        const data = d.data() as Record<string, unknown>;
        return {
          id: d.id,
          orderNumber: String(data.orderNumber || d.id),
          customerName: String(data.customerName || ''),
          phone: String(data.phone || ''),
          governorate: String(data.governorate || ''),
          address: String(data.address || ''),
          notes: typeof data.notes === 'string' ? data.notes : undefined,
          paymentMethod:
            data.paymentMethod === 'instapay' ||
            data.paymentMethod === 'vodafone_cash' ||
            data.paymentMethod === 'wallet'
              ? data.paymentMethod
              : 'cod',
          items: Array.isArray(data.items) ? (data.items as OrderLineItem[]) : [],
          subtotal: Number(data.subtotal || 0),
          shipping: Number(data.shipping || 0),
          total: Number(data.total || 0),
          status: (data.status as OrderStatus) || 'new',
          createdAt: (data.createdAt as Timestamp | null) ?? null,
        } satisfies StoreOrder;
      });
      onData(list);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError?.(wrapped as Error);
      }
    }
  );
}

export async function updateOrderStatusInFirestore(
  orderId: string,
  status: OrderStatus
): Promise<void> {
  const path = `orders/${orderId}`;
  try {
    await updateDoc(doc(db, 'orders', orderId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}
