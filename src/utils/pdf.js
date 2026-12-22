import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { formatDate } from './format';

const formatPdfCurrency = (value) =>
  'Rs. ' +
  Number(value).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

export function exportInvoicePdf(invoice) {
  const doc = new jsPDF();
  const customer = invoice.customer;

  doc.setFontSize(20).text('Ledgerline Supply Co.', 14, 20);
  doc.setFontSize(10).text('Demo tax invoice. Not a legal document.', 14, 27);
  doc.text([invoice.number, formatDate(invoice.date)], 196, 20, {
    align: 'right',
  });
  doc.text(
    [
      'Bill to: ' + customer.name,
      customer.company,
      customer.address,
      customer.phone,
    ],
    14,
    40
  );

  autoTable(doc, {
    startY: 62,
    theme: 'striped',
    headStyles: { fillColor: [61, 90, 128] },
    head: [['Item', 'SKU', 'Qty', 'Rate', 'GST', 'Amount']],
    body: invoice.items.map((item) => [
      item.name,
      item.sku,
      item.qty,
      formatPdfCurrency(item.price),
      `${item.gst}%`,
      formatPdfCurrency(item.price * item.qty),
    ]),
  });

  let y = doc.lastAutoTable.finalY + 10;
  if (y > 240) {
    doc.addPage();
    y = 20;
  }

  const summaryRows = [
    ['Subtotal', invoice.subtotal],
    [`Discount (${invoice.discount}%)`, -invoice.off],
    ['CGST', invoice.tax / 2],
    ['SGST', invoice.tax / 2],
    ['Total', invoice.total],
  ];

  summaryRows.forEach(([label, amount], index) => {
    doc.text(label, 130, y + index * 7);
    doc.text(formatPdfCurrency(amount), 196, y + index * 7, { align: 'right' });
  });

  doc.save(`${invoice.number}.pdf`);
}

