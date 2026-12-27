import BrandLogo from './BrandLogo';
import { BILL_TERMS, BUSINESS } from '../data/business';
import {
  formatAmount,
  getBillDetails,
  paymentLines,
  sellerLines,
} from '../utils/bill';
import { formatDate, formatPhone } from '../utils/format';

const LABEL =
  'text-[10px] font-semibold uppercase tracking-wider text-slate-500';

export default function InvoiceDocument({ invoice }) {
  const { isNonTax, title, totalQty, gstRows, summary, words } =
    getBillDetails(invoice);
  const { customer } = invoice;

  return (
    <article className="bill text-slate-800">
      <header className="bill-header flex justify-between items-start gap-4 border-t-4 border-[#3d5a80] pt-5 pb-5">
        <div>
          <BrandLogo size="lg" subtitle={BUSINESS.tagline} />
          {sellerLines.length > 0 && (
            <div className="mt-2 text-xs text-slate-600 space-y-0.5">
              {sellerLines.map((line) => (
                <div key={line}>{line}</div>
              ))}
            </div>
          )}
        </div>
        <div className="text-right">
          <div className="text-lg sm:text-2xl font-bold uppercase tracking-wide text-[#3d5a80] leading-tight">
            {title}
          </div>
          <div className="mt-1 text-sm font-semibold text-slate-900">
            {invoice.number}
          </div>
        </div>
      </header>

      <section className="bill-parties grid sm:grid-cols-[1.4fr_1fr] gap-4 rounded-lg bg-slate-50 p-4 text-xs">
        <div>
          <div className={`${LABEL} mb-1`}>Bill To</div>
          <div className="text-sm font-bold text-slate-900">
            {customer.company}
          </div>
          <div className="font-medium">{customer.name}</div>
          <div className="mt-1 text-slate-600">{customer.address}</div>
          <div className="text-slate-600">
            {[formatPhone(customer.phone), customer.email]
              .filter(Boolean)
              .join('  |  ')}
          </div>
        </div>
        <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-1 content-start">
          {[
            ['Invoice No', invoice.number],
            ['Invoice Date', formatDate(invoice.date)],
            ['Bill Type', isNonTax ? 'Non-Tax Bill' : 'GST Tax Invoice'],
            ['Items / Qty', `${invoice.items.length} / ${totalQty}`],
          ].map(([label, value]) => (
            <div key={label} className="contents">
              <dt className="text-slate-500">{label}</dt>
              <dd className="text-right font-semibold text-slate-900">
                {value}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <table className="bill-items stack-table mt-5">
        <thead>
          <tr>
            <th className="num">#</th>
            <th>Item description</th>
            <th className="num">Qty</th>
            <th className="num">Rate (₹)</th>
            {!isNonTax && <th className="num">GST</th>}
            <th className="num">Amount (₹)</th>
          </tr>
        </thead>
        <tbody>
          {invoice.items.map((item, idx) => (
            <tr key={item.id}>
              <td className="stack-hide num text-slate-500">{idx + 1}</td>
              <td className="stack-title">
                <div className="font-semibold text-slate-900">{item.name}</div>
                <div className="text-[11px] font-normal text-slate-500">
                  SKU: {item.sku}
                </div>
              </td>
              <td data-label="Qty" className="num">{item.qty}</td>
              <td data-label="Rate (₹)" className="num">
                {formatAmount(item.price)}
              </td>
              {!isNonTax && (
                <td data-label="GST" className="num">{item.gst}%</td>
              )}
              <td data-label="Amount (₹)" className="num font-semibold text-slate-900">
                {formatAmount(item.price * item.qty)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="bill-closing">
        <section className="bill-summary grid sm:grid-cols-[1.25fr_1fr] gap-6 pt-4">
          <div className="min-w-0 space-y-4 order-last sm:order-none">
            <div>
              <div className={`${LABEL} mb-1`}>Amount in words</div>
              <div className="text-xs font-semibold text-slate-900">
                {words}
              </div>
            </div>
            {gstRows.length > 0 && (
              <div className="overflow-x-auto">
                <div className={`${LABEL} mb-1`}>GST summary (₹)</div>
                <table className="bill-gst">
                  <thead>
                    <tr>
                      {['Rate', 'Taxable', 'CGST', 'SGST', 'Total tax'].map(
                        (col, idx) => (
                          <th key={col} className={idx ? 'num' : undefined}>
                            {col}
                          </th>
                        )
                      )}
                    </tr>
                  </thead>
                  <tbody>
                    {gstRows.map((row) => (
                      <tr key={row.rate}>
                        <td>{row.rate}%</td>
                        <td className="num">{formatAmount(row.taxable)}</td>
                        <td className="num">{formatAmount(row.cgst)}</td>
                        <td className="num">{formatAmount(row.sgst)}</td>
                        <td className="num">
                          {formatAmount(row.cgst + row.sgst)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="text-sm">
            {summary.map(([label, amount, isDeduction]) => (
              <div key={label} className="flex justify-between px-3 py-1.5">
                <span className="text-slate-600">{label}</span>
                <span className="font-medium">
                  {isDeduction && '− '}₹{formatAmount(amount)}
                </span>
              </div>
            ))}
            <div className="mt-2 flex justify-between items-center rounded-lg bg-[#3d5a80] px-3 py-2.5 text-white">
              <span className="font-semibold">Grand Total</span>
              <span className="text-lg font-bold">
                ₹{formatAmount(invoice.total)}
              </span>
            </div>
          </div>
        </section>

        <footer className="bill-footer pt-6">
          <div className="flex flex-wrap justify-between gap-6 border-t border-slate-300 pt-4 text-xs text-slate-600">
            <div className="space-y-0.5">
              <div className={`${LABEL} mb-1`}>Terms &amp; Declaration</div>
              {BILL_TERMS.map((term, idx) => (
                <div key={term}>
                  {idx + 1}. {term}
                </div>
              ))}
            </div>
            {paymentLines.length > 0 && (
              <div className="space-y-0.5">
                <div className={`${LABEL} mb-1`}>Payment details</div>
                {paymentLines.map(([label, value]) => (
                  <div key={label}>
                    {label}: <b className="text-slate-800">{value}</b>
                  </div>
                ))}
              </div>
            )}
            <div className="ml-auto w-52 text-center">
              <div className="font-semibold text-slate-900">
                For {BUSINESS.name}
              </div>
              <div className="mt-12 border-t border-slate-400 pt-1">
                Authorized Signatory
              </div>
            </div>
          </div>
          <div className="mt-4 text-center text-xs font-medium text-[#3d5a80]">
            Thank you for your business!
          </div>
        </footer>
      </div>
    </article>
  );
}
