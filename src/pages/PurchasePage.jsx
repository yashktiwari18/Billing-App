import { useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { Plus, Printer, Trash2 } from 'lucide-react';
import AnimatedRow from '../components/AnimatedRow';
import BrandLogo from '../components/BrandLogo';
import ConfirmDeleteModal from '../components/ConfirmDeleteModal';
import DataTable from '../components/DataTable';
import Modal from '../components/Modal';
import PrintReportHeader from '../components/PrintReportHeader';
import SearchInput from '../components/SearchInput';
import { useLedger } from '../context/LedgerContext';
import { calculateTotals, formatCurrency, formatDate } from '../utils/format';

export default function PurchasePage() {
  const { db, createPurchase, remove, toast } = useLedger();
  const [search, setSearch] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [adding, setAdding] = useState(false);
  const [viewing, setViewing] = useState(null);
  const [deleting, setDeleting] = useState(null);

  const [supplierName, setSupplierName] = useState('');
  const [supplierPhone, setSupplierPhone] = useState('');
  const [refNo, setRefNo] = useState('');
  const [items, setItems] = useState([]);

  const purchases = db.purchases ?? [];

  const filtered = purchases.filter((purchase) => {
    const isoDay = new Date(purchase.date).toLocaleDateString('en-CA');
    const matchesText = (
      purchase.number +
      purchase.supplierName +
      (purchase.refNo ?? '') +
      purchase.items.map((i) => i.name).join(' ')
    )
      .toLowerCase()
      .includes(search.toLowerCase());
    return (
      matchesText &&
      (!fromDate || isoDay >= fromDate) &&
      (!toDate || isoDay <= toDate)
    );
  });

  const totalSpent = filtered.reduce((sum, p) => sum + p.total, 0);
  const totalTax = filtered.reduce((sum, p) => sum + (p.tax || 0), 0);
  const totalUnits = filtered.reduce(
    (sum, p) => sum + p.items.reduce((s, item) => s + item.qty, 0),
    0
  );

  const activeFilters = [
    search && `Search: "${search}"`,
    fromDate && `From: ${fromDate}`,
    toDate && `To: ${toDate}`,
  ].filter(Boolean);

  const addLineProduct = (productId) => {
    if (!productId || items.some((i) => i.id === productId)) return;
    const product = db.products.find((p) => p.id === productId);
    if (!product) return;
    setItems([
      ...items,
      {
        id: product.id,
        name: product.name,
        sku: product.sku,
        qty: 1,
        rate: product.price,
        gst: product.gst,
      },
    ]);
  };

  const draftTotals = calculateTotals(
    items.map((item) => ({
      price: Number(item.rate) || 0,
      qty: Number(item.qty) || 0,
      gst: Number(item.gst) || 0,
    })),
    0,
    true
  );

  const handleSavePurchase = (e) => {
    e.preventDefault();
    try {
      if (!supplierName.trim()) throw new Error('Supplier name is required');
      if (!items.length) throw new Error('Add at least one product');

      const parsedItems = items.map((item) => ({
        ...item,
        qty: Number(item.qty),
        rate: Number(item.rate),
        gst: Number(item.gst),
      }));

      const created = createPurchase({
        supplierName: supplierName.trim(),
        supplierPhone: supplierPhone.trim(),
        refNo: refNo.trim(),
        items: parsedItems,
      });

      setSupplierName('');
      setSupplierPhone('');
      setRefNo('');
      setItems([]);
      setAdding(false);
      toast(`${created.number} recorded & inventory stock updated`);
    } catch (err) {
      toast(err.message, true);
    }
  };

  return (
    <div className="space-y-4">
      <PrintReportHeader
        title="Purchase Inventory Register"
        subtitle="Supplier stock-in & purchase summary"
        filters={activeFilters.length ? activeFilters : ['All purchases']}
        summary={[
          ['Purchase Bills', filtered.length],
          ['Units Purchased', totalUnits],
          ['Input GST', formatCurrency(totalTax)],
          ['Total Purchase', formatCurrency(totalSpent)],
        ]}
      />

      <div className="noprint flex flex-wrap gap-2">
        <SearchInput
          label="Search purchase #, supplier, or item"
          value={search}
          onChange={setSearch}
        />
        <input
          aria-label="From date"
          type="date"
          className="input !w-auto"
          value={fromDate}
          onChange={(e) => setFromDate(e.target.value)}
        />
        <input
          aria-label="To date"
          type="date"
          className="input !w-auto"
          value={toDate}
          onChange={(e) => setToDate(e.target.value)}
        />
        <button
          type="button"
          className="btn ghost"
          onClick={() => {
            setSearch('');
            setFromDate('');
            setToDate('');
          }}
        >
          Clear
        </button>
        <button
          type="button"
          className="btn ghost"
          onClick={() => window.print()}
        >
          <Printer size={16} />
          Print
        </button>
        <button
          type="button"
          className="btn"
          onClick={() => setAdding(true)}
        >
          <Plus size={16} />
          Add Purchase
        </button>
      </div>

      <DataTable
        head={['Purchase #', 'Date', 'Supplier', 'Items', 'Total', '']}
        empty={!filtered.length}
      >
        {filtered.map((purchase) => (
          <AnimatedRow key={purchase.id}>
            <td className="stack-title font-medium">
              {purchase.number}
              {purchase.refNo && (
                <div className="text-xs text-slate-500">
                  Ref: {purchase.refNo}
                </div>
              )}
            </td>
            <td data-label="Date">{formatDate(purchase.date)}</td>
            <td data-label="Supplier">
              <div className="font-medium">{purchase.supplierName}</div>
              {purchase.supplierPhone && (
                <div className="text-xs text-slate-500">
                  {purchase.supplierPhone}
                </div>
              )}
            </td>
            <td data-label="Items" className="stack-full">
              {purchase.items.map((i) => `${i.name} (×${i.qty})`).join(', ')}
            </td>
            <td data-label="Total" className="font-medium">{formatCurrency(purchase.total)}</td>
            <td className="stack-actions noprint space-x-3 font-semibold text-[#3d5a80]">
              <button className="tap hover:underline" onClick={() => setViewing(purchase)}>View</button>
              <button
                aria-label="Delete"
                className="tap text-slate-500 hover:text-rose-700 align-middle"
                onClick={() => setDeleting(purchase)}
              >
                <Trash2 size={16} />
              </button>
            </td>
          </AnimatedRow>
        ))}
      </DataTable>

      <AnimatePresence>
        {adding && (
          <Modal
            key="new"
            wide
            title="Add Purchase Inventory"
            onClose={() => setAdding(false)}
          >
            <form onSubmit={handleSavePurchase} className="space-y-4">
              <div className="grid sm:grid-cols-3 gap-3">
                <label className="text-sm text-slate-600">
                  Supplier name
                  <input
                    className="input mt-1"
                    placeholder="e.g. Kamdhenu Steel Depot"
                    value={supplierName}
                    onChange={(e) => setSupplierName(e.target.value)}
                  />
                </label>
                <label className="text-sm text-slate-600">
                  Supplier phone
                  <input
                    className="input mt-1"
                    placeholder="Optional"
                    value={supplierPhone}
                    onChange={(e) => setSupplierPhone(e.target.value)}
                  />
                </label>
                <label className="text-sm text-slate-600">
                  Supplier bill / ref #
                  <input
                    className="input mt-1"
                    placeholder="Optional"
                    value={refNo}
                    onChange={(e) => setRefNo(e.target.value)}
                  />
                </label>
              </div>

              <select
                aria-label="Select product to restock"
                className="input"
                value=""
                onChange={(e) => addLineProduct(e.target.value)}
              >
                <option value="">+ Add product to purchase</option>
                {db.products.map((product) => (
                  <option key={product.id} value={product.id}>
                    {product.name} ({product.sku}) — Current stock: {product.stock}
                  </option>
                ))}
              </select>

              {items.length > 0 && (
                <div className="overflow-x-auto border border-slate-200 rounded-lg">
                  <table className="stack-table">
                    <thead>
                      <tr>
                        <th>Item</th>
                        <th>Purchase Rate (₹)</th>
                        <th>Qty</th>
                        <th>GST %</th>
                        <th>Amount</th>
                        <th></th>
                      </tr>
                    </thead>
                    <tbody>
                      <AnimatePresence>
                        {items.map((item) => (
                          <AnimatedRow key={item.id}>
                            <td className="stack-title font-medium">{item.name}</td>
                            <td data-label="Purchase Rate (₹)">
                              <input
                                type="number"
                                min="0"
                                step="any"
                                className="input !w-28"
                                value={item.rate}
                                onChange={(e) =>
                                  setItems(
                                    items.map((i) =>
                                      i.id === item.id
                                        ? { ...i, rate: e.target.value }
                                        : i
                                    )
                                  )
                                }
                              />
                            </td>
                            <td data-label="Qty">
                              <input
                                type="number"
                                min="1"
                                step="1"
                                className="input !w-20"
                                value={item.qty}
                                onChange={(e) =>
                                  setItems(
                                    items.map((i) =>
                                      i.id === item.id
                                        ? { ...i, qty: e.target.value }
                                        : i
                                    )
                                  )
                                }
                              />
                            </td>
                            <td data-label="GST %">{item.gst}%</td>
                            <td data-label="Amount">
                              {formatCurrency(
                                (Number(item.rate) || 0) * (Number(item.qty) || 0)
                              )}
                            </td>
                            <td className="stack-actions">
                              <button
                                type="button"
                                className="tap hover:text-rose-700"
                                onClick={() =>
                                  setItems(items.filter((i) => i.id !== item.id))
                                }
                              >
                                <Trash2 size={16} />
                              </button>
                            </td>
                          </AnimatedRow>
                        ))}
                      </AnimatePresence>
                    </tbody>
                  </table>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-3">
                <div className="text-sm text-slate-600">
                  Subtotal: <b>{formatCurrency(draftTotals.subtotal)}</b> • GST:{' '}
                  <b>{formatCurrency(draftTotals.tax)}</b> • Total:{' '}
                  <b className="text-slate-900 text-base">
                    {formatCurrency(draftTotals.total)}
                  </b>
                </div>
                <button type="submit" className="btn">
                  Save Purchase &amp; Add Stock
                </button>
              </div>
            </form>
          </Modal>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {viewing && (
          <Modal key={viewing.id} wide title={viewing.number} onClose={() => setViewing(null)}>
            <div className="noprint flex gap-2 mb-5">
              <button className="btn ghost" onClick={() => window.print()}>
                <Printer size={16} />
                Print A4
              </button>
            </div>

            <div className="border-b-2 border-[#3d5a80] pb-4 mb-5 flex justify-between items-start gap-4">
              <BrandLogo size="lg" subtitle="Purchase Receipt / Stock-In Note" />
              <div className="text-right text-sm">
                <span className="inline-block rounded bg-[#e8eef6] px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-[#3d5a80] mb-1">
                  Purchase Entry
                </span>
                <div className="font-bold text-slate-900">{viewing.number}</div>
                <div className="text-xs text-slate-500">
                  Date: {formatDate(viewing.date)}
                </div>
              </div>
            </div>

            <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5 mb-5 text-sm">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1">
                Supplier
              </div>
              <div className="font-semibold text-slate-900">
                {viewing.supplierName}
              </div>
              <div className="text-slate-600 text-xs mt-0.5">
                {viewing.supplierPhone && `Phone: ${viewing.supplierPhone}`}
                {viewing.supplierPhone && viewing.refNo && ' • '}
                {viewing.refNo && `Supplier Bill Ref: ${viewing.refNo}`}
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="stack-table">
                <thead>
                  <tr>
                    {['#', 'Item', 'SKU', 'Qty', 'Rate', 'GST', 'Amount'].map(
                      (col) => (
                        <th key={col}>{col}</th>
                      )
                    )}
                  </tr>
                </thead>
                <tbody>
                  {viewing.items.map((item, idx) => (
                    <tr key={item.id}>
                      <td className="stack-hide text-slate-500">{idx + 1}</td>
                      <td className="stack-title font-medium">{item.name}</td>
                      <td data-label="SKU" className="text-slate-500">{item.sku}</td>
                      <td data-label="Qty">{item.qty}</td>
                      <td data-label="Rate">{formatCurrency(item.rate)}</td>
                      <td data-label="GST">{item.gst}%</td>
                      <td data-label="Amount" className="font-medium">
                        {formatCurrency(item.rate * item.qty)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="ml-auto max-w-xs mt-5 border border-slate-200 rounded-lg p-3.5 text-sm space-y-1.5">
              {[
                ['Subtotal', viewing.subtotal],
                ['Input GST', viewing.tax],
                ['Total', viewing.total],
              ].map(([label, amount]) => (
                <div
                  key={label}
                  className="flex justify-between last:border-t last:border-slate-200 last:pt-2 last:mt-1 last:font-bold last:text-base"
                >
                  <span className="text-slate-600 last:text-slate-900">
                    {label}
                  </span>
                  <span>{formatCurrency(amount)}</span>
                </div>
              ))}
            </div>
          </Modal>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {deleting && (
          <ConfirmDeleteModal
            key={deleting.id}
            name={deleting.number}
            onClose={() => setDeleting(null)}
            onYes={() => {
              remove('purchases', deleting.id);
              toast('Purchase record deleted');
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

