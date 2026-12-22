import { calculateTotals } from '../utils/format';

export const STORAGE_KEY = 'ledgerline:v1';

export const DEMO_PRODUCTS = [
  ['Ergonomic Task Chair', 'FUR-CH-01', 'Furniture', 8499, 18, 24],
  ['Height-Adjustable Desk', 'FUR-DK-02', 'Furniture', 18999, 18, 6],
  ['27-inch QHD Monitor', 'ELE-MN-03', 'Electronics', 21500, 18, 15],
  ['Wireless Keyboard', 'ELE-KB-04', 'Electronics', 2499, 18, 48],
  ['USB-C Docking Station', 'ELE-DS-05', 'Electronics', 6799, 18, 4],
  ['A4 Paper, 5 Reams', 'STA-PP-06', 'Stationery', 1450, 12, 90],
  ['Executive Notebook Set', 'STA-NB-07', 'Stationery', 699, 12, 0],
  ['Filter Coffee, 1 kg', 'PAN-CF-08', 'Pantry', 920, 5, 32],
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

export const INITIAL_DB = {
  products: DEMO_PRODUCTS,
  customers: DEMO_CUSTOMERS,
  invoices: DEMO_INVOICES,
  seq: 1009,
};

