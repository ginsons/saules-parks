import { ArrowRight } from 'lucide-react';
import { MEDIA_ASSETS } from '../data/catalog';
import { ResilientImage } from './ResilientImage';

interface HeroProps {
  onStartApplication: () => void;
}

export function Hero({ onStartApplication }: HeroProps) {
  const kpis = [
    {
      value: '3–7 dienas',
      label: 'Tiešā iekārtu piegāde no Eiropas centrālās bāzes uz jūsu adresi Latvijā',
    },
    {
      value: '3 kW – 50 MW',
      label: 'Privātmājas, autonomas Off-grid viensētas, komercobjekti un saules parki',
    },
    {
      value: 'FCR / aFRR',
      label: 'Rūpnieciskās BESS baterijas tirgus balansēšanai un NordPool arbitrāžai',
    },
    {
      value: '100% dokumenti',
      label: 'Sadales tīkls, AST, BIS būvvalde, mērījumi un valsts atbalsta granti',
    },
  ];

  return (
    <section className="bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-12 lg:pt-14 lg:pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-between py-2">
            <div>
              <p className="text-xs font-medium tracking-wide text-amber-700 mb-5">
                Eiropas noliktava · On-Grid un Off-Grid inženierija · Pilna dokumentācija
              </p>

              <h1
                className="font-display text-slate-900 font-semibold tracking-tight leading-[1.08] mb-6"
                style={{
                  fontSize: 'clamp(2.25rem, 3.8vw, 3.5rem)',
                  textWrap: 'balance',
                }}
              >
                Saules elektrostacijas, Off-grid autonomija un BESS balansēšanas sistēmas
              </h1>

              <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl mb-8">
                Piegādājam Tier-1 saules paneļus, hibrīdinvertorus un saules power bankas no
                Eiropas bāzes 3–7 darba dienās. Projektējam un uzstādām sistēmas privātmājām,
                no tīkla neatkarīgām Off-grid viensētām un uzņēmumiem, kā arī izbūvējam
                industriālās BESS balansēšanas baterijas un saules parkus ar pilnu dokumentu
                sakārtošanu.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={onStartApplication}
                className="inline-flex items-center gap-2.5 px-6 py-3.5 min-h-[44px] bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600 focus-visible:ring-offset-2"
              >
                <span>Aizpildīt pieteikuma anketu</span>
                <ArrowRight className="w-4 h-4 text-amber-400" strokeWidth={2} />
              </button>

              <a
                href="#veikals"
                className="inline-flex items-center gap-2 px-5 py-3.5 min-h-[44px] border border-slate-300 hover:border-slate-900 text-slate-900 text-sm font-medium rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600"
              >
                <span>Apskatīt iekārtu katalogu</span>
              </a>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="w-full h-72 sm:h-96 lg:h-full min-h-[360px] rounded-xl overflow-hidden bg-slate-100 border border-slate-200">
              <ResilientImage
                src={MEDIA_ASSETS.heroSolar}
                alt="Moderna Ziemeļeiropas privātmāja ar integrētiem melnajiem saules paneļiem un enerģijas uzkrāšanas sistēmu"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
          {kpis.map((item) => (
            <div key={item.value} className="flex flex-col gap-1.5">
              <span className="font-mono text-xl sm:text-2xl font-semibold text-slate-900 tabular-nums">
                {item.value}
              </span>
              <span className="text-sm text-slate-600 leading-snug">{item.label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
