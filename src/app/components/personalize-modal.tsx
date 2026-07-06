import { useEffect } from 'react';
import { Download, Upload, Plus, Trash2, X } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { MergeField } from './message-editor';

export interface PersonalizedRow {
  id: string;
  recipientName: string;
  recipientEmail: string;
  data: Record<string, string>;
}

interface PersonalizeModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mergeFields: MergeField[];
  rows: PersonalizedRow[];
  onRowsChange: (rows: PersonalizedRow[]) => void;
}

export function PersonalizeModal({
  open,
  onOpenChange,
  mergeFields,
  rows,
  onRowsChange,
}: PersonalizeModalProps) {
  const handleGenerateTemplate = () => {
    const headers = ['Recipient Name', 'Recipient Email', ...mergeFields.map((f) => f.name)];
    const csvContent = [
      headers.join(','),
      ...rows.map((row) =>
        [
          `"${row.recipientName}"`,
          `"${row.recipientEmail}"`,
          ...mergeFields.map((field) => `"${row.data[field.id] || ''}"`),
        ].join(',')
      ),
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'message-template.csv';
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const handleAddRow = () => {
    const newRow: PersonalizedRow = {
      id: Date.now().toString(),
      recipientName: '',
      recipientEmail: '',
      data: Object.fromEntries(mergeFields.map((f) => [f.id, ''])),
    };
    onRowsChange([...rows, newRow]);
  };

  const handleRemoveRow = (id: string) => {
    if (rows.length > 1) onRowsChange(rows.filter((row) => row.id !== id));
  };

  const handleUpdateRow = (id: string, field: string, value: string) => {
    onRowsChange(
      rows.map((row) =>
        row.id === id
          ? field === 'recipientName' || field === 'recipientEmail'
            ? { ...row, [field]: value }
            : { ...row, data: { ...row.data, [field]: value } }
          : row
      )
    );
  };

  // Sync row data keys with merge fields
  useEffect(() => {
    onRowsChange(
      rows.map((row) => {
        const updated: Record<string, string> = {};
        mergeFields.forEach((f) => {
          updated[f.id] = row.data[f.id] ?? '';
        });
        return { ...row, data: updated };
      })
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mergeFields]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-6xl" style={{ maxHeight: '90vh', display: 'flex', flexDirection: 'column' }}>
        <DialogHeader>
          <DialogTitle style={{ color: '#111111' }}>Personalize Messages</DialogTitle>
          <p className="text-sm" style={{ color: '#666666' }}>
            Each row is one recipient. Columns are automatically synced with your message variables.
          </p>
        </DialogHeader>

        <div className="flex gap-2 py-3 border-b" style={{ borderColor: '#E5E7EB' }}>
          <Button
            onClick={handleGenerateTemplate}
            variant="outline"
            size="sm"
            className="flex items-center gap-2 text-sm"
            style={{ borderColor: '#E5E7EB' }}
          >
            <Download className="h-4 w-4" />
            Generate Excel Template
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="flex items-center gap-2 text-sm"
            style={{ borderColor: '#E5E7EB' }}
          >
            <Upload className="h-4 w-4" />
            Upload Filled Template
          </Button>
        </div>

        {mergeFields.length === 0 ? (
          <div className="flex-1 flex items-center justify-center py-12" style={{ color: '#666666' }}>
            <div className="text-center">
              <div className="text-2xl mb-2">📝</div>
              <p className="text-sm">No variables in your message yet.</p>
              <p className="text-sm">Insert variables using the toolbar to create columns here.</p>
            </div>
          </div>
        ) : (
          <div className="flex-1 overflow-auto border rounded-[10px]" style={{ borderColor: '#E5E7EB' }}>
            <table className="w-full text-sm" style={{ minWidth: '600px' }}>
              <thead className="sticky top-0 z-10" style={{ backgroundColor: '#F9FAFB' }}>
                <tr>
                  <th
                    className="p-3 text-left text-xs font-semibold border-b"
                    style={{ borderColor: '#E5E7EB', color: '#111111', minWidth: '140px' }}
                  >
                    Recipient Name
                  </th>
                  <th
                    className="p-3 text-left text-xs font-semibold border-b"
                    style={{ borderColor: '#E5E7EB', color: '#111111', minWidth: '180px' }}
                  >
                    Recipient Email
                  </th>
                  {mergeFields.map((field) => (
                    <th
                      key={field.id}
                      className="p-3 text-left border-b"
                      style={{ borderColor: '#E5E7EB', minWidth: '140px' }}
                    >
                      <div className="flex items-center gap-1.5">
                        <span
                          className="text-xs font-semibold px-2 py-0.5 rounded"
                          style={{ backgroundColor: '#EFF6FF', color: '#2563EB' }}
                        >
                          {field.placeholder}
                        </span>
                      </div>
                    </th>
                  ))}
                  <th className="p-3 border-b w-10" style={{ borderColor: '#E5E7EB' }}></th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row, idx) => (
                  <tr
                    key={row.id}
                    className="hover:bg-gray-50"
                    style={{ backgroundColor: idx % 2 === 0 ? 'white' : '#FAFAFA' }}
                  >
                    <td className="p-2 border-b" style={{ borderColor: '#E5E7EB' }}>
                      <Input
                        value={row.recipientName}
                        onChange={(e) => handleUpdateRow(row.id, 'recipientName', e.target.value)}
                        placeholder="Name"
                        className="h-8 text-sm border-0 focus-visible:ring-1"
                      />
                    </td>
                    <td className="p-2 border-b" style={{ borderColor: '#E5E7EB' }}>
                      <Input
                        value={row.recipientEmail}
                        onChange={(e) => handleUpdateRow(row.id, 'recipientEmail', e.target.value)}
                        placeholder="Email"
                        className="h-8 text-sm border-0 focus-visible:ring-1"
                      />
                    </td>
                    {mergeFields.map((field) => (
                      <td key={field.id} className="p-2 border-b" style={{ borderColor: '#E5E7EB' }}>
                        <Input
                          value={row.data[field.id] || ''}
                          onChange={(e) => handleUpdateRow(row.id, field.id, e.target.value)}
                          placeholder={field.name}
                          className="h-8 text-sm border-0 focus-visible:ring-1"
                        />
                      </td>
                    ))}
                    <td className="p-2 border-b text-center" style={{ borderColor: '#E5E7EB' }}>
                      <button
                        onClick={() => handleRemoveRow(row.id)}
                        className="p-1 hover:bg-red-50 rounded"
                        disabled={rows.length === 1}
                        title="Remove row"
                      >
                        <X className="h-3.5 w-3.5" style={{ color: '#666666' }} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="pt-3">
          <Button
            onClick={handleAddRow}
            variant="outline"
            size="sm"
            className="flex items-center gap-2 text-sm"
            style={{ borderColor: '#E5E7EB' }}
          >
            <Plus className="h-4 w-4" />
            Add Row
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
