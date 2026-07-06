import { useState } from 'react';
import { Check, ChevronDown, ChevronsUpDown, Edit2, Plus, Search, Trash2, Users, X } from 'lucide-react';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '../ui/dialog';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '../ui/command';
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover';
import { Team, User } from '../recipients-section';

const defaultTeams: Team[] = [
  { id: 't1', name: 'Collection Team A', memberCount: 14 },
  { id: 't2', name: 'North Region', memberCount: 22 },
  { id: 't3', name: 'Recovery Team', memberCount: 10 },
  { id: 't4', name: 'South Region', memberCount: 18 },
  { id: 't5', name: 'Premium Collections', memberCount: 8 },
  { id: 't6', name: 'Digital Recovery Team', memberCount: 12 },
];

const availableMembers: User[] = [
  { id: 'u1', name: 'Rahul Sharma', email: 'rahul.sharma@company.com' },
  { id: 'u2', name: 'Ananya Singh', email: 'ananya.singh@company.com' },
  { id: 'u3', name: 'Priya Verma', email: 'priya.verma@company.com' },
  { id: 'u4', name: 'Amit Kumar', email: 'amit.kumar@company.com' },
  { id: 'u5', name: 'Neha Gupta', email: 'neha.gupta@company.com' },
  { id: 'u6', name: 'Vikram Patel', email: 'vikram.patel@company.com' },
  { id: 'u7', name: 'Divya Nair', email: 'divya.nair@company.com' },
  { id: 'u8', name: 'Arjun Mehta', email: 'arjun.mehta@company.com' },
];

interface ExistingTeamsTabProps {
  selectedTeams: Team[];
  onTeamsChange: (teams: Team[]) => void;
}

