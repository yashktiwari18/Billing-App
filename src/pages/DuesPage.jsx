import { useState } from 'react';
import {
  AlertCircle,
  BellRing,
  CheckCircle2,
  IndianRupee,
  Printer,
  Send,
  Users,
} from 'lucide-react';
import DataTable from '../components/DataTable';
import Modal from '../components/Modal';
import PrintReportHeader from '../components/PrintReportHeader';
import SearchInput from '../components/SearchInput';
import { useLedger } from '../context/LedgerContext';
import {
  formatCurrency,
  formatDate,
  formatPhone,
  getInitials,
} from '../utils/format';

const STATUS_STYLES = {
  Overdue: {
    pill: 'bg-rose-50 text-rose-700 ring-1 ring-rose-200',
    dot: 'bg-rose-500',
  },
  'Due Soon': {
    pill: 'bg-amber-50 text-amber-700 ring-1 ring-amber-200',
    dot: 'bg-amber-500',
  },
  Settled: {
    pill: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200',
    dot: 'bg-emerald-500',
  },
};

function getDueStatus(due) {
  const balance = Math.max(0, due.totalBilled - due.paidAmount);
  if (balance <= 0) return 'Settled';
  return new Date(due.dueDate) < new Date() ? 'Overdue' : 'Due Soon';
}

