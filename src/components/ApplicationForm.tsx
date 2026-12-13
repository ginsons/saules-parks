import { useState, useEffect, type FormEvent } from 'react';
import { Check, CheckCircle2, FileText, Package, Trash2 } from 'lucide-react';
import { PROJECT_TRACKS, type ProjectTrackId } from '../data/catalog';
import {
  submitApplicationToFirestore,
  sendApplicationEmailNotification,
  type ApplicationPayload,
} from '../firebase';
import { type CartItem } from './CartDrawer';

interface ApplicationFormProps {
  selectedTrackId: ProjectTrackId;
  onTrackChange: (trackId: ProjectTrackId) => void;
  preFilledNote?: string;
  requestedItems: CartItem[];
  onRemoveRequestedItem: (productId: string) => void;
  onClearRequestedItems: () => void;
}

interface SubmittedItemSummary {
  name: string;
  quantity: number;
  lineTotalEur: number;
}

interface SubmittedApplication {
  refNumber: string;
  trackTitle: string;
  scopes: string[];
  clientType: string;
  powerOrConsumption: string;
  location: string;
  name: string;
  email: string;
  phone: string;
  requestedItems: SubmittedItemSummary[];
  requestedSubtotalEur: number;
}

const SERVICE_SCOPES = [
  {
    id: 'equipment',
    label: 'Iekārtu piegāde no Eiropas bāzes (3–7 dienas)',
  },
  {
    id: 'installation',
    label: 'Pilna sistēmas uzstādīšana, montāža un testēšana',
  },
  {
    id: 'documentation',
    label: 'Dokumentu sakārtošana (Sadales tīkls / AST, būvvalde, nodošana)',
  },
  {
    id: 'grants',
    label: 'Atbalsta programmu / finansējuma dokumentācijas sagatavošana',
  },
];

