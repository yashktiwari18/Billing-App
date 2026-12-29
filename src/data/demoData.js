import { calculateTotals } from '../utils/format';

export const STORAGE_KEY = 'ledgerline:v2';

export const DEMO_CATEGORIES = ['TMT', 'Plumber'];

export const DEMO_PRODUCTS = [
  ['Fe 550D TMT Bar 8mm', 'TMT-08-01', 'TMT', 620, 18, 120],
  ['Fe 550D TMT Bar 10mm', 'TMT-10-02', 'TMT', 950, 18, 6],
  ['Fe 550D TMT Bar 12mm', 'TMT-12-03', 'TMT', 1360, 18, 85],
  ['Fe 550D TMT Bar 16mm', 'TMT-16-04', 'TMT', 2420, 18, 4],
  ['GI Binding Wire, 25 kg', 'TMT-BW-05', 'TMT', 2150, 18, 30],
  ['CPVC Pipe 1-inch (3m)', 'PLM-CP-06', 'Plumber', 480, 18, 64],
  ['UPVC Elbow 90° Pack', 'PLM-EL-07', 'Plumber', 320, 18, 0],
  ['Brass Ball Valve 1-inch', 'PLM-BV-08', 'Plumber', 540, 18, 28],
].map(([name, sku, category, price, gst, stock], idx) => ({
  id: `p${idx}`,
  name,
  sku,
  category,
  price,
  gst,
  stock,
  reorder: 8,
}));

export const DEMO_CUSTOMERS = [
  [
    'Aarav Sharma',
    'Northwind Studio',
    '9876543210',
    'accounts@northwind.example',
    'Boring Road, Patna',
  ],
  [
    'Priya Nair',
    'Bluepeak Labs',
    '9812345678',
    'priya@bluepeak.example',
    'Indiranagar, Bengaluru',
  ],
  [
    'Rohan Mehta',
    'Mehta & Sons',
    '9900112233',
    'rohan@mehta.example',
    'Andheri, Mumbai',
  ],
  [
    'Sana Iqbal',
    'Cedar Consulting',
    '9765432109',
    'sana@cedar.example',
    'Salt Lake, Kolkata',
  ],
].map(([name, company, phone, email, address], idx) => ({
  id: `c${idx}`,
  name,
  company,
  phone,
  email,
  address,
}));

export const DEMO_INVOICES = [6, 5, 4, 3, 2, 1, 0, 0]
  .map((daysAgo, idx) => {
    const items = [
      DEMO_PRODUCTS[(idx * 3) % 8],
      DEMO_PRODUCTS[(idx + 3) % 8],
    ].map((product, itemIdx) => ({
      ...product,
      qty: 1 + ((idx + itemIdx) % 3),
    }));
    const discount = (idx % 3) * 5;
    return {
      id: `i${idx}`,
      number: `INV-${1001 + idx}`,
      date: new Date(Date.now() - daysAgo * 864e5).toISOString(),
      customer: DEMO_CUSTOMERS[idx % 4],
      items,
      discount,
      ...calculateTotals(items, discount),
    };
  })
  .reverse();

export const DEMO_PURCHASES = [
  {
    id: 'pur0',
    number: 'PUR-1001',
    date: new Date(Date.now() - 4 * 864e5).toISOString(),
    supplierName: 'Kamdhenu Steel Depot',
    supplierPhone: '9835011223',
    refNo: 'KSD-441',
    items: [
      {
        id: 'p0',
        name: 'Fe 550D TMT Bar 8mm',
        sku: 'TMT-08-01',
        qty: 50,
        rate: 560,
        gst: 18,
      },
      {
        id: 'p2',
        name: 'Fe 550D TMT Bar 12mm',
        sku: 'TMT-12-03',
        qty: 40,
        rate: 1240,
        gst: 18,
      },
    ],
    ...calculateTotals(
      [
        { price: 560, qty: 50, gst: 18 },
        { price: 1240, qty: 40, gst: 18 },
      ],
      0
    ),
  },
  {
    id: 'pur1',
    number: 'PUR-1002',
    date: new Date(Date.now() - 1 * 864e5).toISOString(),
    supplierName: 'Astral Pipe Distributors',
    supplierPhone: '9835099887',
    refNo: 'APD-812',
    items: [
      {
        id: 'p5',
        name: 'CPVC Pipe 1-inch (3m)',
        sku: 'PLM-CP-06',
        qty: 30,
        rate: 410,
        gst: 18,
      },
      {
        id: 'p7',
        name: 'Brass Ball Valve 1-inch',
        sku: 'PLM-BV-08',
        qty: 15,
        rate: 460,
        gst: 18,
      },
    ],
    ...calculateTotals(
      [
        { price: 410, qty: 30, gst: 18 },
        { price: 460, qty: 15, gst: 18 },
      ],
      0
    ),
  },
];

export const DEMO_DUES = [
  {
    id: 'due0',
    customerId: 'c0',
    customerName: 'Aarav Sharma',
    company: 'Northwind Studio',
    phone: '9876543210',
    email: 'accounts@northwind.example',
    invoiceNumbers: ['INV-1005', 'INV-1001'],
    totalBilled: 13079.12,
    paidAmount: 6500,
    dueDate: new Date(Date.now() - 5 * 864e5).toISOString(),
    lastRemindedAt: null,
  },
  {
    id: 'due1',
    customerId: 'c1',
    customerName: 'Priya Nair',
    company: 'Bluepeak Labs',
    phone: '9812345678',
    email: 'priya@bluepeak.example',
    invoiceNumbers: ['INV-1006', 'INV-1002'],
    totalBilled: 15034.97,
    paidAmount: 10000,
    dueDate: new Date(Date.now() - 2 * 864e5).toISOString(),
    lastRemindedAt: null,
  },
  {
    id: 'due2',
    customerId: 'c2',
    customerName: 'Rohan Mehta',
    company: 'Mehta & Sons',
    phone: '9900112233',
    email: 'rohan@mehta.example',
    invoiceNumbers: ['INV-1007', 'INV-1003'],
    totalBilled: 5376.08,
    paidAmount: 2000,
    dueDate: new Date(Date.now() + 3 * 864e5).toISOString(),
    lastRemindedAt: null,
  },
  {
    id: 'due3',
    customerId: 'c3',
    customerName: 'Sana Iqbal',
    company: 'Cedar Consulting',
    phone: '9765432109',
    email: 'sana@cedar.example',
    invoiceNumbers: ['INV-1008', 'INV-1004'],
    totalBilled: 7526.04,
    paidAmount: 7526.04,
    dueDate: new Date(Date.now() - 1 * 864e5).toISOString(),
    lastRemindedAt: null,
  },
];

export const INITIAL_DB = {
  categories: DEMO_CATEGORIES,
  products: DEMO_PRODUCTS,
  customers: DEMO_CUSTOMERS,
  invoices: DEMO_INVOICES,
  purchases: DEMO_PURCHASES,
  dues: DEMO_DUES,
  seq: 1009,
  purchaseSeq: 1003,
};
