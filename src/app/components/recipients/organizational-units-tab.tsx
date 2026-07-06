import { useState } from 'react';
import { ChevronDown, ChevronRight, Edit2, Search, Trash2, Users, X } from 'lucide-react';
import { Badge } from '../ui/badge';
import { OrgUnit, User } from '../recipients-section';

const mockOrgUnits: OrgUnit[] = [
  {
    id: 'unit1',
    name: 'Unit 1 – Vice Presidents',
    members: [
      { id: 'vp1', name: 'Rahul Sharma', email: 'rahul.sharma@company.com' },
      { id: 'vp2', name: 'Priya Verma', email: 'priya.verma@company.com' },
      { id: 'vp3', name: 'Amit Kumar', email: 'amit.kumar@company.com' },
      { id: 'vp4', name: 'Sunita Rao', email: 'sunita.rao@company.com' },
      { id: 'vp5', name: 'Ramesh Joshi', email: 'ramesh.joshi@company.com' },
    ],
  },
  {
    id: 'unit2',
    name: 'Unit 2 – Regional Managers',
    members: [
      { id: 'rm1', name: 'Ananya Singh', email: 'ananya.singh@company.com' },
      { id: 'rm2', name: 'Vikram Patel', email: 'vikram.patel@company.com' },
      { id: 'rm3', name: 'Neha Gupta', email: 'neha.gupta@company.com' },
      { id: 'rm4', name: 'Arjun Mehta', email: 'arjun.mehta@company.com' },
      { id: 'rm5', name: 'Divya Nair', email: 'divya.nair@company.com' },
      { id: 'rm6', name: 'Suresh Iyer', email: 'suresh.iyer@company.com' },
      { id: 'rm7', name: 'Kavita Reddy', email: 'kavita.reddy@company.com' },
      { id: 'rm8', name: 'Deepak Saxena', email: 'deepak.saxena@company.com' },
      { id: 'rm9', name: 'Pooja Mishra', email: 'pooja.mishra@company.com' },
      { id: 'rm10', name: 'Sanjay Tiwari', email: 'sanjay.tiwari@company.com' },
      { id: 'rm11', name: 'Ritu Agarwal', email: 'ritu.agarwal@company.com' },
      { id: 'rm12', name: 'Nitin Dubey', email: 'nitin.dubey@company.com' },
    ],
  },
  {
    id: 'unit3',
    name: 'Unit 3 – Branch Managers',
    members: Array.from({ length: 18 }, (_, i) => ({
      id: `bm${i + 1}`,
      name: ['Meera Krishnan', 'Tarun Bose', 'Sneha Pillai', 'Karan Malhotra', 'Isha Soni',
             'Rajesh Verma', 'Nisha Kapoor', 'Vivek Sharma', 'Preeti Yadav', 'Anil Bajaj',
             'Swati Dixit', 'Rohit Chandra', 'Anjali Seth', 'Harish Menon', 'Puja Dutta',
             'Gaurav Pandey', 'Smita Kulkarni', 'Ashish Bansal'][i],
      email: `member.bm${i + 1}@company.com`,
    })),
  },
  {
    id: 'unit4',
    name: 'Unit 4 – Team Leads',
    members: Array.from({ length: 30 }, (_, i) => ({
      id: `tl${i + 1}`,
      name: `Team Lead ${i + 1}`,
      email: `teamlead${i + 1}@company.com`,
    })),
  },
  {
    id: 'unit5',
    name: 'Unit 5 – Collection Agents',
    members: Array.from({ length: 80 }, (_, i) => ({
      id: `ca${i + 1}`,
      name: `Agent ${i + 1}`,
      email: `agent${i + 1}@company.com`,
    })),
  },
];

interface OrganizationalUnitsTabProps {
  selectedUnits: OrgUnit[];
  onUnitsChange: (units: OrgUnit[]) => void;
}

