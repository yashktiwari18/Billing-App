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

  // Outer page frame
  doc.setDrawColor(203, 213, 225);
  doc.setLineWidth(0.4);
  doc.rect(10, 10, 190, 277);

  // Header band
  doc.setFillColor(248, 250, 252);
  doc.rect(10, 10, 190, 26, 'FD');

  // Brand monogram badge
  doc.setFillColor(61, 90, 128);
  doc.roundedRect(14, 15, 13, 13, 2, 2, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('BT', 20.5, 23, { align: 'center' });

  // Company title & subtitle
  doc.setTextColor(15, 23, 42);
  doc.setFontSize(17);
  doc.text('Bhawani Trader', 31, 21.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(100, 116, 139);
  doc.setFontSize(8.5);
  doc.text(
    isNonTax
      ? 'Inventory & Billing • Non-Tax Bill'
      : 'Inventory & Billing • Tax Invoice',
    31,
    27.5
  );

  // Right-side document type pill
  doc.setFillColor(232, 238, 246);
  doc.roundedRect(156, 15, 39, 7, 1.5, 1.5, 'F');
  doc.setTextColor(61, 90, 128);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.text(isNonTax ? 'NON-TAX BILL' : 'TAX INVOICE', 175.5, 19.8, {
    align: 'center',
  });
  doc.setTextColor(71, 85, 105);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.text(`Date: ${formatDate(invoice.date)}`, 195, 28, { align: 'right' });

  // 2-column Bill To & Invoice Details grid
  autoTable(doc, {
    startY: 36,
    margin: { left: 10, right: 10 },
    theme: 'grid',
    styles: {
      fontSize: 9,
      cellPadding: 3.5,
      lineColor: [203, 213, 225],
      lineWidth: 0.3,
      textColor: [30, 41, 59],
    },
    columnStyles: {
      0: { cellWidth: 112 },
      1: { cellWidth: 78 },
    },
    body: [
      [
        {
          content: `BILL TO\n${customer.name} (${customer.company})\n${customer.address}\nPhone: ${customer.phone}`,
          styles: { fontStyle: 'normal' },
        },
        {
          content: `INVOICE DETAILS\nInvoice No: ${invoice.number}\nInvoice Date: ${formatDate(
            invoice.date
          )}\nBill Type: ${isNonTax ? 'Non-Tax' : 'GST Tax Invoice'}`,
          styles: { fontStyle: 'normal' },
        },
      ],
    ],
  });

  // Line items grid table
  const head = isNonTax
    ? [['#', 'Item Description', 'SKU', 'Qty', 'Rate', 'Amount']]
    : [['#', 'Item Description', 'SKU', 'Qty', 'Rate', 'GST', 'Amount']];

  const body = invoice.items.map((item, idx) =>
    isNonTax
      ? [
          idx + 1,
          item.name,
          item.sku,
          item.qty,
          formatPdfCurrency(item.price),
          formatPdfCurrency(item.price * item.qty),
        ]
      : [
          idx + 1,
          item.name,
          item.sku,
          item.qty,
          formatPdfCurrency(item.price),
          `${item.gst}%`,
          formatPdfCurrency(item.price * item.qty),
        ]
  );

  autoTable(doc, {
    startY: doc.lastAutoTable.finalY + 4,
    margin: { left: 10, right: 10 },
    theme: 'grid',
    headStyles: {
      fillColor: [61, 90, 128],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 9,
    },
    styles: {
      fontSize: 9,
      cellPadding: 3.2,
      lineColor: [203, 213, 225],
      lineWidth: 0.3,
      textColor: [30, 41, 59],
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252],
    },
    columnStyles: isNonTax
      ? {
          0: { halign: 'center', cellWidth: 10 },
          1: { cellWidth: 'auto' },
          2: { cellWidth: 28 },
          3: { halign: 'center', cellWidth: 16 },
          4: { halign: 'right', cellWidth: 32 },
          5: { halign: 'right', cellWidth: 34, fontStyle: 'bold' },
        }
      : {
          0: { halign: 'center', cellWidth: 10 },
          1: { cellWidth: 'auto' },
          2: { cellWidth: 26 },
          3: { halign: 'center', cellWidth: 14 },
          4: { halign: 'right', cellWidth: 28 },
          5: { halign: 'right', cellWidth: 16 },
          6: { halign: 'right', cellWidth: 32, fontStyle: 'bold' },
        },
    head,
    body,
  });

  let summaryY = doc.lastAutoTable.finalY + 5;
  if (summaryY > 225) {
    doc.addPage();
    doc.setDrawColor(203, 213, 225);
    doc.rect(10, 10, 190, 277);
    summaryY = 18;
  }

  const summaryRows = isNonTax
    ? [
        ['Subtotal', formatPdfCurrency(invoice.subtotal)],
        [`Discount (${invoice.discount}%)`, `- ${formatPdfCurrency(invoice.off)}`],
        [
          {
            content: 'Grand Total',
            styles: { fontStyle: 'bold', fillColor: [232, 238, 246], fontSize: 10 },
          },
          {
            content: formatPdfCurrency(invoice.total),
            styles: { fontStyle: 'bold', fillColor: [232, 238, 246], fontSize: 10 },
          },
        ],
      ]
    : [
        ['Subtotal', formatPdfCurrency(invoice.subtotal)],
        [`Discount (${invoice.discount}%)`, `- ${formatPdfCurrency(invoice.off)}`],
        ['CGST', formatPdfCurrency(invoice.tax / 2)],
        ['SGST', formatPdfCurrency(invoice.tax / 2)],
        [
          {
            content: 'Grand Total',
            styles: { fontStyle: 'bold', fillColor: [232, 238, 246], fontSize: 10 },
          },
          {
            content: formatPdfCurrency(invoice.total),
            styles: { fontStyle: 'bold', fillColor: [232, 238, 246], fontSize: 10 },
          },
        ],
      ];

  // Left terms box + Right totals table
  autoTable(doc, {
    startY: summaryY,
    margin: { left: 10, right: 94 },
    theme: 'grid',
    styles: {
      fontSize: 8.5,
      cellPadding: 3.5,
      lineColor: [203, 213, 225],
      lineWidth: 0.3,
      textColor: [71, 85, 105],
    },
    body: [
      [
        'Terms & Declaration\n1. Goods once sold will not be taken back.\n2. All disputes subject to local jurisdiction.\n3. Computer-generated invoice.',
      ],
    ],
  });

  autoTable(doc, {
    startY: summaryY,
    margin: { left: 120, right: 10 },
    theme: 'grid',
    styles: {
      fontSize: 9,
      cellPadding: 3,
      lineColor: [203, 213, 225],
      lineWidth: 0.3,
      textColor: [30, 41, 59],
    },
    columnStyles: {
      0: { cellWidth: 42 },
      1: { cellWidth: 38, halign: 'right' },
    },
    body: summaryRows,
  });

  // Footer signatory bar
  doc.setDrawColor(203, 213, 225);
  doc.line(10, 268, 200, 268);
  doc.setFontSize(8.5);
  doc.setTextColor(100, 116, 139);
  doc.text('Thank you for your business!', 14, 276);
  doc.setTextColor(30, 41, 59);
  doc.setFont('helvetica', 'bold');
  doc.text('For Bhawani Trader — Authorized Signatory', 195, 276, {
    align: 'right',
  });

  doc.save(`${invoice.number}.pdf`);
}
