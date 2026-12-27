import { AnimatePresence } from 'framer-motion';

export default function DataTable({ head, children, empty }) {
  return (
    <div className="card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="stack-table">
        <thead>
          <tr>
            {head.map((col, idx) => (
              <th key={col || `action-${idx}`} className={col === '' ? 'noprint' : undefined}>
                {col}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          <AnimatePresence initial={false}>{children}</AnimatePresence>
        </tbody>
        </table>
      </div>
      {empty && (
        <p className="p-8 text-center text-slate-500">
          Nothing matches. Clear the filters or add a new record.
        </p>
      )}
    </div>
  );
}

