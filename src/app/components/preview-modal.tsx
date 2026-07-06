import { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Search } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { ChannelContents, EmailFields, MergeField } from './message-editor';
import { PersonalizedRow } from './personalize-modal';

interface PreviewModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  contents: ChannelContents;
  mergeFields: MergeField[];
  channels: string[];
  emailFields?: EmailFields;
  personalizeRows: PersonalizedRow[];
}

export function PreviewModal({
  open,
  onOpenChange,
  contents,
  mergeFields,
  channels,
  emailFields,
  personalizeRows,
}: PreviewModalProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [activeChannel, setActiveChannel] = useState<string>(() => {
    if (channels.includes('email')) return 'email';
    if (channels.includes('in-app')) return 'in-app';
    return 'sms';
  });
  const [search, setSearch] = useState('');
  const visibleChannels = useMemo(
    () => (channels.length > 0 ? channels : ['email', 'in-app', 'sms']),
    [channels]
  );

  useEffect(() => {
    if (!visibleChannels.includes(activeChannel)) {
      setActiveChannel(visibleChannels[0] ?? 'in-app');
    }
  }, [activeChannel, visibleChannels]);

  const recipients =
    personalizeRows.length > 0
      ? personalizeRows
      : [
          {
            id: 'demo',
            recipientName: 'Rahul Sharma',
            recipientEmail: 'rahul.sharma@company.com',
            data: {
              Customer_Name: 'Rahul Sharma',
              Outstanding_Amount: '₹42,500',
              Due_Date: 'July 15, 2026',
              Branch: 'Mumbai Central',
              Collection_Agent: 'Ananya Singh',
              Supervisor_Name: 'Priya Verma',
              Loan_Number: 'LN-2024-00123',
              PTP_Date: 'July 10, 2026',
              Collection_Status: 'Pending',
            },
          },
        ];

  const filtered = recipients.filter((r) =>
    r.recipientName.toLowerCase().includes(search.toLowerCase())
  );

  const current = filtered[currentIndex] || filtered[0];

  const personalizeContent = (text: string) => {
    if (!current) return text;
    let result = text;
    mergeFields.forEach((field) => {
      const value = current.data[field.id] || field.placeholder;
      result = result.replace(
        new RegExp(field.placeholder.replace(/[{}]/g, '\\$&'), 'g'),
        value
      );
    });
    return result;
  };

  const handlePrev = () => {
    setCurrentIndex((i) => (i > 0 ? i - 1 : filtered.length - 1));
  };

  const handleNext = () => {
    setCurrentIndex((i) => (i < filtered.length - 1 ? i + 1 : 0));
  };

  const getPreviewText = (channel: string) => {
    const content = channel === 'in-app' ? contents.inApp : channel === 'email' ? contents.email : contents.sms;
    return personalizeContent(content || 'No message composed yet.');
  };
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl" style={{ maxHeight: '90vh', display: 'flex', flexDirection: 'column' }}>
        <DialogHeader>
          <DialogTitle style={{ color: '#111111' }}>Preview Message</DialogTitle>
        </DialogHeader>

        {/* Recipient Navigation */}
        <div
          className="flex items-center gap-3 p-3 rounded-[10px] border"
          style={{ borderColor: '#E5E7EB', backgroundColor: '#F9FAFB' }}
        >
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4" style={{ color: '#666666' }} />
            <Input
              placeholder="Search recipient..."
              value={search}
              onChange={(e) => { setSearch(e.target.value); setCurrentIndex(0); }}
              className="pl-9 h-8 text-sm"
              style={{ borderColor: '#E5E7EB' }}
            />
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={handlePrev} className="h-8 w-8 p-0">
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <span className="text-sm whitespace-nowrap" style={{ color: '#666666' }}>
              {filtered.length > 0 ? `${currentIndex + 1} of ${filtered.length}` : '0 of 0'}
            </span>
            <Button variant="outline" size="sm" onClick={handleNext} className="h-8 w-8 p-0">
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {current && (
          <div className="flex-1 overflow-y-auto">
            <Tabs
              value={activeChannel}
              onValueChange={setActiveChannel}
            >
              <TabsList className="w-full">
                {visibleChannels.includes('email') && (
                  <TabsTrigger value="email" className="flex-1">Email</TabsTrigger>
                )}
                {visibleChannels.includes('in-app') && (
                  <TabsTrigger value="in-app" className="flex-1">In-App Notification</TabsTrigger>
                )}
                {visibleChannels.includes('sms') && (
                  <TabsTrigger value="sms" className="flex-1">SMS</TabsTrigger>
                )}
              </TabsList>

              {/* Email Preview */}
              {visibleChannels.includes('email') && (
                <TabsContent value="email" className="mt-4">
                  <div
                    className="border rounded-[10px] overflow-hidden"
                    style={{ borderColor: '#E5E7EB' }}
                  >
                    {/* Email header bar */}
                    <div
                      className="px-4 py-2 text-xs flex items-center gap-4"
                      style={{ backgroundColor: '#2563EB', color: 'white' }}
                    >
                      <span className="font-semibold">Collections Portal</span>
                      <span className="opacity-70">noreply@collectionsportal.com</span>
                    </div>
                    {/* Email meta */}
                    <div className="px-5 py-3 border-b space-y-1.5" style={{ borderColor: '#E5E7EB', backgroundColor: '#FAFAFA' }}>
                      <div className="flex gap-3 text-sm">
                        <span className="w-14 text-right flex-shrink-0" style={{ color: '#666666' }}>From:</span>
                        <span style={{ color: '#111111' }}>Supervisor — Collections Portal &lt;noreply@collectionsportal.com&gt;</span>
                      </div>
                      <div className="flex gap-3 text-sm">
                        <span className="w-14 text-right flex-shrink-0" style={{ color: '#666666' }}>To:</span>
                        <span style={{ color: '#111111' }}>{emailFields?.to || `${current.recipientName} <${current.recipientEmail}>`}</span>
                      </div>
                      {emailFields?.cc && (
                        <div className="flex gap-3 text-sm">
                          <span className="w-14 text-right flex-shrink-0" style={{ color: '#666666' }}>CC:</span>
                          <span style={{ color: '#111111' }}>{emailFields.cc}</span>
                        </div>
                      )}
                      {emailFields?.bcc && (
                        <div className="flex gap-3 text-sm">
                          <span className="w-14 text-right flex-shrink-0" style={{ color: '#666666' }}>BCC:</span>
                          <span style={{ color: '#111111' }}>{emailFields.bcc}</span>
                        </div>
                      )}
                      <div className="flex gap-3 text-sm">
                        <span className="w-14 text-right flex-shrink-0" style={{ color: '#666666' }}>Subject:</span>
                        <span style={{ color: '#111111' }}>{emailFields?.subject || 'Important Message from Supervisor'}</span>
                      </div>
                      <div className="flex gap-3 text-sm">
                        <span className="w-14 text-right flex-shrink-0" style={{ color: '#666666' }}>Date:</span>
                        <span style={{ color: '#111111' }}>
                          {new Date().toLocaleDateString('en-US', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' })}
                        </span>
                      </div>
                    </div>
                    {/* Email body */}
                    <div className="p-5">
                      <div className="whitespace-pre-wrap text-sm leading-relaxed" style={{ color: '#111111' }}>
                        {getPreviewText('email')}
                      </div>
                      <div className="mt-6 pt-4 border-t text-xs" style={{ borderColor: '#E5E7EB', color: '#999999' }}>
                        This message was sent from the Collections Management Portal. Please do not reply to this email.
                      </div>
                    </div>
                  </div>
                </TabsContent>
              )}

              {/* In-App Notification Preview */}
              {visibleChannels.includes('in-app') && (
                <TabsContent value="in-app" className="mt-4">
                  <div className="flex justify-center p-6" style={{ backgroundColor: '#F3F4F6', borderRadius: '10px' }}>
                    <div
                      className="w-full max-w-sm rounded-[12px] shadow-lg overflow-hidden"
                      style={{ backgroundColor: 'white', border: '1px solid #E5E7EB' }}
                    >
                      {/* Notification header */}
                      <div
                        className="flex items-center gap-3 px-4 py-3 border-b"
                        style={{ borderColor: '#E5E7EB', backgroundColor: '#F9FAFB' }}
                      >
                        <div
                          className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold text-white flex-shrink-0"
                          style={{ backgroundColor: '#2563EB' }}
                        >
                          S
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-semibold" style={{ color: '#111111' }}>Supervisor Message</div>
                          <div className="text-xs" style={{ color: '#666666' }}>Collections Portal</div>
                        </div>
                        <span className="text-xs" style={{ color: '#999999' }}>Just now</span>
                      </div>
                      {/* Notification body */}
                      <div className="px-4 py-3">
                        <p className="text-sm leading-relaxed" style={{ color: '#374151' }}>
                          {getPreviewText('in-app').length > 200 ? getPreviewText('in-app').substring(0, 200) + '…' : getPreviewText('in-app')}
                        </p>
                      </div>
                      {/* Actions */}
                      <div className="px-4 pb-3 flex gap-2">
                        <button
                          className="flex-1 py-1.5 text-xs font-medium rounded-lg text-white"
                          style={{ backgroundColor: '#2563EB' }}
                        >
                          View
                        </button>
                        <button
                          className="flex-1 py-1.5 text-xs font-medium rounded-lg border"
                          style={{ borderColor: '#E5E7EB', color: '#666666' }}
                        >
                          Dismiss
                        </button>
                      </div>
                    </div>
                  </div>
                </TabsContent>
              )}

              {/* SMS Preview */}
              {visibleChannels.includes('sms') && (
                <TabsContent value="sms" className="mt-4">
                  <div
                    className="flex justify-center p-6"
                    style={{ backgroundColor: '#F3F4F6', borderRadius: '10px' }}
                  >
                    {/* Phone frame */}
                    <div
                      className="w-72 rounded-[28px] overflow-hidden shadow-xl"
                      style={{ backgroundColor: '#1C1C1E', padding: '12px' }}
                    >
                      {/* Screen */}
                      <div className="rounded-[20px] overflow-hidden" style={{ backgroundColor: '#F2F2F7' }}>
                        {/* Status bar */}
                        <div className="flex justify-between items-center px-4 py-2" style={{ backgroundColor: '#F2F2F7' }}>
                          <span className="text-xs font-semibold">9:41</span>
                          <div className="flex gap-1 items-center">
                            <div className="w-8 h-2.5 border border-gray-400 rounded-sm relative">
                              <div className="absolute inset-0.5 right-1 bg-gray-800 rounded-sm" style={{ width: '75%' }}></div>
                            </div>
                          </div>
                        </div>
                        {/* SMS header */}
                        <div
                          className="flex items-center gap-2 px-4 py-2 border-b"
                          style={{ borderColor: '#E5E7EB', backgroundColor: 'white' }}
                        >
                          <div
                            className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white"
                            style={{ backgroundColor: '#2563EB' }}
                          >
                            CP
                          </div>
                          <div>
                            <div className="text-xs font-semibold" style={{ color: '#111111' }}>Collections Portal</div>
                            <div className="text-xs" style={{ color: '#666666' }}>+91 98765 43210</div>
                          </div>
                        </div>
                        {/* Messages area */}
                        <div className="px-3 py-4 space-y-2 min-h-[160px]" style={{ backgroundColor: '#F2F2F7' }}>
                          <div className="flex justify-start">
                            <div
                              className="max-w-[85%] rounded-2xl rounded-tl-none px-3 py-2 text-xs leading-relaxed"
                              style={{ backgroundColor: 'white', color: '#111111' }}
                            >
                              {getPreviewText('sms')}
                            </div>
                          </div>
                        </div>
                        <div
                          className="flex items-center gap-2 px-3 py-2 border-t"
                          style={{ borderColor: '#E5E7EB', backgroundColor: 'white' }}
                        >
                          <div
                            className="flex-1 rounded-full px-3 py-1.5 text-xs"
                            style={{ backgroundColor: '#F2F2F7', color: '#999999' }}
                          >
                            iMessage
                          </div>
                          <div
                            className="w-7 h-7 rounded-full flex items-center justify-center"
                            style={{ backgroundColor: '#2563EB' }}
                          >
                            <span className="text-white text-xs">↑</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </TabsContent>
              )}
            </Tabs>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
