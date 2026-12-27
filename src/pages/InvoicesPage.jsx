import { useState } from 'react';
import { Printer } from 'lucide-react';
import AnimatedRow from '../components/AnimatedRow';
import DataTable from '../components/DataTable';
import PrintReportHeader from '../components/PrintReportHeader';
import SearchInput from '../components/SearchInput';
import { useLedger } from '../context/LedgerContext';
import { formatCurrency, formatDate } from '../utils/format';
import { exportInvoicePdf } from '../utils/pdf';

export default function InvoicesPage() {
  const { db, view } = useLedger();
  const [search, setSearch] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

  const filtered = db.invoices.filter((invoice) => {
    const isoDay = new Date(invoice.date).toLocaleDateString('en-CA');
    return (
      (invoice.number + invoice.customer.name + invoice.customer.company)
        .toLowerCase()
        .includes(search.toLowerCase()) &&
      (!fromDate || isoDay >= fromDate) &&
      (!toDate || isoDay <= toDate)
    );
  });

  const totalAmount = filtered.reduce((sum, inv) => sum + inv.total, 0);
  const totalTax = filtered.reduce((sum, inv) => sum + (inv.tax || 0), 0);
  const nonTaxCount = filtered.filter(
    (inv) => inv.billType === 'non-tax'
  ).length;

  const activeFilters = [
    search && `Search: "${search}"`,
    fromDate && `From: ${fromDate}`,
    toDate && `To: ${toDate}`,
  ].filter(Boolean);

  return (
    <div className="space-y-4">
      <PrintReportHeader
        title="Sales & Invoice Register"
        subtitle="Filtered invoice & billing summary"
        filters={activeFilters.length ? activeFilters : ['All invoices']}
        summary={[
          ['Invoices Listed', filtered.length],
          ['Tax / Non-Tax', `${filtered.length - nonTaxCount} / ${nonTaxCount}`],
          ['Total GST', formatCurrency(totalTax)],
          ['Grand Total', formatCurrency(totalAmount)],
        ]}
      />

      <div className="noprint flex flex-wrap gap-2">
        <SearchInput
          label="Search number or customer"
          value={search}
          onChange={setSearch}
        />
        <input
          aria-label="From date"
          type="date"
          className="input !w-auto"
          value={fromDate}
          onChange={(e) => setFromDate(e.target.value)}
        />
        <input
          aria-label="To date"
          type="date"
          className="input !w-auto"
          value={toDate}
          onChange={(e) => setToDate(e.target.value)}
        />
        <button
          className="btn ghost"
          onClick={() => {
            setSearch('');
            setFromDate('');
            setToDate('');
          }}
        >
          Clear
        </button>
        <button
          type="button"
          className="btn ghost"
          onClick={() => window.print()}
        >
          <Printer size={16} />
          Print
        </button>
      </div>

      <DataTable
        head={['Invoice', 'Date', 'Type', 'Customer', 'Total', '']}
        empty={!filtered.length}
      >
        {filtered.map((invoice) => {
          const isNonTax = invoice.billType === 'non-tax';
          return (
            <AnimatedRow key={invoice.id}>
              <td className="stack-title font-medium">{invoice.number}</td>
              <td data-label="Date">{formatDate(invoice.date)}</td>
              <td data-label="Type">
                <span
                  className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                    isNonTax
                      ? 'bg-slate-100 text-slate-700 ring-1 ring-slate-200'
                      : 'bg-[#e8eef6] text-[#3d5a80] ring-1 ring-[#cbd5e1]'
                  }`}
                >
                  {isNonTax ? 'Non-Tax Bill' : 'Tax Invoice'}
                </span>
              </td>
              <td data-label="Customer">{invoice.customer.name}</td>
              <td data-label="Total">{formatCurrency(invoice.total)}</td>
              <td className="stack-actions noprint space-x-4 font-semibold text-[#3d5a80]">
                <button className="tap hover:underline" onClick={() => view(invoice)}>View</button>
                <button className="tap hover:underline" onClick={() => exportInvoicePdf(invoice)}>PDF</button>
              </td>
            </AnimatedRow>
          );
        })}
      </DataTable>
    </div>
  );
}

