import { Building2, MapPin, Hash, User, Phone, Mail, Factory } from 'lucide-react';

const COMPANY_LOGO = 'https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEjyrGom2IWcy6Ooi6j1VloueaBAKMkGvBpCBkFOnkrfIuwy6i9f0_jf5XN5ImRqFX6cTmYNm_cWiyWu8Z_ELr89fmeEKjz2OG-90NfcgSIiOh2Og1otN2jYbP2RG9GuAMeo2E81BGZm6szbWifu7meKWVEbbIz1cBdukK2MdO9sids34NNoKkcAVyJd6yT8/s320/WhatsApp%20Image%202026-05-03%20at%205.52.01%20PM.jpeg';

export default function CompanyProfile() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="p-2 bg-slate-200 rounded-lg"><Building2 className="text-slate-700" size={24} /></div>
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Company Profile</h2>
          <p className="text-sm text-slate-500">Company information and details</p>
        </div>
      </div>

      {/* Company Card */}
      <div className="bg-white rounded-2xl shadow-lg border border-slate-200 overflow-hidden">
        {/* Header Banner */}
        <div className="relative bg-gradient-to-r from-slate-800 via-slate-700 to-slate-800 px-8 py-10">
          <div className="absolute inset-0 opacity-10">
            <div className="absolute top-4 right-8 w-32 h-32 rounded-full bg-orange-500 blur-3xl" />
            <div className="absolute bottom-4 left-8 w-24 h-24 rounded-full bg-teal-500 blur-3xl" />
          </div>
          <div className="relative flex flex-col md:flex-row items-center gap-6">
            <div className="w-28 h-28 rounded-2xl overflow-hidden border-4 border-white/20 shadow-2xl bg-white flex-shrink-0">
              <img src={COMPANY_LOGO} alt="D ROCK SAND PVT LTD" className="w-full h-full object-cover" />
            </div>
            <div className="text-center md:text-left">
              <h1 className="text-3xl font-bold text-white tracking-wide">D ROCK SAND PVT LTD</h1>
              <p className="text-orange-300 mt-1 text-sm font-medium tracking-wider">INDUSTRIAL MINING & CONSTRUCTION</p>
            </div>
          </div>
        </div>

        {/* Details */}
        <div className="p-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Location */}
            <div className="flex items-start gap-4 p-5 bg-slate-50 rounded-xl border border-slate-200 hover:shadow-md transition-shadow">
              <div className="p-3 bg-emerald-100 rounded-xl flex-shrink-0">
                <MapPin className="text-emerald-700" size={22} />
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Location</p>
                <p className="text-lg font-bold text-slate-800">Sayla</p>
                <p className="text-sm text-slate-500 mt-0.5">All India </p>
              </div>
            </div>

            {/* GST */}
            <div className="flex items-start gap-4 p-5 bg-slate-50 rounded-xl border border-slate-200 hover:shadow-md transition-shadow">
              <div className="p-3 bg-blue-100 rounded-xl flex-shrink-0">
                <Hash className="text-blue-700" size={22} />
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">GST Number</p>
                <p className="text-lg font-bold text-slate-800 tracking-wide">24NTF192Q7GM1Z</p>
              </div>
            </div>

            {/* CEO */}
            <div className="flex items-start gap-4 p-5 bg-slate-50 rounded-xl border border-slate-200 hover:shadow-md transition-shadow">
              <div className="p-3 bg-amber-100 rounded-xl flex-shrink-0">
                <User className="text-amber-700" size={22} />
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">CEO</p>
                <p className="text-lg font-bold text-slate-800">Vinod Bhai</p>
                <div className="flex items-center gap-1.5 mt-1">
                  <Phone size={13} className="text-slate-400" />
                  <a href="tel:6354152897" className="text-sm text-teal-600 hover:text-teal-700 font-medium">6354152897</a>
                </div>
              </div>
            </div>

            {/* CTO */}
            <div className="flex items-start gap-4 p-5 bg-slate-50 rounded-xl border border-slate-200 hover:shadow-md transition-shadow">
              <div className="p-3 bg-teal-100 rounded-xl flex-shrink-0">
                <User className="text-teal-700" size={22} />
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">CTO</p>
                <p className="text-lg font-bold text-slate-800">Deep Bhai</p>
                <div className="flex items-center gap-1.5 mt-1">
                  <Phone size={13} className="text-slate-400" />
                  <a href="tel:9737468847" className="text-sm text-teal-600 hover:text-teal-700 font-medium">9737468847</a>
                </div>
              </div>
            </div>

            {/* Email */}
            <div className="flex items-start gap-4 p-5 bg-slate-50 rounded-xl border border-slate-200 hover:shadow-md transition-shadow md:col-span-2">
              <div className="p-3 bg-rose-100 rounded-xl flex-shrink-0">
                <Mail className="text-rose-700" size={22} />
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Email</p>
                <a href="mailto:rocksandd4@gmail.com" className="text-lg font-bold text-teal-600 hover:text-teal-700">
                  rocksandd4@gmail.com
                </a>
              </div>
            </div>
          </div>

          {/* Stone Crusher Plants */}
          <div className="mt-8">
            <div className="flex items-center gap-3 mb-5">
              <div className="p-2 bg-slate-200 rounded-lg"><Factory className="text-slate-700" size={20} /></div>
              <h3 className="text-lg font-bold text-slate-800">Stone Crusher Plants</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {/* Plant 1 */}
              <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-gradient-to-br from-amber-50 to-white hover:shadow-lg transition-shadow">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-amber-500 to-orange-500" />
                <div className="p-5">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="p-2.5 bg-amber-100 rounded-xl">
                      <Factory className="text-amber-700" size={20} />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-amber-600 uppercase tracking-wider">Plant 1</p>
                      <h4 className="text-base font-bold text-slate-800 leading-tight">JAY SHREE KHODIYAR QUARRY</h4>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <MapPin size={15} className="text-slate-400 mt-0.5 flex-shrink-0" />
                    <p className="text-sm text-slate-600 font-medium">Metali</p>
                  </div>
                </div>
              </div>

              {/* Plant 2 */}
              <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-gradient-to-br from-teal-50 to-white hover:shadow-lg transition-shadow">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-teal-500 to-emerald-500" />
                <div className="p-5">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="p-2.5 bg-teal-100 rounded-xl">
                      <Factory className="text-teal-700" size={20} />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-teal-600 uppercase tracking-wider">Plant 2</p>
                      <h4 className="text-base font-bold text-slate-800 leading-tight">NAGNESHWARI AGGREGATE LLP</h4>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <MapPin size={15} className="text-slate-400 mt-0.5 flex-shrink-0" />
                    <p className="text-sm text-slate-600 font-medium">Rampar (Beti)</p>
                  </div>
                </div>
              </div>

              {/* Plant 3 */}
              <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-gradient-to-br from-blue-50 to-white hover:shadow-lg transition-shadow">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 to-sky-500" />
                <div className="p-5">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="p-2.5 bg-blue-100 rounded-xl">
                      <Factory className="text-blue-700" size={20} />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-blue-600 uppercase tracking-wider">Plant 3</p>
                      <h4 className="text-base font-bold text-slate-800 leading-tight">RAJ KHODIYAR AGGREGATE LLP</h4>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <MapPin size={15} className="text-slate-400 mt-0.5 flex-shrink-0" />
                    <p className="text-sm text-slate-600 font-medium">Mota Keral, Sayla</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
