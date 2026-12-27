import { useState } from 'react';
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
import { Files, IndianRupee, Package, TrendingUp } from 'lucide-react';
import AnimatedNumber from '../components/AnimatedNumber';
import { useLedger } from '../context/LedgerContext';
import { formatCurrency } from '../utils/format';

const sumBy = (list, fn) => list.reduce((acc, item) => acc + fn(item), 0);

const PERIOD_OPTIONS = [
  { value: 'today', label: 'Today (Days)', salesLabel: "Today's sales", chartTitle: 'Sales, today' },
  { value: 'week', label: 'Last 7 Days (Week)', salesLabel: 'Weekly sales', chartTitle: 'Sales, last 7 days' },
  { value: 'month', label: 'Last 30 Days (Month)', salesLabel: 'Monthly sales', chartTitle: 'Sales, last 30 days' },
  { value: 'year', label: 'Last 12 Months (Year)', salesLabel: 'Yearly sales', chartTitle: 'Sales, last 12 months' },
];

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

function getPeriodStart(period) {
  const now = new Date();
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);

  if (period === 'week') start.setDate(start.getDate() - 6);
  else if (period === 'month') start.setDate(start.getDate() - 29);
  else if (period === 'year') {
    start.setDate(1);
    start.setMonth(start.getMonth() - 11);
  }
  return start;
}

function buildSalesSeries(invoices, period) {
  const now = new Date();

  if (period === 'today') {
    const todayStr = now.toDateString();
    const todayInvoices = invoices.filter(
      (inv) => new Date(inv.date).toDateString() === todayStr
    );
    return [0, 4, 8, 12, 16, 20].map((startHour) => ({
      label: `${String(startHour).padStart(2, '0')}:00`,
      sales: sumBy(
        todayInvoices.filter((inv) => {
          const h = new Date(inv.date).getHours();
          return h >= startHour && h < startHour + 4;
        }),
        (inv) => inv.total
      ),
    }));
  }

  if (period === 'week') {
    return [6, 5, 4, 3, 2, 1, 0].map((daysAgo) => {
      const d = new Date(now);
      d.setDate(d.getDate() - daysAgo);
      return {
        label: d.toLocaleDateString('en-IN', { weekday: 'short' }),
        sales: sumBy(
          invoices.filter(
            (inv) => new Date(inv.date).toDateString() === d.toDateString()
          ),
          (inv) => inv.total
        ),
      };
    });
  }

  if (period === 'month') {
    return Array.from({ length: 30 }, (_, i) => {
      const d = new Date(now);
      d.setDate(d.getDate() - (29 - i));
      return {
        label: d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }),
        sales: sumBy(
          invoices.filter(
            (inv) => new Date(inv.date).toDateString() === d.toDateString()
          ),
          (inv) => inv.total
        ),
      };
    });
  }

  return Array.from({ length: 12 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - (11 - i), 1);
    return {
      label: d.toLocaleDateString('en-IN', { month: 'short', year: '2-digit' }),
      sales: sumBy(
        invoices.filter((inv) => {
          const invDate = new Date(inv.date);
          return (
            invDate.getFullYear() === d.getFullYear() &&
            invDate.getMonth() === d.getMonth()
          );
        }),
        (inv) => inv.total
      ),
    };
  });
}

export default function DashboardPage({ go }) {
  const { db } = useLedger();
  const { products, invoices } = db;
  const [period, setPeriod] = useState('week');

  const currentPeriod =
    PERIOD_OPTIONS.find((opt) => opt.value === period) ?? PERIOD_OPTIONS[1];
  const periodStart = getPeriodStart(period);
  const periodInvoices = invoices.filter(
    (inv) => new Date(inv.date) >= periodStart
  );

  const lowStock = products.filter((p) => p.stock <= p.reorder);
  const salesSeries = buildSalesSeries(invoices, period);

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
      sumBy(products, (p) => p.price * p.stock),
      'inventory',
      IndianRupee,
      formatCurrency,
    ],
    ['Total products', products.length, 'inventory', Package],
    [
      currentPeriod.salesLabel,
      sumBy(periodInvoices, (inv) => inv.total),
      'invoices',
      TrendingUp,
      formatCurrency,
    ],
    ['Invoices', periodInvoices.length, 'invoices', Files],
  ];

  return (
    <div className="space-y-4">
      <div className="flex justify-end md:-mt-12 mb-2">
        <select
          aria-label="Select time range"
          className="input !w-auto"
          value={period}
          onChange={(e) => setPeriod(e.target.value)}
        >
          {PERIOD_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map(([label, value, targetTab, Icon, format], idx) => (
          <button
            key={idx}
            style={{ animationDelay: `${idx * 60}ms` }}
            onClick={() => go(targetTab)}
            className="card card-in min-w-0 p-4 sm:p-5 text-left hover:border-[#7c98bd] hover:shadow-sm hover:-translate-y-0.5 active:translate-y-0 transition cursor-pointer"
          >
            <div className="flex items-center justify-between text-sm text-slate-500">
              <span>{label}</span>
              <Icon size={16} className="text-[#3d5a80]" />
            </div>
            <div className="text-base min-[360px]:text-xl sm:text-2xl lg:text-xl xl:text-2xl font-bold mt-2 wrap-anywhere">
              <AnimatedNumber value={value} format={format} />
            </div>
          </button>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        <div
          className="card card-in p-5"
          style={{ animationDelay: '240ms' }}
        >
          <h2 className="font-semibold mb-4">{currentPeriod.chartTitle}</h2>
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={salesSeries}>
              {renderAxes('label')}
              <Area dataKey="sales" stroke="#3d5a80" fill="#dbe4f0" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div
          className="card card-in p-5"
          style={{ animationDelay: '300ms' }}
        >
          <h2 className="font-semibold mb-4">Stock value by category</h2>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={stockByCategory}>
              {renderAxes('category')}
              <Bar dataKey="value" fill="#7c98bd" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div
        className="card card-in p-5"
        style={{ animationDelay: '360ms' }}
      >
        <h2 className="font-semibold mb-2">Low-stock alerts</h2>
        {lowStock.length ? (
          lowStock.map((product) => (
            <button
              key={product.id}
              onClick={() => go('inventory')}
              className="flex w-full justify-between py-2 border-b border-slate-100 text-sm transition-colors hover:bg-slate-50"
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
