import { useState, useEffect } from 'react';
import CompanyHeader from './components/CompanyHeader';
import MaterialManagement from './components/MaterialManagement';
import TruckManagement from './components/TruckManagement';
import SiteManagement from './components/SiteManagement';
import BituminousGradeManagement from './components/BituminousGradeManagement';
import AggregateBill from './components/AggregateBill';
import AsphaltBill from './components/AsphaltBill';
import DailySalesReport from './components/DailySalesReport';
import PartyManagement from './components/PartyManagement';
import RMCBill from './components/RMCBill';
import RMCDailySalesReport from './components/RMCDailySalesReport';
import TMManagement from './components/TMManagement';
import AsphaltDailySalesReport from './components/AsphaltDailySalesReport';
import StoneBill from './components/StoneBill';
import StoneDailySalesReport from './components/StoneDailySalesReport';
import FuelBill from './components/FuelBill';
import PetrolPumpManagement from './components/PetrolPumpManagement';
import PlantMaterialSelling from './components/PlantMaterialSelling';
import PlantMaterialDailySalesReport from './components/PlantMaterialDailySalesReport';
import EmployeeManagement from './components/EmployeeManagement';
import EmployeeAttendance from './components/EmployeeAttendance';
import EmployeeAdvance from './components/EmployeeAdvance';
import EmployeeSalary from './components/EmployeeSalary';
import PurchaseOrder from './components/PurchaseOrder';
import CartingBill from './components/CartingBill';
import CartingMaterial from './components/CartingMaterial';
import CompanyProfile from './components/CompanyProfile';
import { Package, Truck as TruckIcon, MapPin, Layers, Receipt, FileText, Menu, X, Users, BarChart3, Cuboid, Gem, Fuel, Download, Factory, Smartphone, Check, Calendar, Wallet, ClipboardList, IndianRupee, Building2 } from 'lucide-react';

type Page = 'kapashi' | 'asphalt' | 'rmc' | 'stone' | 'fuel' | 'plant-material' | 'purchase-order' | 'carting-bill' | 'carting-material' | 'daily-report' | 'asphalt-daily-report' | 'rmc-daily-report' | 'stone-daily-report' | 'plant-material-report' | 'parties' | 'materials' | 'trucks' | 'sites' | 'grades' | 'tms' | 'petrol-pumps' | 'employees' | 'employee-attendance' | 'employee-advances' | 'employee-salary' | 'company-profile';

const navItems: { key: Page; label: string; icon: React.ReactNode; color: string; group: string }[] = [
  { key: 'kapashi', label: 'Aggregate Bill', icon: <Receipt size={18} />, color: 'text-teal-600 bg-teal-50', group: 'Bills' },
  { key: 'asphalt', label: 'Asphalt Bill', icon: <FileText size={18} />, color: 'text-rose-600 bg-rose-50', group: 'Bills' },
  { key: 'rmc', label: 'RMC Bill', icon: <Cuboid size={18} />, color: 'text-slate-700 bg-slate-100', group: 'Bills' },
  { key: 'stone', label: 'Stone Bill', icon: <Gem size={18} />, color: 'text-amber-700 bg-amber-50', group: 'Bills' },
  { key: 'fuel', label: 'Fuel Bill', icon: <Fuel size={18} />, color: 'text-orange-600 bg-orange-50', group: 'Bills' },
  { key: 'plant-material', label: 'Plant Material Selling', icon: <Factory size={18} />, color: 'text-orange-700 bg-orange-50', group: 'Bills' },
  { key: 'purchase-order', label: 'Purchase Order', icon: <ClipboardList size={18} />, color: 'text-teal-700 bg-teal-50', group: 'Bills' },
  { key: 'carting-bill', label: 'Carting Bill', icon: <TruckIcon size={18} />, color: 'text-sky-700 bg-sky-50', group: 'Bills' },
  { key: 'daily-report', label: 'Aggregate Sales Report', icon: <BarChart3 size={18} />, color: 'text-cyan-600 bg-cyan-50', group: 'Reports' },
  { key: 'asphalt-daily-report', label: 'Asphalt Sales Report', icon: <BarChart3 size={18} />, color: 'text-rose-600 bg-rose-50', group: 'Reports' },
  { key: 'rmc-daily-report', label: 'RMC Sales Report', icon: <BarChart3 size={18} />, color: 'text-slate-700 bg-slate-100', group: 'Reports' },
  { key: 'stone-daily-report', label: 'Stone Sales Report', icon: <BarChart3 size={18} />, color: 'text-amber-700 bg-amber-50', group: 'Reports' },
  { key: 'plant-material-report', label: 'Plant Material Report', icon: <BarChart3 size={18} />, color: 'text-orange-700 bg-orange-50', group: 'Reports' },
  { key: 'parties', label: 'Parties', icon: <Users size={18} />, color: 'text-violet-600 bg-violet-50', group: 'Master' },
  { key: 'materials', label: 'Materials', icon: <Package size={18} />, color: 'text-amber-600 bg-amber-50', group: 'Master' },
  { key: 'trucks', label: 'Trucks', icon: <TruckIcon size={18} />, color: 'text-blue-600 bg-blue-50', group: 'Master' },
  { key: 'tms', label: 'Transit Mixers', icon: <TruckIcon size={18} />, color: 'text-sky-600 bg-sky-50', group: 'Master' },
  { key: 'sites', label: 'Sites', icon: <MapPin size={18} />, color: 'text-emerald-600 bg-emerald-50', group: 'Master' },
  { key: 'grades', label: 'Bituminous Grades', icon: <Layers size={18} />, color: 'text-orange-600 bg-orange-50', group: 'Master' },
  { key: 'petrol-pumps', label: 'Petrol Pumps', icon: <Fuel size={18} />, color: 'text-orange-600 bg-orange-50', group: 'Master' },
  { key: 'carting-material', label: 'Carting Materials', icon: <MapPin size={18} />, color: 'text-sky-600 bg-sky-50', group: 'Master' },
  { key: 'employees', label: 'Employees', icon: <Users size={18} />, color: 'text-emerald-700 bg-emerald-50', group: 'HR' },
  { key: 'employee-attendance', label: 'Attendance', icon: <Calendar size={18} />, color: 'text-emerald-600 bg-emerald-50', group: 'HR' },
  { key: 'employee-advances', label: 'Advances', icon: <Wallet size={18} />, color: 'text-amber-700 bg-amber-50', group: 'HR' },
  { key: 'employee-salary', label: 'Salary', icon: <IndianRupee size={18} />, color: 'text-teal-700 bg-teal-50', group: 'HR' },
  { key: 'company-profile', label: 'Company Profile', icon: <Building2 size={18} />, color: 'text-slate-700 bg-slate-100', group: 'Master' },
];

