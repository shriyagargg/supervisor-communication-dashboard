import { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { ExistingTeamsTab } from './recipients/existing-teams-tab';
import { IndividualUsersTab } from './recipients/individual-users-tab';
import { OrganizationalUnitsTab } from './recipients/organizational-units-tab';

export interface Team {
  id: string;
  name: string;
  memberCount: number;
}

export interface User {
  id: string;
  name: string;
  email: string;
}

export interface OrgUnit {
  id: string;
  name: string;
  members: User[];
  expanded?: boolean;
}

interface RecipientsSectionProps {
  selectedTeams: Team[];
  onTeamsChange: (teams: Team[]) => void;
  selectedUsers: User[];
  onUsersChange: (users: User[]) => void;
  selectedUnits: OrgUnit[];
  onUnitsChange: (units: OrgUnit[]) => void;
}

export function RecipientsSection({
  selectedTeams,
  onTeamsChange,
  selectedUsers,
  onUsersChange,
  selectedUnits,
  onUnitsChange,
}: RecipientsSectionProps) {
  const [activeTab, setActiveTab] = useState('teams');

  return (
    <div className="space-y-4">
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-3 rounded-[10px] p-1" style={{ backgroundColor: '#F3F4F6' }}>
          <TabsTrigger value="teams">Existing Teams ({selectedTeams.length})</TabsTrigger>
          <TabsTrigger value="users">Users ({selectedUsers.length})</TabsTrigger>
          <TabsTrigger value="units">Levels ({selectedUnits.length})</TabsTrigger>
        </TabsList>
        
        <TabsContent value="teams" className="mt-4">
          <div
            className="rounded-[10px] border p-4"
            style={{ borderColor: '#E5E7EB', backgroundColor: '#FBFCFE' }}
          >
            <ExistingTeamsTab selectedTeams={selectedTeams} onTeamsChange={onTeamsChange} />
          </div>
        </TabsContent>
        
        <TabsContent value="users" className="mt-4">
          <div
            className="rounded-[10px] border p-4"
            style={{ borderColor: '#E5E7EB', backgroundColor: '#FBFCFE' }}
          >
            <IndividualUsersTab selectedUsers={selectedUsers} onUsersChange={onUsersChange} />
          </div>
        </TabsContent>
        
        <TabsContent value="units" className="mt-4">
          <div
            className="rounded-[10px] border p-4"
            style={{ borderColor: '#E5E7EB', backgroundColor: '#FBFCFE' }}
          >
            <OrganizationalUnitsTab selectedUnits={selectedUnits} onUnitsChange={onUnitsChange} />
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
