export const CUSTOMER_FIELDS = [
  ['name', 'Contact name'],
  ['company', 'Company'],
  ['phone', 'Phone', 'tel'],
  ['email', 'Email', 'email'],
  ['address', 'Address'],
];

export function validateCustomerFields(values) {
  const normalized = { ...values };
  const errors = {};

  CUSTOMER_FIELDS.forEach(([key, label]) => {
    const raw = String(normalized[key] ?? '').trim();
    if (!raw) {
      errors[key] = `${label} is required`;
    } else {
      normalized[key] = raw;
    }
  });

  if (normalized.phone && !/^\d{10}$/.test(normalized.phone)) {
    errors.phone = 'Enter 10 digits';
  }
  if (normalized.email && !/^\S+@\S+\.\S+$/.test(normalized.email)) {
    errors.email = 'Enter a valid email';
  }

  return { values: normalized, errors };
}

