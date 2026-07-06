import { useState, useMemo } from 'react';
import {
  Search, RefreshCw, Plus, ChevronLeft, ChevronRight,
  ChevronDown, Bell, Send, FileText, Clock, AlertCircle, Layers, Copy, Trash2, CalendarClock,
} from 'lucide-react';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Input } from './ui/input';
import { toast } from 'sonner';

export interface NotificationRecord {
  id: string;
  subject: string;
  message: string;
  sentOn: string;
  recipients: number;
  template: string;
  priority: 'High' | 'Normal';
  viewed: number;
  acknowledged: number;
  status: 'Sent' | 'Draft' | 'Scheduled' | 'Failed';
  acknowledementRequired: boolean;
  channel: string;
}

export const NOTIFICATIONS: NotificationRecord[] = [
  { id: 'NOTIF-2026-001', subject: 'July Payment Reminder – Zone A', message: 'Dear {Customer_Name},\n\nThis is a friendly reminder that your outstanding amount of {Outstanding_Amount} is due on {Due_Date}.\n\nLoan Number: {Loan_Number} | Branch: {Branch}\n\nThank you,\n{Supervisor_Name}', sentOn: '2026-07-01 09:15', recipients: 120, template: 'Payment Reminder', priority: 'High', viewed: 95, acknowledged: 76, status: 'Sent', acknowledementRequired: true, channel: 'In-App' },
  { id: 'NOTIF-2026-002', subject: 'Broken PTP Follow-up – Premium Accounts', message: 'Hi {Customer_Name},\n\nThe promised payment (PTP Date: {PTP_Date}) for Loan {Loan_Number} has not been received.\n\nPlease contact your Collection Agent {Collection_Agent} immediately.\n\nRegards,\n{Supervisor_Name}', sentOn: '2026-07-01 10:30', recipients: 45, template: 'Broken PTP Follow-up', priority: 'High', viewed: 38, acknowledged: 30, status: 'Sent', acknowledementRequired: true, channel: 'In-App + Email' },
  { id: 'NOTIF-2026-003', subject: 'Q3 Collection Review – All Agents', message: 'Dear {Customer_Name},\n\nYour account requires immediate attention.\n\nOutstanding Amount: {Outstanding_Amount}\nDue Date: {Due_Date}\nLoan Number: {Loan_Number}\n\nContact: {Collection_Agent} at {Branch}.\n\nBest regards,\n{Supervisor_Name}', sentOn: '2026-07-02 08:00', recipients: 200, template: 'Collection Review', priority: 'Normal', viewed: 180, acknowledged: 165, status: 'Sent', acknowledementRequired: false, channel: 'In-App' },
  { id: 'NOTIF-2026-004', subject: 'Field Visit Assignment – South Region', message: 'Dear {Collection_Agent},\n\nYou have been assigned a field visit for customer {Customer_Name}.\n\nLoan: {Loan_Number} | Amount: {Outstanding_Amount}\nBranch: {Branch} | Due Date: {Due_Date}\n\nComplete the visit by {PTP_Date}.\n\nRegards,\n{Supervisor_Name}', sentOn: '2026-07-02 14:00', recipients: 8, template: 'Field Visit Assignment', priority: 'Normal', viewed: 8, acknowledged: 7, status: 'Sent', acknowledementRequired: false, channel: 'In-App' },
  { id: 'NOTIF-2026-005', subject: 'Daily Status Report – Branch Leads', message: 'Hi {Collection_Agent},\n\nPlease submit your daily status report for {Branch}.\n\nPending follow-up with {Customer_Name} (Loan {Loan_Number}) — Amount: {Outstanding_Amount}.\n\nThank you,\n{Supervisor_Name}', sentOn: '2026-07-03 07:45', recipients: 18, template: 'Daily Status Reminder', priority: 'Normal', viewed: 12, acknowledged: 10, status: 'Sent', acknowledementRequired: false, channel: 'Email' },
  { id: 'NOTIF-2026-006', subject: 'Urgent: Overdue Accounts – North Zone', message: 'Dear Team,\n\nThis is an urgent notification regarding overdue accounts in the North Zone. Immediate action is required.\n\nPlease review your assigned accounts and initiate contact within 24 hours.', sentOn: '—', recipients: 0, template: 'Collection Review', priority: 'High', viewed: 0, acknowledged: 0, status: 'Draft', acknowledementRequired: true, channel: 'In-App' },
  { id: 'NOTIF-2026-007', subject: 'Portfolio Update – July 2026', message: 'Hi {Customer_Name},\n\nPortfolio update for Loan {Loan_Number}:\n\nOutstanding Balance: {Outstanding_Amount}\nDue Date: {Due_Date} | PTP Date: {PTP_Date}\n\nContact {Collection_Agent} at {Branch} for queries.\n\nThank you,\n{Supervisor_Name}', sentOn: '2026-07-05 09:00', recipients: 50, template: 'Portfolio Update', priority: 'Normal', viewed: 0, acknowledged: 0, status: 'Scheduled', acknowledementRequired: false, channel: 'In-App' },
  { id: 'NOTIF-2026-008', subject: 'Broken PTP – Recovery Team Follow-up', message: 'Hi {Customer_Name},\n\nThe promised payment for Loan {Loan_Number} remains outstanding.\n\nOutstanding Amount: {Outstanding_Amount}\nPTP Date: {PTP_Date}\n\nPlease contact {Collection_Agent} at the earliest.\n\nRegards,\n{Supervisor_Name}', sentOn: '2026-06-28 11:00', recipients: 12, template: 'Broken PTP Follow-up', priority: 'High', viewed: 9, acknowledged: 5, status: 'Sent', acknowledementRequired: true, channel: 'In-App' },
  { id: 'NOTIF-2026-009', subject: 'Agent Recall – Digital Recovery Division', message: 'Dear {Collection_Agent},\n\nYou are recalled for a priority briefing regarding the Digital Recovery Division.\n\nPlease report to {Branch} by {Due_Date}.\n\nRegards,\n{Supervisor_Name}', sentOn: '2026-06-27 15:30', recipients: 30, template: 'Field Visit Assignment', priority: 'Normal', viewed: 22, acknowledged: 18, status: 'Sent', acknowledementRequired: false, channel: 'SMS' },
  { id: 'NOTIF-2026-010', subject: 'Monthly Performance Alert – Supervisors', message: 'Dear {Supervisor_Name},\n\nYour monthly performance metrics have been updated. Please review your team dashboard immediately.\n\nPending Outstanding: {Outstanding_Amount} across your portfolio.\n\nBest regards,\nManagement', sentOn: '2026-06-26 09:00', recipients: 5, template: 'Custom', priority: 'High', viewed: 5, acknowledged: 4, status: 'Sent', acknowledementRequired: true, channel: 'In-App' },
  { id: 'NOTIF-2026-011', subject: 'Weekend Collection Drive – All Teams', message: 'Dear {Customer_Name},\n\nAs part of our weekend collection drive, please note that your outstanding balance of {Outstanding_Amount} (Loan: {Loan_Number}) is due for review.\n\nContact {Collection_Agent} at {Branch} for assistance.\n\nThank you,\n{Supervisor_Name}', sentOn: '2026-06-25 08:00', recipients: 145, template: 'Collection Review', priority: 'High', viewed: 120, acknowledged: 98, status: 'Sent', acknowledementRequired: false, channel: 'In-App' },
  { id: 'NOTIF-2026-012', subject: 'System Maintenance Notice – All Staff', message: 'Dear Team,\n\nThe Collections Management System will undergo scheduled maintenance from 11 PM to 2 AM on July 6, 2026.\n\nPlease complete all pending tasks before the maintenance window.', sentOn: '—', recipients: 0, template: 'Custom', priority: 'Normal', viewed: 0, acknowledged: 0, status: 'Draft', acknowledementRequired: false, channel: 'In-App' },
  { id: 'NOTIF-2026-013', subject: 'PTP Reminder – Premium Tier Accounts', message: 'Dear {Customer_Name},\n\nThis is a reminder for your promised payment of {Outstanding_Amount} due on {PTP_Date}.\n\nLoan Number: {Loan_Number} | Branch: {Branch}\n\nContact {Collection_Agent} if you need assistance.\n\nRegards,\n{Supervisor_Name}', sentOn: '2026-07-04 10:00', recipients: 25, template: 'Payment Reminder', priority: 'High', viewed: 0, acknowledged: 0, status: 'Scheduled', acknowledementRequired: true, channel: 'In-App' },
  { id: 'NOTIF-2026-014', subject: 'Branch KPI Update – Q2 Final Report', message: 'Hi {Supervisor_Name},\n\nThe Q2 Final KPI report for {Branch} is now available. Please review and submit your acknowledgement by {Due_Date}.\n\nOutstanding Portfolio: {Outstanding_Amount}\n\nBest regards,\nManagement', sentOn: '2026-06-30 17:00', recipients: 15, template: 'Portfolio Update', priority: 'Normal', viewed: 14, acknowledged: 13, status: 'Sent', acknowledementRequired: true, channel: 'In-App' },
  { id: 'NOTIF-2026-015', subject: 'Emergency Alert – System Outage Recovery', message: 'URGENT: The collections system experienced an unplanned outage. Recovery is underway. Please standby and do not log any transactions until further notice.\n\nETA for restoration: 2 hours.', sentOn: '2026-06-29 22:00', recipients: 200, template: 'Custom', priority: 'High', viewed: 0, acknowledged: 0, status: 'Failed', acknowledementRequired: true, channel: 'In-App' },
];

