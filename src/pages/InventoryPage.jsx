import { useState } from 'react';
import ConfirmDeleteModal from '../components/ConfirmDeleteModal';
import DataTable from '../components/DataTable';
import FormModal from '../components/FormModal';
import Modal from '../components/Modal';
import RowActions from '../components/RowActions';
import SearchInput from '../components/SearchInput';
import { useLedger } from '../context/LedgerContext';
import { formatCurrency } from '../utils/format';

const PRODUCT_FIELDS = [
  ['name', 'Product name'],
  ['sku', 'SKU'],
  ['category', 'Category'],
  ['price', 'Price (₹)', 'number'],
  ['gst', 'GST %', 'number'],
  ['stock', 'Stock', 'number'],
  ['reorder', 'Reorder level', 'number'],
];

const getStockStatus = (product) =>
  product.stock
    ? product.stock <= product.reorder
      ? 'Low stock'
      : 'In stock'
    : 'Out of stock';

export default function InventoryPage() {
  const { db, save, remove, toast } = useLedger();
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);

  const filtered = db.products.filter(
    (p) =>
      (p.name + p.sku).toLowerCase().includes(search.toLowerCase()) &&
      (!categoryFilter || p.category === categoryFilter) &&
      (!statusFilter || getStockStatus(p) === statusFilter)
  );

  const categories = [...new Set(db.products.map((p) => p.category))];

  const validateProduct = (values) => ({
    ...(db.products.some(
      (p) =>
        p.id !== values.id &&
        p.sku.toLowerCase() === values.sku?.toLowerCase()
    ) && { sku: 'This SKU is already used' }),
    ...(!Number.isInteger(values.stock) && { stock: 'Enter a whole number' }),
    ...(values.gst > 100 && { gst: 'Maximum is 100' }),
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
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
          className="btn"
          onClick={() => setEditing({ gst: 18, reorder: 8 })}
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
          return (
            <tr key={product.id}>
              <td className="font-medium">{product.name}</td>
              <td>{product.sku}</td>
              <td>{product.category}</td>
              <td>{formatCurrency(product.price)}</td>
              <td>{product.stock}</td>
              <td
                className={
                  status === 'In stock' ? 'text-emerald-700' : 'text-amber-700'
                }
              >
                {status}
              </td>
              <td>
                <RowActions
                  onEdit={() => setEditing(product)}
                  onDelete={() => setDeleting(product)}
                />
              </td>
            </tr>
          );
        })}
      </DataTable>

      {editing && (
        <Modal
          title={editing.id ? 'Edit product' : 'Add product'}
          onClose={() => setEditing(null)}
        >
          <FormModal
            fields={PRODUCT_FIELDS}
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

      {deleting && (
        <ConfirmDeleteModal
          name={deleting.name}
          onClose={() => setDeleting(null)}
          onYes={() => {
            remove('products', deleting.id);
            toast('Product deleted');
          }}
        />
      )}
    </div>
  );
}

