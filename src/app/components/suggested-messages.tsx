import { Copy, Edit2, FileText, Plus, Trash2, Zap } from 'lucide-react';
import { Button } from './ui/button';
import { MergeField } from './message-editor';

type Channel = 'in-app' | 'email' | 'sms';

export interface SavedTemplate {
  id: string;
  name: string;
  channel: Channel;
  subject?: string;
  description?: string;
  body: string;
  variables: MergeField[];
  createdDate: string;
}

interface SuggestedMessagesProps {
  templates: SavedTemplate[];
  activeChannel: Channel;
  templateLimitReached: boolean;
  onSelectTemplate: (template: SavedTemplate) => void;
  onEditTemplate: (template: SavedTemplate) => void;
  onDuplicateTemplate: (template: SavedTemplate) => void;
  onDeleteTemplate: (id: string) => void;
  onSaveMessage: () => void;
}

export function SuggestedMessages({
  templates,
  activeChannel,
  templateLimitReached,
  onSelectTemplate,
  onEditTemplate,
  onDuplicateTemplate,
  onDeleteTemplate,
  onSaveMessage,
}: SuggestedMessagesProps) {
  const channelLabel: Record<Channel, string> = {
    'in-app': 'In-App',
    email: 'Email',
    sms: 'SMS',
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold" style={{ color: '#111111' }}>Saved Templates</h3>
          <div className="text-xs mt-0.5" style={{ color: '#666666' }}>
            Template Library · {channelLabel[activeChannel]} only
          </div>
        </div>
        {templateLimitReached && (
          <span className="text-xs" style={{ color: '#D97706' }}>
            {channelLabel[activeChannel]} template limit reached. Delete one to save another.
          </span>
        )}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {templates.length === 0 ? (
          <div
            className="md:col-span-2 rounded-[10px] border border-dashed px-4 py-8 text-center"
            style={{ borderColor: '#D1D5DB', backgroundColor: '#FBFCFE' }}
          >
            <FileText className="h-6 w-6 mx-auto mb-2" style={{ color: '#9CA3AF' }} />
            <div className="text-sm font-medium" style={{ color: '#111111' }}>
              No {channelLabel[activeChannel]} templates yet
            </div>
            <div className="text-xs mt-1" style={{ color: '#666666' }}>
              Save the current message to build this channel library.
            </div>
          </div>
        ) : (
          templates.map((template) => (
            <div
              key={template.id}
              className="rounded-[10px] border p-4 hover:shadow-sm transition-all"
              style={{ borderColor: '#E5E7EB', backgroundColor: 'white' }}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <FileText className="h-4 w-4 flex-shrink-0" style={{ color: '#2563EB' }} />
                    <div className="text-sm font-semibold truncate" style={{ color: '#111111' }}>
                      {template.name}
                    </div>
                  </div>
                  <div className="mt-2 flex flex-wrap items-center gap-2 text-xs" style={{ color: '#666666' }}>
                    <span className="rounded-full px-2 py-0.5" style={{ backgroundColor: '#F3F4F6' }}>
                      {channelLabel[template.channel]}
                    </span>
                    <span>Last updated {template.createdDate}</span>
                  </div>
                  {template.description && (
                    <div className="mt-2 text-xs line-clamp-2" style={{ color: '#666666' }}>
                      {template.description}
                    </div>
                  )}
                  {template.channel === 'email' && template.subject && (
                    <div className="mt-2 text-xs truncate" style={{ color: '#666666' }}>
                      Subject: {template.subject}
                    </div>
                  )}
                </div>
                <button
                  onClick={() => onSelectTemplate(template)}
                  className="inline-flex items-center gap-1 rounded-[8px] px-2.5 py-1.5 text-xs font-medium hover:bg-blue-50"
                  style={{ color: '#2563EB' }}
                >
                  <Zap className="h-3.5 w-3.5" />
                  Use
                </button>
              </div>
              <div className="mt-4 flex items-center gap-1 border-t pt-3" style={{ borderColor: '#E5E7EB' }}>
                <button onClick={() => onEditTemplate(template)} className="inline-flex items-center gap-1 rounded-[6px] px-2 py-1 text-xs hover:bg-blue-50" title="Edit Template" style={{ color: '#2563EB' }}>
                  <Edit2 className="h-3.5 w-3.5" /> Edit
                </button>
                <button onClick={() => onDuplicateTemplate(template)} className="inline-flex items-center gap-1 rounded-[6px] px-2 py-1 text-xs hover:bg-blue-50" title="Duplicate Template" style={{ color: '#2563EB' }}>
                  <Copy className="h-3.5 w-3.5" /> Duplicate
                </button>
                <button onClick={() => onDeleteTemplate(template.id)} className="inline-flex items-center gap-1 rounded-[6px] px-2 py-1 text-xs hover:bg-red-50" title="Delete Template" style={{ color: '#DC2626' }}>
                  <Trash2 className="h-3.5 w-3.5" /> Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>
      <div className="flex justify-end">
        <Button
          onClick={onSaveMessage}
          variant="outline"
          className="whitespace-nowrap rounded-[8px]"
          disabled={templateLimitReached}
          style={{ borderColor: '#2563EB', color: '#2563EB' }}
        >
          <Plus className="h-4 w-4 mr-2" />
          Save Current Message
        </Button>
      </div>
    </div>
  );
}
