import BrandLogo from './BrandLogo';

export default function PrintReportHeader({
  title,
  subtitle,
  filters = [],
  summary = [],
}) {
  const printedAt = new Date().toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <div className="print-only mb-5">
      <div className="flex items-start justify-between border-b-2 border-[#3d5a80] pb-3 mb-4">
        <BrandLogo size="lg" subtitle="Inventory & Billing Statement" />
        <div className="text-right">
          <div className="text-base font-bold uppercase tracking-wide text-[#3d5a80]">
            {title}
          </div>
          {subtitle && (
            <div className="text-xs text-slate-600">{subtitle}</div>
          )}
          <div className="text-[11px] text-slate-500 mt-0.5">
            Printed: {printedAt}
          </div>
        </div>
      </div>

      {filters.length > 0 && (
        <div className="text-xs text-slate-600 mb-3">
          <span className="font-semibold text-slate-700">Applied filters: </span>
          {filters.join('  •  ')}
        </div>
      )}

      {summary.length > 0 && (
        <div className="grid grid-cols-4 gap-2 mb-4">
          {summary.map(([label, value]) => (
            <div
              key={label}
              className="border border-slate-200 rounded-md px-3 py-2 bg-slate-50"
            >
              <div className="text-[10px] uppercase tracking-wider text-slate-500">
                {label}
              </div>
              <div className="text-sm font-bold text-slate-900 mt-0.5">
                {value}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

