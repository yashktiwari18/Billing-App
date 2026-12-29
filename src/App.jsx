import { useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import {
  ChevronRight,
  Files,
  LayoutDashboard,
  Menu,
  Package,
  ReceiptText,
  ShoppingBag,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import BrandLogo from './components/BrandLogo';
import ConfirmDeleteModal from './components/ConfirmDeleteModal';
import InvoiceModal from './components/InvoiceModal';
import { useLedger } from './context/LedgerContext';
import BillingPage from './pages/BillingPage';
import CustomersPage from './pages/CustomersPage';
import DashboardPage from './pages/DashboardPage';
import DuesPage from './pages/DuesPage';
import InventoryPage from './pages/InventoryPage';
import InvoicesPage from './pages/InvoicesPage';
import PurchasePage from './pages/PurchasePage';

const PAGE_TITLES = {
  dashboard: 'Dashboard',
  inventory: 'Inventory',
  'billing-tax': 'Billing — Tax Bill',
  'billing-nontax': 'Billing — Non Tax Bill',
  invoices: 'Invoices',
  customers: 'Customers',
  dues: 'Dues',
  purchases: 'Purchase Inventory',
};

// Active-item background; shared layoutId makes it slide between items
function NavHighlight({ id, className }) {
  return (
    <motion.span
      layoutId={id}
      aria-hidden="true"
      className={`absolute inset-0 -z-10 bg-[#e8eef6] ${className}`}
      transition={{ duration: 0.25, ease: 'easeOut' }}
    />
  );
}

export default function App() {
  const { reset, toast, toastMsg, activeInvoice, view } = useLedger();
  const [tab, setTab] = useState('dashboard');
  const [billingOpen, setBillingOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const isBillingTab = tab === 'billing-tax' || tab === 'billing-nontax';

  const navigate = (nextTab) => {
    setTab(nextTab);
    setMobileMenuOpen(false);
    if (nextTab === 'billing-tax' || nextTab === 'billing-nontax') {
      setBillingOpen(true);
    }
  };

  const renderPage = () => {
    switch (tab) {
      case 'dashboard':
        return <DashboardPage go={navigate} />;
      case 'inventory':
        return <InventoryPage />;
      case 'billing-tax':
        return <BillingPage key="tax" billType="tax" go={navigate} />;
      case 'billing-nontax':
        return <BillingPage key="non-tax" billType="non-tax" go={navigate} />;
      case 'invoices':
        return <InvoicesPage />;
      case 'customers':
        return <CustomersPage />;
      case 'dues':
        return <DuesPage />;
      case 'purchases':
        return <PurchasePage />;
      default:
        return <DashboardPage go={navigate} />;
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <header className="noprint md:hidden sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200 px-4 py-2.5 flex items-center gap-3">
        <button
          type="button"
          aria-label="Open menu"
          onClick={() => setMobileMenuOpen(true)}
          className="p-1.5 -ml-1.5 rounded-lg text-slate-600 hover:bg-slate-100"
        >
          <Menu size={22} />
        </button>
        <BrandLogo />
      </header>

      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            key="mobile-drawer"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="noprint fixed inset-0 z-40 bg-slate-900/30 md:hidden"
            onClick={() => setMobileMenuOpen(false)}
          >
            <motion.aside
              initial={{ x: -260 }}
              animate={{ x: 0 }}
              exit={{ x: -260 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
              className="fixed inset-y-0 left-0 w-64 bg-white border-r border-slate-200 p-3 flex flex-col overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between px-2 py-2 mb-3 border-b border-slate-100">
                <BrandLogo />
                <button
                  type="button"
                  aria-label="Close menu"
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-1 rounded-lg text-slate-500 hover:bg-slate-100"
                >
                  <X size={18} />
                </button>
              </div>

              {[
                ['dashboard', 'Dashboard', LayoutDashboard],
                ['inventory', 'Inventory', Package],
                ['billing-tax', 'Billing — Tax Bill', ReceiptText],
                ['billing-nontax', 'Billing — Non Tax Bill', ReceiptText],
                ['invoices', 'Invoices', Files],
                ['customers', 'Customers', Users],
                ['dues', 'Dues', Wallet],
                ['purchases', 'Purchase Inventory', ShoppingBag],
              ].map(([key, label, Icon]) => (
                <button
                  key={key}
                  onClick={() => navigate(key)}
                  aria-current={tab === key ? 'page' : undefined}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    tab === key
                      ? 'bg-[#e8eef6] text-[#3d5a80]'
                      : 'text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <Icon size={18} />
                  {label}
                </button>
              ))}

              <button
                className="mt-auto text-xs text-slate-500 p-3 text-left"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setConfirmReset(true);
                }}
              >
                Reset demo data
              </button>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.nav
        layoutRoot
        layoutScroll
        className="noprint fixed z-30 bg-white border-slate-200 bottom-0 inset-x-0 flex justify-around border-t md:top-0 md:right-auto md:w-56 md:flex-col md:justify-start md:border-r md:p-3 md:overflow-y-auto"
      >
        <div className="hidden md:block px-2 py-3 mb-2 border-b border-slate-100">
          <BrandLogo />
        </div>

        <button
          onClick={() => navigate('dashboard')}
          aria-current={tab === 'dashboard' ? 'page' : undefined}
          className={`relative isolate flex flex-col md:flex-row items-center gap-1 md:gap-3 px-1 py-2 md:px-3 md:py-2.5 rounded-lg text-[10px] min-[360px]:text-[11px] md:text-sm transition-colors font-medium ${
            tab === 'dashboard'
              ? 'text-[#3d5a80]'
              : 'text-slate-500 hover:bg-slate-50'
          }`}
        >
          {tab === 'dashboard' && (
            <NavHighlight id="nav-active" className="rounded-lg" />
          )}
          <LayoutDashboard size={18} />
          Dashboard
        </button>

        <button
          onClick={() => navigate('inventory')}
          aria-current={tab === 'inventory' ? 'page' : undefined}
          className={`relative isolate flex flex-col md:flex-row items-center gap-1 md:gap-3 px-1 py-2 md:px-3 md:py-2.5 rounded-lg text-[10px] min-[360px]:text-[11px] md:text-sm transition-colors font-medium ${
            tab === 'inventory'
              ? 'text-[#3d5a80]'
              : 'text-slate-500 hover:bg-slate-50'
          }`}
        >
          {tab === 'inventory' && (
            <NavHighlight id="nav-active" className="rounded-lg" />
          )}
          <Package size={18} />
          Inventory
        </button>

        <div className="md:w-full">
          <button
            onClick={() => {
              setBillingOpen((open) => !open);
              if (!isBillingTab) {
                setTab('billing-tax');
                setBillingOpen(true);
              }
            }}
            aria-expanded={billingOpen}
            className={`relative isolate flex w-full h-full md:h-auto flex-col md:flex-row items-center justify-between gap-1 md:gap-3 px-1 py-2 md:px-3 md:py-2.5 rounded-lg text-[10px] min-[360px]:text-[11px] md:text-sm transition-colors font-medium ${
              isBillingTab
                ? 'text-[#3d5a80]'
                : 'text-slate-500 hover:bg-slate-50'
            }`}
          >
            {isBillingTab && (
              <NavHighlight id="nav-active" className="rounded-lg" />
            )}
            <span className="flex flex-col md:flex-row items-center gap-1 md:gap-3">
              <ReceiptText size={18} />
              Billing
            </span>
            <span className="hidden md:inline-flex">
              <ChevronRight
                size={15}
                className={`transition-transform duration-200 ${
                  billingOpen ? 'rotate-90' : ''
                }`}
              />
            </span>
          </button>

          <AnimatePresence initial={false}>
            {billingOpen && (
              <motion.div
                key="billing-submenu"
                className="hidden md:block overflow-hidden"
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2, ease: 'easeOut' }}
              >
                <div className="flex flex-col gap-1 pl-8 pr-2 pt-1 pb-1">
                  <button
                    onClick={() => navigate('billing-tax')}
                    aria-current={tab === 'billing-tax' ? 'page' : undefined}
                    className={`relative isolate text-left px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                      tab === 'billing-tax'
                        ? 'text-[#3d5a80]'
                        : 'text-slate-500 hover:bg-slate-50'
                    }`}
                  >
                    {tab === 'billing-tax' && (
                      <NavHighlight id="subnav-active" className="rounded-md" />
                    )}
                    Tax Bill
                  </button>
                  <button
                    onClick={() => navigate('billing-nontax')}
                    aria-current={tab === 'billing-nontax' ? 'page' : undefined}
                    className={`relative isolate text-left px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                      tab === 'billing-nontax'
                        ? 'text-[#3d5a80]'
                        : 'text-slate-500 hover:bg-slate-50'
                    }`}
                  >
                    {tab === 'billing-nontax' && (
                      <NavHighlight id="subnav-active" className="rounded-md" />
                    )}
                    Non Tax Bill
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <button
          onClick={() => navigate('invoices')}
          aria-current={tab === 'invoices' ? 'page' : undefined}
          className={`hidden md:flex relative isolate items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors font-medium ${
            tab === 'invoices'
              ? 'text-[#3d5a80]'
              : 'text-slate-500 hover:bg-slate-50'
          }`}
        >
          {tab === 'invoices' && (
            <NavHighlight id="nav-active" className="rounded-lg" />
          )}
          <Files size={18} />
          Invoices
        </button>

        <button
          onClick={() => navigate('customers')}
          aria-current={tab === 'customers' ? 'page' : undefined}
          className={`hidden md:flex relative isolate items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors font-medium ${
            tab === 'customers'
              ? 'text-[#3d5a80]'
              : 'text-slate-500 hover:bg-slate-50'
          }`}
        >
          {tab === 'customers' && (
            <NavHighlight id="nav-active" className="rounded-lg" />
          )}
          <Users size={18} />
          Customers
        </button>

        <button
          onClick={() => navigate('dues')}
          aria-current={tab === 'dues' ? 'page' : undefined}
          className={`hidden md:flex relative isolate items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors font-medium ${
            tab === 'dues'
              ? 'text-[#3d5a80]'
              : 'text-slate-500 hover:bg-slate-50'
          }`}
        >
          {tab === 'dues' && (
            <NavHighlight id="nav-active" className="rounded-lg" />
          )}
          <Wallet size={18} />
          Dues
        </button>

        <button
          onClick={() => navigate('purchases')}
          aria-current={tab === 'purchases' ? 'page' : undefined}
          className={`hidden md:flex relative isolate items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors font-medium ${
            tab === 'purchases'
              ? 'text-[#3d5a80]'
              : 'text-slate-500 hover:bg-slate-50'
          }`}
        >
          {tab === 'purchases' && (
            <NavHighlight id="nav-active" className="rounded-lg" />
          )}
          <ShoppingBag size={18} />
          Purchase Inventory
        </button>

        <button
          className="hidden md:block mt-auto text-xs text-slate-500 p-3 text-left"
          onClick={() => setConfirmReset(true)}
        >
          Reset demo data
        </button>
      </motion.nav>

      <main className="md:ml-56 p-4 md:p-8 pb-24 max-w-7xl">
        <h1 className="noprint text-2xl font-bold mb-5">{PAGE_TITLES[tab]}</h1>
        <motion.div
          key={tab}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
        >
          {renderPage()}
        </motion.div>
        <button
          className="noprint md:hidden mt-6 text-xs text-slate-500"
          onClick={() => setConfirmReset(true)}
        >
          Reset demo data
        </button>
      </main>

      <AnimatePresence>
        {activeInvoice && (
          <InvoiceModal key={activeInvoice.id} invoice={activeInvoice} onClose={() => view(null)} />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {confirmReset && (
          <ConfirmDeleteModal
            key="reset"
            name="all your changes"
            onClose={() => setConfirmReset(false)}
            onYes={() => {
              reset();
              toast('Demo data restored');
            }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {toastMsg && (
          <motion.div
            key={toastMsg.id}
            role="status"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className={`noprint fixed top-4 right-4 z-50 card px-4 py-3 text-sm font-medium ${
              toastMsg.bad ? 'text-rose-700' : 'text-slate-800'
            }`}
          >
            {toastMsg.text}
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}
