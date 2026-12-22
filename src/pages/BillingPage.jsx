import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import DataTable from '../components/DataTable';
import { useLedger } from '../context/LedgerContext';
import { calculateTotals, formatCurrency } from '../utils/format';

export default function BillingPage() {
  const { db, createInvoice, toast, view } = useLedger();
  const [customerId, setCustomerId] = useState('');
  const [cart, setCart] = useState([]);
  const [discountInput, setDiscountInput] = useState('');

  const lineItems = cart.flatMap((entry) => {
    const product = db.products.find((p) => p.id === entry.id);
    return product ? [{ ...product, qty: Number(entry.qty) }] : [];
  });

  const discount = Math.min(100, Math.max(0, Number(discountInput) || 0));
  const totals = calculateTotals(lineItems, discount);

  const addProduct = (productId) => {
    if (productId && !cart.some((item) => item.id === productId)) {
      setCart([...cart, { id: productId, qty: 1 }]);
    }
  };

  const handleCreateInvoice = () => {
    try {
      const customer = db.customers.find((c) => c.id === customerId);
      if (!customer) throw new Error('Select a customer');
      if (!lineItems.length) throw new Error('Add at least one product');

      const invoice = createInvoice(customer, lineItems, discount);
      setCart([]);
      setCustomerId('');
      setDiscountInput('');
      toast(`${invoice.number} created, stock updated`);
      view(invoice);
    } catch (err) {
      toast(err.message, true);
    }
  };

  return (
    <div className="grid lg:grid-cols-[1fr_320px] gap-4 items-start">
      <div className="space-y-3 min-w-0">
        <div className="grid sm:grid-cols-2 gap-2">
          <select
            aria-label="Customer"
            className="input"
            value={customerId}
            onChange={(e) => setCustomerId(e.target.value)}
          >
            <option value="">Select customer</option>
            {db.customers.map((customer) => (
              <option key={customer.id} value={customer.id}>
                {customer.name}, {customer.company}
              </option>
            ))}
          </select>

          <select
            aria-label="Add product"
            className="input"
            value=""
            onChange={(e) => addProduct(e.target.value)}
          >
            <option value="">Add a product</option>
            {db.products.map((product) => (
              <option
                key={product.id}
                value={product.id}
                disabled={!product.stock}
              >
                {product.name} ({product.stock} in stock)
              </option>
            ))}
          </select>
        </div>

        <DataTable head={['Item', 'Rate', 'Qty', 'GST', 'Amount', '']}>
          {lineItems.map((item) => (
            <tr key={item.id}>
              <td>
                {item.name}
                {item.qty > item.stock && (
                  <div className="text-xs text-rose-700">
                    Only {item.stock} in stock
                  </div>
                )}
              </td>
              <td>{formatCurrency(item.price)}</td>
              <td>
                <input
                  aria-label="Quantity"
                  type="number"
                  min="1"
                  max={item.stock}
                  className="input !w-20"
                  value={cart.find((c) => c.id === item.id).qty}
                  onChange={(e) =>
                    setCart(
                      cart.map((c) =>
                        c.id === item.id ? { ...c, qty: e.target.value } : c
                      )
                    )
                  }
                />
              </td>
              <td>{item.gst}%</td>
              <td>{formatCurrency(item.price * item.qty)}</td>
              <td>
                <button
                  aria-label="Remove"
                  onClick={() => setCart(cart.filter((c) => c.id !== item.id))}
                >
                  <Trash2 size={16} />
                </button>
              </td>
            </tr>
          ))}
        </DataTable>
      </div>

      <div className="card p-5 space-y-3 text-sm">
        <label className="block">
          Discount %
          <input
            type="number"
            min="0"
            max="100"
            className="input mt-1"
            value={discountInput}
            onChange={(e) => setDiscountInput(e.target.value)}
          />
        </label>

        {[
          ['Subtotal', totals.subtotal],
          ['Discount', -totals.off],
          ['CGST', totals.tax / 2],
          ['SGST', totals.tax / 2],
        ].map(([label, amount]) => (
          <div key={label} className="flex justify-between text-slate-600">
            <span>{label}</span>
            <span>{formatCurrency(amount)}</span>
          </div>
        ))}

        <div className="flex justify-between text-xl font-bold border-t border-slate-200 pt-3">
          <span>Total</span>
          <span>{formatCurrency(totals.total)}</span>
        </div>

        <button className="btn w-full" onClick={handleCreateInvoice}>
          Create invoice
        </button>

        <p className="text-xs text-slate-500">
          Illustrative GST for demo use only.
        </p>
      </div>
    </div>
  );
}