function App() {
  const [page, setPage] = useState<Page>('kapashi');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [showInstallBanner, setShowInstallBanner] = useState(false);
  const [showInstallModal, setShowInstallModal] = useState(false);
  const [installing, setInstalling] = useState(false);

  useEffect(() => {
    const dismissed = sessionStorage.getItem('install-banner-dismissed');
    const handler = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
      if (!dismissed) setShowInstallBanner(true);
    };
    window.addEventListener('beforeinstallprompt', handler);

    window.addEventListener('appinstalled', () => {
      setInstallPrompt(null);
      setShowInstallBanner(false);
      setShowInstallModal(false);
    });

    return () => {
      window.removeEventListener('beforeinstallprompt', handler);
    };
  }, []);

  async function handleInstall() {
    if (!installPrompt) return;
    setInstalling(true);
    installPrompt.prompt();
    const result = await installPrompt.userChoice;
    if (result.outcome === 'accepted') {
      setInstallPrompt(null);
      setShowInstallBanner(false);
      setShowInstallModal(false);
    }
    setInstalling(false);
  }

  function dismissBanner() {
    setShowInstallBanner(false);
    sessionStorage.setItem('install-banner-dismissed', '1');
  }

  function renderPage() {
    switch (page) {
      case 'kapashi': return <AggregateBill />;
      case 'asphalt': return <AsphaltBill />;
      case 'rmc': return <RMCBill />;
      case 'stone': return <StoneBill />;
      case 'fuel': return <FuelBill />;
      case 'plant-material': return <PlantMaterialSelling />;
      case 'purchase-order': return <PurchaseOrder />;
      case 'carting-bill': return <CartingBill />;
      case 'carting-material': return <CartingMaterial />;
      case 'daily-report': return <DailySalesReport />;
      case 'asphalt-daily-report': return <AsphaltDailySalesReport />;
      case 'rmc-daily-report': return <RMCDailySalesReport />;
      case 'stone-daily-report': return <StoneDailySalesReport />;
      case 'plant-material-report': return <PlantMaterialDailySalesReport />;
      case 'parties': return <PartyManagement />;
      case 'materials': return <MaterialManagement />;
      case 'trucks': return <TruckManagement />;
      case 'tms': return <TMManagement />;
      case 'sites': return <SiteManagement />;
      case 'grades': return <BituminousGradeManagement />;
      case 'petrol-pumps': return <PetrolPumpManagement />;
      case 'employees': return <EmployeeManagement />;
      case 'employee-attendance': return <EmployeeAttendance />;
      case 'employee-advances': return <EmployeeAdvance />;
      case 'employee-salary': return <EmployeeSalary />;
      case 'company-profile': return <CompanyProfile />;
    }
  }

  const groups = ['Bills', 'Reports', 'Master', 'HR'];

  return (
    <div className="min-h-screen bg-slate-100">
      {showInstallBanner && (
        <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 text-white px-4 py-2.5 flex items-center justify-between gap-3 shadow-lg border-b border-orange-600/30">
          <div className="flex items-center gap-3 min-w-0">
            <div className="p-2 bg-gradient-to-br from-orange-500 to-orange-700 rounded-xl flex-shrink-0 shadow-lg shadow-orange-600/20">
              <Smartphone size={16} className="text-white" />
            </div>
            <div className="min-w-0">
              <p className="font-bold text-sm truncate tracking-wide">Install D ROCK SAND App</p>
              <p className="text-[11px] text-orange-300/80 truncate">Works offline. Add to home screen.</p>
            </div>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            <button onClick={() => { setShowInstallModal(true); setShowInstallBanner(false); }} className="px-4 py-1.5 bg-gradient-to-r from-orange-600 to-orange-500 hover:from-orange-500 hover:to-orange-400 rounded-lg text-sm font-bold transition-all shadow-md shadow-orange-600/20 active:scale-95">
              Install
            </button>
            <button onClick={dismissBanner} className="p-1 text-slate-500 hover:text-slate-300 transition-colors">
              <X size={16} />
            </button>
          </div>
        </div>
      )}

      {showInstallModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={() => setShowInstallModal(false)}>
          <div className="bg-gradient-to-b from-slate-900 to-slate-800 rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden border border-slate-700/50" onClick={e => e.stopPropagation()}>
            <div className="relative bg-gradient-to-br from-orange-600/20 to-slate-900 p-8 text-center">
              <button onClick={() => setShowInstallModal(false)} className="absolute top-3 right-3 p-1 text-slate-500 hover:text-white transition-colors">
                <X size={18} />
              </button>
              <div className="w-20 h-20 mx-auto mb-4 rounded-2xl overflow-hidden shadow-xl shadow-orange-600/20 border-2 border-orange-500/30">
                <img src="https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEgYsSJBdfMbp8INQVweoz67W9awWv6rkIKJR_UQqf84nnP4z0EjOavdL5q58jJTEbmL1A-Yv2TjEjcHp6BEO0f0jodup8OKvugQMn4DJAwmJ7UodjvSBuoWKYcKHjUDy07f17ObzH6Mc7xDRBa7PqSDNsiJQ7gZ_1MH0yqjYozuqvOfzeHjxWmKGOKtOReB/s320/WhatsApp_Image_2026-03-08_at_8.07.12_PM-removebg-preview.png" alt="D ROCK SAND" className="w-full h-full object-contain bg-white p-1" />
              </div>
              <h3 className="text-xl font-bold text-white tracking-wide">D ROCK SAND PVT LTD</h3>
              <p className="text-sm text-orange-300/80 mt-1">Industrial Billing & Management</p>
            </div>
            <div className="p-6 space-y-3">
              <div className="flex items-center gap-3 text-slate-300">
                <div className="p-1.5 bg-orange-600/20 rounded-lg"><Check size={14} className="text-orange-400" /></div>
                <span className="text-sm">Works offline - use anywhere</span>
              </div>
              <div className="flex items-center gap-3 text-slate-300">
                <div className="p-1.5 bg-orange-600/20 rounded-lg"><Check size={14} className="text-orange-400" /></div>
                <span className="text-sm">Fast access from home screen</span>
              </div>
              <div className="flex items-center gap-3 text-slate-300">
                <div className="p-1.5 bg-orange-600/20 rounded-lg"><Check size={14} className="text-orange-400" /></div>
                <span className="text-sm">Full-screen, no browser UI</span>
              </div>
              <div className="flex items-center gap-3 text-slate-300">
                <div className="p-1.5 bg-orange-600/20 rounded-lg"><Check size={14} className="text-orange-400" /></div>
                <span className="text-sm">Push notifications ready</span>
              </div>
              <button
                onClick={handleInstall}
                disabled={installing}
                className="w-full mt-4 py-3 bg-gradient-to-r from-orange-600 to-orange-500 hover:from-orange-500 hover:to-orange-400 text-white rounded-xl font-bold text-base transition-all shadow-lg shadow-orange-600/25 active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {installing ? (
                  <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /><span>Installing...</span></>
                ) : (
                  <><Download size={18} /><span>Install App</span></>
                )}
              </button>
              <button onClick={() => setShowInstallModal(false)} className="w-full py-2 text-slate-500 hover:text-slate-300 text-sm font-medium transition-colors">
                Not now
              </button>
            </div>
          </div>
        </div>
      )}
      <CompanyHeader />

      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="md:hidden mb-4">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="flex items-center gap-2 px-4 py-2 bg-white rounded-lg shadow-sm border border-slate-200 text-slate-700"
          >
            {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
            <span className="font-medium">Navigation</span>
          </button>
        </div>

        <div className="flex gap-6">
          <nav className={`
            ${sidebarOpen ? 'block' : 'hidden'} md:block
            w-full md:w-56 flex-shrink-0
          `}>
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-2 sticky top-4 space-y-3">
              {groups.map(group => (
                <div key={group}>
                  <p className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">{group}</p>
                  {navItems.filter(item => item.group === group).map(item => (
                    <button
                      key={item.key}
                      onClick={() => { setPage(item.key); setSidebarOpen(false); }}
                      className={`
                        w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all mb-0.5
                        ${page === item.key
                          ? `${item.color} shadow-sm`
                          : 'text-slate-600 hover:bg-slate-50'
                        }
                      `}
                    >
                      {item.icon}
                      {item.label}
                    </button>
                  ))}
                </div>
              ))}
            </div>
          </nav>

          <main className="flex-1 min-w-0">
            {renderPage()}
          </main>
        </div>
      </div>
    </div>
  );
}

export default App;