export function ExistingTeamsTab({ selectedTeams, onTeamsChange }: ExistingTeamsTabProps) {
  const [open, setOpen] = useState(false);
  const [allTeams, setAllTeams] = useState<Team[]>(defaultTeams);
  const [showCreateTeam, setShowCreateTeam] = useState(false);
  const [editingTeam, setEditingTeam] = useState<Team | null>(null);
  const [newTeamName, setNewTeamName] = useState('');
  const [searchMembers, setSearchMembers] = useState('');
  const [teamSearch, setTeamSearch] = useState('');
  const [pickedMembers, setPickedMembers] = useState<User[]>([]);
  const [expandedTeamIds, setExpandedTeamIds] = useState<string[]>([]);

  const handleSelectTeam = (team: Team) => {
    if (selectedTeams.find((t) => t.id === team.id)) {
      onTeamsChange(selectedTeams.filter((t) => t.id !== team.id));
    } else {
      onTeamsChange([...selectedTeams, team]);
    }
  };

  const handleRemoveTeam = (teamId: string) => {
    onTeamsChange(selectedTeams.filter((t) => t.id !== teamId));
  };

  const handleSaveTeam = () => {
    if (!newTeamName.trim()) return;
    if (editingTeam) {
      const updatedTeam: Team = {
        ...editingTeam,
        name: newTeamName.trim(),
        memberCount: pickedMembers.length || editingTeam.memberCount,
      };
      setAllTeams(allTeams.map((team) => (team.id === editingTeam.id ? updatedTeam : team)));
      onTeamsChange(selectedTeams.map((team) => (team.id === editingTeam.id ? updatedTeam : team)));
      setShowCreateTeam(false);
      setEditingTeam(null);
      setNewTeamName('');
      setPickedMembers([]);
      setSearchMembers('');
      return;
    }
    const newTeam: Team = {
      id: `t${Date.now()}`,
      name: newTeamName.trim(),
      memberCount: pickedMembers.length || 1,
    };
    setAllTeams([...allTeams, newTeam]);
    onTeamsChange([...selectedTeams, newTeam]);
    setShowCreateTeam(false);
    setNewTeamName('');
    setPickedMembers([]);
    setSearchMembers('');
  };

  const handleEditTeam = (team: Team) => {
    setEditingTeam(team);
    setNewTeamName(team.name);
    setPickedMembers(availableMembers.slice(0, Math.min(team.memberCount, availableMembers.length)));
    setSearchMembers('');
    setShowCreateTeam(true);
  };

  const handleDeleteTeam = (team: Team) => {
    if (!window.confirm(`Delete team "${team.name}"?`)) return;
    setAllTeams(allTeams.filter((item) => item.id !== team.id));
    onTeamsChange(selectedTeams.filter((item) => item.id !== team.id));
  };

  const toggleMember = (user: User) => {
    if (pickedMembers.find((m) => m.id === user.id)) {
      setPickedMembers(pickedMembers.filter((m) => m.id !== user.id));
    } else {
      setPickedMembers([...pickedMembers, user]);
    }
  };

  const filteredMembers = availableMembers.filter(
    (user) =>
      user.name.toLowerCase().includes(searchMembers.toLowerCase()) ||
      user.email.toLowerCase().includes(searchMembers.toLowerCase())
  );
  const filteredTeams = allTeams.filter((team) =>
    team.name.toLowerCase().includes(teamSearch.toLowerCase())
  );
  const toggleExpanded = (teamId: string) => {
    setExpandedTeamIds((ids) => ids.includes(teamId) ? ids.filter((id) => id !== teamId) : [...ids, teamId]);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-end justify-between gap-3">
        <div>
          <div className="text-sm font-semibold" style={{ color: '#111111' }}>Existing Teams</div>
          <div className="text-xs mt-0.5" style={{ color: '#666666' }}>Manage reusable recipient groups.</div>
        </div>
        <Button onClick={() => { setOpen(false); setShowCreateTeam(true); }} className="whitespace-nowrap" style={{ backgroundColor: '#2563EB', color: 'white' }}>
          <Plus className="h-4 w-4 mr-2" />
          Create Team
        </Button>
      </div>
      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2" style={{ color: '#666666' }} />
        <Input
          placeholder="Search existing teams..."
          value={teamSearch}
          onChange={(e) => setTeamSearch(e.target.value)}
          className="h-10 pl-9 text-sm bg-white"
          style={{ borderColor: '#E5E7EB' }}
        />
      </div>
      <div className="flex gap-2">
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              role="combobox"
              aria-expanded={open}
              className="flex-1 justify-between"
              style={{ borderColor: '#E5E7EB' }}
            >
              <span style={{ color: '#666666' }}>Select teams...</span>
              <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-[500px] p-0" align="start">
            <Command>
              <CommandInput placeholder="Search teams..." />
              <CommandList>
                <CommandEmpty>No team found.</CommandEmpty>
                <CommandGroup>
                  {filteredTeams.map((team) => (
                    <CommandItem key={team.id} onSelect={() => handleSelectTeam(team)}>
                      <Check
                        className={`mr-2 h-4 w-4 ${
                          selectedTeams.find((t) => t.id === team.id) ? 'opacity-100' : 'opacity-0'
                        }`}
                      />
                      <div className="flex-1">
                        <div style={{ color: '#111111' }}>{team.name}</div>
                        <div className="text-sm" style={{ color: '#666666' }}>
                          {team.memberCount} members
                        </div>
                      </div>
                    </CommandItem>
                  ))}
                </CommandGroup>
              </CommandList>
            </Command>
          </PopoverContent>
        </Popover>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {filteredTeams.map((team) => {
          const selected = selectedTeams.some((selectedTeam) => selectedTeam.id === team.id);
          const expanded = expandedTeamIds.includes(team.id);
          return (
            <div
              key={team.id}
              className="text-left rounded-[10px] border p-4 transition-all hover:shadow-sm"
              style={{
                borderColor: selected ? '#2563EB' : '#E5E7EB',
                backgroundColor: selected ? '#F0F7FF' : '#FFFFFF',
                boxShadow: selected ? '0 0 0 1px rgba(37,99,235,0.10)' : 'none',
              }}
            >
              <button className="w-full text-left" onClick={() => handleSelectTeam(team)} aria-pressed={selected}>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-sm font-medium" style={{ color: selected ? '#2563EB' : '#111111' }}>
                      {team.name}
                    </div>
                    <div className="mt-2 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs" style={{ color: '#666666', backgroundColor: '#F3F4F6' }}>
                      <Users className="h-3 w-3" />
                      {team.memberCount} members
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className={`h-4 w-4 flex-shrink-0 ${selected ? 'opacity-100' : 'opacity-0'}`} style={{ color: '#2563EB' }} />
                    <ChevronDown className={`h-4 w-4 transition-transform ${expanded ? 'rotate-180' : ''}`} style={{ color: '#666666' }} />
                  </div>
                </div>
              </button>
              {expanded && (
                <div className="mt-3 rounded-[8px] border px-3 py-2 text-xs" style={{ borderColor: '#E5E7EB', backgroundColor: '#F9FAFB', color: '#666666' }}>
                  Includes active collectors, branch leads, and supervisors assigned to this group.
                </div>
              )}
              <div className="flex items-center justify-between gap-1 mt-3 pt-3 border-t" style={{ borderColor: '#E5E7EB' }}>
                <button onClick={() => toggleExpanded(team.id)} className="text-xs rounded px-2 py-1 hover:bg-gray-100" style={{ color: '#666666' }}>
                  {expanded ? 'Collapse' : 'Expand'}
                </button>
                <div className="flex items-center gap-1">
                <button
                  onClick={() => handleEditTeam(team)}
                  className="text-xs flex items-center gap-1 px-2 py-1 rounded hover:bg-blue-50"
                  style={{ color: '#2563EB' }}
                  title="Edit Team"
                >
                  <Edit2 className="h-3 w-3" />
                  Edit
                </button>
                <button
                  onClick={() => handleDeleteTeam(team)}
                  className="text-xs flex items-center gap-1 px-2 py-1 rounded hover:bg-red-50"
                  style={{ color: '#DC2626' }}
                  title="Delete Team"
                >
                  <Trash2 className="h-3 w-3" />
                  Delete
                </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
      {filteredTeams.length === 0 && (
        <div className="text-center py-8 rounded-[10px] border border-dashed bg-white" style={{ color: '#666666', borderColor: '#D1D5DB' }}>
          <Users className="h-6 w-6 mx-auto mb-2" style={{ color: '#9CA3AF' }} />
          <div className="text-sm font-medium" style={{ color: '#111111' }}>No teams found</div>
          <div className="text-xs mt-1">Try a different search or create a new team.</div>
        </div>
      )}

      {selectedTeams.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {selectedTeams.map((team) => (
            <Badge
              key={team.id}
              className="px-3 py-1.5 rounded-[10px] flex items-center gap-2"
              style={{ backgroundColor: '#EFF6FF', color: '#2563EB', border: '1px solid #BFDBFE' }}
            >
              {team.name}
              <button onClick={() => handleRemoveTeam(team.id)} className="hover:opacity-70">
                <X className="h-3 w-3" />
              </button>
            </Badge>
          ))}
        </div>
      )}

      {/* Create Team Modal */}
      <Dialog open={showCreateTeam} onOpenChange={(open) => {
        setShowCreateTeam(open);
        if (!open) {
          setEditingTeam(null);
          setNewTeamName('');
          setPickedMembers([]);
          setSearchMembers('');
        }
      }}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle style={{ color: '#111111' }}>{editingTeam ? 'Edit Team' : 'Create New Team'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label style={{ color: '#111111' }}>Team Name <span style={{ color: '#EF4444' }}>*</span></Label>
              <Input
                placeholder="e.g. West Region Collections"
                value={newTeamName}
                onChange={(e) => setNewTeamName(e.target.value)}
                style={{ borderColor: '#E5E7EB' }}
              />
            </div>
            <div className="space-y-1.5">
              <Label style={{ color: '#111111' }}>Search Members</Label>
              <Input
                placeholder="Search by name or email"
                value={searchMembers}
                onChange={(e) => setSearchMembers(e.target.value)}
                style={{ borderColor: '#E5E7EB' }}
              />
            </div>
            <div className="space-y-1.5">
              <Label style={{ color: '#111111' }}>Available Members</Label>
              <div className="border rounded-[10px] divide-y max-h-40 overflow-y-auto" style={{ borderColor: '#E5E7EB' }}>
                {filteredMembers.map((user) => (
                  <div
                    key={user.id}
                    className="flex items-center gap-3 px-3 py-2 hover:bg-gray-50 cursor-pointer"
                    onClick={() => toggleMember(user)}
                  >
                    <input
                      type="checkbox"
                      checked={pickedMembers.find((m) => m.id === user.id) !== undefined}
                      onChange={() => toggleMember(user)}
                      className="rounded accent-blue-600"
                      onClick={(e) => e.stopPropagation()}
                    />
                    <div>
                      <div className="text-sm" style={{ color: '#111111' }}>{user.name}</div>
                      <div className="text-xs" style={{ color: '#666666' }}>{user.email}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            {pickedMembers.length > 0 && (
              <div className="space-y-1.5">
                <Label style={{ color: '#111111' }}>Selected Members ({pickedMembers.length})</Label>
                <div className="flex flex-wrap gap-2">
                  {pickedMembers.map((member) => (
                    <Badge
                      key={member.id}
                      className="px-2.5 py-1 rounded-[10px] flex items-center gap-1.5 text-xs"
                      style={{ backgroundColor: '#EFF6FF', color: '#2563EB', border: '1px solid #BFDBFE' }}
                    >
                      {member.name}
                      <button onClick={() => toggleMember(member)} className="hover:opacity-70">
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowCreateTeam(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleSaveTeam}
              disabled={!newTeamName.trim()}
              style={{ backgroundColor: '#2563EB', color: 'white' }}
            >
              {editingTeam ? 'Update Team' : 'Save Team'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
