import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useLedger } from '../context/LedgerContext';
import { formatCurrency } from '../utils/format';

const sumBy = (list, fn) => list.reduce((acc, item) => acc + fn(item), 0);

function renderAxes(dataKey) {
  return [
    <CartesianGrid key="grid" vertical={false} stroke="#edf0f5" />,
    <XAxis key="x" dataKey={dataKey} fontSize={12} tickLine={false} />,
    <YAxis
      key="y"
      fontSize={12}
      width={48}
      axisLine={false}
      tickLine={false}
      tickFormatter={(v) => (v >= 1000 ? `${v / 1000}k` : v)}
    />,
    <Tooltip key="tooltip" formatter={formatCurrency} />,
  ];
}

export default function DashboardPage({ go }) {
  const { db } = useLedger();
  const { products, invoices } = db;

  const todayStr = new Date().toDateString();
  const todayInvoices = invoices.filter(
    (inv) => new Date(inv.date).toDateString() === todayStr
  );
  const lowStock = products.filter((p) => p.stock <= p.reorder);

  const salesLast7Days = [6, 5, 4, 3, 2, 1, 0].map((daysAgo) => {
    const d = new Date();
    d.setDate(d.getDate() - daysAgo);
    return {
      day: d.toLocaleDateString('en-IN', { weekday: 'short' }),
      sales: sumBy(
        invoices.filter(
          (inv) => new Date(inv.date).toDateString() === d.toDateString()
        ),
        (inv) => inv.total
      ),
    };
  });

  const stockByCategory = [
    ...new Set(products.map((p) => p.category)),
  ].map((category) => ({
    category,
    value: sumBy(
      products.filter((p) => p.category === category),
      (p) => p.price * p.stock
    ),
  }));

  const kpis = [
    [
      'Inventory value',
      formatCurrency(sumBy(products, (p) => p.price * p.stock)),
      'inventory',
    ],
    ['Total products', products.length, 'inventory'],
    [
      "Today's sales",
      formatCurrency(sumBy(todayInvoices, (inv) => inv.total)),
      'invoices',
    ],
    ['Invoices', invoices.length, 'invoices'],
  ];

  return (
    <div className="space-y-4">
      <div className="card grid grid-cols-2 lg:grid-cols-4">
        {kpis.map(([label, value, targetTab]) => (
          <button
            key={label}
            onClick={() => go(targetTab)}
            className="p-5 text-left hover:bg-slate-50 rounded-xl"
          >
            <div className="text-sm text-slate-500">{label}</div>
            <div className="text-2xl font-bold mt-1">{value}</div>
          </button>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        <div className="card p-5">
          <h2 className="font-semibold mb-4">Sales, last 7 days</h2>
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={salesLast7Days}>
              {renderAxes('day')}
              <Area dataKey="sales" stroke="#3d5a80" fill="#dbe4f0" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="card p-5">
          <h2 className="font-semibold mb-4">Stock value by category</h2>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={stockByCategory}>
              {renderAxes('category')}
              <Bar dataKey="value" fill="#7c98bd" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="card p-5">
        <h2 className="font-semibold mb-2">Low-stock alerts</h2>
        {lowStock.length ? (
          lowStock.map((product) => (
            <button
              key={product.id}
              onClick={() => go('inventory')}
              className="flex w-full justify-between py-2 border-b border-slate-100 text-sm"
            >
              <span>{product.name}</span>
              <span className="text-amber-700">
                {product.stock ? `${product.stock} left` : 'Out of stock'}
              </span>
            </button>
          ))
        ) : (
          <p className="text-slate-500 text-sm">
            All products are above their reorder level.
          </p>
        )}
      </div>
    </div>
  );
}

