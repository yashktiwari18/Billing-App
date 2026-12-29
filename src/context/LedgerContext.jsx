import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  DEMO_CATEGORIES,
  DEMO_DUES,
  DEMO_PURCHASES,
  INITIAL_DB,
  STORAGE_KEY,
} from '../data/demoData';
import { calculateTotals, generateId } from '../utils/format';

const LedgerContext = createContext(null);

function loadDb() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (!parsed) return INITIAL_DB;
    return {
      ...INITIAL_DB,
      ...parsed,
      categories: parsed.categories?.length
        ? parsed.categories
        : DEMO_CATEGORIES,
      purchases: parsed.purchases ?? DEMO_PURCHASES,
      dues: parsed.dues ?? DEMO_DUES,
      purchaseSeq: parsed.purchaseSeq ?? 1003,
    };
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

  const addCategory = useCallback((name) => {
    const trimmed = String(name ?? '').trim();
    if (!trimmed) {
      throw new Error('Category name is required');
    }
    let added = trimmed;
    setDb((prev) => {
      const existing = prev.categories || DEMO_CATEGORIES;
      const match = existing.find(
        (cat) => cat.toLowerCase() === trimmed.toLowerCase()
      );
      if (match) {
        added = match;
        return prev;
      }
      return {
        ...prev,
        categories: [...existing, trimmed],
      };
    });
    return added;
  }, []);

  const createInvoice = useCallback(
    (customer, items, discount, billType = 'tax') => {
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
        billType,
        customer: resolvedCustomer,
        items,
        discount,
        ...calculateTotals(items, discount, billType === 'tax'),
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

  const createPurchase = useCallback(
    ({ supplierName, supplierPhone, refNo, items }) => {
      for (const item of items) {
        if (!Number.isInteger(item.qty) || item.qty < 1) {
          throw new Error(`Enter a valid whole quantity for ${item.name}`);
        }
        if (!(item.rate >= 0)) {
          throw new Error(`Enter a valid purchase rate for ${item.name}`);
        }
      }

      const totals = calculateTotals(
        items.map((item) => ({
          price: item.rate,
          qty: item.qty,
          gst: item.gst,
        })),
        0,
        true
      );

      const purchase = {
        id: generateId(),
        number: `PUR-${db.purchaseSeq ?? 1003}`,
        date: new Date().toISOString(),
        supplierName,
        supplierPhone,
        refNo,
        items,
        ...totals,
      };

      setDb((prev) => ({
        ...prev,
        purchaseSeq: (prev.purchaseSeq ?? 1003) + 1,
        purchases: [purchase, ...(prev.purchases ?? [])],
        products: prev.products.map((product) => ({
          ...product,
          stock:
            product.stock +
            (items.find((item) => item.id === product.id)?.qty || 0),
        })),
      }));

      return purchase;
    },
    [db.purchaseSeq]
  );

  return (
    <LedgerContext.Provider
      value={{
        db,
        save,
        remove,
        reset,
        addCategory,
        createInvoice,
        createPurchase,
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

