import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { BILL_TERMS, BUSINESS } from '../data/business';
import {
  formatAmount,
  getBillDetails,
  paymentLines,
  sellerLines,
} from './bill';
import { formatDate, formatPhone } from './format';

// The PDF's built-in font has no rupee sign, so amounts use "Rs."
const NAVY = [61, 90, 128];
const INK = [15, 23, 42];
const BODY = [51, 65, 85];
const MUTED = [100, 116, 139];
const LINE = [203, 213, 225];
const SOFT = [248, 250, 252];

const LEFT = 12;
const RIGHT = 198;
const FOOTER_TOP = 244;

export function exportInvoicePdf(invoice) {
  const doc = new jsPDF();
  const bill = getBillDetails(invoice);
  const { customer } = invoice;

  const write = (
    text,
    x,
    y,
    { size = 8.5, color = BODY, bold = false, ...options } = {}
  ) => {
    doc.setFont('helvetica', bold ? 'bold' : 'normal');
    doc.setFontSize(size);
    doc.setTextColor(...color);
    doc.text(text, x, y, options);
  };
  const label = (text, x, y) =>
    write(text.toUpperCase(), x, y, { size: 7, color: MUTED, bold: true });
  const rule = (x1, y, x2, color = LINE) => {
    doc.setDrawColor(...color);
    doc.setLineWidth(0.25);
    doc.line(x1, y, x2, y);
  };

  doc.setProperties({
    title: `${invoice.number} - ${BUSINESS.name}`,
    author: BUSINESS.name,
  });

  // Letterhead
  doc.setFillColor(...NAVY);
  doc.rect(LEFT, 10, RIGHT - LEFT, 1.2, 'F');
  doc.roundedRect(LEFT, 17, 12, 12, 2.4, 2.4, 'F');
  write('BT', LEFT + 6, 24.6, {
    size: 11,
    color: [255, 255, 255],
    bold: true,
    align: 'center',
  });
  write(BUSINESS.name, 28, 22.5, { size: 16, color: INK, bold: true });
  write(BUSINESS.tagline, 28, 27.5, { color: MUTED });
  write(bill.title.toUpperCase(), RIGHT, 23, {
    size: 18,
    color: NAVY,
    bold: true,
    align: 'right',
  });
  write(invoice.number, RIGHT, 29, {
    size: 10,
    color: INK,
    bold: true,
    align: 'right',
  });

  let y = 34;
  sellerLines
    .flatMap((line) => doc.splitTextToSize(line, 110))
    .forEach((line) => {
      write(line, LEFT, y + 1);
      y += 4.2;
    });

  // Customer and invoice details
  doc.setFontSize(8.5);
  const customerLines = [
    ...doc.splitTextToSize(customer.name, 100),
    ...doc.splitTextToSize(customer.address, 100),
    ...doc.splitTextToSize(
      [formatPhone(customer.phone), customer.email].filter(Boolean).join('  |  '),
      100
    ),
  ];
  doc.setFontSize(10.5);
  const companyLines = doc.splitTextToSize(customer.company, 94);
  const panelHeight = Math.max(
    33,
    14 + companyLines.length * 5 + customerLines.length * 4.4
  );
  doc.setFillColor(...SOFT);
  doc.roundedRect(LEFT, y, RIGHT - LEFT, panelHeight, 2, 2, 'F');
  label('Bill To', LEFT + 4, y + 6);
  let lineY = y + 11.5;
  companyLines.forEach((line) => {
    write(line, LEFT + 4, lineY, { size: 10.5, color: INK, bold: true });
    lineY += 5;
  });
  customerLines.forEach((line) => {
    write(line, LEFT + 4, lineY);
    lineY += 4.4;
  });
  [
    ['Invoice No', invoice.number],
    ['Invoice Date', formatDate(invoice.date)],
    ['Bill Type', bill.isNonTax ? 'Non-Tax Bill' : 'GST Tax Invoice'],
    ['Items / Qty', `${invoice.items.length} / ${bill.totalQty}`],
  ].forEach(([name, value], idx) => {
    const rowY = y + 8 + idx * 6;
    write(name, 128, rowY, { color: MUTED });
    write(value, RIGHT - 4, rowY, { color: INK, bold: true, align: 'right' });
  });
  y += panelHeight + 6;

  // Line items
  const columns = [
    ['#', 9, 'right'],
    ['Item description', 'auto', 'left'],
    ['Qty', 16, 'right'],
    ['Rate (Rs.)', 30, 'right'],
    ...(bill.isNonTax ? [] : [['GST', 16, 'right']]),
    ['Amount (Rs.)', 34, 'right'],
  ];
  autoTable(doc, {
    startY: y,
    margin: { left: LEFT, right: 210 - RIGHT, top: 22, bottom: 18 },
    theme: 'plain',
    rowPageBreak: 'avoid',
    head: [
      columns.map(([content, , halign]) => ({ content, styles: { halign } })),
    ],
    headStyles: {
      fillColor: NAVY,
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 8.5,
    },
    styles: {
      font: 'helvetica',
      fontSize: 9,
      cellPadding: { top: 2.4, bottom: 2.4, left: 2.5, right: 2.5 },
      textColor: BODY,
      valign: 'middle',
    },
    bodyStyles: { lineColor: [226, 232, 240], lineWidth: { bottom: 0.2 } },
    columnStyles: Object.fromEntries(
      columns.map(([, cellWidth, halign], idx) => [
        idx,
        {
          cellWidth,
          halign,
          ...(idx === columns.length - 1 && {
            fontStyle: 'bold',
            textColor: INK,
          }),
        },
      ])
    ),
    body: invoice.items.map((item, idx) => [
      idx + 1,
      `${item.name}\nSKU: ${item.sku}`,
      item.qty,
      formatAmount(item.price),
      ...(bill.isNonTax ? [] : [`${item.gst}%`]),
      formatAmount(item.price * item.qty),
    ]),
  });
  y = doc.lastAutoTable.finalY + 7;

  // Keep the totals, GST summary and signature together on one page
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  const wordLines = doc.splitTextToSize(bill.words, 98);
  const leftHeight =
    8 +
    wordLines.length * 4.4 +
    (bill.gstRows.length ? 14 + bill.gstRows.length * 6 : 0);
  const rightHeight = bill.summary.length * 6.2 + 14;
  if (y + Math.max(leftHeight, rightHeight) > FOOTER_TOP - 3) {
    doc.addPage();
    y = 26;
  }

  label('Amount in words', LEFT, y);
  wordLines.forEach((line, idx) => {
    write(line, LEFT, y + 5 + idx * 4.4, { size: 9, color: INK, bold: true });
  });

  if (bill.gstRows.length) {
    const gstY = y + 8 + wordLines.length * 4.4;
    label('GST summary (Rs.)', LEFT, gstY);
    autoTable(doc, {
      startY: gstY + 2,
      margin: { left: LEFT, right: 210 - 112 },
      theme: 'plain',
      styles: {
        font: 'helvetica',
        fontSize: 8,
        cellPadding: 1.4,
        halign: 'right',
        textColor: BODY,
      },
      headStyles: { fillColor: [232, 238, 246], textColor: NAVY },
      bodyStyles: { lineColor: [226, 232, 240], lineWidth: { bottom: 0.2 } },
      columnStyles: { 0: { halign: 'left', cellWidth: 14 } },
      head: [
        [
          { content: 'Rate', styles: { halign: 'left' } },
          'Taxable',
          'CGST',
          'SGST',
          'Total tax',
        ],
      ],
      body: bill.gstRows.map((row) => [
        `${row.rate}%`,
        formatAmount(row.taxable),
        formatAmount(row.cgst),
        formatAmount(row.sgst),
        formatAmount(row.cgst + row.sgst),
      ]),
    });
  }

  let totalY = y;
  bill.summary.forEach(([name, amount, isDeduction]) => {
    write(name, 125, totalY, { size: 9 });
    write(
      `${isDeduction ? '- ' : ''}Rs. ${formatAmount(amount)}`,
      RIGHT - 4,
      totalY,
      { size: 9, color: INK, align: 'right' }
    );
    totalY += 6.2;
  });
  doc.setFillColor(...NAVY);
  doc.roundedRect(121, totalY - 2, RIGHT - 121, 11, 1.8, 1.8, 'F');
  write('Grand Total', 125, totalY + 5, {
    size: 10,
    color: [255, 255, 255],
    bold: true,
  });
  write(`Rs. ${formatAmount(invoice.total)}`, RIGHT - 4, totalY + 5, {
    size: 12,
    color: [255, 255, 255],
    bold: true,
    align: 'right',
  });

  // Terms, payment details and signature
  rule(LEFT, FOOTER_TOP, RIGHT);
  label('Terms & Declaration', LEFT, FOOTER_TOP + 6);
  BILL_TERMS.forEach((term, idx) => {
    write(`${idx + 1}. ${term}`, LEFT, FOOTER_TOP + 11 + idx * 4.4, {
      size: 8,
    });
  });
  if (paymentLines.length) {
    label('Payment details', 84, FOOTER_TOP + 6);
    paymentLines.forEach(([name, value], idx) => {
      write(`${name}: ${value}`, 84, FOOTER_TOP + 11 + idx * 4.4, { size: 8 });
    });
  }
  write(`For ${BUSINESS.name}`, 172, FOOTER_TOP + 6, {
    color: INK,
    bold: true,
    align: 'center',
  });
  rule(146, FOOTER_TOP + 24, RIGHT, MUTED);
  write('Authorized Signatory', 172, FOOTER_TOP + 28, {
    size: 8,
    align: 'center',
  });
  write('Thank you for your business!', 105, FOOTER_TOP + 35, {
    color: NAVY,
    bold: true,
    align: 'center',
  });

  // Running header on later pages, page numbers on all
  const pages = doc.getNumberOfPages();
  for (let page = 1; page <= pages; page += 1) {
    doc.setPage(page);
    if (page > 1) {
      write(BUSINESS.name, LEFT, 15, { size: 10, color: INK, bold: true });
      write(`${bill.title} ${invoice.number} (continued)`, RIGHT, 15, {
        color: MUTED,
        align: 'right',
      });
      rule(LEFT, 18, RIGHT);
    }
    write(`Page ${page} of ${pages}`, RIGHT, 289, {
      size: 7.5,
      color: MUTED,
      align: 'right',
    });
    write(invoice.number, LEFT, 289, { size: 7.5, color: MUTED });
  }

  doc.save(`${invoice.number}.pdf`);
}