export function OrganizationalUnitsTab({ selectedUnits, onUnitsChange }: OrganizationalUnitsTabProps) {
  const [expandedUnits, setExpandedUnits] = useState<string[]>(['unit1']);
  const [unitSearch, setUnitSearch] = useState('');

  const toggleExpand = (unitId: string) => {
    setExpandedUnits((prev) =>
      prev.includes(unitId) ? prev.filter((id) => id !== unitId) : [...prev, unitId]
    );
  };

  const isUnitSelected = (unitId: string) => selectedUnits.some((u) => u.id === unitId);

  const getSelectedUnit = (unitId: string) => selectedUnits.find((u) => u.id === unitId);

  const handleUnitCheckbox = (unit: OrgUnit) => {
    if (isUnitSelected(unit.id)) {
      onUnitsChange(selectedUnits.filter((u) => u.id !== unit.id));
    } else {
      onUnitsChange([...selectedUnits, { ...unit }]);
    }
  };

  const handleMemberCheckbox = (unit: OrgUnit, member: User) => {
    const selectedUnit = getSelectedUnit(unit.id);
    if (selectedUnit) {
      // Unit is selected — toggle individual member
      const hasMember = selectedUnit.members.some((m) => m.id === member.id);
      const updatedMembers = hasMember
        ? selectedUnit.members.filter((m) => m.id !== member.id)
        : [...selectedUnit.members, member];

      if (updatedMembers.length === 0) {
        onUnitsChange(selectedUnits.filter((u) => u.id !== unit.id));
      } else {
        onUnitsChange(
          selectedUnits.map((u) => (u.id === unit.id ? { ...u, members: updatedMembers } : u))
        );
      }
    } else {
      // Unit not selected — select just this member as a partial unit entry
      const existing = selectedUnits.find((u) => u.id === `${unit.id}_partial`);
      if (existing) {
        const hasMember = existing.members.some((m) => m.id === member.id);
        const updatedMembers = hasMember
          ? existing.members.filter((m) => m.id !== member.id)
          : [...existing.members, member];
        if (updatedMembers.length === 0) {
          onUnitsChange(selectedUnits.filter((u) => u.id !== `${unit.id}_partial`));
        } else {
          onUnitsChange(
            selectedUnits.map((u) =>
              u.id === `${unit.id}_partial` ? { ...u, members: updatedMembers } : u
            )
          );
        }
      } else {
        onUnitsChange([
          ...selectedUnits,
          { id: `${unit.id}_partial`, name: unit.name, members: [member] },
        ]);
      }
    }
  };

  const isMemberSelected = (unit: OrgUnit, memberId: string) => {
    const sel = selectedUnits.find(
      (u) => u.id === unit.id || u.id === `${unit.id}_partial`
    );
    return sel ? sel.members.some((m) => m.id === memberId) : false;
  };

  const handleRemoveUnit = (unitId: string) => {
    onUnitsChange(selectedUnits.filter((u) => u.id !== unitId));
  };

  const chipUnits = selectedUnits.filter((u) => !u.id.endsWith('_partial'));
  const chipPartials = selectedUnits.filter((u) => u.id.endsWith('_partial'));
  const filteredUnits = mockOrgUnits.filter((unit) =>
    unit.name.toLowerCase().includes(unitSearch.toLowerCase()) ||
    unit.members.some((member) => member.name.toLowerCase().includes(unitSearch.toLowerCase()))
  );

  return (
    <div className="space-y-4">
      <div className="flex items-end justify-between gap-3">
        <div>
          <div className="text-sm font-semibold" style={{ color: '#111111' }}>Levels</div>
          <div className="text-xs mt-0.5" style={{ color: '#666666' }}>Select entire levels or individual members.</div>
        </div>
      </div>
      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2" style={{ color: '#666666' }} />
        <input
          value={unitSearch}
          onChange={(e) => setUnitSearch(e.target.value)}
          placeholder="Search levels or members..."
          className="h-10 w-full rounded-[8px] border bg-white pl-9 pr-3 text-sm outline-none"
          style={{ borderColor: '#E5E7EB', color: '#111111' }}
        />
      </div>
      <div className="grid grid-cols-1 gap-3" style={{ maxHeight: '360px', overflowY: 'auto' }}>
        {filteredUnits.map((unit) => {
          const isExpanded = expandedUnits.includes(unit.id);
          const isSelected = isUnitSelected(unit.id);
          const partialKey = `${unit.id}_partial`;
          const partialUnit = selectedUnits.find((u) => u.id === partialKey);

          return (
            <div
              key={unit.id}
              className="rounded-[10px] border bg-white transition-all hover:shadow-sm"
              style={{ borderColor: isSelected || partialUnit ? '#2563EB' : '#E5E7EB' }}
            >
              <div className="flex items-center gap-3 px-4 py-3">
                <input
                  type="checkbox"
                  checked={isSelected}
                  onChange={() => handleUnitCheckbox(unit)}
                  className="rounded accent-blue-600 cursor-pointer"
                  aria-label={`Select ${unit.name}`}
                />
                <button
                  onClick={() => toggleExpand(unit.id)}
                  className="flex items-center gap-2 flex-1 text-left"
                >
                  {isExpanded ? (
                    <ChevronDown className="h-4 w-4 flex-shrink-0" style={{ color: '#666666' }} />
                  ) : (
                    <ChevronRight className="h-4 w-4 flex-shrink-0" style={{ color: '#666666' }} />
                  )}
                  <span className="text-sm font-medium" style={{ color: '#111111' }}>{unit.name}</span>
                  <span className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs" style={{ color: '#666666', backgroundColor: '#F3F4F6' }}>
                    <Users className="h-3 w-3" />
                    {unit.members.length} members
                  </span>
                </button>
                <div className="flex items-center gap-1">
                  <button className="rounded-[6px] p-1.5 hover:bg-blue-50" style={{ color: '#2563EB' }} title="Edit level">
                    <Edit2 className="h-3.5 w-3.5" />
                  </button>
                  <button className="rounded-[6px] p-1.5 hover:bg-red-50" style={{ color: '#DC2626' }} title="Delete level">
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {isExpanded && (
                <div className="border-t px-4 py-3 space-y-1" style={{ borderColor: '#E5E7EB', backgroundColor: '#F9FAFB' }}>
                  {unit.members.map((member) => (
                    <div key={member.id} className="flex items-center gap-3 px-2 py-1.5 rounded hover:bg-gray-100">
                      <input
                        type="checkbox"
                        checked={isMemberSelected(unit, member.id)}
                        onChange={() => handleMemberCheckbox(unit, member)}
                        className="rounded accent-blue-600 cursor-pointer"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="text-sm" style={{ color: '#111111' }}>{member.name}</div>
                        <div className="text-xs" style={{ color: '#666666' }}>{member.email}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
      {filteredUnits.length === 0 && (
        <div className="rounded-[10px] border border-dashed bg-white py-8 text-center" style={{ borderColor: '#D1D5DB' }}>
          <Users className="h-6 w-6 mx-auto mb-2" style={{ color: '#9CA3AF' }} />
          <div className="text-sm font-medium" style={{ color: '#111111' }}>No levels found</div>
          <div className="text-xs mt-1" style={{ color: '#666666' }}>Try a different search term.</div>
        </div>
      )}

      {(chipUnits.length > 0 || chipPartials.length > 0) && (
        <div className="flex flex-wrap gap-2">
          {chipUnits.map((unit) => (
            <Badge
              key={unit.id}
              className="px-3 py-1.5 rounded-[10px] flex items-center gap-2 text-xs"
              style={{ backgroundColor: '#EFF6FF', color: '#2563EB', border: '1px solid #BFDBFE' }}
            >
              {unit.name}
              <span className="opacity-70">({unit.members.length})</span>
              <button onClick={() => handleRemoveUnit(unit.id)} className="hover:opacity-70">
                <X className="h-3 w-3" />
              </button>
            </Badge>
          ))}
          {chipPartials.map((unit) => (
            <Badge
              key={unit.id}
              className="px-3 py-1.5 rounded-[10px] flex items-center gap-2 text-xs"
              style={{ backgroundColor: '#F0FDF4', color: '#16A34A', border: '1px solid #BBF7D0' }}
            >
              {unit.name}
              <span className="opacity-70">({unit.members.length} selected)</span>
              <button onClick={() => handleRemoveUnit(unit.id)} className="hover:opacity-70">
                <X className="h-3 w-3" />
              </button>
            </Badge>
          ))}
        </div>
      )}
    </div>
  );
}
