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
  const isNonTax = invoice.billType === 'non-tax';

  doc.setFillColor(61, 90, 128);
  doc.roundedRect(14, 13, 12, 12, 2, 2, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(10);
  doc.text('BT', 20, 20.5, { align: 'center' });

  doc.setTextColor(15, 23, 42);
  doc.setFontSize(18).text('Bhawani Trader', 29, 20);
  doc.setTextColor(100, 116, 139);
  doc
    .setFontSize(9.5)
    .text(
      isNonTax
        ? 'Non-Tax Bill. Demo document.'
        : 'Demo tax invoice. Not a legal document.',
      29,
      26
    );
  doc.setTextColor(15, 23, 42);
  doc.setFontSize(10);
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

  const head = isNonTax
    ? [['Item', 'SKU', 'Qty', 'Rate', 'Amount']]
    : [['Item', 'SKU', 'Qty', 'Rate', 'GST', 'Amount']];

  const body = invoice.items.map((item) =>
    isNonTax
      ? [
          item.name,
          item.sku,
          item.qty,
          formatPdfCurrency(item.price),
          formatPdfCurrency(item.price * item.qty),
        ]
      : [
          item.name,
          item.sku,
          item.qty,
          formatPdfCurrency(item.price),
          `${item.gst}%`,
          formatPdfCurrency(item.price * item.qty),
        ]
  );

  autoTable(doc, {
    startY: 62,
    theme: 'striped',
    headStyles: { fillColor: [61, 90, 128] },
    head,
    body,
  });

  let y = doc.lastAutoTable.finalY + 10;
  if (y > 240) {
    doc.addPage();
    y = 20;
  }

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

  summaryRows.forEach(([label, amount], index) => {
    doc.text(label, 130, y + index * 7);
    doc.text(formatPdfCurrency(amount), 196, y + index * 7, { align: 'right' });
  });

  doc.save(`${invoice.number}.pdf`);
}
