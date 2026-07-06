import { useState, useRef } from 'react';
import {
  Bold,
  Italic,
  Underline,
  List,
  ListOrdered,
  Link,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Smile,
  Paperclip,
  Variable,
  Flag,
  CheckCircle,
  Eye,
  UserCircle,
  AlertTriangle,
  Smartphone,
} from 'lucide-react';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Input } from './ui/input';

type Channel = 'in-app' | 'email' | 'sms';

export interface MergeField {
  id: string;
  name: string;
  placeholder: string;
}

export interface EmailFields {
  subject: string;
  to: string;
  cc: string;
  bcc: string;
}

export interface ChannelContents {
  inApp: string;
  email: string;
  sms: string;
}

interface MessageEditorProps {
  contents: ChannelContents;
  onContentsChange: (contents: ChannelContents) => void;
  selectedChannels: Channel[];
  activeChannel: Channel;
  onActiveChannelChange: (channel: Channel) => void;
  emailFields: EmailFields;
  onEmailFieldsChange: (fields: EmailFields) => void;
  mergeFields: MergeField[];
  onMergeFieldsChange: (fields: MergeField[]) => void;
  isPriority: boolean;
  onPriorityChange: (priority: boolean) => void;
  requiresAcknowledgement: boolean;
  onAcknowledgementChange: (required: boolean) => void;
  onPreview: () => void;
  onPersonalize: () => void;
}

export const availableMergeFields: MergeField[] = [
  { id: 'Customer_Name', name: 'Customer Name', placeholder: '{Customer_Name}' },
  { id: 'Outstanding_Amount', name: 'Outstanding Amount', placeholder: '{Outstanding_Amount}' },
  { id: 'Due_Date', name: 'Due Date', placeholder: '{Due_Date}' },
  { id: 'Branch', name: 'Branch', placeholder: '{Branch}' },
  { id: 'Collection_Agent', name: 'Collection Agent', placeholder: '{Collection_Agent}' },
  { id: 'Supervisor_Name', name: 'Supervisor Name', placeholder: '{Supervisor_Name}' },
  { id: 'Loan_Number', name: 'Loan Number', placeholder: '{Loan_Number}' },
  { id: 'PTP_Date', name: 'PTP Date', placeholder: '{PTP_Date}' },
  { id: 'Collection_Status', name: 'Collection Status', placeholder: '{Collection_Status}' },
];

export function detectMergeFields(content: string): MergeField[] {
  const matches = content.match(/\{[^}]+\}/g) || [];
  const found: MergeField[] = [];
  matches.forEach((m) => {
    const field = availableMergeFields.find((f) => f.placeholder === m);
    if (field && !found.find((f) => f.id === field.id)) {
      found.push(field);
    }
  });
  return found;
}

