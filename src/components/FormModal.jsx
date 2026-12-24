import { useState } from 'react';
import { Plus } from 'lucide-react';

export default function FormModal({ fields, initial, validate, onSubmit }) {
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState({});
  const [addingFor, setAddingFor] = useState(null);
  const [newOption, setNewOption] = useState('');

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

  const handleAddOption = (key, onAddOption) => {
    const trimmed = newOption.trim();
    if (!trimmed) return;
    const saved = onAddOption(trimmed);
    setValues((prev) => ({ ...prev, [key]: saved }));
    setErrors((prev) => ({ ...prev, [key]: '' }));
    setNewOption('');
    setAddingFor(null);
  };

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      className="grid sm:grid-cols-2 gap-3"
    >
      {fields.map(([key, label, type = 'text', meta]) => (
        <label key={key} className="text-sm text-slate-600">
          {label}
          {type === 'select' ? (
            <div className="mt-1 space-y-2">
              <div className="flex gap-1.5">
                <select
                  className="input"
                  value={values[key] ?? ''}
                  onChange={(e) => {
                    setValues({ ...values, [key]: e.target.value });
                    if (errors[key]) setErrors({ ...errors, [key]: '' });
                  }}
                >
                  <option value="">Select {label.toLowerCase()}</option>
                  {(meta?.options ?? []).map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
                {meta?.onAddOption && (
                  <button
                    type="button"
                    className="btn ghost !px-2.5 shrink-0 text-xs"
                    onClick={() => {
                      setAddingFor(addingFor === key ? null : key);
                      setNewOption('');
                    }}
                    title={`Add ${label.toLowerCase()}`}
                  >
                    <Plus size={14} />
                    Add
                  </button>
                )}
              </div>
              {addingFor === key && meta?.onAddOption && (
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    className="input text-xs"
                    placeholder={`New ${label.toLowerCase()} name`}
                    value={newOption}
                    onChange={(e) => setNewOption(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddOption(key, meta.onAddOption);
                      }
                    }}
                  />
                  <button
                    type="button"
                    className="btn !px-3 text-xs shrink-0"
                    onClick={() => handleAddOption(key, meta.onAddOption)}
                  >
                    Save
                  </button>
                </div>
              )}
            </div>
          ) : (
            <input
              className="input mt-1"
              type={type}
              step={key === 'stock' || key === 'reorder' ? 1 : 'any'}
              value={values[key] ?? ''}
              onChange={(e) =>
                setValues({ ...values, [key]: e.target.value })
              }
            />
          )}
          {errors[key] && (
            <span className="text-rose-700 text-xs">{errors[key]}</span>
          )}
        </label>
      ))}
      <button className="btn sm:col-span-2 mt-2">Save</button>
    </form>
  );
}
