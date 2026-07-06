import { useEffect, useState } from 'react';
import { ArrowLeft, Bell, CheckCircle2 } from 'lucide-react';
import { CommunicationChannels } from './communication-channels';
import { RecipientsSection, Team, User, OrgUnit } from './recipients-section';
import { SavedTemplate, SuggestedMessages } from './suggested-messages';
import { ChannelContents, EmailFields, MessageEditor, MergeField, detectMergeFields } from './message-editor';
import { PreviewModal } from './preview-modal';
import { PersonalizeModal, PersonalizedRow } from './personalize-modal';
import { SummaryCard } from './summary-card';
import { Button } from './ui/button';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from './ui/dialog';
import { Input } from './ui/input';
import { toast } from 'sonner';
import { Toaster } from './ui/sonner';
import { NotificationRecord } from './notification-dashboard';

type Channel = 'in-app' | 'email' | 'sms';

const INITIAL_SAVED_TEMPLATES: SavedTemplate[] = [
  {
    id: 'template-1',
    name: 'Payment Reminder',
    channel: 'in-app',
    body: 'Dear {Customer_Name},\n\nThis is a friendly reminder that your outstanding amount of {Outstanding_Amount} is due on {Due_Date}.\n\nLoan Number: {Loan_Number} | Branch: {Branch}\n\nThank you,\n{Supervisor_Name}',
    variables: detectMergeFields('Dear {Customer_Name},\n\nThis is a friendly reminder that your outstanding amount of {Outstanding_Amount} is due on {Due_Date}.\n\nLoan Number: {Loan_Number} | Branch: {Branch}\n\nThank you,\n{Supervisor_Name}'),
    createdDate: '2026-07-01',
  },
  {
    id: 'template-2',
    name: 'Broken PTP Follow-up',
    channel: 'email',
    subject: 'Broken PTP Follow-up',
    body: 'Hi {Customer_Name},\n\nThe promised payment (PTP Date: {PTP_Date}) for Loan {Loan_Number} has not been received.\n\nPlease contact your Collection Agent {Collection_Agent} immediately.\n\nRegards,\n{Supervisor_Name}',
    variables: detectMergeFields('Hi {Customer_Name},\n\nThe promised payment (PTP Date: {PTP_Date}) for Loan {Loan_Number} has not been received.\n\nPlease contact your Collection Agent {Collection_Agent} immediately.\n\nRegards,\n{Supervisor_Name}'),
    createdDate: '2026-07-01',
  },
];

const MAX_SAVED_TEMPLATES = 10;

interface ComposePageProps {
  onBack: () => void;
  onDraftSaved?: () => void;
  initialNotification?: NotificationRecord | null;
  mode?: 'new' | 'edit' | 'duplicate';
}

function parseChannels(channel: string): Channel[] {
  const normalized = channel.toLowerCase();
  const channels: Channel[] = [];
  if (normalized.includes('in-app')) channels.push('in-app');
  if (normalized.includes('email')) channels.push('email');
  if (normalized.includes('sms')) channels.push('sms');
  return channels.length > 0 ? channels : ['in-app'];
}