export function MessageEditor({
  contents,
  onContentsChange,
  selectedChannels,
  activeChannel,
  onActiveChannelChange,
  emailFields,
  onEmailFieldsChange,
  mergeFields,
  onMergeFieldsChange,
  isPriority,
  onPriorityChange,
  requiresAcknowledgement,
  onAcknowledgementChange,
  onPreview,
  onPersonalize,
}: MessageEditorProps) {
  const [showVariablePopup, setShowVariablePopup] = useState<Channel | null>(null);
  const textareaRefs = useRef<Record<Channel, HTMLTextAreaElement | null>>({
    'in-app': null,
    email: null,
    sms: null,
  });

  const orderedChannels: Channel[] = selectedChannels.includes('in-app') && selectedChannels.length === 3
    ? ['in-app', 'email', 'sms']
    : (['in-app', 'email', 'sms'] as Channel[]).filter((channel) => selectedChannels.includes(channel));
  const visibleChannels = orderedChannels.length > 0 ? orderedChannels : ['in-app'];
  const activeIndex = Math.max(0, visibleChannels.indexOf(activeChannel));
  const visibleChannel = visibleChannels[activeIndex] ?? visibleChannels[0];

  const getContent = (channel: Channel) => {
    if (channel === 'in-app') return contents.inApp;
    if (channel === 'email') return contents.email;
    return contents.sms;
  };

  const updateContent = (channel: Channel, value: string) => {
    const nextContents = {
      ...contents,
      [channel === 'in-app' ? 'inApp' : channel]: value,
    };
    onContentsChange(nextContents);
    onMergeFieldsChange(detectMergeFields(Object.values(nextContents).join('\n')));
  };

  const insertMergeField = (channel: Channel, field: MergeField) => {
    const textarea = textareaRefs.current[channel];
    if (!textarea) return;

    const content = getContent(channel);
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const newContent = content.substring(0, start) + field.placeholder + content.substring(end);
    updateContent(channel, newContent);

    if (!mergeFields.find((f) => f.id === field.id)) {
      onMergeFieldsChange([...mergeFields, field]);
    }

    setShowVariablePopup(null);

    setTimeout(() => {
      textarea.focus();
      const newPosition = start + field.placeholder.length;
      textarea.setSelectionRange(newPosition, newPosition);
    }, 0);
  };

  const btn = 'p-1.5 hover:bg-gray-200 rounded transition-colors focus:outline-none focus:ring-2 focus:ring-blue-200';
  const variableButton = (channel: Channel) => (
    <div className="relative">
      <button
        className={`${btn} flex items-center gap-1`}
        title="Insert Variable"
        onClick={() => setShowVariablePopup(showVariablePopup === channel ? null : channel)}
        style={{ backgroundColor: showVariablePopup === channel ? '#EFF6FF' : 'transparent' }}
      >
        <Variable className="h-4 w-4" style={{ color: '#2563EB' }} />
        <span className="text-xs font-medium" style={{ color: '#2563EB' }}>Variable</span>
      </button>

      {showVariablePopup === channel && (
        <div
          className="absolute top-full left-0 mt-1 bg-white border rounded-[10px] shadow-lg z-20 w-52"
          style={{ borderColor: '#E5E7EB' }}
        >
          <div className="p-2 border-b" style={{ borderColor: '#E5E7EB' }}>
            <div className="text-xs font-semibold px-1" style={{ color: '#666666' }}>
              INSERT VARIABLE
            </div>
          </div>
          <div className="p-1 max-h-56 overflow-y-auto">
            {availableMergeFields.map((field) => (
              <button
                key={field.id}
                onClick={() => insertMergeField(channel, field)}
                className="w-full text-left px-3 py-2 hover:bg-blue-50 rounded text-sm flex items-center justify-between group"
                style={{ color: '#111111' }}
              >
                <span>{field.name}</span>
                <span className="text-xs opacity-60 group-hover:opacity-100" style={{ color: '#2563EB' }}>
                  {field.placeholder}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
  const richToolbar = (
    <>
      <button className={btn} title="Bold"><Bold className="h-4 w-4" style={{ color: '#666666' }} /></button>
      <button className={btn} title="Italic"><Italic className="h-4 w-4" style={{ color: '#666666' }} /></button>
      <button className={btn} title="Underline"><Underline className="h-4 w-4" style={{ color: '#666666' }} /></button>

      <div className="w-px h-5 bg-gray-300 mx-1" />

      <button className={btn} title="Bullet List"><List className="h-4 w-4" style={{ color: '#666666' }} /></button>
      <button className={btn} title="Numbered List"><ListOrdered className="h-4 w-4" style={{ color: '#666666' }} /></button>

      <div className="w-px h-5 bg-gray-300 mx-1" />

      <button className={btn} title="Align Left"><AlignLeft className="h-4 w-4" style={{ color: '#666666' }} /></button>
      <button className={btn} title="Align Center"><AlignCenter className="h-4 w-4" style={{ color: '#666666' }} /></button>
      <button className={btn} title="Align Right"><AlignRight className="h-4 w-4" style={{ color: '#666666' }} /></button>

      <div className="w-px h-5 bg-gray-300 mx-1" />

      <button className={btn} title="Hyperlink"><Link className="h-4 w-4" style={{ color: '#666666' }} /></button>
      <button className={btn} title="Emoji"><Smile className="h-4 w-4" style={{ color: '#666666' }} /></button>
      <button className={btn} title="Attachment"><Paperclip className="h-4 w-4" style={{ color: '#666666' }} /></button>

      <div className="w-px h-5 bg-gray-300 mx-1" />
    </>
  );
  const quickActions = (
    <>
      <div className="w-px h-5 bg-gray-300 mx-1" />

      <button
        className={btn}
        title="Priority"
        onClick={() => onPriorityChange(!isPriority)}
        style={{ backgroundColor: isPriority ? '#FEF2F2' : 'transparent' }}
      >
        <Flag className="h-4 w-4" style={{ color: isPriority ? '#EF4444' : '#666666' }} />
      </button>
      <button
        className={btn}
        title="Require Acknowledgement"
        onClick={() => onAcknowledgementChange(!requiresAcknowledgement)}
        style={{ backgroundColor: requiresAcknowledgement ? '#EFF6FF' : 'transparent' }}
      >
        <CheckCircle className="h-4 w-4" style={{ color: requiresAcknowledgement ? '#2563EB' : '#666666' }} />
      </button>
    </>
  );
  const handlePrevious = () => {
    const nextIndex = activeIndex > 0 ? activeIndex - 1 : visibleChannels.length - 1;
    onActiveChannelChange(visibleChannels[nextIndex]);
  };

  const handleNext = () => {
    const nextIndex = activeIndex < visibleChannels.length - 1 ? activeIndex + 1 : 0;
    onActiveChannelChange(visibleChannels[nextIndex]);
  };

  const renderEditor = (channel: Channel) => {
    const isSms = channel === 'sms';
    const isEmail = channel === 'email';
    const content = getContent(channel);
    const smsSegments = content.length > 0 ? Math.ceil(content.length / 160) : 1;
    const smsLimit = smsSegments * 160;
    const label = channel === 'in-app' ? 'In-App' : channel === 'email' ? 'Email' : 'SMS';

    return (
      <div key={channel} className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-sm font-semibold" style={{ color: '#111111' }}>{label} Composer</div>
            <div className="text-xs mt-0.5" style={{ color: '#666666' }}>
              Content is preserved when you switch channel tabs.
            </div>
          </div>
        </div>

        {isSms && (
          <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-4">
            <div
              className="rounded-[18px] border p-3"
              style={{ borderColor: '#D1D5DB', backgroundColor: '#111827' }}
            >
              <div className="mx-auto max-w-[230px] rounded-[16px] bg-white p-3 shadow-sm">
                <div className="mb-3 flex items-center gap-2 border-b pb-2" style={{ borderColor: '#E5E7EB' }}>
                  <Smartphone className="h-4 w-4" style={{ color: '#2563EB' }} />
                  <span className="text-xs font-semibold" style={{ color: '#111111' }}>SMS Preview</span>
                </div>
                <div className="rounded-[14px] px-3 py-2 text-xs leading-relaxed" style={{ backgroundColor: '#EFF6FF', color: '#111111' }}>
                  {content.trim() || 'Your SMS message will appear here.'}
                </div>
              </div>
            </div>
            <div className="border rounded-[10px] overflow-hidden" style={{ borderColor: '#E5E7EB', backgroundColor: 'white' }}>
              <div className="flex items-center gap-0.5 px-3 py-2 border-b flex-wrap" style={{ borderColor: '#E5E7EB', backgroundColor: '#F9FAFB' }}>
                {variableButton(channel)}
                {quickActions}
              </div>
              <textarea
                ref={(node) => { textareaRefs.current[channel] = node; }}
                value={content}
                onChange={(e) => updateContent(channel, e.target.value)}
                placeholder="Type the SMS message..."
                className="w-full p-4 resize-none outline-none text-sm leading-relaxed"
                style={{ height: '190px', color: '#111111' }}
              />
              <div className="border-t px-4 py-3 space-y-2" style={{ borderColor: '#E5E7EB', backgroundColor: '#F9FAFB' }}>
                <div className="flex items-center justify-between text-xs" style={{ color: '#666666' }}>
                  <span style={{ color: content.length > 160 ? '#D97706' : '#666666' }}>
                    Characters: {content.length} / {smsLimit}
                  </span>
                  <span>Segments: {smsSegments} SMS</span>
                </div>
                {content.length > 160 && (
                  <div className="flex items-start gap-2 rounded-[8px] border px-3 py-2 text-xs" style={{ borderColor: '#FDE68A', backgroundColor: '#FFFBEB', color: '#92400E' }}>
                    <AlertTriangle className="h-3.5 w-3.5 flex-shrink-0 mt-0.5" />
                    Multiple SMS segments may be charged separately.
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {!isSms && (
        <div className="border rounded-[10px] overflow-hidden" style={{ borderColor: '#E5E7EB', backgroundColor: 'white' }}>
          {isEmail && (
            <div className="p-4 border-b space-y-2" style={{ borderColor: '#E5E7EB', backgroundColor: 'white' }}>
              {[
                { key: 'subject', label: 'Subject', placeholder: 'Email subject' },
                { key: 'to', label: 'To', placeholder: 'Recipient email or group' },
                { key: 'cc', label: 'CC', placeholder: 'Optional' },
                { key: 'bcc', label: 'BCC', placeholder: 'Optional' },
              ].map((field) => (
                <div key={field.key} className="grid grid-cols-[72px_1fr] items-center gap-3">
                  <label className="text-xs text-right" style={{ color: '#666666' }}>{field.label}</label>
                  <Input
                    value={emailFields[field.key as keyof EmailFields]}
                    onChange={(e) => onEmailFieldsChange({ ...emailFields, [field.key]: e.target.value })}
                    placeholder={field.placeholder}
                    className="h-8 border-0 border-b rounded-none px-0 text-sm focus-visible:ring-0"
                    style={{ borderColor: '#E5E7EB' }}
                  />
                </div>
              ))}
            </div>
          )}

          <div
            className="flex items-center gap-0.5 px-2 py-1.5 border-b flex-wrap"
            style={{ borderColor: '#E5E7EB', backgroundColor: '#F9FAFB' }}
          >
            {richToolbar}
            {variableButton(channel)}
            {quickActions}
          </div>

          <div className={channel === 'in-app' ? 'grid grid-cols-1 lg:grid-cols-[1fr_260px]' : 'relative'} onClick={() => setShowVariablePopup(null)}>
            <textarea
              ref={(node) => { textareaRefs.current[channel] = node; }}
              value={content}
              onChange={(e) => updateContent(channel, e.target.value)}
              placeholder="Type your message here, or use a saved template above..."
              className="w-full p-4 resize-none outline-none text-sm leading-relaxed"
              style={{ height: channel === 'in-app' ? '220px' : '260px', color: '#111111' }}
              onClick={(e) => e.stopPropagation()}
            />
            {channel === 'in-app' && (
              <div className="border-t lg:border-t-0 lg:border-l p-4" style={{ borderColor: '#E5E7EB', backgroundColor: '#F9FAFB' }}>
                <div className="text-xs font-semibold mb-3" style={{ color: '#666666' }}>Mobile Preview</div>
                <div className="rounded-[18px] border bg-white p-3 shadow-sm" style={{ borderColor: '#E5E7EB' }}>
                  <div className="flex items-start gap-2 rounded-[12px] p-3" style={{ backgroundColor: '#F8F9FB' }}>
                    <div className="mt-0.5 h-7 w-7 rounded-[8px] flex items-center justify-center" style={{ backgroundColor: '#EFF6FF', color: '#2563EB' }}>
                      <Variable className="h-3.5 w-3.5" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-semibold" style={{ color: '#111111' }}>Supervisor Alert</div>
                      <div className="text-xs mt-1 line-clamp-5" style={{ color: '#666666' }}>
                        {content.trim() || 'Your in-app notification preview will appear here.'}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold" style={{ color: '#111111' }}>Compose Message</h3>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={onPreview}
            className="flex items-center gap-1.5 text-xs"
            style={{ borderColor: '#E5E7EB', color: '#666666' }}
          >
            <Eye className="h-3.5 w-3.5" />
            Preview
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={onPersonalize}
            className="flex items-center gap-1.5 text-xs"
            style={{ borderColor: '#2563EB', color: '#2563EB' }}
          >
            <UserCircle className="h-3.5 w-3.5" />
            Personalize
          </Button>
        </div>
      </div>

      <div className="space-y-3">
        {visibleChannels.length > 1 && (
          <div
            className="flex items-center justify-between rounded-[10px] border p-1"
            style={{ borderColor: '#E5E7EB', backgroundColor: 'white' }}
          >
            <div className="flex flex-wrap gap-1">
              {visibleChannels.map((channel) => (
                <button
                  key={channel}
                  onClick={() => onActiveChannelChange(channel)}
                  className="rounded-[8px] px-4 py-2 text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-blue-200"
                  style={{
                    backgroundColor: channel === visibleChannel ? '#2563EB' : 'transparent',
                    color: channel === visibleChannel ? 'white' : '#666666',
                  }}
                >
                  {channel === 'in-app' ? 'In-App' : channel === 'email' ? 'Email' : 'SMS'}
                </button>
              ))}
            </div>
            <div className="hidden sm:flex items-center gap-1">
              <Button variant="outline" size="sm" onClick={handlePrevious} className="text-xs" style={{ borderColor: '#E5E7EB', color: '#666666' }}>Previous</Button>
              <Button variant="outline" size="sm" onClick={handleNext} className="text-xs" style={{ borderColor: '#E5E7EB', color: '#666666' }}>Next</Button>
            </div>
          </div>
        )}
        {renderEditor(visibleChannel)}
      </div>

      {/* Active Merge Field Chips */}
      {mergeFields.length > 0 && (
        <div>
          <div className="text-xs mb-1.5" style={{ color: '#666666' }}>Active Variables:</div>
          <div className="flex flex-wrap gap-1.5">
            {mergeFields.map((field) => (
              <Badge
                key={field.id}
                className="px-2.5 py-1 rounded-md text-xs"
                style={{ backgroundColor: '#EFF6FF', color: '#2563EB', border: '1px solid #BFDBFE' }}
              >
                {field.placeholder}
              </Badge>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
