import { useState, useEffect, useRef } from 'react';
import {
  X,
  LogIn,
  LogOut,
  Bell,
  BellOff,
  ExternalLink,
  RefreshCw,
  Mail,
  Phone,
  Send,
  Check,
} from 'lucide-react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  collection,
  query,
  orderBy,
  onSnapshot,
  type Timestamp,
} from 'firebase/firestore';
import {
  auth,
  db,
  ADMIN_EMAIL,
  FIREBASE_CONSOLE_URL,
  isVerifiedAdmin,
  signInAdmin,
  signOutAdmin,
  updateApplicationStatus,
  updateOrderStatus,
  sendApplicationEmailNotification,
  handleFirestoreError,
  OperationType,
  type StoredApplication,
  type StoredOrder,
  type StoredProduct,
  type ApplicationStatus,
  type OrderStatus,
} from '../firebase';
import { CatalogAgentTab } from './CatalogAgentTab';

interface AdminPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

function formatDate(ts?: Timestamp | null): string {
  if (!ts) return 'Tikko';
  try {
    return ts.toDate().toLocaleString('lv-LV', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return 'Tikko';
  }
}

const APP_STATUS_LABELS: Record<ApplicationStatus, string> = {
  new: 'Jauns',
  in_review: 'Apstrādē',
  completed: 'Pabeigts',
};

const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  new: 'Jauns',
  processing: 'Sagatavo ES bāzē',
  shipped: 'Nosūtīts',
  completed: 'Piegādāts',
};

