import { useState } from 'react';
import DataTable from '../components/DataTable';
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

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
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
      </div>

      <DataTable
        head={['Invoice', 'Date', 'Customer', 'Total', '']}
        empty={!filtered.length}
      >
        {filtered.map((invoice) => (
          <tr key={invoice.id}>
            <td className="font-medium">{invoice.number}</td>
            <td>{formatDate(invoice.date)}</td>
            <td>{invoice.customer.name}</td>
            <td>{formatCurrency(invoice.total)}</td>
            <td className="space-x-4 font-semibold text-[#3d5a80]">
              <button onClick={() => view(invoice)}>View</button>
              <button onClick={() => exportInvoicePdf(invoice)}>PDF</button>
            </td>
          </tr>
        ))}
      </DataTable>
    </div>
  );
}

