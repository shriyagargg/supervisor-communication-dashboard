import { useState, useMemo } from 'react';
import {
  ArrowLeft, Copy, Bell, Flag, CheckCircle, Search,
  ChevronLeft, ChevronRight, Users, Eye, Check,
} from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { NOTIFICATIONS, NotificationRecord } from './notification-dashboard';

// ─── Recipient mock data ───────────────────────────────────────────────────
interface Recipient {
  userId: string;
  userName: string;
  level: string;
  viewed: boolean;
  acknowledged: boolean;
  viewedTime: string;
  acknowledgedTime: string;
}

function generateRecipients(notif: NotificationRecord): Recipient[] {
  const names = [
    'Rahul Sharma', 'Ananya Singh', 'Priya Verma', 'Amit Kumar', 'Neha Gupta',
    'Vikram Patel', 'Divya Nair', 'Arjun Mehta', 'Kavita Reddy', 'Suresh Iyer',
    'Meera Krishnan', 'Tarun Bose', 'Sneha Pillai', 'Karan Malhotra', 'Isha Soni',
    'Rajesh Verma', 'Nisha Kapoor', 'Vivek Sharma', 'Preeti Yadav', 'Anil Bajaj',
    'Swati Dixit', 'Rohit Chandra', 'Anjali Seth', 'Harish Menon', 'Puja Dutta',
  ];
  const levels = ['Level 1', 'Level 2', 'Level 3', 'Level 4', 'Level 5'];
  const times = ['09:18 AM', '09:22 AM', '09:30 AM', '09:45 AM', '10:02 AM', '10:15 AM', '10:31 AM', '11:04 AM', '11:22 AM', '11:48 AM'];
  const ackTimes = ['09:25 AM', '09:35 AM', '09:48 AM', '10:01 AM', '10:18 AM', '10:42 AM', '11:12 AM', '11:35 AM', '11:55 AM', '12:10 PM'];

  const count = Math.min(notif.recipients, names.length);
  return Array.from({ length: count }, (_, i) => {
    const viewed = i < notif.viewed;
    const acknowledged = i < notif.acknowledged;
    return {
      userId: `USR-${String(i + 1).padStart(3, '0')}`,
      userName: names[i] ?? `User ${i + 1}`,
      level: levels[i % levels.length],
      viewed,
      acknowledged,
      viewedTime: viewed ? times[i % times.length] : '—',
      acknowledgedTime: acknowledged ? ackTimes[i % ackTimes.length] : '—',
    };
  });
}

