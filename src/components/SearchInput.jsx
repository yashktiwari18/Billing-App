import { Search } from 'lucide-react';

export default function SearchInput({ value, onChange, label }) {
  return (
    <div className="relative flex-1 min-w-48">
      <Search size={16} className="absolute left-3 top-3 text-slate-400" />
      <input
        aria-label={label}
        placeholder={label}
        className="input !pl-9"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}

