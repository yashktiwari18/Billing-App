import { useEffect } from 'react';
import { Printer, Download } from 'lucide-react';
import InvoiceDocument from './InvoiceDocument';
import Modal from './Modal';
import { BUSINESS } from '../data/business';
import { exportInvoicePdf } from '../utils/pdf';

export default function InvoiceModal({ invoice, onClose }) {
  // Browsers suggest the page title as the "Save as PDF" file name
  useEffect(() => {
    const pageTitle = document.title;
    const useBillTitle = () => {
      document.title = `${invoice.number} - ${BUSINESS.name}`;
    };
    const restoreTitle = () => {
      document.title = pageTitle;
    };
    window.addEventListener('beforeprint', useBillTitle);
    window.addEventListener('afterprint', restoreTitle);
    return () => {
      restoreTitle();
      window.removeEventListener('beforeprint', useBillTitle);
      window.removeEventListener('afterprint', restoreTitle);
    };
  }, [invoice.number]);

  return (
    <Modal wide title={invoice.number} onClose={onClose}>
      <div className="noprint flex flex-wrap gap-2 mb-5">
        <button className="btn" onClick={() => window.print()}>
          <Printer size={16} />
          Print / Save as PDF
        </button>
        <button className="btn ghost" onClick={() => exportInvoicePdf(invoice)}>
          <Download size={16} />
          Download PDF
        </button>
      </div>

      <InvoiceDocument invoice={invoice} />
    </Modal>
  );
}
