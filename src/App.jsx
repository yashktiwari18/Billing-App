import { useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import {
  ChevronDown,
  ChevronRight,
  Files,
  LayoutDashboard,
  Package,
  ReceiptText,
  ShoppingBag,
  Users,
} from 'lucide-react';
import BrandLogo from './components/BrandLogo';
import ConfirmDeleteModal from './components/ConfirmDeleteModal';
import InvoiceModal from './components/InvoiceModal';
import { useLedger } from './context/LedgerContext';
import BillingPage from './pages/BillingPage';
import CustomersPage from './pages/CustomersPage';
import DashboardPage from './pages/DashboardPage';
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
  purchases: 'Purchase Inventory',
};

export default function App() {
  const { reset, toast, toastMsg, activeInvoice, view } = useLedger();
  const [tab, setTab] = useState('dashboard');
  const [billingOpen, setBillingOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const isBillingTab = tab === 'billing-tax' || tab === 'billing-nontax';

  const navigate = (nextTab) => {
    setTab(nextTab);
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
      case 'purchases':
        return <PurchasePage />;
      default:
        return <DashboardPage go={navigate} />;
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <nav className="noprint fixed z-30 bg-white border-slate-200 bottom-0 inset-x-0 flex justify-around border-t md:top-0 md:right-auto md:w-56 md:flex-col md:justify-start md:border-r md:p-3">
        <div className="hidden md:block px-2 py-3 mb-2 border-b border-slate-100">
          <BrandLogo />
        </div>

        <button
          onClick={() => navigate('dashboard')}
          aria-current={tab === 'dashboard' ? 'page' : undefined}
          className={`flex flex-col md:flex-row items-center gap-1 md:gap-3 p-2 md:px-3 md:py-2.5 rounded-lg text-[11px] md:text-sm font-medium ${
            tab === 'dashboard'
              ? 'bg-[#e8eef6] text-[#3d5a80]'
              : 'text-slate-500 hover:bg-slate-50'
          }`}
        >
          <LayoutDashboard size={18} />
          Dashboard
        </button>

        <button
          onClick={() => navigate('inventory')}
          aria-current={tab === 'inventory' ? 'page' : undefined}
          className={`flex flex-col md:flex-row items-center gap-1 md:gap-3 p-2 md:px-3 md:py-2.5 rounded-lg text-[11px] md:text-sm font-medium ${
            tab === 'inventory'
              ? 'bg-[#e8eef6] text-[#3d5a80]'
              : 'text-slate-500 hover:bg-slate-50'
          }`}
        >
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
            className={`flex w-full flex-col md:flex-row items-center justify-between gap-1 md:gap-3 p-2 md:px-3 md:py-2.5 rounded-lg text-[11px] md:text-sm font-medium ${
              isBillingTab
                ? 'bg-[#e8eef6] text-[#3d5a80]'
                : 'text-slate-500 hover:bg-slate-50'
            }`}
          >
            <span className="flex flex-col md:flex-row items-center gap-1 md:gap-3">
              <ReceiptText size={18} />
              Billing
            </span>
            <span className="hidden md:inline-flex">
              {billingOpen ? (
                <ChevronDown size={15} />
              ) : (
                <ChevronRight size={15} />
              )}
            </span>
          </button>

          {billingOpen && (
            <div className="hidden md:flex flex-col gap-1 pl-8 pr-2 pt-1 pb-1">
              <button
                onClick={() => navigate('billing-tax')}
                aria-current={tab === 'billing-tax' ? 'page' : undefined}
                className={`text-left px-3 py-1.5 rounded-md text-sm font-medium ${
                  tab === 'billing-tax'
                    ? 'bg-[#e8eef6] text-[#3d5a80]'
                    : 'text-slate-500 hover:bg-slate-50'
                }`}
              >
                Tax Bill
              </button>
              <button
                onClick={() => navigate('billing-nontax')}
                aria-current={tab === 'billing-nontax' ? 'page' : undefined}
                className={`text-left px-3 py-1.5 rounded-md text-sm font-medium ${
                  tab === 'billing-nontax'
                    ? 'bg-[#e8eef6] text-[#3d5a80]'
                    : 'text-slate-500 hover:bg-slate-50'
                }`}
              >
                Non Tax Bill
              </button>
            </div>
          )}
        </div>

        <button
          onClick={() => navigate('invoices')}
          aria-current={tab === 'invoices' ? 'page' : undefined}
          className={`flex flex-col md:flex-row items-center gap-1 md:gap-3 p-2 md:px-3 md:py-2.5 rounded-lg text-[11px] md:text-sm font-medium ${
            tab === 'invoices'
              ? 'bg-[#e8eef6] text-[#3d5a80]'
              : 'text-slate-500 hover:bg-slate-50'
          }`}
        >
          <Files size={18} />
          Invoices
        </button>

        <button
          onClick={() => navigate('customers')}
          aria-current={tab === 'customers' ? 'page' : undefined}
          className={`flex flex-col md:flex-row items-center gap-1 md:gap-3 p-2 md:px-3 md:py-2.5 rounded-lg text-[11px] md:text-sm font-medium ${
            tab === 'customers'
              ? 'bg-[#e8eef6] text-[#3d5a80]'
              : 'text-slate-500 hover:bg-slate-50'
          }`}
        >
          <Users size={18} />
          Customers
        </button>

        <button
          onClick={() => navigate('purchases')}
          aria-current={tab === 'purchases' ? 'page' : undefined}
          className={`flex flex-col md:flex-row items-center gap-1 md:gap-3 p-2 md:px-3 md:py-2.5 rounded-lg text-[11px] md:text-sm font-medium ${
            tab === 'purchases'
              ? 'bg-[#e8eef6] text-[#3d5a80]'
              : 'text-slate-500 hover:bg-slate-50'
          }`}
        >
          <ShoppingBag size={18} />
          Purchase Inventory
        </button>

        <button
          className="hidden md:block mt-auto text-xs text-slate-500 p-3 text-left"
          onClick={() => setConfirmReset(true)}
        >
          Reset demo data
        </button>
      </nav>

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

      {activeInvoice && (
        <InvoiceModal invoice={activeInvoice} onClose={() => view(null)} />
      )}

      {confirmReset && (
        <ConfirmDeleteModal
          name="all your changes"
          onClose={() => setConfirmReset(false)}
          onYes={() => {
            reset();
            toast('Demo data restored');
          }}
        />
      )}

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
