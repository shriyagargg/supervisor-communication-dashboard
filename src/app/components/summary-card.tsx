import { Badge } from './ui/badge';
import { Team, User, OrgUnit } from './recipients-section';
import { Bell, Mail, MessageSquare, Flag, CheckCircle } from 'lucide-react';

interface SummaryCardProps {
  selectedChannels: string[];
  selectedTeams: Team[];
  selectedUsers: User[];
  selectedUnits: OrgUnit[];
  isPriority: boolean;
  requiresAcknowledgement: boolean;
  validationErrors?: string[];
}

const channelConfig: Record<string, { icon: React.ReactNode; label: string }> = {
  'in-app': { icon: <Bell className="h-3 w-3" />, label: 'In-App' },
  'email': { icon: <Mail className="h-3 w-3" />, label: 'Email' },
  'sms': { icon: <MessageSquare className="h-3 w-3" />, label: 'SMS' },
};

export function SummaryCard({
  selectedChannels,
  selectedTeams,
  selectedUsers,
  selectedUnits,
  isPriority,
  requiresAcknowledgement,
  validationErrors = [],
}: SummaryCardProps) {
  const teamRecipients = selectedTeams.reduce((sum, t) => sum + t.memberCount, 0);
  const unitRecipients = selectedUnits.reduce((sum, u) => sum + u.members.length, 0);
  const totalRecipients = teamRecipients + selectedUsers.length + unitRecipients;

  // Build a flat list of all recipient names for the preview
  const allNames: string[] = [
    ...selectedUsers.map((u) => u.name),
    ...selectedUnits.flatMap((u) => u.members.map((m) => m.name)),
  ];
  const MAX_PREVIEW = 3;
  const previewNames = allNames.slice(0, MAX_PREVIEW);
  const remaining = allNames.length - MAX_PREVIEW;

  return (
    <div
      className="border rounded-[10px] p-4 space-y-4 sticky top-6"
      style={{ borderColor: '#E5E7EB', backgroundColor: 'white', boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}
    >
      <h3 className="text-sm font-semibold" style={{ color: '#111111' }}>Summary</h3>

      {/* Validation Errors */}
      {validationErrors.length > 0 && (
        <div className="rounded-[8px] p-3 space-y-1" style={{ backgroundColor: '#FEF2F2', border: '1px solid #FECACA' }}>
          {validationErrors.map((err, i) => (
            <div key={i} className="flex items-start gap-2 text-xs" style={{ color: '#DC2626' }}>
              <span className="mt-0.5">⚠</span>
              <span>{err}</span>
            </div>
          ))}
        </div>
      )}

      {/* Total Recipients */}
      <div className="pb-3 border-b" style={{ borderColor: '#E5E7EB' }}>
        <div className="text-xs mb-1" style={{ color: '#666666' }}>Total Recipients</div>
        <div className="text-3xl font-bold" style={{ color: totalRecipients > 0 ? '#2563EB' : '#111111' }}>
          {totalRecipients}
        </div>
      </div>

      {/* Teams */}
      <div>
        <div className="flex items-center justify-between mb-1.5">
          <div className="text-xs" style={{ color: '#666666' }}>Teams Selected</div>
          <span className="text-xs font-semibold" style={{ color: '#111111' }}>{selectedTeams.length}</span>
        </div>
        {selectedTeams.length > 0 ? (
          <div className="flex flex-wrap gap-1.5">
            {selectedTeams.map((team) => (
              <Badge
                key={team.id}
                className="text-xs px-2 py-0.5 rounded-md"
                style={{ backgroundColor: '#EFF6FF', color: '#2563EB', border: '1px solid #BFDBFE' }}
              >
                {team.name}
              </Badge>
            ))}
          </div>
        ) : (
          <div className="text-xs" style={{ color: '#BBBBBB' }}>None selected</div>
        )}
      </div>

      {/* Individual Users */}
      <div>
        <div className="flex items-center justify-between mb-1.5">
          <div className="text-xs" style={{ color: '#666666' }}>Individual Users</div>
          <span className="text-xs font-semibold" style={{ color: '#111111' }}>{selectedUsers.length}</span>
        </div>
        {selectedUsers.length > 0 ? (
          <div className="flex flex-wrap gap-1.5">
            {selectedUsers.map((user) => (
              <Badge
                key={user.id}
                className="text-xs px-2 py-0.5 rounded-md"
                style={{ backgroundColor: '#EFF6FF', color: '#2563EB', border: '1px solid #BFDBFE' }}
              >
                {user.name}
              </Badge>
            ))}
          </div>
        ) : (
          <div className="text-xs" style={{ color: '#BBBBBB' }}>None selected</div>
        )}
      </div>

      {/* Org Units */}
      <div>
        <div className="flex items-center justify-between mb-1.5">
          <div className="text-xs" style={{ color: '#666666' }}>Organizational Units</div>
          <span className="text-xs font-semibold" style={{ color: '#111111' }}>{selectedUnits.length}</span>
        </div>
        {selectedUnits.length > 0 ? (
          <div className="flex flex-wrap gap-1.5">
            {selectedUnits.map((unit) => (
              <Badge
                key={unit.id}
                className="text-xs px-2 py-0.5 rounded-md"
                style={{ backgroundColor: '#EFF6FF', color: '#2563EB', border: '1px solid #BFDBFE' }}
              >
                {unit.name.split('–')[0].trim()}
              </Badge>
            ))}
          </div>
        ) : (
          <div className="text-xs" style={{ color: '#BBBBBB' }}>None selected</div>
        )}
      </div>

      <div className="border-t pt-3 space-y-3" style={{ borderColor: '#E5E7EB' }}>
        {/* Channels */}
        <div>
          <div className="text-xs mb-1.5" style={{ color: '#666666' }}>Communication Channels</div>
          {selectedChannels.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {selectedChannels.map((ch) => (
                <Badge
                  key={ch}
                  className="text-xs px-2 py-0.5 rounded-md flex items-center gap-1"
                  style={{ backgroundColor: '#111111', color: 'white' }}
                >
                  {channelConfig[ch]?.icon}
                  {channelConfig[ch]?.label}
                </Badge>
              ))}
            </div>
          ) : (
            <div className="text-xs" style={{ color: '#BBBBBB' }}>None selected</div>
          )}
        </div>

        {/* Priority + Acknowledgement */}
        <div className="flex gap-3">
          <div className="flex-1">
            <div className="text-xs mb-1" style={{ color: '#666666' }}>Priority</div>
            <div className="flex items-center gap-1">
              <Flag className="h-3.5 w-3.5" style={{ color: isPriority ? '#EF4444' : '#CCCCCC' }} />
              <span className="text-xs" style={{ color: isPriority ? '#EF4444' : '#999999' }}>
                {isPriority ? 'High' : 'Normal'}
              </span>
            </div>
          </div>
          <div className="flex-1">
            <div className="text-xs mb-1" style={{ color: '#666666' }}>Acknowledgement</div>
            <div className="flex items-center gap-1">
              <CheckCircle className="h-3.5 w-3.5" style={{ color: requiresAcknowledgement ? '#2563EB' : '#CCCCCC' }} />
              <span className="text-xs" style={{ color: requiresAcknowledgement ? '#2563EB' : '#999999' }}>
                {requiresAcknowledgement ? 'Required' : 'Off'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Recipients Preview */}
      {allNames.length > 0 && (
        <div className="border-t pt-3" style={{ borderColor: '#E5E7EB' }}>
          <div className="text-xs mb-2" style={{ color: '#666666' }}>Recipients Preview</div>
          <div className="space-y-1">
            {previewNames.map((name, i) => (
              <div key={i} className="text-xs flex items-center gap-2">
                <div
                  className="w-5 h-5 rounded-full flex items-center justify-center text-white text-xs font-medium flex-shrink-0"
                  style={{ backgroundColor: '#2563EB' }}
                >
                  {name.charAt(0)}
                </div>
                <span style={{ color: '#111111' }}>{name}</span>
              </div>
            ))}
            {remaining > 0 && (
              <div className="text-xs pl-7" style={{ color: '#666666' }}>
                +{remaining} more
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
