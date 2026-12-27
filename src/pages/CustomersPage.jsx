import { useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { Printer } from 'lucide-react';
import ConfirmDeleteModal from '../components/ConfirmDeleteModal';
import AnimatedRow from '../components/AnimatedRow';
import DataTable from '../components/DataTable';
import FormModal from '../components/FormModal';
import Modal from '../components/Modal';
import PrintReportHeader from '../components/PrintReportHeader';
import RowActions from '../components/RowActions';
import SearchInput from '../components/SearchInput';
import { useLedger } from '../context/LedgerContext';
import {
  formatCurrency,
  formatDate,
  formatPhone,
  getInitials,
} from '../utils/format';
import {
  CUSTOMER_FIELDS,
  validateCustomerFields,
} from '../utils/customerValidation';

const validateCustomer = (values) => validateCustomerFields(values).errors;

export default function CustomersPage() {
  const { db, save, remove, toast, view } = useLedger();
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [historyCustomer, setHistoryCustomer] = useState(null);

  const getCustomerInvoices = (customer) =>
    db.invoices.filter((inv) => inv.customer.id === customer.id);

  const filtered = db.customers.filter((c) =>
    Object.values(c).join(' ').toLowerCase().includes(search.toLowerCase())
  );

  const totalInvoicesCount = filtered.reduce(
    (sum, c) => sum + getCustomerInvoices(c).length,
    0
  );
  const totalBilledAll = filtered.reduce(
    (sum, c) =>
      sum + getCustomerInvoices(c).reduce((s, inv) => s + inv.total, 0),
    0
  );

  return (
    <div className="space-y-4">
      <PrintReportHeader
        title="Customer Directory & Billing Summary"
        subtitle="Customer contact & total billed statement"
        filters={search ? [`Search: "${search}"`] : ['All customers']}
        summary={[
          ['Customers Listed', filtered.length],
          ['Total Invoices', totalInvoicesCount],
          ['Total Billed', formatCurrency(totalBilledAll)],
          [
            'Avg / Customer',
            formatCurrency(filtered.length ? totalBilledAll / filtered.length : 0),
          ],
        ]}
      />

      <div className="noprint flex flex-wrap gap-2">
        <SearchInput
          label="Search customers"
          value={search}
          onChange={setSearch}
        />
        <button
          type="button"
          className="btn ghost"
          onClick={() => window.print()}
        >
          <Printer size={16} />
          Print
        </button>
        <button className="btn" onClick={() => setEditing({})}>
          Add customer
        </button>
      </div>

      <DataTable
        head={['Customer', 'Phone', 'Email', 'Billed', 'History', '']}
        empty={!filtered.length}
      >
        {filtered.map((customer) => {
          const customerInvoices = getCustomerInvoices(customer);
          const totalBilled = customerInvoices.reduce(
            (sum, inv) => sum + inv.total,
            0
          );
          return (
            <AnimatedRow key={customer.id}>
              <td className="stack-title">
                <div className="flex items-center gap-3">
                  <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#e8eef6] text-xs font-bold text-[#3d5a80]">
                    {getInitials(customer.name)}
                  </span>
                  <div>
                    <b>{customer.name}</b>
                    <div className="text-slate-500 text-xs">
                      {customer.company}
                    </div>
                  </div>
                </div>
              </td>
              <td data-label="Phone">{formatPhone(customer.phone)}</td>
              <td data-label="Email" className="stack-full">{customer.email}</td>
              <td data-label="Billed">{formatCurrency(totalBilled)}</td>
              <td data-label="History">
                <button
                  className="tap hover:underline text-[#3d5a80] font-semibold"
                  onClick={() => setHistoryCustomer(customer)}
                >
                  {customerInvoices.length} invoices
                </button>
              </td>
              <td className="stack-actions noprint">
                <RowActions
                  onEdit={() => setEditing(customer)}
                  onDelete={() => setDeleting(customer)}
                />
              </td>
            </AnimatedRow>
          );
        })}
      </DataTable>

      <AnimatePresence>
        {editing && (
          <Modal
            key={editing.id ?? 'new'}
            title={editing.id ? 'Edit customer' : 'Add customer'}
            onClose={() => setEditing(null)}
          >
            <FormModal
              fields={CUSTOMER_FIELDS}
              initial={editing}
              validate={validateCustomer}
              onSubmit={(values) => {
                save('customers', values);
                setEditing(null);
                toast('Customer saved');
              }}
            />
          </Modal>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {historyCustomer && (
          <Modal
            key={historyCustomer.id}
            title={`${historyCustomer.name}: billing history`}
            onClose={() => setHistoryCustomer(null)}
          >
            {getCustomerInvoices(historyCustomer).length ? (
              getCustomerInvoices(historyCustomer).map((invoice) => (
                <button
                  key={invoice.id}
                  className="flex w-full justify-between py-3 border-b border-slate-100 text-sm transition-colors hover:bg-slate-50"
                  onClick={() => {
                    setHistoryCustomer(null);
                    view(invoice);
                  }}
                >
                  <span>
                    {invoice.number}, {formatDate(invoice.date)}
                  </span>
                  <b>{formatCurrency(invoice.total)}</b>
                </button>
              ))
            ) : (
              <p>No invoices yet.</p>
            )}
          </Modal>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {deleting && (
          <ConfirmDeleteModal
            key={deleting.id}
            name={deleting.name}
            onClose={() => setDeleting(null)}
            onYes={() => {
              remove('customers', deleting.id);
              toast('Customer deleted');
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

