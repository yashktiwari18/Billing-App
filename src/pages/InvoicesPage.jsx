import { useState } from 'react';
import { Printer } from 'lucide-react';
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
        head={['Invoice', 'Date', 'Customer', 'Total', '']}
        empty={!filtered.length}
      >
        {filtered.map((invoice) => (
          <tr key={invoice.id}>
            <td className="font-medium">
              {invoice.number}
              {invoice.billType === 'non-tax' && (
                <span className="ml-2 rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-normal text-slate-600">
                  Non-Tax
                </span>
              )}
            </td>
            <td>{formatDate(invoice.date)}</td>
            <td>{invoice.customer.name}</td>
            <td>{formatCurrency(invoice.total)}</td>
            <td className="noprint space-x-4 font-semibold text-[#3d5a80]">
              <button onClick={() => view(invoice)}>View</button>
              <button onClick={() => exportInvoicePdf(invoice)}>PDF</button>
            </td>
          </tr>
        ))}
      </DataTable>
    </div>
  );
}

