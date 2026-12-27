import { Pencil, Trash2 } from 'lucide-react';

export default function RowActions({ onEdit, onDelete }) {
  return (
    <span className="inline-flex gap-3 text-slate-500">
      <button className="tap hover:text-[#3d5a80]" aria-label="Edit" onClick={onEdit}>
        <Pencil size={16} />
      </button>
      <button className="tap hover:text-rose-700" aria-label="Delete" onClick={onDelete}>
        <Trash2 size={16} />
      </button>
    </span>
  );
}

