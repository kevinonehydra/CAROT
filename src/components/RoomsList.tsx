import { AuditRoom } from '@/types/audit';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Camera, Video, CheckCircle, Clock, AlertCircle } from 'lucide-react';

interface RoomsListProps {
  rooms: AuditRoom[];
  onCapture: (roomId: string) => void;
}

export function RoomsList({ rooms, onCapture }: RoomsListProps) {
  const statusIcons = {
    pending: <Clock className="w-3.5 h-3.5 text-muted-foreground" />,
    'in-progress': <AlertCircle className="w-3.5 h-3.5 text-primary" />,
    completed: <CheckCircle className="w-3.5 h-3.5 text-success" />,
  };

  return (
    <div className="space-y-2">
      {rooms.map(room => (
        <div
          key={room.id}
          className="bg-card border border-border rounded-lg p-4 flex items-center justify-between hover:border-primary/20 transition-colors"
        >
          <div className="flex items-center gap-3">
            {statusIcons[room.status]}
            <div>
              <p className="font-mono text-xs font-semibold text-foreground">{room.name}</p>
              <p className="text-[10px] font-mono text-muted-foreground mt-0.5">
                {room.evidenceCount} evidence files
              </p>
            </div>
          </div>
          <Button
            size="sm"
            variant={room.status === 'completed' ? 'outline' : 'default'}
            onClick={() => onCapture(room.id)}
            className="gap-1.5 font-mono text-[10px]"
          >
            <Camera className="w-3 h-3" />
            Capture
          </Button>
        </div>
      ))}
    </div>
  );
}
