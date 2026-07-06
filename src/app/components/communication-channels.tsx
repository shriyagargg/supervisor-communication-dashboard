import { useState } from 'react';
import { Bell, Mail, MessageSquare, X } from 'lucide-react';
import { Badge } from './ui/badge';

type Channel = 'in-app' | 'email' | 'sms';

interface ChannelOption {
  id: Channel;
  label: string;
  icon: React.ReactNode;
}

const channels: ChannelOption[] = [
  { id: 'in-app', label: 'In-App Notification', icon: <Bell className="h-5 w-5" /> },
  { id: 'email', label: 'Email', icon: <Mail className="h-5 w-5" /> },
  { id: 'sms', label: 'SMS', icon: <MessageSquare className="h-5 w-5" /> },
];

interface CommunicationChannelsProps {
  selectedChannels: Channel[];
  onChannelsChange: (channels: Channel[]) => void;
}

export function CommunicationChannels({ selectedChannels, onChannelsChange }: CommunicationChannelsProps) {
  const toggleChannel = (channelId: Channel) => {
    if (selectedChannels.includes(channelId)) {
      onChannelsChange(selectedChannels.filter((id) => id !== channelId));
    } else {
      onChannelsChange([...selectedChannels, channelId]);
    }
  };

  const removeChannel = (channelId: Channel) => {
    onChannelsChange(selectedChannels.filter((id) => id !== channelId));
  };

  return (
    <div className="space-y-4">
      <div>
        <h3 className="mb-3" style={{ color: '#111111' }}>Communication Channels</h3>
        <div className="grid grid-cols-3 gap-3">
          {channels.map((channel) => (
            <button
              key={channel.id}
              onClick={() => toggleChannel(channel.id)}
              className="p-4 rounded-[10px] border-2 transition-all hover:shadow-md"
              style={{
                borderColor: selectedChannels.includes(channel.id) ? '#2563EB' : '#E5E7EB',
                backgroundColor: selectedChannels.includes(channel.id) ? '#F0F7FF' : 'white',
              }}
            >
              <div className="flex flex-col items-center gap-2 text-center">
                <div style={{ color: selectedChannels.includes(channel.id) ? '#2563EB' : '#666666' }}>
                  {channel.icon}
                </div>
                <span className="text-sm" style={{ color: selectedChannels.includes(channel.id) ? '#2563EB' : '#111111' }}>
                  {channel.label}
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {selectedChannels.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {selectedChannels.map((channelId) => {
            const channel = channels.find((c) => c.id === channelId);
            return (
              <Badge
                key={channelId}
                className="px-3 py-1.5 rounded-[10px] flex items-center gap-2"
                style={{ backgroundColor: '#2563EB', color: 'white' }}
              >
                {channel?.label}
                <button onClick={() => removeChannel(channelId)} className="hover:opacity-70">
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            );
          })}
        </div>
      )}
    </div>
  );
}
