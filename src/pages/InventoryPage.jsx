import { useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { Plus, Printer } from 'lucide-react';
import ConfirmDeleteModal from '../components/ConfirmDeleteModal';
import AnimatedRow from '../components/AnimatedRow';
import DataTable from '../components/DataTable';
import FormModal from '../components/FormModal';
import Modal from '../components/Modal';
import PrintReportHeader from '../components/PrintReportHeader';
import RowActions from '../components/RowActions';
import SearchInput from '../components/SearchInput';
import { useLedger } from '../context/LedgerContext';
import { formatCurrency } from '../utils/format';

const STATUS_STYLES = {
  'In stock': {
    pill: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200',
    dot: 'bg-emerald-500',
  },
  'Low stock': {
    pill: 'bg-amber-50 text-amber-700 ring-1 ring-amber-200',
    dot: 'bg-amber-500',
  },
  'Out of stock': {
    pill: 'bg-rose-50 text-rose-700 ring-1 ring-rose-200',
    dot: 'bg-rose-500',
  },
};

const getStockStatus = (product) =>
  product.stock
    ? product.stock <= product.reorder
      ? 'Low stock'
      : 'In stock'
    : 'Out of stock';

export default function InventoryPage() {
  const { db, save, remove, addCategory, toast } = useLedger();
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [addingCategory, setAddingCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [categoryError, setCategoryError] = useState('');

  const categories = [
    ...new Set([
      ...(db.categories ?? ['TMT', 'Plumber']),
      ...db.products.map((p) => p.category),
    ]),
  ];

  const handleQuickAddCategory = (name) => {
    const added = addCategory(name);
    toast(`Category "${added}" added`);
    return added;
  };

  const productFields = [
    ['name', 'Product name'],
    ['sku', 'SKU'],
    [
      'category',
      'Category',
      'select',
      { options: categories, onAddOption: handleQuickAddCategory },
    ],
    ['price', 'Price (₹)', 'number'],
    ['gst', 'GST %', 'number'],
    ['stock', 'Stock', 'number'],
    ['reorder', 'Reorder level', 'number'],
  ];

  const filtered = db.products.filter(
    (p) =>
      (p.name + p.sku).toLowerCase().includes(search.toLowerCase()) &&
      (!categoryFilter || p.category === categoryFilter) &&
      (!statusFilter || getStockStatus(p) === statusFilter)
  );

  const validateProduct = (values) => ({
    ...(db.products.some(
      (p) =>
        p.id !== values.id &&
        p.sku.toLowerCase() === values.sku?.toLowerCase()
    ) && { sku: 'This SKU is already used' }),
    ...(!Number.isInteger(values.stock) && { stock: 'Enter a whole number' }),
    ...(values.gst > 100 && { gst: 'Maximum is 100' }),
  });

  const handleCategoryModalSubmit = (e) => {
    e.preventDefault();
    const trimmed = newCategoryName.trim();
    if (!trimmed) {
      setCategoryError('Category name is required');
      return;
    }
    if (
      categories.some((cat) => cat.toLowerCase() === trimmed.toLowerCase())
    ) {
      setCategoryError('This category already exists');
      return;
    }
    addCategory(trimmed);
    toast(`Category "${trimmed}" added`);
    setNewCategoryName('');
    setCategoryError('');
    setAddingCategory(false);
  };

  const totalStockUnits = filtered.reduce((sum, p) => sum + p.stock, 0);
  const totalStockValue = filtered.reduce(
    (sum, p) => sum + p.price * p.stock,
    0
  );
  const lowOrOutCount = filtered.filter((p) => p.stock <= p.reorder).length;

  const activeFilters = [
    search && `Search: "${search}"`,
    categoryFilter && `Category: ${categoryFilter}`,
    statusFilter && `Status: ${statusFilter}`,
  ].filter(Boolean);

  return (
    <div className="space-y-4">
      <PrintReportHeader
        title="Inventory Stock Report"
        subtitle="Current stock valuation & reorder status"
        filters={activeFilters.length ? activeFilters : ['All inventory items']}
        summary={[
          ['Products Listed', filtered.length],
          ['Total Units', totalStockUnits],
          ['Stock Value', formatCurrency(totalStockValue)],
          ['Low / Out of Stock', lowOrOutCount],
        ]}
      />

      <div className="noprint flex flex-wrap gap-2">
        <SearchInput
          label="Search name or SKU"
          value={search}
          onChange={setSearch}
        />
        <select
          aria-label="All categories"
          className="input !w-auto"
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
        >
          <option value="">All categories</option>
          {categories.map((cat) => (
            <option key={cat}>{cat}</option>
          ))}
        </select>
        <select
          aria-label="All stock levels"
          className="input !w-auto"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="">All stock levels</option>
          {['In stock', 'Low stock', 'Out of stock'].map((status) => (
            <option key={status}>{status}</option>
          ))}
        </select>
        <button
          className="btn ghost"
          onClick={() => {
            setNewCategoryName('');
            setCategoryError('');
            setAddingCategory(true);
          }}
        >
          <Plus size={16} />
          Add Category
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
          className="btn"
          onClick={() =>
            setEditing({
              category: categories[0] ?? 'TMT',
              gst: 18,
              reorder: 8,
            })
          }
        >
          Add product
        </button>
      </div>

      <DataTable
        head={['Product', 'SKU', 'Category', 'Price', 'Stock', 'Status', '']}
        empty={!filtered.length}
      >
        {filtered.map((product) => {
          const status = getStockStatus(product);
          const style = STATUS_STYLES[status];
          return (
            <AnimatedRow key={product.id}>
              <td className="stack-title font-medium">{product.name}</td>
              <td data-label="SKU">{product.sku}</td>
              <td data-label="Category">{product.category}</td>
              <td data-label="Price">{formatCurrency(product.price)}</td>
              <td data-label="Stock">{product.stock}</td>
              <td data-label="Status">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${style.pill}`}
                >
                  <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
                  {status}
                </span>
              </td>
              <td className="stack-actions noprint">
                <RowActions
                  onEdit={() => setEditing(product)}
                  onDelete={() => setDeleting(product)}
                />
              </td>
            </AnimatedRow>
          );
        })}
      </DataTable>

      <AnimatePresence>
        {editing && (
          <Modal
            key={editing.id ?? 'new'}
            title={editing.id ? 'Edit product' : 'Add product'}
            onClose={() => setEditing(null)}
          >
            <FormModal
              fields={productFields}
              initial={editing}
              validate={validateProduct}
              onSubmit={(values) => {
                save('products', values);
                setEditing(null);
                toast('Product saved');
              }}
            />
          </Modal>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {addingCategory && (
          <Modal key="category" title="Add Category" onClose={() => setAddingCategory(false)}>
            <form onSubmit={handleCategoryModalSubmit} className="space-y-3">
              <label className="block text-sm text-slate-600">
                Category name
                <input
                  className="input mt-1"
                  placeholder="e.g. Cement, Electrical"
                  value={newCategoryName}
                  onChange={(e) => {
                    setNewCategoryName(e.target.value);
                    if (categoryError) setCategoryError('');
                  }}
                  autoFocus
                />
                {categoryError && (
                  <span className="text-rose-700 text-xs">{categoryError}</span>
                )}
              </label>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  className="btn ghost"
                  onClick={() => setAddingCategory(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn">
                  Save Category
                </button>
              </div>
            </form>
          </Modal>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {deleting && (
          <ConfirmDeleteModal
            key={deleting.id}
            name={deleting.name}
            onClose={() => setDeleting(null)}
            onYes={() => {
              remove('products', deleting.id);
              toast('Product deleted');
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