const PAGE_SIZE = 10;

const STATUS_CONFIG: Record<string, { label: string; bg: string; color: string }> = {
  Sent: { label: 'Sent', bg: '#DCFCE7', color: '#16A34A' },
  Draft: { label: 'Draft', bg: '#F3F4F6', color: '#6B7280' },
  Scheduled: { label: 'Scheduled', bg: '#EFF6FF', color: '#2563EB' },
  Failed: { label: 'Failed', bg: '#FEF2F2', color: '#DC2626' },
};

function StatusBadge({ status }: { status: string }) {
  const cfg = STATUS_CONFIG[status] ?? STATUS_CONFIG.Draft;
  return (
    <span
      className="px-2 py-0.5 rounded-full text-xs font-medium"
      style={{ backgroundColor: cfg.bg, color: cfg.color }}
    >
      {cfg.label}
    </span>
  );
}

function PriorityBadge({ priority }: { priority: string }) {
  if (priority === 'High') {
    return (
      <span className="px-2 py-0.5 rounded-full text-xs font-medium" style={{ backgroundColor: '#FEF3C7', color: '#D97706' }}>
        High
      </span>
    );
  }
  return (
    <span className="px-2 py-0.5 rounded-full text-xs font-medium" style={{ backgroundColor: '#F3F4F6', color: '#6B7280' }}>
      Normal
    </span>
  );
}

