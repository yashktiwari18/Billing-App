import { Printer, Download } from 'lucide-react';
import BrandLogo from './BrandLogo';
import Modal from './Modal';
import { formatCurrency, formatDate } from '../utils/format';
import { exportInvoicePdf } from '../utils/pdf';

export default function InvoiceModal({ invoice, onClose }) {
  const isNonTax = invoice.billType === 'non-tax';

  const summaryRows = isNonTax
    ? [
        ['Subtotal', invoice.subtotal],
        [`Discount (${invoice.discount}%)`, -invoice.off],
        ['Total', invoice.total],
      ]
    : [
        ['Subtotal', invoice.subtotal],
        [`Discount (${invoice.discount}%)`, -invoice.off],
        ['CGST', invoice.tax / 2],
        ['SGST', invoice.tax / 2],
        ['Total', invoice.total],
      ];

  const columns = isNonTax
    ? ['#', 'Item', 'SKU', 'Qty', 'Rate', 'Amount']
    : ['#', 'Item', 'SKU', 'Qty', 'Rate', 'GST', 'Amount'];

  return (
    <Modal wide title={invoice.number} onClose={onClose}>
      <div className="noprint flex gap-2 mb-5">
        <button className="btn" onClick={() => exportInvoicePdf(invoice)}>
          <Download size={16} />
          Download PDF
        </button>
        <button className="btn ghost" onClick={() => window.print()}>
          <Printer size={16} />
          Print A4
        </button>
      </div>

      <div className="border-b-2 border-[#3d5a80] pb-4 mb-5 flex justify-between items-start gap-4">
        <BrandLogo
          size="lg"
          subtitle={
            isNonTax
              ? 'Non-Tax Bill / Estimate • Demo document'
              : 'Tax Invoice • Demo document (not a legal filing)'
          }
        />
        <div className="text-right text-sm">
          <span className="inline-block rounded bg-[#e8eef6] px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-[#3d5a80] mb-1">
            {isNonTax ? 'Non-Tax Bill' : 'Tax Invoice'}
          </span>
          <div className="font-bold text-slate-900">{invoice.number}</div>
          <div className="text-xs text-slate-500">
            Date: {formatDate(invoice.date)}
          </div>
        </div>
      </div>

      <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5 mb-5 text-sm">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1">
          Bill To
        </div>
        <div className="font-semibold text-slate-900">
          {invoice.customer.name} — {invoice.customer.company}
        </div>
        <div className="text-slate-600 text-xs mt-0.5">
          {invoice.customer.address} • Phone: {invoice.customer.phone}
        </div>
      </div>

      <div className="overflow-x-auto">
        <table>
          <thead>
            <tr>
              {columns.map((col) => (
                <th key={col}>{col}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {invoice.items.map((item, idx) => (
              <tr key={item.id}>
                <td className="text-slate-500">{idx + 1}</td>
                <td className="font-medium">{item.name}</td>
                <td className="text-slate-500">{item.sku}</td>
                <td>{item.qty}</td>
                <td>{formatCurrency(item.price)}</td>
                {!isNonTax && <td>{item.gst}%</td>}
                <td className="font-medium">
                  {formatCurrency(item.price * item.qty)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="ml-auto max-w-xs mt-5 border border-slate-200 rounded-lg p-3.5 text-sm space-y-1.5">
        {summaryRows.map(([label, amount]) => (
          <div
            key={label}
            className="flex justify-between last:border-t last:border-slate-200 last:pt-2 last:mt-1 last:font-bold last:text-base"
          >
            <span className="text-slate-600 last:text-slate-900">{label}</span>
            <span>{formatCurrency(amount)}</span>
          </div>
        ))}
      </div>

      <div className="print-only mt-10 pt-4 border-t border-slate-200 flex justify-between text-xs text-slate-500">
        <span>Thank you for your business!</span>
        <span>Authorized Signatory</span>
      </div>
    </Modal>
  );
}