// ─── Sub-components ────────────────────────────────────────────────────────
function DeliveryCard({
  label,
  value,
  sub,
  color,
  bg,
  icon,
}: {
  label: string;
  value: number | string;
  sub?: string;
  color: string;
  bg: string;
  icon: React.ReactNode;
}) {
  return (
    <div
      className="rounded-[10px] border p-4"
      style={{ borderColor: '#E5E7EB', backgroundColor: 'white', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}
    >
      <div className="flex items-center gap-2 mb-2">
        <div className="w-7 h-7 rounded-[6px] flex items-center justify-center" style={{ backgroundColor: bg, color }}>
          {icon}
        </div>
        <span className="text-xs" style={{ color: '#666666' }}>{label}</span>
      </div>
      <div className="text-2xl font-bold" style={{ color: '#111111' }}>
        {typeof value === 'number' ? value.toLocaleString() : value}
      </div>
      {sub && <div className="text-xs mt-0.5" style={{ color }}>{sub}</div>}
    </div>
  );
}

function ProgressMetric({ label, value, total, color }: { label: string; value: number; total: number; color: string }) {
  const pct = total > 0 ? Math.round((value / total) * 100) : 0;
  return (
    <div
      className="rounded-[10px] border p-4"
      style={{ borderColor: '#E5E7EB', backgroundColor: 'white', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}
    >
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs" style={{ color: '#666666' }}>{label}</span>
        <span className="text-sm font-bold" style={{ color }}>{pct}%</span>
      </div>
      <div className="text-2xl font-bold mb-2" style={{ color: '#111111' }}>{value.toLocaleString()}</div>
      <div className="h-2 rounded-full" style={{ backgroundColor: '#E5E7EB' }}>
        <div
          className="h-2 rounded-full transition-all duration-700"
          style={{ width: `${pct}%`, backgroundColor: color }}
        />
      </div>
      <div className="text-xs mt-1.5" style={{ color: '#999999' }}>of {total.toLocaleString()} delivered</div>
    </div>
  );
}

// ─── Main Component ────────────────────────────────────────────────────────
interface NotificationDetailsProps {
  notificationId: string;
  onBack: () => void;
  onDuplicate: () => void;
}

const PAGE_SIZE = 10;

const STATUS_CONFIG: Record<string, { bg: string; color: string }> = {
  Sent: { bg: '#DCFCE7', color: '#16A34A' },
  Draft: { bg: '#F3F4F6', color: '#6B7280' },
  Scheduled: { bg: '#EFF6FF', color: '#2563EB' },
  Failed: { bg: '#FEF2F2', color: '#DC2626' },
};

function getTeamsLevelsCount(notif: NotificationRecord) {
  return notif.recipients > 0 ? Math.max(1, Math.ceil(notif.recipients / 25)) : 0;
}

export function NotificationDetails({ notificationId, onBack, onDuplicate }: NotificationDetailsProps) {
  const notif = NOTIFICATIONS.find((n) => n.id === notificationId) ?? NOTIFICATIONS[0];
  const allRecipients = useMemo(() => generateRecipients(notif), [notif.id]);

  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const filteredRecipients = allRecipients.filter(
    (r) =>
      r.userName.toLowerCase().includes(search.toLowerCase()) ||
      r.userId.toLowerCase().includes(search.toLowerCase()) ||
      r.level.toLowerCase().includes(search.toLowerCase())
  );
  const totalPages = Math.max(1, Math.ceil(filteredRecipients.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageRecipients = filteredRecipients.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const statusCfg = STATUS_CONFIG[notif.status] ?? STATUS_CONFIG.Draft;
  const viewedPct = notif.recipients > 0 ? Math.round((notif.viewed / notif.recipients) * 100) : 0;

  return (
    <div className="min-h-screen pb-24" style={{ backgroundColor: '#F8F9FB' }}>
      <div className="max-w-[1440px] mx-auto px-8 py-6">

        {/* Top nav */}
        <div className="flex items-center justify-between mb-6">
          <button
            onClick={onBack}
            className="flex items-center gap-2 text-sm hover:underline"
            style={{ color: '#2563EB' }}
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Dashboard
          </button>
          <Button
            onClick={onDuplicate}
            variant="outline"
            size="sm"
            className="flex items-center gap-2"
            style={{ borderColor: '#E5E7EB', color: '#111111' }}
          >
            <Copy className="h-4 w-4" />
            Duplicate Notification
          </Button>
        </div>

        {/* Notification Header */}
        <div
          className="bg-white rounded-[10px] border p-5 mb-5"
          style={{ borderColor: '#E5E7EB', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}
        >
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-2 flex-wrap">
                <span
                  className="text-xs font-mono font-medium px-2 py-0.5 rounded"
                  style={{ backgroundColor: '#EFF6FF', color: '#2563EB' }}
                >
                  {notif.id}
                </span>
                <span
                  className="text-xs font-medium px-2 py-0.5 rounded-full"
                  style={{ backgroundColor: statusCfg.bg, color: statusCfg.color }}
                >
                  {notif.status}
                </span>
                {notif.priority === 'High' && (
                  <span className="text-xs font-medium px-2 py-0.5 rounded-full" style={{ backgroundColor: '#FEF3C7', color: '#D97706' }}>
                    High Priority
                  </span>
                )}
              </div>
              <h2 className="text-lg font-bold mb-1" style={{ color: '#111111' }}>{notif.subject}</h2>
              <p className="text-sm" style={{ color: '#666666' }}>
                {notif.sentOn !== '—' ? `Sent on ${notif.sentOn}` : 'Not sent yet'}
              </p>
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
              <Bell className="h-4 w-4" style={{ color: '#2563EB' }} />
              <span className="text-sm" style={{ color: '#666666' }}>{notif.channel}</span>
            </div>
          </div>
        </div>

        {/* Details + Message (2 columns) */}
        <div className="grid grid-cols-12 gap-5 mb-5">
          {/* Left: Notification Details */}
          <div
            className="col-span-4 bg-white rounded-[10px] border p-5"
            style={{ borderColor: '#E5E7EB', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}
          >
            <h3 className="text-sm font-semibold mb-4" style={{ color: '#111111' }}>Notification Details</h3>
            <div className="space-y-3">
              {[
                { label: 'Serial No.', value: notif.id },
                { label: 'Template Used', value: notif.template },
                { label: 'Sent Date & Time', value: notif.sentOn !== '—' ? notif.sentOn : 'Not sent' },
                { label: 'Teams / Levels', value: getTeamsLevelsCount(notif) > 0 ? getTeamsLevelsCount(notif).toLocaleString() : '—' },
                { label: 'Notification Type', value: notif.channel },
              ].map((item) => (
                <div key={item.label} className="flex items-start justify-between gap-3">
                  <span className="text-xs flex-shrink-0" style={{ color: '#666666' }}>{item.label}</span>
                  <span className="text-xs font-medium text-right" style={{ color: '#111111' }}>{item.value}</span>
                </div>
              ))}
              <div className="flex items-center justify-between">
                <span className="text-xs" style={{ color: '#666666' }}>Priority</span>
                <div className="flex items-center gap-1">
                  <Flag className="h-3 w-3" style={{ color: notif.priority === 'High' ? '#D97706' : '#CCCCCC' }} />
                  <span className="text-xs font-medium" style={{ color: notif.priority === 'High' ? '#D97706' : '#666666' }}>
                    {notif.priority}
                  </span>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs" style={{ color: '#666666' }}>Acknowledgement Required</span>
                <div className="flex items-center gap-1">
                  <CheckCircle className="h-3 w-3" style={{ color: notif.acknowledementRequired ? '#2563EB' : '#CCCCCC' }} />
                  <span className="text-xs font-medium" style={{ color: notif.acknowledementRequired ? '#2563EB' : '#666666' }}>
                    {notif.acknowledementRequired ? 'Yes' : 'No'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Message Preview */}
          <div
            className="col-span-8 bg-white rounded-[10px] border p-5"
            style={{ borderColor: '#E5E7EB', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}
          >
            <h3 className="text-sm font-semibold mb-4" style={{ color: '#111111' }}>Message</h3>
            {/* In-app notification preview */}
            <div className="rounded-[10px] border overflow-hidden" style={{ borderColor: '#E5E7EB' }}>
              {notif.priority === 'High' && (
                <div className="px-4 py-1.5 text-xs font-semibold" style={{ backgroundColor: '#FEF3C7', color: '#D97706' }}>
                  🚩 High Priority Message
                </div>
              )}
              <div className="flex items-center gap-3 px-4 py-3 border-b" style={{ borderColor: '#E5E7EB', backgroundColor: '#F9FAFB' }}>
                <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold text-white flex-shrink-0" style={{ backgroundColor: '#2563EB' }}>S</div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-semibold" style={{ color: '#111111' }}>Supervisor Message</div>
                  <div className="text-xs" style={{ color: '#666666' }}>Collections Portal · {notif.sentOn !== '—' ? notif.sentOn : 'Draft'}</div>
                </div>
                <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: '#2563EB' }} />
              </div>
              <div className="px-4 py-4">
                <p className="text-sm leading-relaxed whitespace-pre-wrap" style={{ color: '#374151', maxHeight: '160px', overflow: 'hidden' }}>
                  {notif.message}
                </p>
              </div>
              {notif.acknowledementRequired && (
                <div className="px-4 py-2 border-t text-xs" style={{ borderColor: '#E5E7EB', backgroundColor: '#EFF6FF', color: '#2563EB' }}>
                  ✓ Acknowledgement required — recipient must confirm receipt
                </div>
              )}
              <div className="flex gap-2 px-4 pb-3 pt-2">
                <button className="flex-1 py-1.5 text-xs font-medium rounded-lg text-white" style={{ backgroundColor: '#2563EB' }}>View Details</button>
                {notif.acknowledementRequired && (
                  <button className="flex-1 py-1.5 text-xs font-medium rounded-lg border" style={{ borderColor: '#2563EB', color: '#2563EB' }}>Acknowledge</button>
                )}
                <button className="px-3 py-1.5 text-xs font-medium rounded-lg border" style={{ borderColor: '#E5E7EB', color: '#666666' }}>Dismiss</button>
              </div>
            </div>
          </div>
        </div>

        {/* Delivery Summary */}
        <div className="mb-5">
          <h3 className="text-sm font-semibold mb-3" style={{ color: '#111111' }}>Delivery Summary</h3>
          <div className="grid grid-cols-6 gap-4">
            <DeliveryCard
              label="Recipients Selected"
              value={notif.recipients}
              color="#111111"
              bg="#F3F4F6"
              icon={<Users className="h-3.5 w-3.5" />}
            />
            <DeliveryCard
              label="Delivered"
              value={notif.status === 'Sent' ? notif.recipients : 0}
              sub={notif.status === 'Sent' ? '100%' : notif.status}
              color="#16A34A"
              bg="#DCFCE7"
              icon={<Bell className="h-3.5 w-3.5" />}
            />
            <ProgressMetric label="Viewed" value={notif.viewed} total={notif.recipients} color="#2563EB" />
            <ProgressMetric label="Responded" value={notif.acknowledged} total={notif.recipients} color="#16A34A" />
            <DeliveryCard
              label="Pending View"
              value={Math.max(0, notif.recipients - notif.viewed)}
              color={notif.recipients - notif.viewed > 0 ? '#D97706' : '#16A34A'}
              bg={notif.recipients - notif.viewed > 0 ? '#FEF3C7' : '#DCFCE7'}
              icon={<Eye className="h-3.5 w-3.5" />}
            />
            <DeliveryCard
              label="Pending Response"
              value={Math.max(0, notif.recipients - notif.acknowledged)}
              color={notif.recipients - notif.acknowledged > 0 ? '#DC2626' : '#16A34A'}
              bg={notif.recipients - notif.acknowledged > 0 ? '#FEF2F2' : '#DCFCE7'}
              icon={<CheckCircle className="h-3.5 w-3.5" />}
            />
          </div>
        </div>

        {/* Recipient List */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold" style={{ color: '#111111' }}>
              Recipient List
              <span className="ml-2 text-xs font-normal" style={{ color: '#666666' }}>
                ({allRecipients.length} recipients)
              </span>
            </h3>
            <div className="relative w-60">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4" style={{ color: '#666666' }} />
              <Input
                placeholder="Search recipients..."
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                className="pl-9 h-8 text-sm"
                style={{ borderColor: '#E5E7EB' }}
              />
            </div>
          </div>

          <div
            className="bg-white rounded-[10px] border overflow-hidden"
            style={{ borderColor: '#E5E7EB', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}
          >
            <table className="w-full">
              <thead>
                <tr style={{ borderBottom: '1px solid #E5E7EB', backgroundColor: '#F9FAFB' }}>
                  {['User ID', 'User Name', 'Level', 'Viewed', 'Pending Response', 'Viewed Time', 'Response Time'].map((col) => (
                    <th key={col} className="px-4 py-3 text-left text-xs font-semibold" style={{ color: '#666666' }}>
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {pageRecipients.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-8 text-center text-sm" style={{ color: '#666666' }}>
                      {notif.recipients === 0 ? 'No recipients — notification not yet sent.' : 'No results found.'}
                    </td>
                  </tr>
                ) : (
                  pageRecipients.map((r) => (
                    <tr
                      key={r.userId}
                      style={{ borderBottom: '1px solid #E5E7EB' }}
                      onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#F8FAFF')}
                      onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'white')}
                    >
                      <td className="px-4 py-3">
                        <span className="text-xs font-mono" style={{ color: '#666666' }}>{r.userId}</span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0" style={{ backgroundColor: '#2563EB' }}>
                            {r.userName.charAt(0)}
                          </div>
                          <span className="text-sm font-medium" style={{ color: '#111111' }}>{r.userName}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className="text-xs px-2 py-0.5 rounded" style={{ backgroundColor: '#EFF6FF', color: '#2563EB' }}>
                          {r.level}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        {r.viewed ? (
                          <span className="flex items-center gap-1 text-xs font-medium" style={{ color: '#16A34A' }}>
                            <Check className="h-3 w-3" /> Yes
                          </span>
                        ) : (
                          <span className="text-xs" style={{ color: '#D97706' }}>Pending</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        {r.acknowledged ? (
                          <span className="flex items-center gap-1 text-xs font-medium" style={{ color: '#16A34A' }}>
                            <Check className="h-3 w-3" /> Yes
                          </span>
                        ) : (
                          <span className="text-xs" style={{ color: notif.acknowledementRequired ? '#DC2626' : '#999999' }}>
                            {notif.acknowledementRequired ? 'Pending' : 'N/A'}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <span className="text-sm" style={{ color: r.viewedTime !== '—' ? '#111111' : '#BBBBBB' }}>
                          {r.viewedTime}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className="text-sm" style={{ color: r.acknowledgedTime !== '—' ? '#111111' : '#BBBBBB' }}>
                          {r.acknowledgedTime}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>

            {/* Recipient Pagination */}
            {totalPages > 1 && (
              <div
                className="flex items-center justify-between px-4 py-3 border-t"
                style={{ borderColor: '#E5E7EB', backgroundColor: '#FAFAFA' }}
              >
                <span className="text-xs" style={{ color: '#666666' }}>
                  Page {safePage} of {totalPages} · {filteredRecipients.length} recipients
                </span>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={safePage === 1}
                    className="flex items-center gap-1 px-3 py-1.5 text-xs border rounded-[6px] disabled:opacity-40 hover:bg-gray-100"
                    style={{ borderColor: '#E5E7EB', color: '#111111' }}
                  >
                    <ChevronLeft className="h-3.5 w-3.5" /> Previous
                  </button>
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                    <button
                      key={p}
                      onClick={() => setPage(p)}
                      className="w-8 h-8 text-xs rounded-[6px] border"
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
                    className="flex items-center gap-1 px-3 py-1.5 text-xs border rounded-[6px] disabled:opacity-40 hover:bg-gray-100"
                    style={{ borderColor: '#E5E7EB', color: '#111111' }}
                  >
                    Next <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Action Bar */}
      <div
        className="fixed bottom-0 left-0 right-0 border-t px-8 py-3 flex items-center justify-between z-30"
        style={{ backgroundColor: 'white', borderColor: '#E5E7EB', boxShadow: '0 -2px 12px rgba(0,0,0,0.06)' }}
      >
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-sm border rounded-[8px] px-4 py-2 hover:bg-gray-50 transition-colors"
          style={{ borderColor: '#E5E7EB', color: '#111111' }}
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Dashboard
        </button>
        <Button
          onClick={onDuplicate}
          className="flex items-center gap-2"
          style={{ backgroundColor: '#2563EB', color: 'white' }}
        >
          <Copy className="h-4 w-4" />
          Duplicate Notification
        </Button>
      </div>
    </div>
  );
}
