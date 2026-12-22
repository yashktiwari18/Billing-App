import { Pencil, Trash2 } from 'lucide-react';

export default function RowActions({ onEdit, onDelete }) {
  return (
    <span className="inline-flex gap-3 text-slate-500">
      <button aria-label="Edit" onClick={onEdit}>
        <Pencil size={16} />
      </button>
      <button aria-label="Delete" onClick={onDelete}>
        <Trash2 size={16} />
      </button>
    </span>
  );
}

