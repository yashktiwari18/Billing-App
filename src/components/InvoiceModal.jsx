import Modal from './Modal';
import { formatCurrency, formatDate } from '../utils/format';
import { exportInvoicePdf } from '../utils/pdf';

export default function InvoiceModal({ invoice, onClose }) {
  const summaryRows = [
    ['Subtotal', invoice.subtotal],
    [`Discount (${invoice.discount}%)`, -invoice.off],
    ['CGST', invoice.tax / 2],
    ['SGST', invoice.tax / 2],
    ['Total', invoice.total],
  ];

  return (
    <Modal wide title={invoice.number} onClose={onClose}>
      <div className="noprint flex gap-2 mb-5">
        <button className="btn" onClick={() => exportInvoicePdf(invoice)}>
          Download PDF
        </button>
        <button className="btn ghost" onClick={() => window.print()}>
          Print A4
        </button>
      </div>

      <div className="flex justify-between gap-4 mb-6">
        <div>
          <h3 className="text-xl font-bold">Ledgerline Supply Co.</h3>
          <p className="text-xs text-slate-500">
            Demo tax invoice. Not a legal document.
          </p>
        </div>
        <div className="text-right text-sm">
          <b>{invoice.number}</b>
          <div>{formatDate(invoice.date)}</div>
        </div>
      </div>

      <p className="text-sm mb-4">
        Bill to <b>{invoice.customer.name}</b>, {invoice.customer.company}
        <br />
        {invoice.customer.address}, {invoice.customer.phone}
      </p>

      <div className="overflow-x-auto">
        <table>
          <thead>
            <tr>
              {['Item', 'Qty', 'Rate', 'GST', 'Amount'].map((col) => (
                <th key={col}>{col}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {invoice.items.map((item) => (
              <tr key={item.id}>
                <td>{item.name}</td>
                <td>{item.qty}</td>
                <td>{formatCurrency(item.price)}</td>
                <td>{item.gst}%</td>
                <td>{formatCurrency(item.price * item.qty)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="ml-auto max-w-xs mt-4 text-sm space-y-1">
        {summaryRows.map(([label, amount]) => (
          <div
            key={label}
            className="flex justify-between last:font-bold last:text-lg"
          >
            <span>{label}</span>
            <span>{formatCurrency(amount)}</span>
          </div>
        ))}
      </div>
    </Modal>
  );
}

