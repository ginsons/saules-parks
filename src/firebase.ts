import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  getDoc,
  getDocFromServer,
  setDoc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
  type Timestamp,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';
import { type ImageKey, type ProductCategory } from './data/catalog';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

export const ADMIN_EMAIL = 'ginsons767@gmail.com';
export const FIREBASE_CONSOLE_URL = `https://console.firebase.google.com/project/${firebaseConfig.projectId}/firestore/databases/${firebaseConfig.firestoreDatabaseId}/data`;

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (
      error instanceof Error &&
      error.message.includes('the client is offline')
    ) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

void testConnection();

export function isVerifiedAdmin(user: User | null): boolean {
  return Boolean(
    user &&
      user.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase() &&
      user.emailVerified
  );
}

export async function signInAdmin() {
  return signInWithPopup(auth, googleProvider);
}

export async function signOutAdmin() {
  return signOut(auth);
}

export type ApplicationStatus = 'new' | 'in_review' | 'completed';
export type OrderStatus = 'new' | 'processing' | 'shipped' | 'completed';

export interface ApplicationPayload {
  refNumber: string;
  trackId:
    | 'private-solar'
    | 'off-grid'
    | 'powerbank-install'
    | 'commercial-solar'
    | 'bess-balancing'
    | 'solar-park'
    | 'hardware-delivery';
  trackTitle: string;
  scopes: string[];
  clientType: 'private' | 'business';
  gridCapacity: string;
  mountType: string;
  hasTechConditions: 'no' | 'yes' | 'unsure';
  location: string;
  name: string;
  company?: string;
  phone: string;
  email: string;
  notes?: string;
}

