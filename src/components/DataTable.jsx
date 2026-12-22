export default function DataTable({ head, children, empty }) {
  return (
    <div className="card overflow-x-auto">
      <table>
        <thead>
          <tr>
            {head.map((col) => (
              <th key={col}>{col}</th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
      {empty && (
        <p className="p-8 text-center text-slate-500">
          Nothing matches. Clear the filters or add a new record.
        </p>
      )}
    </div>
  );
}

