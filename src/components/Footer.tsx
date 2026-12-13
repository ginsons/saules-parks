interface FooterProps {
  onOpenAdmin: () => void;
}

export function Footer({ onOpenAdmin }: FooterProps) {
  return (
    <footer className="bg-slate-950 text-slate-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-slate-800">
          <div className="md:col-span-5">
            <span className="font-display text-xl font-bold text-white tracking-tight block mb-3">
              NordVolt
            </span>
            <p className="text-sm text-slate-400 leading-relaxed max-w-sm">
              Saules paneļu un saules power banku tirdzniecība no Eiropas bāzes ar 3–7 dienu
              piegādi. Pilna cikla sistēmu uzstādīšana, BESS balansēšanas baterijas un dokumentu
              sakārtošana visā Latvijā.
            </p>
          </div>

          <div className="md:col-span-3">
            <h3 className="text-xs font-semibold text-white mb-3">Sadaļas</h3>
            <ul className="space-y-2 text-sm text-slate-400">
              <li>
                <a href="#pakalpojumi" className="hover:text-white transition-colors">
                  Pakalpojumi un BESS
                </a>
              </li>
              <li>
                <a href="#veikals" className="hover:text-white transition-colors">
                  Veikals (ES noliktava)
                </a>
              </li>
              <li>
                <a href="#dokumentacija" className="hover:text-white transition-colors">
                  Dokumentācijas sakārtošana
                </a>
              </li>
              <li>
                <a href="#pieteikties" className="hover:text-white transition-colors">
                  Pieteikuma anketa
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenAdmin}
                  className="hover:text-white transition-colors text-left cursor-pointer"
                >
                  Pārvaldība (Admin)
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <h3 className="text-xs font-semibold text-white mb-3">Inženieru birojs</h3>
            <ul className="space-y-2 text-sm text-slate-400">
              <li>Rīga, Gustava Zemgala gatve 74, LV-1039</li>
              <li className="font-mono tabular-nums text-slate-300">+371 20 000 000</li>
              <li>info@nordvolt.lv</li>
              <li>Piegāde no ES noliktavas: 3–7 darba dienas</li>
            </ul>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <span>© {new Date().getFullYear()} NordVolt Energy SIA. Visas tiesības aizsargātas.</span>
          <span>Sertificēta elektroietaišu izbūve un BESS risinājumi</span>
        </div>
      </div>
    </footer>
  );
}
