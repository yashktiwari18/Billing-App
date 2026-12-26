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
        ['Grand Total', invoice.total],
      ]
    : [
        ['Subtotal', invoice.subtotal],
        [`Discount (${invoice.discount}%)`, -invoice.off],
        ['CGST', invoice.tax / 2],
        ['SGST', invoice.tax / 2],
        ['Grand Total', invoice.total],
      ];

  const columns = isNonTax
    ? ['#', 'Item Description', 'SKU', 'Qty', 'Rate', 'Amount']
    : ['#', 'Item Description', 'SKU', 'Qty', 'Rate', 'GST', 'Amount'];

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

      <div className="border border-slate-300 rounded-lg overflow-hidden">
        <div className="bg-slate-50 border-b border-slate-300 p-4 flex justify-between items-start gap-4">
          <BrandLogo
            size="lg"
            subtitle={
              isNonTax
                ? 'Inventory & Billing • Non-Tax Bill'
                : 'Inventory & Billing • Tax Invoice'
            }
          />
          <div className="text-right text-sm">
            <span className="inline-block rounded bg-[#e8eef6] px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-[#3d5a80] mb-1">
              {isNonTax ? 'Non-Tax Bill' : 'Tax Invoice'}
            </span>
            <div className="font-bold text-slate-900">{invoice.number}</div>
            <div className="text-xs text-slate-500">
              Date: {formatDate(invoice.date)}
            </div>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 border-b border-slate-300 text-sm">
          <div className="p-3.5 sm:border-r border-slate-300">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1">
              Bill To
            </div>
            <div className="font-semibold text-slate-900">
              {invoice.customer.name} ({invoice.customer.company})
            </div>
            <div className="text-slate-600 text-xs mt-0.5">
              {invoice.customer.address}
            </div>
            <div className="text-slate-600 text-xs">
              Phone: {invoice.customer.phone}
            </div>
          </div>
          <div className="p-3.5 border-t sm:border-t-0 border-slate-300">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1">
              Invoice Details
            </div>
            <div className="text-xs text-slate-700 space-y-0.5">
              <div>
                <span className="text-slate-500">Invoice No:</span>{' '}
                <b>{invoice.number}</b>
              </div>
              <div>
                <span className="text-slate-500">Invoice Date:</span>{' '}
                {formatDate(invoice.date)}
              </div>
              <div>
                <span className="text-slate-500">Bill Type:</span>{' '}
                {isNonTax ? 'Non-Tax Bill' : 'GST Tax Invoice'}
              </div>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-[#3d5a80] text-white">
                {columns.map((col) => (
                  <th
                    key={col}
                    className="!bg-[#3d5a80] !text-white border-r border-slate-300/30 last:border-r-0"
                  >
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {invoice.items.map((item, idx) => (
                <tr key={item.id} className="even:bg-slate-50/70">
                  <td className="text-slate-500 border-r border-slate-200">
                    {idx + 1}
                  </td>
                  <td className="font-medium border-r border-slate-200">
                    {item.name}
                  </td>
                  <td className="text-slate-500 border-r border-slate-200">
                    {item.sku}
                  </td>
                  <td className="border-r border-slate-200">{item.qty}</td>
                  <td className="border-r border-slate-200">
                    {formatCurrency(item.price)}
                  </td>
                  {!isNonTax && (
                    <td className="border-r border-slate-200">{item.gst}%</td>
                  )}
                  <td className="font-semibold">
                    {formatCurrency(item.price * item.qty)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="grid sm:grid-cols-2 border-t border-slate-300">
          <div className="p-3.5 text-xs text-slate-600 sm:border-r border-slate-300 space-y-1">
            <div className="font-semibold text-slate-700">
              Terms &amp; Declaration
            </div>
            <div>1. Goods once sold will not be taken back.</div>
            <div>2. All disputes subject to local jurisdiction.</div>
            <div>3. Computer-generated invoice.</div>
          </div>

          <div className="border-t sm:border-t-0 border-slate-300 text-sm">
            {summaryRows.map(([label, amount]) => (
              <div
                key={label}
                className="flex justify-between px-3.5 py-2 border-b border-slate-200 last:border-b-0 last:bg-[#e8eef6] last:font-bold last:text-base"
              >
                <span className="text-slate-600 last:text-slate-900">
                  {label}
                </span>
                <span>{formatCurrency(amount)}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-slate-50 border-t border-slate-300 px-4 py-3 flex justify-between text-xs text-slate-600">
          <span>Thank you for your business!</span>
          <span className="font-semibold text-slate-800">
            For Bhawani Trader — Authorized Signatory
          </span>
        </div>
      </div>
    </Modal>
  );
}