export function ApplicationForm({
  selectedTrackId,
  onTrackChange,
  preFilledNote = '',
  requestedItems,
  onRemoveRequestedItem,
  onClearRequestedItems,
}: ApplicationFormProps) {
  const [selectedScopes, setSelectedScopes] = useState<string[]>([
    'equipment',
    'installation',
    'documentation',
  ]);
  const [clientType, setClientType] = useState<'private' | 'business'>('private');
  const [gridCapacity, setGridCapacity] = useState('3 fāzes, 25A (līdz 17 kW)');
  const [mountType, setMountType] = useState('Slīpais jumts (dakstiņš / skārds)');
  const [hasTechConditions, setHasTechConditions] = useState<'no' | 'yes' | 'unsure'>('no');
  const [location, setLocation] = useState('');
  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [notes, setNotes] = useState(preFilledNote);
  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState<SubmittedApplication | null>(null);

  useEffect(() => {
    if (preFilledNote) {
      setNotes(preFilledNote);
    }
  }, [preFilledNote]);

  useEffect(() => {
    if (
      selectedTrackId === 'commercial-solar' ||
      selectedTrackId === 'bess-balancing' ||
      selectedTrackId === 'solar-park'
    ) {
      setClientType('business');
    }
  }, [selectedTrackId]);

  const activeTrack =
    PROJECT_TRACKS.find((t) => t.id === selectedTrackId) || PROJECT_TRACKS[0];

  const requestedSubtotalEur = requestedItems.reduce(
    (sum, item) => sum + item.product.priceEur * item.quantity,
    0
  );

  const toggleScope = (id: string) => {
    setSelectedScopes((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (selectedScopes.length === 0) {
      setErrorMsg('Lūdzu atzīmējiet vismaz vienu nepieciešamo pakalpojuma apjomu.');
      return;
    }

    if (!name.trim() || !phone.trim() || !email.trim() || !location.trim()) {
      setErrorMsg('Lūdzu aizpildiet kontaktinformāciju un objekta atrašanās vietu.');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      setErrorMsg('Lūdzu norādiet korektu e-pasta adresi.');
      return;
    }

    const scopeLabels = SERVICE_SCOPES.filter((s) =>
      selectedScopes.includes(s.id)
    ).map((s) => s.label);

    const itemsSummaryText =
      requestedItems.length > 0
        ? [
            'Izvēlētās iekārtas no kataloga:',
            ...requestedItems.map(
              (item) =>
                `- ${item.quantity} × ${item.product.name} (€${(
                  item.product.priceEur * item.quantity
                ).toLocaleString('lv-LV')})`
            ),
            `Orientējošā iekārtu summa: €${requestedSubtotalEur.toLocaleString('lv-LV')}`,
          ].join('\n')
        : '';

    const combinedNotes = [itemsSummaryText, notes.trim()]
      .filter(Boolean)
      .join('\n\n')
      .slice(0, 1500);

    const submittedItemsSnapshot: SubmittedItemSummary[] = requestedItems.map(
      (item) => ({
        name: item.product.name,
        quantity: item.quantity,
        lineTotalEur: item.product.priceEur * item.quantity,
      })
    );

    const refNumber = `NV-PR-${Math.floor(1000 + Math.random() * 9000)}`;
    setIsSubmitting(true);

    const payload: ApplicationPayload = {
      refNumber,
      trackId: activeTrack.id,
      trackTitle: activeTrack.title,
      scopes: scopeLabels,
      clientType,
      gridCapacity,
      mountType,
      hasTechConditions,
      location: location.trim(),
      name: name.trim(),
      company: company.trim(),
      phone: phone.trim(),
      email: email.trim(),
      notes: combinedNotes,
    };

    try {
      await submitApplicationToFirestore(payload);
      void sendApplicationEmailNotification(payload);

      setSubmitted({
        refNumber,
        trackTitle: activeTrack.title,
        scopes: scopeLabels,
        clientType:
          clientType === 'private'
            ? 'Privātpersona'
            : `Uzņēmums${company ? ` (${company})` : ''}`,
        powerOrConsumption: gridCapacity,
        location: location.trim(),
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        requestedItems: submittedItemsSnapshot,
        requestedSubtotalEur,
      });
      setNotes('');
      onClearRequestedItems();
    } catch {
      setErrorMsg(
        'Neizdevās saglabāt pieteikumu datubāzē. Lūdzu pārbaudiet interneta savienojumu un mēģiniet vēlreiz.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="pieteikties" className="py-16 lg:py-24 bg-slate-50 border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-12">
          <p className="text-xs font-medium text-amber-700 mb-2">
            Skaidra projekta pieteikuma anketa
          </p>
          <h2
            className="font-display text-3xl sm:text-4xl font-semibold text-slate-900 tracking-tight mb-3"
            style={{ textWrap: 'balance' }}
          >
            Piesakieties projektam vai konsultācijai
          </h2>
          <p className="text-base text-slate-600 leading-relaxed">
            Aizpildiet anketu pa soļiem, lai gan jums, gan mūsu inženieriem uzreiz būtu pilna
            skaidrība par projekta virzienu, iekārtām, montāžu un nepieciešamo dokumentāciju.
          </p>
        </div>

        {submitted ? (
          <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-10 max-w-3xl">
            <div className="flex items-start gap-4 mb-6">
              <CheckCircle2 className="w-7 h-7 text-emerald-700 shrink-0 mt-0.5" />
              <div>
                <p className="font-mono text-xs text-emerald-700 mb-1">
                  Pieteikums #{submitted.refNumber} reģistrēts
                </p>
                <h3 className="font-display text-2xl font-semibold text-slate-900 mb-2">
                  Paldies, {submitted.name}! Jūsu pieteikums ir nodots inženieriem.
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Mūsu projektu vadītājs pārbaudīs iekārtu pieejamību Eiropas noliktavā un
                  sazināsies 1 darba dienas laikā ar precīzu piedāvājumu, piegādes laiku un
                  dokumentācijas plānu.
                </p>
              </div>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-lg p-5 mb-6 space-y-3 text-sm">
              <div className="flex justify-between gap-4 pb-2 border-b border-slate-200">
                <span className="text-slate-500">Izvēlētais virziens</span>
                <span className="font-semibold text-slate-900 text-right">
                  {submitted.trackTitle}
                </span>
              </div>
              <div className="flex justify-between gap-4 pb-2 border-b border-slate-200">
                <span className="text-slate-500">Klients un objekts</span>
                <span className="text-slate-900 text-right">
                  {submitted.clientType} · {submitted.location}
                </span>
              </div>
              <div className="flex justify-between gap-4 pb-2 border-b border-slate-200">
                <span className="text-slate-500">Pieslēguma jauda / apjoms</span>
                <span className="font-mono text-xs sm:text-sm text-slate-900 text-right">
                  {submitted.powerOrConsumption}
                </span>
              </div>
              {submitted.requestedItems.length > 0 && (
                <div className="pb-2 border-b border-slate-200">
                  <span className="text-slate-500 block mb-1.5">
                    Pieprasītās iekārtas no kataloga:
                  </span>
                  <ul className="space-y-1">
                    {submitted.requestedItems.map((item) => (
                      <li
                        key={item.name}
                        className="flex items-center justify-between gap-4 text-slate-800"
                      >
                        <span>
                          {item.quantity} × {item.name}
                        </span>
                        <span className="font-mono text-xs tabular-nums">
                          €{item.lineTotalEur.toLocaleString('lv-LV')}
                        </span>
                      </li>
                    ))}
                  </ul>
                  <div className="flex justify-between gap-4 mt-2 pt-2 border-t border-slate-200 font-semibold text-slate-900">
                    <span>Orientējošā iekārtu summa</span>
                    <span className="font-mono tabular-nums">
                      €{submitted.requestedSubtotalEur.toLocaleString('lv-LV')}
                    </span>
                  </div>
                </div>
              )}
              <div>
                <span className="text-slate-500 block mb-1.5">Apstiprinātais darbu apjoms:</span>
                <ul className="space-y-1">
                  {submitted.scopes.map((sc) => (
                    <li key={sc} className="flex items-center gap-2 text-slate-800">
                      <Check className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                      <span>{sc}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setSubmitted(null)}
              className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-sm font-medium rounded-lg transition-colors cursor-pointer"
            >
              Iesniegt vēl vienu pieteikumu
            </button>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
          >
            <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-8">
              {requestedItems.length > 0 && (
                <div className="p-4 sm:p-5 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                      <Package className="w-4 h-4 text-amber-600 shrink-0" />
                      <span>
                        Pieprasījumam pievienotās iekārtas ({requestedItems.length})
                      </span>
                    </div>
                    <a
                      href="#veikals"
                      className="text-xs font-medium text-amber-700 hover:text-amber-800 underline underline-offset-4"
                    >
                      Pievienot vēl iekārtas
                    </a>
                  </div>

                  <ul className="divide-y divide-slate-200 bg-white border border-slate-200 rounded-lg">
                    {requestedItems.map(({ product, quantity }) => (
                      <li
                        key={product.id}
                        className="px-3.5 py-2.5 flex items-center justify-between gap-3 text-sm"
                      >
                        <div className="min-w-0">
                          <span className="font-mono text-xs text-slate-500 mr-2 tabular-nums">
                            {quantity} ×
                          </span>
                          <span className="font-medium text-slate-900">
                            {product.name}
                          </span>
                        </div>
                        <div className="flex items-center gap-3 shrink-0">
                          <span className="font-mono text-xs sm:text-sm font-semibold text-slate-900 tabular-nums">
                            €{(product.priceEur * quantity).toLocaleString('lv-LV')}
                          </span>
                          <button
                            type="button"
                            onClick={() => onRemoveRequestedItem(product.id)}
                            aria-label={`Izņemt ${product.name}`}
                            className="p-1 text-slate-400 hover:text-red-600 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 pt-1">
                    <span>
                      Pēc anketas saņemšanas pārbaudīsim krājumus Eiropas bāzē un
                      apstiprināsim galīgo tāmi.
                    </span>
                    <span className="font-mono font-semibold text-slate-900 tabular-nums">
                      Orientējoši €{requestedSubtotalEur.toLocaleString('lv-LV')}
                    </span>
                  </div>
                </div>
              )}

              {/* 1. Projekta virziens */}
              <div>
                <h3 className="font-display text-lg font-semibold text-slate-900 mb-1">
                  1. Uz ko piesakāties? (Izvēlieties projekta virzienu)
                </h3>
                <p className="text-sm text-slate-500 mb-4">
                  Katrai izvēlei automātiski redzēsiet nepieciešamo dokumentāciju un tipisko apjomu.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {PROJECT_TRACKS.map((track, idx) => {
                    const active = selectedTrackId === track.id;
                    const isLastOdd =
                      PROJECT_TRACKS.length % 2 === 1 && idx === PROJECT_TRACKS.length - 1;
                    return (
                      <button
                        key={track.id}
                        type="button"
                        onClick={() => onTrackChange(track.id)}
                        className={`text-left p-4 rounded-lg border transition-colors cursor-pointer ${
                          isLastOdd ? 'sm:col-span-2 ' : ''
                        }${
                          active
                            ? 'border-slate-900 bg-slate-900 text-white'
                            : 'border-slate-200 bg-white hover:border-slate-400 text-slate-900'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 text-xs mb-1.5">
                          <span
                            className={`font-mono ${
                              active ? 'text-amber-400' : 'text-slate-500'
                            }`}
                          >
                            {track.code}.
                          </span>
                          <span
                            className={`font-mono tabular-nums ${
                              active ? 'text-slate-300' : 'text-slate-500'
                            }`}
                          >
                            {track.typicalScale}
                          </span>
                        </div>
                        <div className="font-display font-semibold text-sm sm:text-base mb-1">
                          {track.title}
                        </div>
                        <div
                          className={`text-xs leading-snug ${
                            active ? 'text-slate-300' : 'text-slate-500'
                          }`}
                        >
                          {track.subtitle}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 2. Pakalpojumu un dokumentācijas apjoms */}
              <div className="pt-6 border-t border-slate-200">
                <h3 className="font-display text-lg font-semibold text-slate-900 mb-1">
                  2. Kāds darbu un dokumentu apjoms jums nepieciešams?
                </h3>
                <p className="text-sm text-slate-500 mb-4">
                  Varat izvēlēties pilnu ierīkošanu ar dokumentiem vai tikai iekārtu piegādi.
                </p>

                <div className="space-y-2.5">
                  {SERVICE_SCOPES.map((scope) => {
                    const checked = selectedScopes.includes(scope.id);
                    return (
                      <label
                        key={scope.id}
                        className={`flex items-center gap-3 p-3.5 rounded-lg border cursor-pointer transition-colors ${
                          checked
                            ? 'border-slate-900 bg-slate-50 text-slate-900'
                            : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleScope(scope.id)}
                          className="w-4 h-4 accent-slate-900 rounded cursor-pointer"
                        />
                        <span className="text-sm font-medium">{scope.label}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* 3. Objekta tehniskie parametri */}
              <div className="pt-6 border-t border-slate-200 space-y-4">
                <h3 className="font-display text-lg font-semibold text-slate-900">
                  3. Objekta un pieslēguma parametri
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1.5">
                      Klienta statuss
                    </label>
                    <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-lg">
                      <button
                        type="button"
                        onClick={() => setClientType('private')}
                        className={`py-2 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                          clientType === 'private'
                            ? 'bg-white text-slate-900 shadow-sm'
                            : 'text-slate-600'
                        }`}
                      >
                        Privātpersona
                      </button>
                      <button
                        type="button"
                        onClick={() => setClientType('business')}
                        className={`py-2 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                          clientType === 'business'
                            ? 'bg-white text-slate-900 shadow-sm'
                            : 'text-slate-600'
                        }`}
                      >
                        Uzņēmums / Investors
                      </button>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="app-grid-capacity"
                      className="block text-xs font-medium text-slate-700 mb-1.5"
                    >
                      Pieslēguma jauda vai plānotā stacija
                    </label>
                    <select
                      id="app-grid-capacity"
                      value={gridCapacity}
                      onChange={(e) => setGridCapacity(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-slate-900"
                    >
                      <option value="1 fāze / 16A–20A (mājas rezerves Power Banka)">
                        1 fāze / 16A–20A (mājas rezerves Power Banka)
                      </option>
                      <option value="Pilnībā autonoma Off-grid sistēma (bez ST pieslēguma)">
                        Pilnībā autonoma Off-grid sistēma (bez tīkla pieslēguma)
                      </option>
                      <option value="3 fāzes, 25A (līdz 17 kW)">
                        3 fāzes, 25A (līdz 17 kW privātmājai)
                      </option>
                      <option value="3 fāzes, 32A–63A (15 kW – 40 kW)">
                        3 fāzes, 32A–63A (15 kW – 40 kW)
                      </option>
                      <option value="50 kW – 500 kW (Komercobjekts / Noliktava)">
                        50 kW – 500 kW (Komercobjekts / Noliktava)
                      </option>
                      <option value="500 kW – 5 MW (BESS balansēšana vai Saules parks)">
                        500 kW – 5 MW (BESS balansēšana vai Saules parks)
                      </option>
                      <option value="Virs 5 MW (Liela mēroga enerģijas parks)">
                        Virs 5 MW (Liela mēroga enerģijas parks)
                      </option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="app-mount-type"
                      className="block text-xs font-medium text-slate-700 mb-1.5"
                    >
                      Novietojums / objekta tips
                    </label>
                    <select
                      id="app-mount-type"
                      value={mountType}
                      onChange={(e) => setMountType(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-slate-900"
                    >
                      <option value="Slīpais jumts (dakstiņš / skārds)">
                        Slīpais jumts (dakstiņš / skārds)
                      </option>
                      <option value="Plakanais komercjumts (balasta sistēma)">
                        Plakanais komercjumts (balasta sistēma)
                      </option>
                      <option value="Zemes gabals (saules parks vai pāļu sistēma)">
                        Zemes gabals (saules parks vai pāļu sistēma)
                      </option>
                      <option value="Tehniskā telpa / āra laukums baterijām (BESS)">
                        Tehniskā telpa / āra laukums baterijām (BESS)
                      </option>
                      <option value="Viensēta vai objekts bez elektrotīkla (Off-grid)">
                        Viensēta vai objekts bez elektrotīkla (Off-grid)
                      </option>
                      <option value="Tikai iekārtu piegāde bez montāžas">
                        Tikai iekārtu piegāde bez montāžas
                      </option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1.5">
                      Vai ir Sadales tīkls / AST tehniskie noteikumi?
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { id: 'no', label: 'Nav, vajag nokārtot' },
                        { id: 'yes', label: 'Jā, jau ir' },
                        { id: 'unsure', label: 'Nezinu' },
                      ].map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() =>
                            setHasTechConditions(opt.id as 'no' | 'yes' | 'unsure')
                          }
                          className={`py-2 px-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                            hasTechConditions === opt.id
                              ? 'border-slate-900 bg-slate-900 text-white'
                              : 'border-slate-300 bg-white text-slate-700'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* 4. Kontaktinformācija */}
              <div className="pt-6 border-t border-slate-200 space-y-4">
                <h3 className="font-display text-lg font-semibold text-slate-900">
                  4. Kontaktinformācija un objekta adrese
                </h3>

                {errorMsg && (
                  <div className="p-3.5 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
                    {errorMsg}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1.5">
                      Vārds, Uzvārds *
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Mārtiņš Kalniņš"
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1.5">
                      Uzņēmuma nosaukums {clientType === 'business' ? '*' : '(neobligāti)'}
                    </label>
                    <input
                      type="text"
                      value={company}
                      onChange={(e) => setCompany(e.target.value)}
                      placeholder="SIA Energo Būve"
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-slate-900"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1.5">
                      Tālrunis *
                    </label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+371 20 000 000"
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1.5">
                      E-pasts *
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="martins@piemers.lv"
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1.5">
                      Objekta novads / adrese *
                    </label>
                    <input
                      type="text"
                      required
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      placeholder="Mārupe / Jelgavas nov."
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-slate-900"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1.5">
                    Papildu piezīmes vai kadastra numurs (pēc izvēles)
                  </label>
                  <textarea
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Piemēram: gada patēriņš 8500 kWh, nepieciešama arī rezerves baterija apkures katlam."
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-slate-900"
                  />
                </div>
              </div>
            </div>

            {/* Tiešais kopsavilkums sānā, lai klients skaidri redz uz ko piesakās */}
            <aside className="lg:col-span-4 lg:sticky lg:top-24 bg-slate-900 text-white rounded-xl p-6 sm:p-7 border border-slate-800 space-y-6">
              <div>
                <div className="flex items-center gap-2 text-xs font-mono text-amber-400 mb-2">
                  <FileText className="w-4 h-4" />
                  <span>Jūsu pieteikuma kopsavilkums</span>
                </div>
                <h3 className="font-display text-xl font-semibold text-white">
                  {activeTrack.title}
                </h3>
                <p className="text-xs text-slate-400 mt-1">{activeTrack.subtitle}</p>
              </div>

              <dl className="space-y-3 text-sm border-t border-slate-800 pt-4">
                <div>
                  <dt className="text-xs text-slate-400">Tipiskais mērogs</dt>
                  <dd className="font-mono text-white tabular-nums mt-0.5">
                    {activeTrack.typicalScale}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-400">Izvēlētais pieslēgums</dt>
                  <dd className="text-slate-200 mt-0.5">{gridCapacity}</dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-400">Novietojums</dt>
                  <dd className="text-slate-200 mt-0.5">{mountType}</dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-400 mb-1">Iekļautais apjoms</dt>
                  <dd className="space-y-1.5">
                    {selectedScopes.length === 0 ? (
                      <span className="text-xs text-amber-400">
                        Atzīmējiet vismaz vienu darbu apjomu
                      </span>
                    ) : (
                      SERVICE_SCOPES.filter((s) => selectedScopes.includes(s.id)).map(
                        (s) => (
                          <div
                            key={s.id}
                            className="flex items-start gap-2 text-xs text-slate-200"
                          >
                            <Check className="w-3.5 h-3.5 text-amber-400 mt-0.5 shrink-0" />
                            <span>{s.label}</span>
                          </div>
                        )
                      )
                    )}
                  </dd>
                </div>
                {requestedItems.length > 0 && (
                  <div className="pt-2 border-t border-slate-800">
                    <dt className="text-xs text-slate-400 mb-1.5">
                      Pieprasītās iekārtas ({requestedItems.length})
                    </dt>
                    <dd className="space-y-1.5 text-xs text-slate-200">
                      {requestedItems.map(({ product, quantity }) => (
                        <div
                          key={product.id}
                          className="flex items-start justify-between gap-2"
                        >
                          <span className="leading-snug">
                            {quantity} × {product.name}
                          </span>
                          <span className="font-mono text-slate-300 tabular-nums shrink-0">
                            €{(product.priceEur * quantity).toLocaleString('lv-LV')}
                          </span>
                        </div>
                      ))}
                      <div className="flex justify-between gap-2 pt-1.5 border-t border-slate-800 font-semibold text-white">
                        <span>Orientējošā summa</span>
                        <span className="font-mono tabular-nums">
                          €{requestedSubtotalEur.toLocaleString('lv-LV')}
                        </span>
                      </div>
                    </dd>
                  </div>
                )}
                <div className="pt-2 border-t border-slate-800">
                  <dt className="text-xs text-slate-400">Dokumentācijas standarts</dt>
                  <dd className="text-xs text-slate-300 mt-0.5 leading-relaxed">
                    {activeTrack.documentationIncluded}
                  </dd>
                </div>
              </dl>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3.5 px-5 bg-amber-500 hover:bg-amber-400 disabled:opacity-60 text-slate-950 text-sm font-semibold rounded-lg transition-colors cursor-pointer"
              >
                {isSubmitting ? 'Saglabā pieteikumu...' : 'Nosūtīt pieteikuma anketu'}
              </button>

              <p className="text-xs text-slate-400 leading-relaxed">
                Pieteikuma nosūtīšana neuzliek finansiālas saistības. Inženieri sagatavos
                precīzu aprēķinu un dokumentu sarakstu 1 darba dienas laikā.
              </p>
            </aside>
          </form>
        )}
      </div>
    </section>
  );
}