export function ComposePage({ onBack, onDraftSaved, initialNotification = null, mode = 'new' }: ComposePageProps) {
  // Channel
  const initialChannels = initialNotification ? parseChannels(initialNotification.channel) : ['in-app'];
  const [selectedChannels, setSelectedChannels] = useState<Channel[]>(initialChannels);
  const [activeComposerChannel, setActiveComposerChannel] = useState<Channel>(initialChannels[0]);

  // Recipients
  const [selectedTeams, setSelectedTeams] = useState<Team[]>([]);
  const [selectedUsers, setSelectedUsers] = useState<User[]>([]);
  const [selectedUnits, setSelectedUnits] = useState<OrgUnit[]>([]);

  // Message
  const [messageContents, setMessageContents] = useState<ChannelContents>({
    inApp: initialChannels.includes('in-app') ? initialNotification?.message ?? '' : '',
    email: initialChannels.includes('email') ? initialNotification?.message ?? '' : '',
    sms: initialChannels.includes('sms') ? initialNotification?.message ?? '' : '',
  });
  const [emailFields, setEmailFields] = useState<EmailFields>({
    subject: initialNotification?.subject ?? '',
    to: '',
    cc: '',
    bcc: '',
  });
  const [mergeFields, setMergeFields] = useState<MergeField[]>([]);
  const [isPriority, setIsPriority] = useState(false);
  const [requiresAcknowledgement, setRequiresAcknowledgement] = useState(false);
  const [savedTemplates, setSavedTemplates] = useState<SavedTemplate[]>(INITIAL_SAVED_TEMPLATES);
  const [drafts, setDrafts] = useState<Array<{ id: string; content: string; channels: Channel[] }>>([]);

  // Personalize rows
  const [personalizeRows, setPersonalizeRows] = useState<PersonalizedRow[]>([
    { id: '1', recipientName: 'Rahul Sharma', recipientEmail: 'rahul.sharma@company.com', data: { Customer_Name: 'Rahul Sharma', Outstanding_Amount: '₹42,500', Due_Date: 'July 15, 2026', Branch: 'Mumbai Central', Collection_Agent: 'Ananya Singh', Supervisor_Name: 'Priya Verma', Loan_Number: 'LN-2024-00123', PTP_Date: 'July 10, 2026', Collection_Status: 'Pending' } },
    { id: '2', recipientName: 'Ananya Singh', recipientEmail: 'ananya.singh@company.com', data: { Customer_Name: 'Ananya Singh', Outstanding_Amount: '₹18,200', Due_Date: 'July 20, 2026', Branch: 'Delhi South', Collection_Agent: 'Vikram Patel', Supervisor_Name: 'Priya Verma', Loan_Number: 'LN-2024-00456', PTP_Date: 'July 18, 2026', Collection_Status: 'In Progress' } },
    { id: '3', recipientName: 'Priya Verma', recipientEmail: 'priya.verma@company.com', data: { Customer_Name: 'Priya Verma', Outstanding_Amount: '₹67,000', Due_Date: 'July 25, 2026', Branch: 'Pune West', Collection_Agent: 'Neha Gupta', Supervisor_Name: 'Amit Kumar', Loan_Number: 'LN-2024-00789', PTP_Date: 'July 22, 2026', Collection_Status: 'Overdue' } },
  ]);

  // Modals
  const [showPreview, setShowPreview] = useState(false);
  const [showPersonalize, setShowPersonalize] = useState(false);
  const [showSaveTemplate, setShowSaveTemplate] = useState(false);
  const [showSchedule, setShowSchedule] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<SavedTemplate | null>(null);
  const [templateName, setTemplateName] = useState('');
  const [templateDescription, setTemplateDescription] = useState('');
  const [templateChannel, setTemplateChannel] = useState<Channel>(initialChannels[0]);
  const [scheduleDateTime, setScheduleDateTime] = useState(initialNotification?.status === 'Scheduled' && initialNotification.sentOn !== '—' ? initialNotification.sentOn.replace(' ', 'T') : '');
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  // Validation
  const [validationErrors, setValidationErrors] = useState<string[]>([]);

  const totalRecipients =
    selectedTeams.reduce((sum, t) => sum + t.memberCount, 0) +
    selectedUsers.length +
    selectedUnits.reduce((sum, u) => sum + u.members.length, 0);
  const primaryMessageContent = selectedChannels.includes('in-app')
    ? messageContents.inApp
    : selectedChannels.includes('email')
      ? messageContents.email
      : messageContents.sms;
  const combinedMessageContent = [messageContents.inApp, messageContents.email, messageContents.sms].join('\n');
  const activeChannelContent = activeComposerChannel === 'in-app'
    ? messageContents.inApp
    : activeComposerChannel === 'email'
      ? messageContents.email
      : messageContents.sms;
  const activeChannelTemplates = savedTemplates.filter((template) => template.channel === activeComposerChannel);
  const templateLimitReached = activeChannelTemplates.length >= MAX_SAVED_TEMPLATES;

  useEffect(() => {
    if (selectedChannels.length === 0) return;
    if (!selectedChannels.includes(activeComposerChannel)) {
      setActiveComposerChannel(selectedChannels[0]);
    }
  }, [activeComposerChannel, selectedChannels]);

  useEffect(() => {
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      if (!hasUnsavedChanges) return;
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [hasUnsavedChanges]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      if (!hasUnsavedChanges) return;
      setLastSavedAt(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
      setHasUnsavedChanges(false);
      toast.success('Draft auto-saved');
    }, 30000);
    return () => window.clearInterval(timer);
  }, [hasUnsavedChanges]);

  const handleBack = () => {
    if (hasUnsavedChanges && !window.confirm('You have unsaved changes. Leave this page?')) return;
    onBack();
  };

  const handleSelectTemplate = (template: SavedTemplate) => {
    setMessageContents((current) => {
      const next = { ...current };
      if (template.channel === 'in-app') next.inApp = template.body;
      if (template.channel === 'email') next.email = template.body;
      if (template.channel === 'sms') next.sms = template.body;
      setMergeFields(detectMergeFields(Object.values(next).join('\n')));
      return next;
    });
    if (template.channel === 'email') {
      setEmailFields((fields) => ({ ...fields, subject: template.subject ?? fields.subject }));
    }
    setActiveComposerChannel(template.channel);
    toast.success(`Template "${template.name}" loaded`);
  };

  const handleSaveMessage = () => {
    if (!activeChannelContent.trim()) {
      toast.error('Please compose a message before saving');
      return;
    }
    if (templateLimitReached) {
      toast.warning('Template limit reached. Delete one to save another.');
      return;
    }
    setEditingTemplate(null);
    setTemplateName('');
    setTemplateDescription('');
    setTemplateChannel(activeComposerChannel);
    setShowSaveTemplate(true);
  };

  const handleEditTemplate = (template: SavedTemplate) => {
    setMessageContents((current) => {
      const next = { ...current };
      if (template.channel === 'in-app') next.inApp = template.body;
      if (template.channel === 'email') next.email = template.body;
      if (template.channel === 'sms') next.sms = template.body;
      setMergeFields(detectMergeFields(Object.values(next).join('\n')));
      return next;
    });
    setActiveComposerChannel(template.channel);
    setEditingTemplate(template);
    setTemplateName(template.name);
    setTemplateDescription(template.description ?? '');
    setTemplateChannel(template.channel);
    if (template.channel === 'email') {
      setEmailFields((fields) => ({ ...fields, subject: template.subject ?? '' }));
    }
    setShowSaveTemplate(true);
  };

  const confirmSaveTemplate = () => {
    const trimmedName = templateName.trim();
    if (!trimmedName) {
      toast.error('Please enter a template name');
      return;
    }
    const saveChannel = editingTemplate?.channel ?? templateChannel;
    const saveChannelCount = savedTemplates.filter((template) => template.channel === saveChannel).length;
    if (!editingTemplate && saveChannelCount >= MAX_SAVED_TEMPLATES) {
      setShowSaveTemplate(false);
      toast.warning('Template limit reached. Delete one to save another.');
      return;
    }
    const bodyChannel = editingTemplate?.channel ?? templateChannel;
    const editingBody = bodyChannel === 'in-app'
      ? messageContents.inApp
      : bodyChannel === 'email'
        ? messageContents.email
        : messageContents.sms;
    const body = editingBody;
    const channel = editingTemplate?.channel ?? templateChannel;
    const variables = detectMergeFields(body);

    setSavedTemplates((templates) => {
      if (editingTemplate) {
        return templates.map((template) => (
          template.id === editingTemplate.id
            ? {
                ...template,
                name: trimmedName,
                description: templateDescription.trim() || undefined,
                subject: template.channel === 'email' ? emailFields.subject : undefined,
                body,
                variables,
              }
            : template
        ));
      }

      return [
        ...templates,
        {
          id: `template-${Date.now()}`,
          name: trimmedName,
          channel,
          description: templateDescription.trim() || undefined,
          subject: channel === 'email' ? emailFields.subject : undefined,
          body,
          variables,
          createdDate: new Date().toISOString().slice(0, 10),
        },
      ];
    });
    setShowSaveTemplate(false);
    setEditingTemplate(null);
    setTemplateDescription('');
    toast.success(`Template "${trimmedName}" ${editingTemplate ? 'updated' : 'saved'}`);
  };

  const handleDeleteTemplate = (id: string) => {
    if (!window.confirm('Delete this template?')) return;
    setSavedTemplates((templates) => templates.filter((template) => template.id !== id));
    toast.success('Template deleted');
  };

  const handleDuplicateTemplate = (template: SavedTemplate) => {
    const sameChannelCount = savedTemplates.filter((item) => item.channel === template.channel).length;
    if (sameChannelCount >= MAX_SAVED_TEMPLATES) {
      toast.warning('Template limit reached. Delete one to duplicate another.');
      return;
    }
    setSavedTemplates((templates) => [
      ...templates,
      {
        ...template,
        id: `template-${Date.now()}`,
        name: `${template.name} Copy`,
        createdDate: new Date().toISOString().slice(0, 10),
      },
    ]);
    toast.success(`Template "${template.name}" duplicated`);
  };

  const handleMessageContentsChange = (contents: ChannelContents) => {
    setMessageContents(contents);
    setHasUnsavedChanges(true);
    setMergeFields(detectMergeFields(Object.values(contents).join('\n')));
  };

  const handleEmailFieldsChange = (fields: EmailFields) => {
    setEmailFields(fields);
    setHasUnsavedChanges(true);
  };

  const handleSend = () => {
    const errors: string[] = [];
    if (selectedChannels.length === 0) errors.push('Select at least one communication channel.');
    if (totalRecipients === 0) errors.push('Select at least one recipient.');
    const missingContent = selectedChannels.some((channel) => {
      if (channel === 'in-app') return !messageContents.inApp.trim();
      if (channel === 'email') return !messageContents.email.trim();
      return !messageContents.sms.trim();
    });
    if (missingContent) errors.push('Compose a message for each selected channel before sending.');

    if (errors.length > 0) {
      setValidationErrors(errors);
      toast.error('Please fix the errors before sending.');
      return;
    }

    setValidationErrors([]);
    setHasUnsavedChanges(false);
    toast.success(
      `${totalRecipients} personalized notification${totalRecipients > 1 ? 's' : ''} sent via ${selectedChannels.join(', ')}.`
    );

    setTimeout(() => onBack(), 1500);
  };

  const handleSaveDraft = () => {
    if (!primaryMessageContent.trim()) {
      toast.error('Compose a message before saving a draft.');
      return;
    }
    setDrafts((items) => [
      ...items,
      {
        id: `draft-${Date.now()}`,
        content: combinedMessageContent,
        channels: selectedChannels,
      },
    ]);
    onDraftSaved?.();
    setLastSavedAt(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    setHasUnsavedChanges(false);
    toast.success(`Draft saved${drafts.length + 1 > 1 ? ` (${drafts.length + 1})` : ''}`);
  };

  const handleSchedule = () => {
    if (!scheduleDateTime) {
      toast.error('Select a date and time to schedule this message.');
      return;
    }
    setShowSchedule(false);
    setHasUnsavedChanges(false);
    toast.success(`Message scheduled for ${new Date(scheduleDateTime).toLocaleString()}`);
  };

  const handleDeleteCurrent = () => {
    if (!window.confirm(`Delete this ${initialNotification?.status?.toLowerCase() ?? 'notification'}?`)) return;
    toast.success(`${initialNotification?.status ?? 'Notification'} deleted`);
    onBack();
  };

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#F8F9FB' }}>
      <div className="max-w-[1440px] mx-auto px-8 py-5 pb-24">

        {/* Header */}
        <div className="flex items-start justify-between mb-5">
          <div>
            <button
              onClick={handleBack}
              className="flex items-center gap-1.5 text-sm mb-2 hover:underline"
              style={{ color: '#2563EB' }}
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Dashboard
            </button>
            <div className="flex items-center gap-2">
              <Bell className="h-5 w-5" style={{ color: '#2563EB' }} />
              <h1 className="text-xl font-bold" style={{ color: '#111111' }}>
                Supervisor Communication Dashboard
              </h1>
            </div>
            <p className="text-sm mt-0.5 ml-7" style={{ color: '#666666' }}>
              {mode === 'edit' ? 'Edit and manage this notification.' : mode === 'duplicate' ? 'Duplicate and send a new notification.' : 'Create and send personalized messages through multiple communication channels.'}
            </p>
          </div>
        </div>

        {initialNotification && initialNotification.status !== 'Sent' && (
          <div
            className="rounded-[10px] border p-4 mb-5 flex items-center justify-between gap-4"
            style={{ borderColor: '#E5E7EB', backgroundColor: 'white', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}
          >
            <div>
              <div className="text-sm font-semibold" style={{ color: '#111111' }}>
                {initialNotification.status === 'Draft' ? 'Draft Information' : 'Scheduled Information'}
              </div>
              <div className="text-xs mt-1" style={{ color: '#666666' }}>
                {initialNotification.status === 'Draft'
                  ? `Last Edited: Today · Saved By: Current User · Channels: ${initialNotification.channel} · Teams/Levels: ${Math.max(1, Math.ceil(initialNotification.recipients / 25))} · Created Date: 2026-07-01`
                  : `Scheduled Date & Time: ${initialNotification.sentOn} · Time Remaining: Upcoming · Channels: ${initialNotification.channel} · Teams/Levels: ${Math.max(1, Math.ceil(initialNotification.recipients / 25))}`}
              </div>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => toast.success(initialNotification.status === 'Draft' ? 'Draft ready to edit' : 'Schedule ready to edit')}>
                {initialNotification.status === 'Draft' ? 'Edit Draft' : 'Edit Schedule'}
              </Button>
              <Button size="sm" onClick={handleSend} style={{ backgroundColor: '#2563EB', color: 'white' }}>
                Send Now
              </Button>
              {initialNotification.status === 'Scheduled' && (
                <Button variant="outline" size="sm" onClick={() => window.confirm('Cancel this schedule?') && toast.success('Schedule cancelled')}>
                  Cancel Schedule
                </Button>
              )}
              <Button variant="outline" size="sm" onClick={handleDeleteCurrent} style={{ color: '#DC2626' }}>
                {initialNotification.status === 'Draft' ? 'Delete Draft' : 'Delete'}
              </Button>
            </div>
          </div>
        )}

        <div className="grid grid-cols-12 gap-6 items-start">
          {/* Left Column (70%) */}
          <div className="col-span-12 lg:col-span-8 space-y-6">
            {[
              { step: '1', title: 'Communication Channel', helper: 'Choose where this message should be delivered.' },
            ].map((section) => (
              <div key={section.step} className="rounded-[10px] border bg-white p-5 shadow-sm" style={{ borderColor: '#E5E7EB' }}>
                <div className="mb-4 flex items-start gap-3">
                  <div className="flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold" style={{ backgroundColor: '#EFF6FF', color: '#2563EB' }}>{section.step}</div>
                  <div>
                    <h2 className="text-sm font-semibold" style={{ color: '#111111' }}>{section.title}</h2>
                    <p className="text-xs mt-0.5" style={{ color: '#666666' }}>{section.helper}</p>
                  </div>
                </div>
                <CommunicationChannels selectedChannels={selectedChannels} onChannelsChange={setSelectedChannels} />
              </div>
            ))}

            <div className="rounded-[10px] border bg-white p-5 shadow-sm" style={{ borderColor: '#E5E7EB' }}>
              <div className="mb-4 flex items-start gap-3">
                <div className="flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold" style={{ backgroundColor: '#EFF6FF', color: '#2563EB' }}>2</div>
                <div>
                  <h2 className="text-sm font-semibold" style={{ color: '#111111' }}>Recipients</h2>
                  <p className="text-xs mt-0.5" style={{ color: '#666666' }}>Select teams, users, or organizational levels.</p>
                </div>
              </div>
              <RecipientsSection
                selectedTeams={selectedTeams}
                onTeamsChange={setSelectedTeams}
                selectedUsers={selectedUsers}
                onUsersChange={setSelectedUsers}
                selectedUnits={selectedUnits}
                onUnitsChange={setSelectedUnits}
              />
            </div>

            <div className="rounded-[10px] border bg-white p-5 shadow-sm" style={{ borderColor: '#E5E7EB' }}>
              <div className="mb-4 flex items-start gap-3">
                <div className="flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold" style={{ backgroundColor: '#EFF6FF', color: '#2563EB' }}>3</div>
                <div>
                  <h2 className="text-sm font-semibold" style={{ color: '#111111' }}>Saved Templates</h2>
                  <p className="text-xs mt-0.5" style={{ color: '#666666' }}>Use, edit, duplicate, or save templates for the active channel.</p>
                </div>
              </div>
              <SuggestedMessages
                templates={activeChannelTemplates}
                activeChannel={activeComposerChannel}
                templateLimitReached={templateLimitReached}
                onSelectTemplate={handleSelectTemplate}
                onEditTemplate={handleEditTemplate}
                onDuplicateTemplate={handleDuplicateTemplate}
                onDeleteTemplate={handleDeleteTemplate}
                onSaveMessage={handleSaveMessage}
              />
            </div>

            <div className="rounded-[10px] border bg-white p-5 shadow-sm" style={{ borderColor: '#E5E7EB' }}>
              <div className="mb-4 flex items-start gap-3">
                <div className="flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold" style={{ backgroundColor: '#EFF6FF', color: '#2563EB' }}>4</div>
                <div>
                  <h2 className="text-sm font-semibold" style={{ color: '#111111' }}>Compose Message</h2>
                  <p className="text-xs mt-0.5" style={{ color: '#666666' }}>Write channel-specific content and personalize with variables.</p>
                </div>
              </div>
              <MessageEditor
                contents={messageContents}
                onContentsChange={handleMessageContentsChange}
                selectedChannels={selectedChannels}
                activeChannel={activeComposerChannel}
                onActiveChannelChange={setActiveComposerChannel}
                emailFields={emailFields}
                onEmailFieldsChange={handleEmailFieldsChange}
                mergeFields={mergeFields}
                onMergeFieldsChange={setMergeFields}
                isPriority={isPriority}
                onPriorityChange={setIsPriority}
                requiresAcknowledgement={requiresAcknowledgement}
                onAcknowledgementChange={setRequiresAcknowledgement}
                onPreview={() => setShowPreview(true)}
                onPersonalize={() => setShowPersonalize(true)}
              />
            </div>
          </div>

          {/* Right Column (30%) */}
          <div className="col-span-12 lg:col-span-4">
            <div className="mb-3 flex items-center gap-2 text-xs font-medium" style={{ color: '#666666' }}>
              <CheckCircle2 className="h-4 w-4" style={{ color: '#2563EB' }} />
              Step 5 · Final review
            </div>
            <SummaryCard
              selectedChannels={selectedChannels}
              selectedTeams={selectedTeams}
              selectedUsers={selectedUsers}
              selectedUnits={selectedUnits}
              isPriority={isPriority}
              requiresAcknowledgement={requiresAcknowledgement}
              validationErrors={validationErrors}
            />
          </div>
        </div>
      </div>

      {/* Sticky Bottom Action Bar */}
      <div
        className="fixed bottom-0 left-0 right-0 border-t px-8 py-3 flex items-center justify-between z-30"
        style={{ backgroundColor: 'white', borderColor: '#E5E7EB', boxShadow: '0 -2px 12px rgba(0,0,0,0.06)' }}
      >
        <div className="flex items-center gap-3">
          <Button variant="outline" size="sm" onClick={handleBack}>
            Cancel
          </Button>
          {totalRecipients > 0 && (
            <span className="text-sm" style={{ color: '#666666' }}>
              {totalRecipients} recipient{totalRecipients > 1 ? 's' : ''} selected
            </span>
          )}
          {lastSavedAt && (
            <span className="text-xs" style={{ color: '#999999' }}>
              Last Saved {lastSavedAt}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <Button
            onClick={handleSaveDraft}
            variant="outline"
            size="sm"
            className="px-4"
            style={{ borderColor: '#E5E7EB', color: '#111111' }}
          >
            Save as Draft
          </Button>
          <Button
            onClick={() => setShowSchedule(true)}
            variant="outline"
            size="sm"
            className="px-4"
            style={{ borderColor: '#2563EB', color: '#2563EB' }}
          >
            Schedule
          </Button>
          <Button
            onClick={handleSend}
            size="sm"
            className="px-6"
            style={{ backgroundColor: '#2563EB', color: 'white' }}
          >
            Send Now
          </Button>
        </div>
      </div>

      {/* Modals */}
      <PreviewModal
        open={showPreview}
        onOpenChange={setShowPreview}
        contents={messageContents}
        mergeFields={mergeFields}
        channels={selectedChannels}
        emailFields={emailFields}
        personalizeRows={personalizeRows}
      />
      <PersonalizeModal
        open={showPersonalize}
        onOpenChange={setShowPersonalize}
        mergeFields={mergeFields}
        rows={personalizeRows}
        onRowsChange={setPersonalizeRows}
      />
      <Dialog open={showSaveTemplate} onOpenChange={setShowSaveTemplate}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle style={{ color: '#111111' }}>{editingTemplate ? 'Edit Template' : 'Save Template'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
            <label className="text-sm font-medium" style={{ color: '#111111' }}>Template Name</label>
            <Input
              value={templateName}
              onChange={(e) => setTemplateName(e.target.value)}
              placeholder="Enter template name"
              style={{ borderColor: '#E5E7EB' }}
            />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium" style={{ color: '#111111' }}>Description <span className="font-normal" style={{ color: '#999999' }}>(optional)</span></label>
              <Input
                value={templateDescription}
                onChange={(e) => setTemplateDescription(e.target.value)}
                placeholder="When should this template be used?"
                style={{ borderColor: '#E5E7EB' }}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium" style={{ color: '#111111' }}>Save to Channel</label>
              <select
                value={templateChannel}
                onChange={(e) => setTemplateChannel(e.target.value as Channel)}
                disabled={Boolean(editingTemplate)}
                className="h-10 w-full rounded-[8px] border px-3 text-sm outline-none disabled:opacity-60"
                style={{ borderColor: '#E5E7EB', color: '#111111', backgroundColor: 'white' }}
              >
                <option value="in-app">In-App</option>
                <option value="email">Email</option>
                <option value="sms">SMS</option>
              </select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setShowSaveTemplate(false); setEditingTemplate(null); }}>Cancel</Button>
            <Button onClick={confirmSaveTemplate} style={{ backgroundColor: '#2563EB', color: 'white' }}>
              {editingTemplate ? 'Update Template' : 'Save Template'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <Dialog open={showSchedule} onOpenChange={setShowSchedule}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle style={{ color: '#111111' }}>Schedule Message</DialogTitle>
          </DialogHeader>
          <div className="space-y-2">
            <label className="text-sm" style={{ color: '#666666' }}>Date & time</label>
            <Input
              type="datetime-local"
              value={scheduleDateTime}
              onChange={(e) => setScheduleDateTime(e.target.value)}
              style={{ borderColor: '#E5E7EB' }}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowSchedule(false)}>Cancel</Button>
            <Button onClick={handleSchedule} style={{ backgroundColor: '#2563EB', color: 'white' }}>Schedule</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <Toaster />
    </div>
  );
}
