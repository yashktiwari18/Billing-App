import { useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import {
  Files,
  LayoutDashboard,
  Package,
  ReceiptText,
  Users,
} from 'lucide-react';
import ConfirmDeleteModal from './components/ConfirmDeleteModal';
import InvoiceModal from './components/InvoiceModal';
import { useLedger } from './context/LedgerContext';
import BillingPage from './pages/BillingPage';
import CustomersPage from './pages/CustomersPage';
import DashboardPage from './pages/DashboardPage';
import InventoryPage from './pages/InventoryPage';
import InvoicesPage from './pages/InvoicesPage';

const TABS = {
  dashboard: [LayoutDashboard, DashboardPage],
  inventory: [Package, InventoryPage],
  billing: [ReceiptText, BillingPage],
  invoices: [Files, InvoicesPage],
  customers: [Users, CustomersPage],
};

export default function App() {
  const { reset, toast, toastMsg, activeInvoice, view } = useLedger();
  const [tab, setTab] = useState('dashboard');
  const [confirmReset, setConfirmReset] = useState(false);

  const ActivePage = TABS[tab][1];

  return (
    <MotionConfig reducedMotion="user">
      <nav className="fixed z-30 bg-white border-slate-200 bottom-0 inset-x-0 flex justify-around border-t md:top-0 md:right-auto md:w-56 md:flex-col md:justify-start md:border-r md:p-3">
        <div className="hidden md:block font-bold text-lg px-3 py-4">
          Ledgerline
        </div>
        {Object.entries(TABS).map(([key, [Icon]]) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            aria-current={tab === key ? 'page' : undefined}
            className={`flex flex-col md:flex-row items-center gap-1 md:gap-3 p-2 md:px-3 md:py-2.5 rounded-lg text-[11px] md:text-sm font-medium capitalize ${
              tab === key
                ? 'bg-[#e8eef6] text-[#3d5a80]'
                : 'text-slate-500 hover:bg-slate-50'
            }`}
          >
            <Icon size={18} />
            {key}
          </button>
        ))}
        <button
          className="hidden md:block mt-auto text-xs text-slate-500 p-3 text-left"
          onClick={() => setConfirmReset(true)}
        >
          Reset demo data
        </button>
      </nav>

      <main className="md:ml-56 p-4 md:p-8 pb-24 max-w-7xl">
        <h1 className="text-2xl font-bold capitalize mb-5">{tab}</h1>
        <motion.div
          key={tab}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <ActivePage go={setTab} />
        </motion.div>
        <button
          className="md:hidden mt-6 text-xs text-slate-500"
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