export default function DuesPage() {
  const { db, save, toast } = useLedger();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [reminding, setReminding] = useState(null);
  const [channels, setChannels] = useState({
    sms: true,
    whatsapp: true,
    email: false,
  });
  const [messageText, setMessageText] = useState('');

  const dues = db.dues ?? [];

  const enriched = dues.map((due) => ({
    ...due,
    dueAmount: Math.max(0, due.totalBilled - due.paidAmount),
    status: getDueStatus(due),
  }));

  const filtered = enriched.filter((due) => {
    const matchesText = (
      due.customerName +
      due.company +
      due.phone +
      due.invoiceNumbers.join(' ')
    )
      .toLowerCase()
      .includes(search.toLowerCase());
    return matchesText && (!statusFilter || due.status === statusFilter);
  });

  const overallDue = enriched.reduce((sum, d) => sum + d.dueAmount, 0);
  const overdueAmount = enriched
    .filter((d) => d.status === 'Overdue')
    .reduce((sum, d) => sum + d.dueAmount, 0);
  const customersWithDues = enriched.filter((d) => d.dueAmount > 0).length;
  const remindersSent = enriched.filter((d) => Boolean(d.lastRemindedAt)).length;

  const openReminderModal = (due) => {
    setReminding(due);
    setMessageText(
      `Hello ${due.customerName}, this is a gentle reminder from Bhawani Trader regarding your pending due of ${formatCurrency(
        due.dueAmount
      )} (${due.invoiceNumbers.join(', ')}). Please settle at your earliest convenience.`
    );
  };

  const handleSendReminder = (e) => {
    e.preventDefault();
    const selected = Object.entries(channels)
      .filter(([, enabled]) => enabled)
      .map(([name]) => name.toUpperCase());
    if (!selected.length) {
      toast('Select at least one notification channel', true);
      return;
    }

    const { dueAmount: _a, status: _s, ...rawDue } = reminding;
    save('dues', {
      ...rawDue,
      lastRemindedAt: new Date().toISOString(),
    });
    toast(
      `Reminder preview sent to ${reminding.customerName} via ${selected.join(
        ', '
      )}`
    );
    setReminding(null);
  };

  const handleSendAllReminders = () => {
    const pending = enriched.filter((d) => d.dueAmount > 0);
    if (!pending.length) {
      toast('No pending dues to remind');
      return;
    }
    const now = new Date().toISOString();
    pending.forEach(({ dueAmount: _a, status: _s, ...rawDue }) => {
      save('dues', { ...rawDue, lastRemindedAt: now });
    });
    toast(`Reminder preview queued for ${pending.length} customers`);
  };

  const handleMarkSettled = (due) => {
    const { dueAmount: _a, status: _s, ...rawDue } = due;
    save('dues', {
      ...rawDue,
      paidAmount: due.totalBilled,
    });
    toast(`${due.customerName} marked as settled`);
  };

  const summaryCards = [
    ['Overall Dues', formatCurrency(overallDue), IndianRupee, 'text-[#3d5a80]'],
    ['Overdue Amount', formatCurrency(overdueAmount), AlertCircle, 'text-rose-600'],
    ['Customers with Dues', customersWithDues, Users, 'text-amber-600'],
    ['Reminders Sent', remindersSent, CheckCircle2, 'text-emerald-600'],
  ];

  return (
    <div className="space-y-4">
      <PrintReportHeader
        title="Customer Dues & Payment Reminder Report"
        subtitle="Outstanding balances by customer"
        filters={[
          search && `Search: "${search}"`,
          statusFilter && `Status: ${statusFilter}`,
        ].filter(Boolean)}
        summary={[
          ['Overall Dues', formatCurrency(overallDue)],
          ['Overdue Amount', formatCurrency(overdueAmount)],
          ['Customers Pending', customersWithDues],
          ['Reminders Sent', remindersSent],
        ]}
      />

      <div className="noprint grid grid-cols-2 lg:grid-cols-4 gap-4">
        {summaryCards.map(([label, value, Icon, iconColor]) => (
          <div key={label} className="card p-5">
            <div className="flex items-center justify-between text-sm text-slate-500">
              <span>{label}</span>
              <Icon size={16} className={iconColor} />
            </div>
            <div className="text-2xl font-bold mt-2">{value}</div>
          </div>
        ))}
      </div>

      <div className="noprint flex flex-wrap gap-2">
        <SearchInput
          label="Search customer, company, phone, or invoice"
          value={search}
          onChange={setSearch}
        />
        <select
          aria-label="Filter due status"
          className="input !w-auto"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="">All statuses</option>
          {['Overdue', 'Due Soon', 'Settled'].map((status) => (
            <option key={status}>{status}</option>
          ))}
        </select>
        <button
          type="button"
          className="btn ghost"
          onClick={() => window.print()}
        >
          <Printer size={16} />
          Print
        </button>
        <button
          type="button"
          className="btn"
          onClick={handleSendAllReminders}
        >
          <BellRing size={16} />
          Remind All Pending
        </button>
      </div>

      <DataTable
        head={[
          'Customer',
          'Phone',
          'Invoices',
          'Due Date',
          'Due Amount',
          'Status',
          '',
        ]}
        empty={!filtered.length}
      >
        {filtered.map((due) => {
          const style = STATUS_STYLES[due.status];
          return (
            <tr key={due.id}>
              <td>
                <div className="flex items-center gap-3">
                  <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#e8eef6] text-xs font-bold text-[#3d5a80]">
                    {getInitials(due.customerName)}
                  </span>
                  <div>
                    <b>{due.customerName}</b>
                    <div className="text-slate-500 text-xs">{due.company}</div>
                  </div>
                </div>
              </td>
              <td>{formatPhone(due.phone)}</td>
              <td className="text-slate-600">
                {due.invoiceNumbers.join(', ')}
              </td>
              <td>{formatDate(due.dueDate)}</td>
              <td className="font-semibold text-slate-900">
                {formatCurrency(due.dueAmount)}
              </td>
              <td>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${style.pill}`}
                >
                  <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
                  {due.status}
                </span>
                {due.lastRemindedAt && (
                  <div className="text-[11px] text-slate-400 mt-0.5">
                    Reminded {formatDate(due.lastRemindedAt)}
                  </div>
                )}
              </td>
              <td className="noprint">
                {due.dueAmount > 0 ? (
                  <div className="inline-flex items-center gap-2">
                    <button
                      type="button"
                      className="btn !px-2.5 !py-1.5 text-xs"
                      onClick={() => openReminderModal(due)}
                    >
                      <BellRing size={14} />
                      Send Reminder
                    </button>
                    <button
                      type="button"
                      className="btn ghost !px-2.5 !py-1.5 text-xs"
                      onClick={() => handleMarkSettled(due)}
                    >
                      Mark Paid
                    </button>
                  </div>
                ) : (
                  <span className="text-xs text-slate-400">No due</span>
                )}
              </td>
            </tr>
          );
        })}
      </DataTable>

      {reminding && (
        <Modal
          title={`Send Reminder — ${reminding.customerName}`}
          onClose={() => setReminding(null)}
        >
          <form onSubmit={handleSendReminder} className="space-y-4">
            <div className="rounded-lg bg-slate-50 border border-slate-200 p-3 text-xs text-slate-600 space-y-1">
              <div>
                Customer: <b className="text-slate-900">{reminding.customerName}</b> ({reminding.company})
              </div>
              <div>
                Phone: <b className="text-slate-900">{formatPhone(reminding.phone)}</b> • Pending:{' '}
                <b className="text-rose-700">{formatCurrency(reminding.dueAmount)}</b>
              </div>
            </div>

            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                Notification Channels
              </div>
              <div className="flex flex-wrap gap-3 text-sm">
                {[
                  ['sms', 'SMS'],
                  ['whatsapp', 'WhatsApp'],
                  ['email', 'Email'],
                ].map(([key, label]) => (
                  <label
                    key={key}
                    className="inline-flex items-center gap-2 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={channels[key]}
                      onChange={(e) =>
                        setChannels({ ...channels, [key]: e.target.checked })
                      }
                    />
                    {label}
                  </label>
                ))}
              </div>
            </div>

            <label className="block text-sm text-slate-600">
              Reminder Message
              <textarea
                rows={4}
                className="input mt-1"
                value={messageText}
                onChange={(e) => setMessageText(e.target.value)}
              />
            </label>

            <div className="flex items-center justify-between gap-2 pt-1">
              <span className="text-xs text-slate-500">
                UI preview — actual delivery connects with backend.
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  className="btn ghost"
                  onClick={() => setReminding(null)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn">
                  <Send size={14} />
                  Send Notification
                </button>
              </div>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}

