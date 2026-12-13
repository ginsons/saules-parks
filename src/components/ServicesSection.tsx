import { ArrowRight, Check } from 'lucide-react';
import { MEDIA_ASSETS, PROJECT_TRACKS, type ProjectTrackId } from '../data/catalog';
import { ResilientImage } from './ResilientImage';

interface ServicesSectionProps {
  onSelectTrack: (trackId: ProjectTrackId) => void;
}

export function ServicesSection({ onSelectTrack }: ServicesSectionProps) {
  const residentialAndCommercial = PROJECT_TRACKS.filter((t) =>
    ['private-solar', 'off-grid', 'powerbank-install', 'commercial-solar'].includes(t.id)
  );

  const bessTrack = PROJECT_TRACKS.find((t) => t.id === 'bess-balancing')!;
  const parkTrack = PROJECT_TRACKS.find((t) => t.id === 'solar-park')!;

  const projectBenchmarks = [
    {
      context: 'Privātmāja Mārupē · On-Grid + Rezerve',
      spec: '11.4 kW Jinko N-Type + 15 kWh Huawei LUNA2000',
      outcome:
        'Samazināts gada elektrības rēķins par 84% un nodrošināta pilna rezerves barošana siltumsūknim tīkla pārrāvumos.',
    },
    {
      context: 'Autonoma viensēta Cēsu novadā · 100% Off-Grid',
      spec: '8.8 kW paneļi + Deye 12 kW + 20 kWh LiFePO4 + ATS ģenerators',
      outcome:
        'Pilnīga neatkarība bez Sadales tīkla pieslēguma (ietaupīti €28 000 par jaunas kabeļlīnijas izbūvi meža masīvā).',
    },
    {
      context: 'Ražotne un noliktava Jelgavā · B2B + BESS',
      spec: '120 kW Bifacial jumta stacija + 215 kWh BESS skapis',
      outcome:
        'Segts dienas ražošanas bāzes patēriņš, nogrieztas pīķa jaudas slodzes un pieslēgta automātiska NordPool biržas arbitrāža.',
    },
  ];

  const docSteps = [
    {
      step: '01',
      title: 'Tehniskie noteikumi (Sadales tīkls / AST)',
      desc: 'Sagatavojam un iesniedzam mikroģeneratora vai elektroenerģijas ražotāja pieteikumu, veicam tīkla slodžu aprēķinus un saskaņojam tehniskos nosacījumus.',
    },
    {
      step: '02',
      title: 'BIS būvvaldes un projektēšanas dokumenti',
      desc: 'Izstrādājam paskaidrojuma rakstu vai pilnu būvprojektu BIS sistēmā, elektroapgādes shēmas, jumta nestspējas vai zemes ģeotehnisko atzinumu.',
    },
    {
      step: '03',
      title: 'Sertificēta montāža un laboratorijas mērījumi',
      desc: 'Veicam fizikālu izbūvi, zemējuma kontūra, cilpas фаze-nulle un izolācijas pretestības pārbaudes, sagatavojot oficiālus elektroietaises mērījumu aktus.',
    },
    {
      step: '04',
      title: 'Nodošana ekspluatācijā un grantu piesaiste',
      desc: 'Nokārtojam atļauju elektroenerģijas ražošanai paralēli tīklam, BESS telemetrijas testus balansēšanas tirgum un atskaites EKII / Altum / CFLA atbalstam.',
    },
  ];

  return (
    <section id="pakalpojumi" className="py-16 lg:py-24 bg-slate-50 border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-12">
          <p className="text-xs font-medium text-amber-700 mb-2">
            Pilna cikla inženierija, montāža un dokumentācija
          </p>
          <h2
            className="font-display text-3xl sm:text-4xl font-semibold text-slate-900 tracking-tight mb-4"
            style={{ textWrap: 'balance' }}
          >
            Risinājumi no autonomas viensētas līdz megavatu saules un BESS parkiem
          </h2>
          <p className="text-base text-slate-600 leading-relaxed">
            Izvēlieties savam objektam atbilstošo virzienu — mūsu sertificētie elektroinženieri
            nodrošina iekārtu piegādi no Eiropas bāzes, profesionālu montāžu, automatizācijas
            iestatīšanu un pilnu dokumentu sakārtošanu.
          </p>
        </div>

        {/* Privātajiem, Off-grid, Power Bankas, Komerc */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          {residentialAndCommercial.map((track) => (
            <div
              key={track.id}
              className="bg-white border border-slate-200 rounded-xl p-6 sm:p-7 flex flex-col justify-between transition-colors hover:border-slate-300"
            >
              <div>
                <div className="flex items-center justify-between gap-4 text-xs text-slate-500 mb-4 pb-3 border-b border-slate-100">
                  <span className="font-mono font-semibold text-slate-900">
                    {track.code}. virziens
                  </span>
                  <span className="font-mono tabular-nums text-amber-700 font-medium">
                    {track.typicalScale}
                  </span>
                </div>

                <h3 className="font-display text-xl font-semibold text-slate-900 mb-1.5">
                  {track.title}
                </h3>
                <p className="text-xs font-medium text-slate-500 mb-3">{track.subtitle}</p>
                <p className="text-sm text-slate-600 leading-relaxed mb-5">{track.description}</p>

                <ul className="space-y-2 mb-6">
                  {track.deliverables.map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-xs text-slate-700">
                      <Check className="w-3.5 h-3.5 text-amber-600 mt-0.5 shrink-0" />
                      <span className="leading-snug">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-4 border-t border-slate-100">
                <p className="text-xs text-slate-500 mb-4 leading-relaxed">
                  <span className="font-medium text-slate-700">Dokumentācija: </span>
                  {track.documentationIncluded}
                </p>
                <button
                  type="button"
                  onClick={() => onSelectTrack(track.id)}
                  className="inline-flex items-center gap-2 text-sm font-semibold text-slate-900 hover:text-amber-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Pieteikties šim risinājumam</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Lielās BESS balansēšanas baterijas + Lielie saules parki */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-12">
          <div className="bg-slate-900 text-white rounded-xl overflow-hidden border border-slate-800 flex flex-col">
            <div className="aspect-video w-full overflow-hidden bg-slate-800">
              <ResilientImage
                src={MEDIA_ASSETS.bessService}
                alt="Industriālie BESS bateriju konteineri tīkla balansēšanai pie loģistikas centra"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between text-xs text-slate-400 mb-3">
                  <span className="font-mono text-amber-400">
                    {bessTrack.code}. Industriālie BESS un Balansēšana
                  </span>
                  <span className="font-mono tabular-nums">{bessTrack.typicalScale}</span>
                </div>
                <h3 className="font-display text-2xl font-semibold text-white mb-2">
                  {bessTrack.title}
                </h3>
                <p className="text-sm text-slate-300 leading-relaxed mb-5">
                  {bessTrack.description}
                </p>
                <ul className="space-y-2 mb-6">
                  {bessTrack.deliverables.map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-xs text-slate-300">
                      <Check className="w-3.5 h-3.5 text-amber-400 mt-0.5 shrink-0" />
                      <span className="leading-snug">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-5 border-t border-slate-800 flex flex-wrap items-center justify-between gap-4">
                <span className="text-xs text-slate-400">
                  FCR · aFRR · mFRR · NordPool arbitrāža
                </span>
                <button
                  type="button"
                  onClick={() => onSelectTrack(bessTrack.id)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Pieteikt BESS projektu</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          <div className="bg-slate-900 text-white rounded-xl overflow-hidden border border-slate-800 flex flex-col">
            <div className="aspect-video w-full overflow-hidden bg-slate-800">
              <ResilientImage
                src={MEDIA_ASSETS.parkService}
                alt="Liela mēroga zemes saules parks Baltijas ainavā"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between text-xs text-slate-400 mb-3">
                  <span className="font-mono text-amber-400">
                    {parkTrack.code}. EPC Saules Parki
                  </span>
                  <span className="font-mono tabular-nums">{parkTrack.typicalScale}</span>
                </div>
                <h3 className="font-display text-2xl font-semibold text-white mb-2">
                  {parkTrack.title}
                </h3>
                <p className="text-sm text-slate-300 leading-relaxed mb-5">
                  {parkTrack.description}
                </p>
                <ul className="space-y-2 mb-6">
                  {parkTrack.deliverables.map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-xs text-slate-300">
                      <Check className="w-3.5 h-3.5 text-amber-400 mt-0.5 shrink-0" />
                      <span className="leading-snug">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-5 border-t border-slate-800 flex flex-wrap items-center justify-between gap-4">
                <span className="text-xs text-slate-400">
                  Pāļu dzīšana · 20 kV apakšstacijas · SCADA
                </span>
                <button
                  type="button"
                  onClick={() => onSelectTrack(parkTrack.id)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Pieteikt saules parku</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Tipisko projektu un jaudu etaloni (Claim-to-Proof Adjacency) */}
        <div className="mb-12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-5">
            <div>
              <p className="text-xs font-medium text-amber-700 mb-1">
                Inženiertehniskie risinājumu paraugi Latvijā
              </p>
              <h3 className="font-display text-xl sm:text-2xl font-semibold text-slate-900">
                Tipiskās sistēmu konfigurācijas un rezultāts
              </h3>
            </div>
            <span className="text-xs text-slate-500">
              Katram objektam pirms izbūves veicam individuālu slodžu un atdeves aprēķinu
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {projectBenchmarks.map((bm) => (
              <div
                key={bm.context}
                className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 flex flex-col justify-between"
              >
                <div>
                  <p className="text-xs text-slate-500 mb-1.5">{bm.context}</p>
                  <h4 className="font-mono text-sm font-semibold text-slate-900 mb-3 tabular-nums">
                    {bm.spec}
                  </h4>
                </div>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed pt-3 border-t border-slate-100">
                  {bm.outcome}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Dokumentācijas un saskaņošanas sadaļa */}
        <div
          id="dokumentacija"
          className="bg-white border border-slate-200 rounded-xl p-6 sm:p-10"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-4">
              <p className="text-xs font-medium text-amber-700 mb-2">
                Specializācija dokumentu sakārtošanā
              </p>
              <h3
                className="font-display text-2xl sm:text-3xl font-semibold text-slate-900 tracking-tight mb-4"
                style={{ textWrap: 'balance' }}
              >
                Noņemam visu birokrātisko slogu
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed mb-6">
                Neatkarīgi no tā, vai uzstādāt 10 kW sistēmu privātmājai, autonomu Off-grid
                staciju vai 5 MW bateriju parku — mūsu inženieri un projektu vadītāji sakārto
                visus tehniskos un juridiskos dokumentus.
              </p>
              <ul className="space-y-2.5 text-sm text-slate-700">
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-amber-600 mt-0.5 shrink-0" />
                  <span>Sadales tīkls un AST pieslēguma dokumentācija</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-amber-600 mt-0.5 shrink-0" />
                  <span>BIS būvvaldes saskaņojumi, projekti un mērījumu akti</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-amber-600 mt-0.5 shrink-0" />
                  <span>EKII / Altum / ES atbalsta dokumentu sagatavošana</span>
                </li>
              </ul>
            </div>

            <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-6">
              {docSteps.map((item) => (
                <div
                  key={item.step}
                  className="p-5 bg-slate-50 border border-slate-200 rounded-lg"
                >
                  <span className="font-mono text-xs font-medium text-amber-700 block mb-2">
                    Solis {item.step}
                  </span>
                  <h4 className="font-display text-base font-semibold text-slate-900 mb-2">
                    {item.title}
                  </h4>
                  <p className="text-sm text-slate-600 leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
