import { HardHat } from 'lucide-react';

const COMPANY_LOGO = 'https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEjyrGom2IWcy6Ooi6j1VloueaBAKMkGvBpCBkFOnkrfIuwy6i9f0_jf5XN5ImRqFX6cTmYNm_cWiyWu8Z_ELr89fmeEKjz2OG-90NfcgSIiOh2Og1otN2jYbP2RG9GuAMeo2E81BGZm6szbWifu7meKWVEbbIz1cBdukK2MdO9sids34NNoKkcAVyJd6yT8/s320/WhatsApp%20Image%202026-05-03%20at%205.52.01%20PM.jpeg';

export default function CompanyHeader() {
  return (
    <header className="bg-white border-b border-slate-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 py-4 flex items-center gap-4">
        <img src={COMPANY_LOGO} alt="Logo" className="w-12 h-12 rounded-lg" />
        <div>
          <h1 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <HardHat size={20} className="text-amber-600" />
            D ROCK SAND PVT LTD
          </h1>
          <p className="text-xs text-slate-500">SAYLA  | GST: 24NTF192Q7GM1Z | Deep Bhai: 9737468847 | Vinod Bhai: 6354152897</p>
        </div>
      </div>
    </header>
  );
}