function MiniProgress({ value, total }: { value: number; total: number }) {
  if (total === 0) return <span className="text-sm" style={{ color: '#BBBBBB' }}>—</span>;
  const pct = Math.round((value / total) * 100);
  const color = pct >= 80 ? '#16A34A' : pct >= 50 ? '#2563EB' : '#D97706';
  return (
    <div className="space-y-1 min-w-[80px]">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium" style={{ color: '#111111' }}>{value.toLocaleString()}</span>
        <span className="text-xs" style={{ color }}>{pct}%</span>
      </div>
      <div className="h-1.5 rounded-full" style={{ backgroundColor: '#E5E7EB' }}>
        <div className="h-1.5 rounded-full" style={{ width: `${pct}%`, backgroundColor: color }} />
      </div>
    </div>
  );
}

function getTeamsLevelsCount(notif: NotificationRecord) {
  return notif.recipients > 0 ? Math.max(1, Math.ceil(notif.recipients / 25)) : 0;
}

interface NotificationDashboardProps {
  onNewNotification: () => void;
  onSelectNotification: (id: string) => void;
  additionalDraftsSaved?: number;
}

export function NotificationDashboard({ onNewNotification, onSelectNotification, additionalDraftsSaved = 0 }: NotificationDashboardProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [page, setPage] = useState(1);
  const [refreshKey, setRefreshKey] = useState(0);
  const [selectedBulkIds, setSelectedBulkIds] = useState<string[]>([]);
  const [selectedNotificationId, setSelectedNotificationId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    return NOTIFICATIONS.filter((n) => {
      const matchSearch =
        n.subject.toLowerCase().includes(search.toLowerCase()) ||
        n.id.toLowerCase().includes(search.toLowerCase()) ||
        n.template.toLowerCase().includes(search.toLowerCase());
      const matchStatus = statusFilter === 'All' || n.status === statusFilter;
      const matchPriority = priorityFilter === 'All' || n.priority === priorityFilter;
      return matchSearch && matchStatus && matchPriority;
    });
  }, [search, statusFilter, priorityFilter, refreshKey]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
  const bulkItems = NOTIFICATIONS.filter((n) => selectedBulkIds.includes(n.id));
  const bulkEligible = (notif: NotificationRecord) => notif.status === 'Draft' || notif.status === 'Scheduled';
  const toggleBulkSelection = (id: string) => {
    setSelectedBulkIds((ids) => ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id]);
  };
  const handleBulkAction = (action: 'delete' | 'duplicate' | 'reschedule') => {
    if (bulkItems.length === 0) return;
    if (!window.confirm(`${action === 'delete' ? 'Delete' : action === 'duplicate' ? 'Duplicate' : 'Reschedule'} ${bulkItems.length} selected notification${bulkItems.length > 1 ? 's' : ''}?`)) return;
    setSelectedBulkIds([]);
    setRefreshKey((key) => key + 1);
    toast.success(`${bulkItems.length} notification${bulkItems.length > 1 ? 's' : ''} ${action === 'delete' ? 'deleted' : action === 'duplicate' ? 'duplicated' : 'marked for reschedule'}`);
  };

  // Stats
  const sent = NOTIFICATIONS.filter((n) => n.status === 'Sent').length;
  const scheduled = NOTIFICATIONS.filter((n) => n.status === 'Scheduled').length;
  const failed = NOTIFICATIONS.filter((n) => n.status === 'Failed').length;
  const draftsSaved = NOTIFICATIONS.filter((n) => n.status === 'Draft').length + additionalDraftsSaved;
  const totalTeamsLevelsReached = NOTIFICATIONS.filter((n) => n.status === 'Sent').reduce((s, n) => s + getTeamsLevelsCount(n), 0);

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#F8F9FB' }}>
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-7">

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-7">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Bell className="h-5 w-5" style={{ color: '#2563EB' }} />
              <h1 className="text-2xl font-bold" style={{ color: '#111111' }}>Notification Dashboard</h1>
            </div>
            <p className="text-sm" style={{ color: '#666666' }}>
              View and track all notifications sent to users.
            </p>
          </div>
          <Button
            onClick={onNewNotification}
            className="flex items-center gap-2"
            style={{ backgroundColor: '#2563EB', color: 'white' }}
          >
            <Plus className="h-4 w-4" />
            New Notification
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4 mb-7">
          {[
            { label: 'Total Notifications', value: NOTIFICATIONS.length, icon: <FileText className="h-4 w-4" />, color: '#2563EB', bg: '#EFF6FF' },
            { label: 'Sent', value: sent, icon: <Send className="h-4 w-4" />, color: '#16A34A', bg: '#DCFCE7' },
            { label: 'Scheduled', value: scheduled, icon: <Clock className="h-4 w-4" />, color: '#2563EB', bg: '#EFF6FF' },
            { label: 'Drafts Saved', value: draftsSaved, icon: <AlertCircle className="h-4 w-4" />, color: '#6B7280', bg: '#F3F4F6' },
            { label: 'No. of Teams / Levels Reached', value: totalTeamsLevelsReached.toLocaleString(), icon: <Layers className="h-4 w-4" />, color: '#111111', bg: '#F3F4F6' },
          ].map((stat, i) => (
            <div
              key={i}
              className="bg-white rounded-[10px] border p-5 flex items-center gap-4"
              style={{ borderColor: '#E5E7EB', boxShadow: '0 4px 14px rgba(17,24,39,0.05)' }}
            >
              <div
                className="w-9 h-9 rounded-[8px] flex items-center justify-center flex-shrink-0"
                style={{ backgroundColor: stat.bg, color: stat.color }}
              >
                {stat.icon}
              </div>
              <div className="min-w-0">
                <div className="text-2xl font-bold leading-tight" style={{ color: '#111111' }}>{stat.value}</div>
                <div className="text-xs mt-1" style={{ color: '#666666' }}>{stat.label}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div
          className="bg-white rounded-[10px] border p-3 mb-4 flex flex-wrap items-center gap-3"
          style={{ borderColor: '#E5E7EB', boxShadow: '0 4px 14px rgba(17,24,39,0.04)' }}
        >
          {/* Search */}
          <div className="relative flex-1 min-w-[240px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4" style={{ color: '#666666' }} />
            <Input
              placeholder="Search notifications..."
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              className="pl-9 h-9 text-sm"
              style={{ borderColor: '#E5E7EB' }}
            />
          </div>

          {/* Status filter */}
          <div className="relative">
            <select
              value={statusFilter}
              onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
              className="appearance-none pl-3 pr-8 py-2 text-sm border rounded-[8px] outline-none cursor-pointer h-9"
              style={{ borderColor: '#E5E7EB', color: '#111111', backgroundColor: 'white' }}
            >
              <option value="All">All Status</option>
              <option value="Sent">Sent</option>
              <option value="Draft">Draft</option>
              <option value="Scheduled">Scheduled</option>
              <option value="Failed">Failed</option>
            </select>
            <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 pointer-events-none" style={{ color: '#666666' }} />
          </div>

          {/* Priority filter */}
          <div className="relative">
            <select
              value={priorityFilter}
              onChange={(e) => { setPriorityFilter(e.target.value); setPage(1); }}
              className="appearance-none pl-3 pr-8 py-2 text-sm border rounded-[8px] outline-none cursor-pointer h-9"
              style={{ borderColor: '#E5E7EB', color: '#111111', backgroundColor: 'white' }}
            >
              <option value="All">All Priority</option>
              <option value="High">High</option>
              <option value="Normal">Normal</option>
            </select>
            <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 pointer-events-none" style={{ color: '#666666' }} />
          </div>

          <div className="flex-1" />

          {selectedBulkIds.length > 0 && (
            <div className="flex items-center gap-1">
              <button
                onClick={() => handleBulkAction('delete')}
                className="flex items-center gap-1 px-2.5 py-2 text-xs border rounded-[8px] hover:bg-red-50 transition-colors h-9"
                style={{ borderColor: '#FECACA', color: '#DC2626' }}
                title="Delete selected drafts or schedules"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete
              </button>
              <button
                onClick={() => handleBulkAction('duplicate')}
                className="flex items-center gap-1 px-2.5 py-2 text-xs border rounded-[8px] hover:bg-gray-50 transition-colors h-9"
                style={{ borderColor: '#E5E7EB', color: '#666666' }}
                title="Duplicate selected drafts or schedules"
              >
                <Copy className="h-3.5 w-3.5" />
                Duplicate
              </button>
              <button
                onClick={() => handleBulkAction('reschedule')}
                className="flex items-center gap-1 px-2.5 py-2 text-xs border rounded-[8px] hover:bg-blue-50 transition-colors h-9"
                style={{ borderColor: '#BFDBFE', color: '#2563EB' }}
                title="Reschedule selected scheduled notifications"
              >
                <CalendarClock className="h-3.5 w-3.5" />
                Reschedule
              </button>
            </div>
          )}

          {/* Refresh */}
          <button
            onClick={() => setRefreshKey((k) => k + 1)}
            className="flex items-center gap-2 px-3 py-2 text-sm border rounded-[8px] hover:bg-gray-50 transition-colors h-9"
            style={{ borderColor: '#E5E7EB', color: '#666666' }}
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh
          </button>

          <div className="text-xs" style={{ color: '#999999' }}>
            {filtered.length} result{filtered.length !== 1 ? 's' : ''}
          </div>
        </div>

        {/* Table */}
        <div
          className="bg-white rounded-[10px] border overflow-hidden"
          style={{ borderColor: '#E5E7EB', boxShadow: '0 4px 14px rgba(17,24,39,0.05)' }}
        >
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr style={{ borderBottom: '1px solid #E5E7EB', backgroundColor: '#F9FAFB' }}>
                  {[
                    { label: '', w: '44px' },
                    { label: 'Serial No.', w: '140px' },
                    { label: 'Subject', w: 'auto' },
                    { label: 'Sent On', w: '140px' },
                    { label: 'Teams / Levels', w: '110px' },
                    { label: 'Priority', w: '80px' },
                    { label: 'Notification Type', w: '140px' },
                    { label: 'Pending Response', w: '130px' },
                    { label: 'Status', w: '90px' },
                  ].map((col) => (
                    <th
                      key={col.label}
                      className="px-4 py-3 text-left text-xs font-semibold"
                      style={{ color: '#666666', minWidth: col.w, width: col.w !== 'auto' ? col.w : undefined }}
                    >
                      {col.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {pageItems.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="px-4 py-12 text-center text-sm" style={{ color: '#666666' }}>
                      No notifications found matching your filters.
                    </td>
                  </tr>
                ) : (
                  pageItems.map((notif, idx) => (
                    <tr
                      key={notif.id}
                      onClick={() => {
                        setSelectedNotificationId(notif.id);
                        onSelectNotification(notif.id);
                      }}
                      className="cursor-pointer transition-colors"
                      style={{
                        borderBottom: '1px solid #E5E7EB',
                        backgroundColor: selectedNotificationId === notif.id ? '#EFF6FF' : 'white',
                      }}
                      onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#F8FAFF')}
                      onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = selectedNotificationId === notif.id ? '#EFF6FF' : 'white')}
                    >
                      <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                        {bulkEligible(notif) ? (
                          <input
                            type="checkbox"
                            checked={selectedBulkIds.includes(notif.id)}
                            onChange={() => toggleBulkSelection(notif.id)}
                            className="rounded accent-blue-600"
                            title="Select for bulk actions"
                          />
                        ) : (
                          <span className="text-xs" style={{ color: '#BBBBBB' }}>—</span>
                        )}
                      </td>
                      <td className="px-4 py-4">
                        <span className="text-xs font-mono font-medium" style={{ color: '#2563EB' }}>
                          {notif.id}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <div className="text-sm font-medium" style={{ color: '#111111', maxWidth: '280px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {notif.subject}
                        </div>
                        <div className="text-xs mt-1" style={{ color: '#666666' }}>
                          {notif.template}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className="text-sm" style={{ color: notif.sentOn === '—' ? '#BBBBBB' : '#111111' }}>
                          {notif.sentOn}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className="text-sm font-medium" style={{ color: notif.recipients > 0 ? '#111111' : '#BBBBBB' }}>
                          {getTeamsLevelsCount(notif) > 0 ? getTeamsLevelsCount(notif).toLocaleString() : '—'}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <PriorityBadge priority={notif.priority} />
                      </td>
                      <td className="px-4 py-3">
                        <span className="text-xs px-2 py-0.5 rounded" style={{ backgroundColor: '#F3F4F6', color: '#666666' }}>
                          {notif.channel}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className="text-sm font-medium" style={{ color: Math.max(0, notif.recipients - notif.acknowledged) > 0 ? '#DC2626' : '#16A34A' }}>
                          {notif.recipients > 0 ? Math.max(0, notif.recipients - notif.acknowledged).toLocaleString() : '—'}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={notif.status} />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div
            className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 px-4 py-3 border-t"
            style={{ borderColor: '#E5E7EB', backgroundColor: '#FAFAFA' }}
          >
            <span className="text-xs" style={{ color: '#666666' }}>
              Showing {Math.min((safePage - 1) * PAGE_SIZE + 1, filtered.length)}–{Math.min(safePage * PAGE_SIZE, filtered.length)} of {filtered.length} notifications
            </span>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={safePage === 1}
                className="flex items-center gap-1 px-3 py-1.5 text-xs border rounded-[6px] disabled:opacity-40 hover:bg-gray-100 transition-colors"
                style={{ borderColor: '#E5E7EB', color: '#111111' }}
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                Previous
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  onClick={() => setPage(p)}
                  className="w-8 h-8 text-xs rounded-[6px] border transition-colors"
                  style={{
                    borderColor: p === safePage ? '#2563EB' : '#E5E7EB',
                    backgroundColor: p === safePage ? '#2563EB' : 'white',
                    color: p === safePage ? 'white' : '#111111',
                    fontWeight: p === safePage ? '600' : '400',
                  }}
                >
                  {p}
                </button>
              ))}
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={safePage === totalPages}
                className="flex items-center gap-1 px-3 py-1.5 text-xs border rounded-[6px] disabled:opacity-40 hover:bg-gray-100 transition-colors"
                style={{ borderColor: '#E5E7EB', color: '#111111' }}
              >
                Next
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