export interface StoredApplication extends ApplicationPayload {
  id: string;
  status: ApplicationStatus;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface OrderItemRecord {
  productId: string;
  name: string;
  quantity: number;
  unitPriceEur: number;
}

export interface OrderPayload {
  orderNumber: string;
  customerName: string;
  phone: string;
  email: string;
  address: string;
  postalCode?: string;
  paymentMethod: 'invoice' | 'card' | 'cod';
  items: OrderItemRecord[];
  subtotalEur: number;
  shippingEur: number;
  totalEur: number;
}

export interface StoredOrder extends OrderPayload {
  id: string;
  status: OrderStatus;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface StoreProductPayload {
  id: string;
  name: string;
  category: Exclude<ProductCategory, 'all'>;
  categoryLabel: string;
  manufacturer?: string;
  sku?: string;
  wholesalePriceEur: number;
  markupPercent: number;
  priceEur: number;
  unitLabel: string;
  deliveryDays: string;
  powerSpec: string;
  warranty: string;
  shortDesc: string;
  fullDesc: string;
  specs: { label: string; value: string }[];
  imageKey: ImageKey;
  imageUrl?: string;
  stockQty?: number;
  stockNote: string;
  sourceUrl?: string;
  published: boolean;
}

export interface StoredProduct extends StoreProductPayload {
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface PublicStoreSettings {
  hideDemoCatalog: boolean;
  updatedAt?: Timestamp | null;
}

export interface WholesaleSyncSettings {
  feedUrl?: string;
  feedFormat?: 'auto' | 'csv' | 'json' | 'xml';
  markupPercent?: number;
  authHeaderName?: string;
  lastSyncAt?: string;
  lastSyncedCount?: number;
  updatedAt?: Timestamp | null;
}

function sanitizeId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 128);
}

export async function submitApplicationToFirestore(payload: ApplicationPayload) {
  const docId = sanitizeId(`${payload.refNumber}-${Date.now()}`);
  const path = `applications/${docId}`;
  try {
    const cleanData: Record<string, unknown> = {
      refNumber: payload.refNumber.slice(0, 32),
      trackId: payload.trackId,
      trackTitle: payload.trackTitle.slice(0, 140),
      scopes: payload.scopes.slice(0, 10).map((s) => s.slice(0, 200)),
      clientType: payload.clientType,
      gridCapacity: payload.gridCapacity.slice(0, 120),
      mountType: payload.mountType.slice(0, 120),
      hasTechConditions: payload.hasTechConditions,
      location: payload.location.slice(0, 200),
      name: payload.name.slice(0, 120),
      phone: payload.phone.slice(0, 40),
      email: payload.email.slice(0, 140),
      status: 'new',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (payload.company?.trim()) {
      cleanData.company = payload.company.trim().slice(0, 140);
    }
    if (payload.notes?.trim()) {
      cleanData.notes = payload.notes.trim().slice(0, 1500);
    }
    await setDoc(doc(db, 'applications', docId), cleanData);
    return docId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function sendApplicationEmailNotification(
  payload: ApplicationPayload
): Promise<{ ok: boolean; message?: string }> {
  const formPayload = {
    _subject: `Jauns NordVolt pieteikums #${payload.refNumber} — ${payload.trackTitle}`,
    _template: 'table',
    _captcha: 'false',
    Pieteikuma_Nr: payload.refNumber,
    Izveletais_Virziens: payload.trackTitle,
    Klients: `${payload.name}${payload.company ? ` (${payload.company})` : ''} [${
      payload.clientType === 'business' ? 'Uzņēmums' : 'Privātpersona'
    }]`,
    Talrunis: payload.phone,
    Klienta_Epasts: payload.email,
    Objekta_Adrese: payload.location,
    Piesleguma_Jauda: payload.gridCapacity,
    Novietojums: payload.mountType,
    ST_Tehniskie_Noteikumi:
      payload.hasTechConditions === 'yes'
        ? 'Ir saņemti'
        : payload.hasTechConditions === 'no'
          ? 'Nav, nepieciešams nokārtot'
          : 'Nav zināms',
    Darbu_Apjoms: payload.scopes.join(' | '),
    Piezimes_Un_Iekartas: payload.notes || 'Nav papildu piezīmju',
  };

  let formSubmitOk = false;
  let formSubmitMsg = '';

  try {
    const resp = await fetch(
      `https://formsubmit.co/ajax/${encodeURIComponent(ADMIN_EMAIL)}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify(formPayload),
      }
    );
    const data = (await resp.json().catch(() => ({}))) as {
      success?: string | boolean;
      message?: string;
    };
    formSubmitOk = resp.ok && (data.success === 'true' || data.success === true);
    formSubmitMsg = data.message || '';
  } catch {
    // Non-fatal if blocked by browser privacy extension
  }

  try {
    await fetch('/api/notify-application', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
  } catch {
    // Non-fatal fallback
  }

  return { ok: formSubmitOk, message: formSubmitMsg };
}

export async function submitOrderToFirestore(payload: OrderPayload) {
  const docId = sanitizeId(`${payload.orderNumber}-${Date.now()}`);
  const path = `orders/${docId}`;
  try {
    const cleanData: Record<string, unknown> = {
      orderNumber: payload.orderNumber.slice(0, 32),
      customerName: payload.customerName.slice(0, 140),
      phone: payload.phone.slice(0, 40),
      email: payload.email.slice(0, 140),
      address: payload.address.slice(0, 240),
      paymentMethod: payload.paymentMethod,
      items: payload.items.slice(0, 30),
      subtotalEur: payload.subtotalEur,
      shippingEur: payload.shippingEur,
      totalEur: payload.totalEur,
      status: 'new',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (payload.postalCode?.trim()) {
      cleanData.postalCode = payload.postalCode.trim().slice(0, 24);
    }
    await setDoc(doc(db, 'orders', docId), cleanData);
    return docId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateApplicationStatus(
  id: string,
  status: ApplicationStatus
) {
  const path = `applications/${id}`;
  try {
    await updateDoc(doc(db, 'applications', id), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateOrderStatus(id: string, status: OrderStatus) {
  const path = `orders/${id}`;
  try {
    await updateDoc(doc(db, 'orders', id), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function publishProductToFirestore(payload: StoreProductPayload) {
  const docId = sanitizeId(payload.id);
  const path = `products/${docId}`;
  try {
    const docRef = doc(db, 'products', docId);
    const existingSnap = await getDoc(docRef);
    const createdAtValue = existingSnap.exists()
      ? existingSnap.data().createdAt
      : serverTimestamp();

    const cleanData: Record<string, unknown> = {
      id: docId,
      name: payload.name.slice(0, 160),
      category: payload.category,
      categoryLabel: payload.categoryLabel.slice(0, 80),
      wholesalePriceEur: Math.max(0, Number(payload.wholesalePriceEur)),
      markupPercent: Math.min(500, Math.max(0, Number(payload.markupPercent))),
      priceEur: Math.max(1, Number(payload.priceEur)),
      unitLabel: payload.unitLabel.slice(0, 80),
      deliveryDays: payload.deliveryDays.slice(0, 80),
      powerSpec: payload.powerSpec.slice(0, 140),
      warranty: payload.warranty.slice(0, 140),
      shortDesc: payload.shortDesc.slice(0, 400),
      fullDesc: payload.fullDesc.slice(0, 2000),
      specs: payload.specs.slice(0, 12),
      imageKey: payload.imageKey,
      stockNote: payload.stockNote.slice(0, 80),
      published: payload.published,
      createdAt: createdAtValue,
      updatedAt: serverTimestamp(),
    };
    if (payload.manufacturer?.trim()) {
      cleanData.manufacturer = payload.manufacturer.trim().slice(0, 80);
    }
    if (payload.sku?.trim()) {
      cleanData.sku = payload.sku.trim().slice(0, 80);
    }
    if (payload.imageUrl?.trim()) {
      cleanData.imageUrl = payload.imageUrl.trim().slice(0, 500);
    }
    if (typeof payload.stockQty === 'number' && Number.isFinite(payload.stockQty)) {
      cleanData.stockQty = Math.max(0, Math.round(payload.stockQty));
    }
    if (payload.sourceUrl?.trim()) {
      cleanData.sourceUrl = payload.sourceUrl.trim().slice(0, 400);
    }
    await setDoc(docRef, cleanData);
    return docId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateStoreProductPrice(
  product: StoredProduct,
  newPriceEur: number
) {
  const path = `products/${product.id}`;
  try {
    await updateDoc(doc(db, 'products', product.id), {
      priceEur: Math.max(1, Math.round(newPriceEur)),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteStoreProduct(id: string) {
  const path = `products/${id}`;
  try {
    await deleteDoc(doc(db, 'products', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function savePublicStoreSettings(hideDemoCatalog: boolean) {
  const path = 'settings/public';
  try {
    await setDoc(doc(db, 'settings', 'public'), {
      hideDemoCatalog: Boolean(hideDemoCatalog),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveWholesaleSyncSettings(
  config: Omit<WholesaleSyncSettings, 'updatedAt'>
) {
  const path = 'settings/wholesale_sync';
  try {
    const cleanData: Record<string, unknown> = {
      updatedAt: serverTimestamp(),
    };
    if (config.feedUrl?.trim()) {
      cleanData.feedUrl = config.feedUrl.trim().slice(0, 500);
    }
    if (config.feedFormat) {
      cleanData.feedFormat = config.feedFormat;
    }
    if (typeof config.markupPercent === 'number' && Number.isFinite(config.markupPercent)) {
      cleanData.markupPercent = Math.min(500, Math.max(0, config.markupPercent));
    }
    if (config.authHeaderName?.trim()) {
      cleanData.authHeaderName = config.authHeaderName.trim().slice(0, 80);
    }
    if (config.lastSyncAt?.trim()) {
      cleanData.lastSyncAt = config.lastSyncAt.trim().slice(0, 64);
    }
    if (typeof config.lastSyncedCount === 'number' && Number.isFinite(config.lastSyncedCount)) {
      cleanData.lastSyncedCount = Math.max(0, Math.round(config.lastSyncedCount));
    }
    await setDoc(doc(db, 'settings', 'wholesale_sync'), cleanData);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}
