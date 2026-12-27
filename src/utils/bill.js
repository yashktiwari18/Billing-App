import { BUSINESS } from '../data/business';
import { formatPhone, round2 } from './format';

const ONES = [
  '', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine',
  'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen',
  'Seventeen', 'Eighteen', 'Nineteen',
];
const TENS = [
  '', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty',
  'Ninety',
];
const UNITS = [
  [10000000, 'Crore'],
  [100000, 'Lakh'],
  [1000, 'Thousand'],
  [100, 'Hundred'],
];

function numberToWords(n) {
  for (const [size, name] of UNITS) {
    if (n >= size) {
      const rest = n % size;
      return `${numberToWords(Math.floor(n / size))} ${name}${
        rest ? ` ${numberToWords(rest)}` : ''
      }`;
    }
  }
  if (n < 20) return ONES[n];
  return TENS[Math.floor(n / 10)] + (n % 10 ? ` ${ONES[n % 10]}` : '');
}

export function amountInWords(value) {
  const paiseTotal = Math.round(value * 100);
  const rupees = Math.floor(paiseTotal / 100);
  const paise = paiseTotal % 100;
  return `Rupees ${rupees ? numberToWords(rupees) : 'Zero'}${
    paise ? ` and ${numberToWords(paise)} Paise` : ''
  } Only`;
}

export const formatAmount = (value) =>
  Number(value).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

// Round each part to paise while keeping the parts adding up to `total`
function allocate(parts, total) {
  let running = 0;
  let used = 0;
  return parts.map((part, idx) => {
    running += part;
    const upTo = idx === parts.length - 1 ? total : round2(running);
    const share = round2(upTo - used);
    used = upTo;
    return share;
  });
}

// Display-only breakdown. The invoice's own stored totals are never changed.
export function getBillDetails(invoice) {
  const isNonTax = invoice.billType === 'non-tax';
  const factor = 1 - invoice.discount / 100;
  const taxable = round2(invoice.subtotal - invoice.off);
  const cgst = round2(invoice.tax / 2);
  const sgst = round2(invoice.tax - cgst);

  const byRate = new Map();
  invoice.items.forEach((item) => {
    byRate.set(
      item.gst,
      (byRate.get(item.gst) ?? 0) + item.price * item.qty * factor
    );
  });
  const rates = [...byRate.keys()].sort((a, b) => a - b);
  const halfTax = rates.map((rate) => (byRate.get(rate) * rate) / 200);
  const taxableParts = allocate(rates.map((rate) => byRate.get(rate)), taxable);
  const cgstParts = allocate(halfTax, cgst);
  const sgstParts = allocate(halfTax, sgst);

  return {
    isNonTax,
    title: isNonTax ? 'Non-Tax Bill' : 'Tax Invoice',
    totalQty: invoice.items.reduce((sum, item) => sum + item.qty, 0),
    gstRows: isNonTax
      ? []
      : rates.map((rate, idx) => ({
          rate,
          taxable: taxableParts[idx],
          cgst: cgstParts[idx],
          sgst: sgstParts[idx],
        })),
    // [label, amount, isDeduction]
    summary: [
      ['Subtotal', invoice.subtotal],
      ...(invoice.off
        ? [[`Discount (${invoice.discount}%)`, invoice.off, true]]
        : []),
      ...(isNonTax
        ? []
        : [
            ...(invoice.off ? [['Taxable value', taxable]] : []),
            ['CGST', cgst],
            ['SGST', sgst],
          ]),
    ],
    words: amountInWords(invoice.total),
  };
}

export const sellerLines = [
  BUSINESS.address,
  [BUSINESS.phone && formatPhone(BUSINESS.phone), BUSINESS.email]
    .filter(Boolean)
    .join('  |  '),
  [
    BUSINESS.gstin && `GSTIN: ${BUSINESS.gstin}`,
    BUSINESS.state && `State: ${BUSINESS.state}`,
  ]
    .filter(Boolean)
    .join('  |  '),
].filter(Boolean);

export const paymentLines = [
  ['Bank', BUSINESS.bankName],
  ['A/c No', BUSINESS.bankAccount],
  ['IFSC', BUSINESS.bankIfsc],
  ['UPI', BUSINESS.upiId],
].filter(([, value]) => value);
