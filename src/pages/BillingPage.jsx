import { useState } from 'react';
import { Trash2, UserPlus } from 'lucide-react';
import AnimatedRow from '../components/AnimatedRow';
import DataTable from '../components/DataTable';
import { useLedger } from '../context/LedgerContext';
import { calculateTotals, formatCurrency } from '../utils/format';
import {
  CUSTOMER_FIELDS,
  validateCustomerFields,
} from '../utils/customerValidation';

const NEW_CUSTOMER_VALUE = '__new__';

export default function BillingPage({ billType = 'tax', go }) {
  const { db, createInvoice, toast, view } = useLedger();
  const [customerId, setCustomerId] = useState('');
  const [newCustomer, setNewCustomer] = useState({});
  const [customerErrors, setCustomerErrors] = useState({});
  const [cart, setCart] = useState([]);
  const [discountInput, setDiscountInput] = useState('');

  const isTaxBill = billType === 'tax';
  const isNewCustomer = customerId === NEW_CUSTOMER_VALUE;

  const lineItems = cart.flatMap((entry) => {
    const product = db.products.find((p) => p.id === entry.id);
    return product ? [{ ...product, qty: Number(entry.qty) }] : [];
  });

  const discount = Math.min(100, Math.max(0, Number(discountInput) || 0));
  const totals = calculateTotals(lineItems, discount, isTaxBill);

  const addProduct = (productId) => {
    if (productId && !cart.some((item) => item.id === productId)) {
      setCart([...cart, { id: productId, qty: 1 }]);
    }
  };

  const handleCustomerSelect = (value) => {
    setCustomerId(value);
    setCustomerErrors({});
  };

  const handleCreateInvoice = () => {
    try {
      let customer;

      if (isNewCustomer) {
        const { values, errors } = validateCustomerFields(newCustomer);
        setCustomerErrors(errors);
        if (Object.keys(errors).length) {
          throw new Error('Please complete the new customer details');
        }
        customer = values;
      } else {
        customer = db.customers.find((c) => c.id === customerId);
        if (!customer) throw new Error('Select a customer or add a new one');
      }

      if (!lineItems.length) throw new Error('Add at least one product');

      const invoice = createInvoice(customer, lineItems, discount, billType);
      setCart([]);
      setCustomerId('');
      setNewCustomer({});
      setCustomerErrors({});
      setDiscountInput('');
      toast(
        isNewCustomer
          ? `${invoice.number} created, customer saved & stock updated`
          : `${invoice.number} created, stock updated`
      );
      view(invoice);
    } catch (err) {
      toast(err.message, true);
    }
  };

  const tableHead = isTaxBill
    ? ['Item', 'Rate', 'Qty', 'GST', 'Amount', '']
    : ['Item', 'Rate', 'Qty', 'Amount', ''];

  const summaryRows = isTaxBill
    ? [
        ['Subtotal', totals.subtotal],
        ['Discount', -totals.off],
        ['CGST', totals.tax / 2],
        ['SGST', totals.tax / 2],
      ]
    : [
        ['Subtotal', totals.subtotal],
        ['Discount', -totals.off],
      ];

  return (
    <div className="space-y-4">
      {go && (
        <div className="flex md:hidden gap-2">
          <button
            type="button"
            onClick={() => go('billing-tax')}
            className={`btn flex-1 ${isTaxBill ? '' : 'ghost'}`}
          >
            Tax Bill
          </button>
          <button
            type="button"
            onClick={() => go('billing-nontax')}
            className={`btn flex-1 ${!isTaxBill ? '' : 'ghost'}`}
          >
            Non Tax Bill
          </button>
        </div>
      )}

      <div className="grid lg:grid-cols-[1fr_320px] gap-4 items-start">
        <div className="space-y-3 min-w-0">
          <div className="grid sm:grid-cols-2 gap-2">
            <div className="flex gap-2">
              <select
                aria-label="Customer"
                className="input"
                value={customerId}
                onChange={(e) => handleCustomerSelect(e.target.value)}
              >
                <option value="">Select customer</option>
                <option value={NEW_CUSTOMER_VALUE}>+ New customer</option>
                {db.customers.map((customer) => (
                  <option key={customer.id} value={customer.id}>
                    {customer.name}, {customer.company}
                  </option>
                ))}
              </select>
              <button
                type="button"
                className={`btn shrink-0 ${isNewCustomer ? '' : 'ghost'}`}
                onClick={() =>
                  handleCustomerSelect(isNewCustomer ? '' : NEW_CUSTOMER_VALUE)
                }
                title={
                  isNewCustomer
                    ? 'Switch to existing customer'
                    : 'Create new customer'
                }
              >
                <UserPlus size={16} />
                <span className="hidden sm:inline">
                  {isNewCustomer ? 'Cancel' : 'New'}
                </span>
              </button>
            </div>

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

          {isNewCustomer && (
            <div className="card p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-semibold text-sm">
                  New customer details (auto-saved on invoice creation)
                </h2>
                <button
                  type="button"
                  className="text-xs text-[#3d5a80] font-medium"
                  onClick={() => handleCustomerSelect('')}
                >
                  Select existing instead
                </button>
              </div>
              <div className="grid sm:grid-cols-2 gap-3">
                {CUSTOMER_FIELDS.map(([key, label, type = 'text']) => (
                  <label
                    key={key}
                    className={`text-sm text-slate-600 ${
                      key === 'address' ? 'sm:col-span-2' : ''
                    }`}
                  >
                    {label}
                    <input
                      className="input mt-1"
                      type={type}
                      value={newCustomer[key] ?? ''}
                      onChange={(e) => {
                        setNewCustomer({
                          ...newCustomer,
                          [key]: e.target.value,
                        });
                        if (customerErrors[key]) {
                          setCustomerErrors({ ...customerErrors, [key]: '' });
                        }
                      }}
                    />
                    {customerErrors[key] && (
                      <span className="text-rose-700 text-xs">
                        {customerErrors[key]}
                      </span>
                    )}
                  </label>
                ))}
              </div>
            </div>
          )}

          <DataTable head={tableHead}>
            {lineItems.map((item) => (
              <AnimatedRow key={item.id}>
                <td className="stack-title">
                  {item.name}
                  {item.qty > item.stock && (
                    <div className="text-xs text-rose-700">
                      Only {item.stock} in stock
                    </div>
                  )}
                </td>
                <td data-label="Rate">{formatCurrency(item.price)}</td>
                <td data-label="Qty">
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
                {isTaxBill && <td data-label="GST">{item.gst}%</td>}
                <td data-label="Amount">{formatCurrency(item.price * item.qty)}</td>
                <td className="stack-actions">
                  <button
                    aria-label="Remove"
                    className="tap hover:text-rose-700"
                    onClick={() => setCart(cart.filter((c) => c.id !== item.id))}
                  >
                    <Trash2 size={16} />
                  </button>
                </td>
              </AnimatedRow>
            ))}
          </DataTable>
        </div>

        <div className="card p-5 space-y-3 text-sm">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2">
            <span className="font-semibold text-slate-700">
              {isTaxBill ? 'Tax Bill Summary' : 'Non-Tax Bill Summary'}
            </span>
          </div>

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

          {summaryRows.map(([label, amount]) => (
            <div key={label} className="flex justify-between text-slate-600">
              <span>{label}</span>
              <span>{formatCurrency(amount)}</span>
            </div>
          ))}

          <div className="flex justify-between text-xl font-bold border-t border-slate-200 pt-3">
            <span>{isTaxBill ? 'Total' : 'Amount'}</span>
            <span>{formatCurrency(totals.total)}</span>
          </div>

          <button className="btn w-full" onClick={handleCreateInvoice}>
            {isTaxBill ? 'Create Tax Invoice' : 'Create Non-Tax Bill'}
          </button>

          {isTaxBill && (
            <p className="text-xs text-slate-500">
              Illustrative GST for demo use only.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
