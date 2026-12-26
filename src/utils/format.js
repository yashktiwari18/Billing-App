export const formatCurrency = (value) =>
  `₹${Number(value).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;

export const formatDate = (date) =>
  new Date(date).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

export const formatPhone = (phone) => {
  const digits = String(phone ?? '').replace(/\D/g, '');
  if (digits.length === 10) {
    return `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`;
  }
  return phone;
};

export const getInitials = (name) =>
  String(name ?? '')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('') || '?';

export const generateId = () =>
  Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

export const round2 = (value) => Math.round(value * 100) / 100;

export function calculateTotals(items, discount = 0, includeTax = true) {
  const subtotal = round2(
    items.reduce((sum, item) => sum + item.price * item.qty, 0)
  );
  const off = round2((subtotal * discount) / 100);
  const tax = includeTax
    ? round2(
        items.reduce(
          (sum, item) =>
            sum +
            item.price * item.qty * (1 - discount / 100) * (item.gst / 100),
          0
        )
      )
    : 0;
  return {
    subtotal,
    off,
    tax,
    total: round2(subtotal - off + tax),
  };
}