export function AdminPanel({ isOpen, onClose }: AdminPanelProps) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState('');

  const [activeTab, setActiveTab] = useState<'applications' | 'orders' | 'agent'>('applications');
  const [applications, setApplications] = useState<StoredApplication[]>([]);
  const [orders, setOrders] = useState<StoredOrder[]>([]);
  const [publishedProducts, setPublishedProducts] = useState<StoredProduct[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [alertsEnabled, setAlertsEnabled] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [testingEmail, setTestingEmail] = useState(false);
  const [emailStatusMsg, setEmailStatusMsg] = useState('');

  const prevAppCountRef = useRef<number | null>(null);
  const prevOrderCountRef = useRef<number | null>(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
    });
    return () => unsub();
  }, []);

  const authorized = isVerifiedAdmin(user);

  useEffect(() => {
    if (!isOpen || !authReady || !authorized) {
      return;
    }

    setLoadingData(true);

    const appsQuery = query(
      collection(db, 'applications'),
      orderBy('createdAt', 'desc')
    );
    const unsubApps = onSnapshot(
      appsQuery,
      (snapshot) => {
        const list: StoredApplication[] = snapshot.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<StoredApplication, 'id'>),
        }));

        if (
          alertsEnabled &&
          prevAppCountRef.current !== null &&
          list.length > prevAppCountRef.current &&
          typeof Notification !== 'undefined' &&
          Notification.permission === 'granted'
        ) {
          new Notification('NordVolt: Jauns klienta pieteikums!', {
            body: `${list[0].name} — ${list[0].trackTitle}`,
          });
        }
        prevAppCountRef.current = list.length;
        setApplications(list);
        setLoadingData(false);
      },
      (error) => {
        setLoadingData(false);
        handleFirestoreError(error, OperationType.LIST, 'applications');
      }
    );

    const ordersQuery = query(
      collection(db, 'orders'),
      orderBy('createdAt', 'desc')
    );
    const unsubOrders = onSnapshot(
      ordersQuery,
      (snapshot) => {
        const list: StoredOrder[] = snapshot.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<StoredOrder, 'id'>),
        }));

        if (
          alertsEnabled &&
          prevOrderCountRef.current !== null &&
          list.length > prevOrderCountRef.current &&
          typeof Notification !== 'undefined' &&
          Notification.permission === 'granted'
        ) {
          new Notification('NordVolt: Jauns veikala pasūtījums!', {
            body: `${list[0].customerName} — €${list[0].totalEur}`,
          });
        }
        prevOrderCountRef.current = list.length;
        setOrders(list);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'orders');
      }
    );

    const productsQuery = query(
      collection(db, 'products'),
      orderBy('createdAt', 'desc')
    );
    const unsubProducts = onSnapshot(
      productsQuery,
      (snapshot) => {
        const list: StoredProduct[] = snapshot.docs.map((d) => ({
          ...(d.data() as StoredProduct),
          id: d.id,
        }));
        setPublishedProducts(list);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'products');
      }
    );

    return () => {
      unsubApps();
      unsubOrders();
      unsubProducts();
    };
  }, [isOpen, authReady, authorized, alertsEnabled]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleLogin = async () => {
    setAuthError('');
    try {
      await signInAdmin();
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : 'Neizdevās pieslēgties ar Google kontu.'
      );
    }
  };

  const toggleBrowserAlerts = async () => {
    if (alertsEnabled) {
      setAlertsEnabled(false);
      return;
    }
    if (typeof Notification !== 'undefined') {
      const perm = await Notification.requestPermission();
      if (perm === 'granted') {
        setAlertsEnabled(true);
      } else {
        setAuthError(
          'Pārlūka paziņojumi ir bloķēti. Varat tos atļaut pārlūka adreses joslā.'
        );
      }
    }
  };

  const handleTestEmailNotification = async () => {
    setTestingEmail(true);
    setEmailStatusMsg('');
    try {
      const res = await sendApplicationEmailNotification({
        refNumber: `NV-TEST-${Math.floor(100 + Math.random() * 900)}`,
        trackId: 'private-solar',
        trackTitle: 'Testa paziņojums (E-pasta pārbaude)',
        scopes: ['Pilna sistēmas uzstādīšana, montāža un testēšana'],
        clientType: 'private',
        gridCapacity: '3 fāzes, 25A (līdz 17 kW)',
        mountType: 'Slīpais jumts (dakstiņš / skārds)',
        hasTechConditions: 'no',
        location: 'Rīga, Latvija',
        name: 'NordVolt E-pasta Pārbaude',
        phone: '+371 20 000 000',
        email: ADMIN_EMAIL,
        notes:
          'Šis ir testa paziņojums, lai pārbaudītu e-pasta piegādi uz ginsons767@gmail.com.',
      });

      if (res.ok) {
        setEmailStatusMsg(
          `Testa e-pasts nosūtīts uz ${ADMIN_EMAIL}! Ja šī ir pirmā reize, atveriet savu Gmail pastkasti (arī Spam/Reklāmas) un nospiediet "Activate Form" vēstulē no FormSubmit.`
        );
      } else {
        setEmailStatusMsg(
          `Pieprasījums nosūtīts uz ${ADMIN_EMAIL}. Pirmajā reizē pārbaudiet savu Gmail pastkasti (${ADMIN_EMAIL}) un apstipriniet FormSubmit aktivizācijas saiti${
            res.message ? ` (${res.message})` : ''
          }.`
        );
      }
    } finally {
      setTestingEmail(false);
    }
  };

  const newAppsCount = applications.filter((a) => a.status === 'new').length;
  const newOrdersCount = orders.filter((o) => o.status === 'new').length;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 backdrop-blur-xs p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="NordVolt Administrācijas panelis"
      onClick={onClose}
    >
      <div
        className="bg-white border border-slate-200 rounded-xl w-full max-w-5xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4 bg-slate-50">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900">
              Pieteikumu un pasūtījumu pārvaldība
            </h2>
            <p className="text-xs text-slate-500">
              Tiešsaistes savienojums ar Firestore datubāzi
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Aizvērt administrācijas paneli"
            className="w-9 h-9 rounded-lg border border-slate-200 bg-white flex items-center justify-center text-slate-600 hover:text-slate-900 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {!authReady ? (
            <div className="py-12 text-center text-sm text-slate-500">
              Pārbauda piekļuvi...
            </div>
          ) : !user ? (
            <div className="max-w-md mx-auto py-10 text-center space-y-5">
              <h3 className="font-display text-xl font-semibold text-slate-900">
                Pieslēdzieties kā administrators
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Klientu pieteikumi un pasūtījumi satur personas datus, tāpēc tiem var
                piekļūt tikai ar jūsu autorizēto Google kontu ({ADMIN_EMAIL}).
              </p>
              {authError && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700">
                  {authError}
                </div>
              )}
              <button
                type="button"
                onClick={handleLogin}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer"
              >
                <LogIn className="w-4 h-4" />
                <span>Ieiet ar Google kontu</span>
              </button>
            </div>
          ) : !authorized ? (
            <div className="max-w-md mx-auto py-10 text-center space-y-4">
              <h3 className="font-display text-lg font-semibold text-slate-900">
                Nav administratora tiesību
              </h3>
              <p className="text-sm text-slate-600">
                Jūs esat pieslēdzies kā <span className="font-mono">{user.email}</span>.
                Piekļuve datubāzei atļauta tikai kontam{' '}
                <span className="font-mono">{ADMIN_EMAIL}</span>.
              </p>
              <button
                type="button"
                onClick={() => signOutAdmin()}
                className="inline-flex items-center gap-2 px-4 py-2.5 border border-slate-300 text-slate-700 text-sm font-medium rounded-lg hover:bg-slate-50 cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>Iziet</span>
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Kontroles josla */}
              <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200">
                <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
                  <button
                    type="button"
                    onClick={() => setActiveTab('applications')}
                    className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                      activeTab === 'applications'
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Pieteikumi ({applications.length})
                    {newAppsCount > 0 ? ` · ${newAppsCount} jauni` : ''}
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('orders')}
                    className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                      activeTab === 'orders'
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Pasūtījumi ({orders.length})
                    {newOrdersCount > 0 ? ` · ${newOrdersCount} jauni` : ''}
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('agent')}
                    className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                      activeTab === 'agent'
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Vairumtirgotāja sinhronizācija ({publishedProducts.length})
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={toggleBrowserAlerts}
                    className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                      alertsEnabled
                        ? 'border-amber-600 bg-amber-50 text-amber-900'
                        : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {alertsEnabled ? (
                      <Bell className="w-3.5 h-3.5 text-amber-600" />
                    ) : (
                      <BellOff className="w-3.5 h-3.5" />
                    )}
                    <span>
                      {alertsEnabled
                        ? 'Pārlūka paziņojumi ieslēgti'
                        : 'Ieslēgt paziņojumus'}
                    </span>
                  </button>

                  <a
                    href={FIREBASE_CONSOLE_URL}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors"
                  >
                    <span>Firebase Konsole</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>

                  <button
                    type="button"
                    onClick={() => signOutAdmin()}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Iziet</span>
                  </button>
                </div>
              </div>

              {authError && (
                <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-900">
                  {authError}
                </div>
              )}

              {loadingData ? (
                <div className="py-12 flex items-center justify-center gap-2 text-sm text-slate-500">
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Ielādē datus no Firestore...</span>
                </div>
              ) : activeTab === 'applications' ? (
                <div className="space-y-4">
                  {/* E-pasta paziņojumu statuss uz ginsons767@gmail.com */}
                  <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-900">
                        <Mail className="w-4 h-4 text-amber-600 shrink-0" />
                        <span>
                          Automātiskie e-pasta paziņojumi pieslēgti uz:{' '}
                          <span className="font-mono">{ADMIN_EMAIL}</span>
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        Katrs jaunais klienta pieteikums tiek saglabāts šeit datubāzē un
                        automātiski pārsūtīts uz jūsu e-pastu. Nospiediet pogu pa labi, lai
                        nosūtītu testa vēstuli (pirmajā reizē Gmail pastkastē jāapstiprina
                        aktivizācijas poga).
                      </p>
                      {emailStatusMsg && (
                        <p className="text-xs font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2 mt-2 flex items-start gap-2">
                          <Check className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                          <span>{emailStatusMsg}</span>
                        </p>
                      )}
                    </div>

                    <button
                      type="button"
                      disabled={testingEmail}
                      onClick={handleTestEmailNotification}
                      className="inline-flex items-center gap-2 px-4 py-2.5 bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5 text-amber-400" />
                      <span>
                        {testingEmail
                          ? 'Sūta testa e-pastu...'
                          : 'Nosūtīt testa e-pastu / Aktivizēt'}
                      </span>
                    </button>
                  </div>

                  {applications.length === 0 ? (
                    <div className="py-12 text-center bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-600">
                      Pagaidām nav neviena iesniegta pieteikuma. Tiklīdz klients aizpildīs
                      anketu, tas uzreiz parādīsies šeit un tiks nosūtīts uz {ADMIN_EMAIL}.
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {applications.map((app) => (
                        <div
                          key={app.id}
                          className="border border-slate-200 rounded-xl p-5 bg-white space-y-3"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <div>
                              <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
                                <span className="font-mono font-semibold text-slate-900">
                                  #{app.refNumber}
                                </span>
                                <span aria-hidden="true">·</span>
                                <span>{formatDate(app.createdAt)}</span>
                                <span aria-hidden="true">·</span>
                                <span>
                                  {app.clientType === 'business'
                                    ? `Uzņēmums${app.company ? `: ${app.company}` : ''}`
                                    : 'Privātpersona'}
                                </span>
                              </div>
                              <h3 className="font-display text-base font-semibold text-slate-900">
                                {app.name} — {app.trackTitle}
                              </h3>
                            </div>

                            <div className="flex flex-wrap items-center gap-2">
                              <a
                                href={`mailto:${app.email}?subject=${encodeURIComponent(
                                  `NordVolt piedāvājums pieteikumam #${app.refNumber} (${app.trackTitle})`
                                )}`}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-slate-200 hover:border-slate-400 rounded-lg text-slate-700 hover:text-slate-900 transition-colors"
                              >
                                <Mail className="w-3.5 h-3.5 text-amber-600" />
                                <span>Atbildēt e-pastā</span>
                              </a>
                              <a
                                href={`tel:${app.phone}`}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-slate-200 hover:border-slate-400 rounded-lg text-slate-700 hover:text-slate-900 transition-colors"
                              >
                                <Phone className="w-3.5 h-3.5 text-amber-600" />
                                <span>Zvanīt</span>
                              </a>

                              <label className="sr-only" htmlFor={`status-${app.id}`}>
                                Statuss
                              </label>
                              <select
                                id={`status-${app.id}`}
                                disabled={updatingId === app.id}
                                value={app.status}
                                onChange={async (e) => {
                                  const next = e.target.value as ApplicationStatus;
                                  setUpdatingId(app.id);
                                  try {
                                    await updateApplicationStatus(app.id, next);
                                  } finally {
                                    setUpdatingId(null);
                                  }
                                }}
                                className="px-3 py-1.5 text-xs font-medium border border-slate-300 rounded-lg bg-slate-50 text-slate-900 cursor-pointer"
                              >
                                {Object.entries(APP_STATUS_LABELS).map(([val, label]) => (
                                  <option key={val} value={val}>
                                    {label}
                                  </option>
                                ))}
                              </select>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-slate-700 bg-slate-50 p-3.5 rounded-lg border border-slate-100">
                            <div>
                              <span className="text-slate-500 block">Kontakti</span>
                              <span className="font-medium">
                                {app.phone} · {app.email}
                              </span>
                            </div>
                            <div>
                              <span className="text-slate-500 block">Objekts / Jauda</span>
                              <span className="font-medium">
                                {app.location} · {app.gridCapacity}
                              </span>
                            </div>
                            <div>
                              <span className="text-slate-500 block">Novietojums</span>
                              <span className="font-medium">{app.mountType}</span>
                            </div>
                          </div>

                          <div className="text-xs text-slate-600">
                            <span className="font-medium text-slate-800">Darbu apjoms: </span>
                            {app.scopes.join(' · ')}
                          </div>

                          {app.notes && (
                            <p className="text-xs text-slate-700 bg-amber-50/50 border border-amber-200/70 rounded-lg p-3 whitespace-pre-line">
                              {app.notes}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ) : activeTab === 'agent' ? (
                <CatalogAgentTab publishedProducts={publishedProducts} />
              ) : orders.length === 0 ? (
                <div className="py-12 text-center bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-600">
                  Pagaidām nav neviena veikala pasūtījuma. Tiklīdz klients pasūtīs preces
                  grozā, pasūtījums parādīsies šeit.
                </div>
              ) : (
                <div className="space-y-4">
                  {orders.map((ord) => (
                    <div
                      key={ord.id}
                      className="border border-slate-200 rounded-xl p-5 bg-white space-y-3"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
                            <span className="font-mono font-semibold text-slate-900">
                              #{ord.orderNumber}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{formatDate(ord.createdAt)}</span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono font-semibold text-slate-900 tabular-nums">
                              €{ord.totalEur.toLocaleString('lv-LV')}
                            </span>
                          </div>
                          <h3 className="font-display text-base font-semibold text-slate-900">
                            {ord.customerName}
                          </h3>
                        </div>

                        <select
                          disabled={updatingId === ord.id}
                          value={ord.status}
                          onChange={async (e) => {
                            const next = e.target.value as OrderStatus;
                            setUpdatingId(ord.id);
                            try {
                              await updateOrderStatus(ord.id, next);
                            } finally {
                              setUpdatingId(null);
                            }
                          }}
                          className="px-3 py-1.5 text-xs font-medium border border-slate-300 rounded-lg bg-slate-50 text-slate-900 cursor-pointer"
                        >
                          {Object.entries(ORDER_STATUS_LABELS).map(([val, label]) => (
                            <option key={val} value={val}>
                              {label}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-700 bg-slate-50 p-3.5 rounded-lg border border-slate-100">
                        <div>
                          <span className="text-slate-500 block">Kontakti</span>
                          <span className="font-medium">
                            {ord.phone} · {ord.email}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-500 block">Piegādes adrese</span>
                          <span className="font-medium">
                            {ord.address}
                            {ord.postalCode ? `, ${ord.postalCode}` : ''}
                          </span>
                        </div>
                      </div>

                      <div className="text-xs text-slate-700 space-y-1">
                        {ord.items.map((item, idx) => (
                          <div
                            key={`${item.productId}-${idx}`}
                            className="flex justify-between gap-4"
                          >
                            <span>
                              {item.quantity} × {item.name}
                            </span>
                            <span className="font-mono tabular-nums">
                              €{(item.unitPriceEur * item.quantity).toLocaleString('lv-LV')}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
