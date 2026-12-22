import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { INITIAL_DB, STORAGE_KEY } from '../data/demoData';
import { calculateTotals, generateId } from '../utils/format';

const LedgerContext = createContext(null);

function loadDb() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || INITIAL_DB;
  } catch {
    return INITIAL_DB;
  }
}

export function LedgerProvider({ children }) {
  const [db, setDb] = useState(loadDb);
  const [toastMsg, setToastMsg] = useState(null);
  const [activeInvoice, setActiveInvoice] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
    } catch {
      // Ignore storage quota errors
    }
  }, [db]);

  const toast = useCallback((text, bad = false) => {
    const entry = { text, bad, id: Math.random() };
    setToastMsg(entry);
    setTimeout(() => {
      setToastMsg((prev) => (prev?.id === entry.id ? null : prev));
    }, 3500);
  }, []);

  const save = useCallback((collection, item) => {
    setDb((prev) => ({
      ...prev,
      [collection]: item.id
        ? prev[collection].map((row) => (row.id === item.id ? item : row))
        : [{ ...item, id: generateId() }, ...prev[collection]],
    }));
  }, []);

  const remove = useCallback((collection, id) => {
    setDb((prev) => ({
      ...prev,
      [collection]: prev[collection].filter((row) => row.id !== id),
    }));
  }, []);

  const reset = useCallback(() => {
    setDb(INITIAL_DB);
  }, []);

  const createInvoice = useCallback(
    (customer, items, discount) => {
      for (const item of items) {
        const product = db.products.find((p) => p.id === item.id);
        if (
          !product ||
          !Number.isInteger(item.qty) ||
          item.qty < 1 ||
          item.qty > product.stock
        ) {
          throw new Error(
            `Check quantity for ${item.name}: ${product?.stock ?? 0} in stock`
          );
        }
      }

      const resolvedCustomer = customer.id
        ? customer
        : { ...customer, id: generateId() };

      const invoice = {
        id: generateId(),
        number: `INV-${db.seq}`,
        date: new Date().toISOString(),
        customer: resolvedCustomer,
        items,
        discount,
        ...calculateTotals(items, discount),
      };

      setDb((prev) => ({
        ...prev,
        seq: prev.seq + 1,
        customers: customer.id
          ? prev.customers
          : [resolvedCustomer, ...prev.customers],
        invoices: [invoice, ...prev.invoices],
        products: prev.products.map((product) => ({
          ...product,
          stock:
            product.stock -
            (items.find((item) => item.id === product.id)?.qty || 0),
        })),
      }));

      return invoice;
    },
    [db.products, db.seq]
  );

  return (
    <LedgerContext.Provider
      value={{
        db,
        save,
        remove,
        reset,
        createInvoice,
        toast,
        toastMsg,
        activeInvoice,
        view: setActiveInvoice,
      }}
    >
      {children}
    </LedgerContext.Provider>
  );
}

export const useLedger = () => useContext(LedgerContext);

