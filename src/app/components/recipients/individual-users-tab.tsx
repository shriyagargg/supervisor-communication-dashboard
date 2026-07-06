import { useState } from 'react';
import { Check, ChevronsUpDown, Search, UserCircle, X } from 'lucide-react';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '../ui/command';
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover';
import { User } from '../recipients-section';

const availableUsers: User[] = [
  { id: 'u1', name: 'Rahul Sharma', email: 'rahul.sharma@company.com' },
  { id: 'u2', name: 'Ananya Singh', email: 'ananya.singh@company.com' },
  { id: 'u3', name: 'Priya Verma', email: 'priya.verma@company.com' },
  { id: 'u4', name: 'Amit Kumar', email: 'amit.kumar@company.com' },
  { id: 'u5', name: 'Neha Gupta', email: 'neha.gupta@company.com' },
  { id: 'u6', name: 'Vikram Patel', email: 'vikram.patel@company.com' },
  { id: 'u7', name: 'Divya Nair', email: 'divya.nair@company.com' },
  { id: 'u8', name: 'Arjun Mehta', email: 'arjun.mehta@company.com' },
  { id: 'u9', name: 'Kavita Reddy', email: 'kavita.reddy@company.com' },
  { id: 'u10', name: 'Suresh Iyer', email: 'suresh.iyer@company.com' },
];

interface IndividualUsersTabProps {
  selectedUsers: User[];
  onUsersChange: (users: User[]) => void;
}

export function IndividualUsersTab({ selectedUsers, onUsersChange }: IndividualUsersTabProps) {
  const [open, setOpen] = useState(false);
  const [userSearch, setUserSearch] = useState('');

  const handleSelectUser = (user: User) => {
    if (selectedUsers.find((u) => u.id === user.id)) {
      onUsersChange(selectedUsers.filter((u) => u.id !== user.id));
    } else {
      onUsersChange([...selectedUsers, user]);
    }
  };

  const handleRemoveUser = (userId: string) => {
    onUsersChange(selectedUsers.filter((u) => u.id !== userId));
  };
  const filteredUsers = availableUsers.filter((user) =>
    user.name.toLowerCase().includes(userSearch.toLowerCase()) ||
    user.email.toLowerCase().includes(userSearch.toLowerCase())
  );

  return (
    <div className="space-y-4">
      <div>
        <div className="text-sm font-semibold" style={{ color: '#111111' }}>Users</div>
        <div className="text-xs mt-0.5" style={{ color: '#666666' }}>Add individual recipients outside of teams or levels.</div>
      </div>
      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2" style={{ color: '#666666' }} />
        <input
          value={userSearch}
          onChange={(e) => setUserSearch(e.target.value)}
          placeholder="Search users by name or email..."
          className="h-10 w-full rounded-[8px] border bg-white pl-9 pr-3 text-sm outline-none"
          style={{ borderColor: '#E5E7EB', color: '#111111' }}
        />
      </div>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            role="combobox"
            aria-expanded={open}
            className="w-full justify-between"
            style={{ borderColor: '#E5E7EB' }}
          >
            <span style={{ color: '#666666' }}>Search and select users...</span>
            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-[500px] p-0" align="start">
          <Command>
            <CommandInput placeholder="Search by name or email..." />
            <CommandList>
              <CommandEmpty>No user found.</CommandEmpty>
              <CommandGroup>
                {filteredUsers.map((user) => (
                  <CommandItem key={user.id} onSelect={() => handleSelectUser(user)}>
                    <Check
                      className={`mr-2 h-4 w-4 ${
                        selectedUsers.find((u) => u.id === user.id) ? 'opacity-100' : 'opacity-0'
                      }`}
                    />
                    <div className="flex-1">
                      <div style={{ color: '#111111' }}>{user.name}</div>
                      <div className="text-sm" style={{ color: '#666666' }}>
                        {user.email}
                      </div>
                    </div>
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {filteredUsers.map((user) => {
          const selected = selectedUsers.some((item) => item.id === user.id);
          return (
            <button
              key={user.id}
              onClick={() => handleSelectUser(user)}
              className="rounded-[10px] border bg-white p-3 text-left transition-all hover:shadow-sm"
              style={{ borderColor: selected ? '#2563EB' : '#E5E7EB', backgroundColor: selected ? '#F0F7FF' : 'white' }}
              aria-pressed={selected}
            >
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-full" style={{ backgroundColor: '#EFF6FF', color: '#2563EB' }}>
                  <UserCircle className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-medium truncate" style={{ color: '#111111' }}>{user.name}</div>
                  <div className="text-xs truncate" style={{ color: '#666666' }}>{user.email}</div>
                </div>
                <Check className={`h-4 w-4 ${selected ? 'opacity-100' : 'opacity-0'}`} style={{ color: '#2563EB' }} />
              </div>
            </button>
          );
        })}
      </div>
      {filteredUsers.length === 0 && (
        <div className="rounded-[10px] border border-dashed bg-white py-8 text-center" style={{ borderColor: '#D1D5DB' }}>
          <UserCircle className="h-6 w-6 mx-auto mb-2" style={{ color: '#9CA3AF' }} />
          <div className="text-sm font-medium" style={{ color: '#111111' }}>No users found</div>
          <div className="text-xs mt-1" style={{ color: '#666666' }}>Try a different name or email.</div>
        </div>
      )}

      {selectedUsers.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {selectedUsers.map((user) => (
            <Badge
              key={user.id}
              className="px-3 py-1.5 rounded-[10px] flex items-center gap-2"
              style={{ backgroundColor: '#EFF6FF', color: '#2563EB', border: '1px solid #BFDBFE' }}
            >
              {user.name}
              <button onClick={() => handleRemoveUser(user.id)} className="hover:opacity-70">
                <X className="h-3 w-3" />
              </button>
            </Badge>
          ))}
        </div>
      )}
    </div>
  );
}
