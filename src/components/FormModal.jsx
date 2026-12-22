import { useState } from 'react';

export default function FormModal({ fields, initial, validate, onSubmit }) {
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState({});

  const handleSubmit = (e) => {
    e.preventDefault();
    const nextValues = { ...values };
    const nextErrors = {};

    fields.forEach(([key, label, type]) => {
      const raw = String(nextValues[key] ?? '').trim();
      if (!raw) {
        nextErrors[key] = `${label} is required`;
      } else if (type === 'number') {
        nextValues[key] = Number(raw);
        if (!(nextValues[key] >= 0)) {
          nextErrors[key] = 'Enter 0 or more';
        }
      } else {
        nextValues[key] = raw;
      }
    });

    Object.assign(nextErrors, validate?.(nextValues));
    setErrors(nextErrors);

    if (!Object.keys(nextErrors).length) {
      onSubmit(nextValues);
    }
  };

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      className="grid sm:grid-cols-2 gap-3"
    >
      {fields.map(([key, label, type = 'text']) => (
        <label key={key} className="text-sm text-slate-600">
          {label}
          <input
            className="input mt-1"
            type={type}
            step={key === 'stock' || key === 'reorder' ? 1 : 'any'}
            value={values[key] ?? ''}
            onChange={(e) => setValues({ ...values, [key]: e.target.value })}
          />
          {errors[key] && (
            <span className="text-rose-700 text-xs">{errors[key]}</span>
          )}
        </label>
      ))}
      <button className="btn sm:col-span-2 mt-2">Save</button>
    </form>
  );
}

