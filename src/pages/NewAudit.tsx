import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { ArrowLeft, ArrowRight, Building2, MapPin, User, Layers } from 'lucide-react';
import { STANDARD_ROOMS } from '@/types/audit';
import { createAudit } from '@/lib/audit-store';

const NewAudit = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [name, setName] = useState('');
  const [facilityName, setFacilityName] = useState('');
  const [location, setLocation] = useState('');
  const [auditor, setAuditor] = useState('');
  const [selectedRooms, setSelectedRooms] = useState<string[]>([]);

  const toggleRoom = (room: string) => {
    setSelectedRooms(prev =>
      prev.includes(room) ? prev.filter(r => r !== room) : [...prev, room]
    );
  };

  const handleCreate = () => {
    const audit = createAudit(name, facilityName, location, auditor, selectedRooms);
    navigate(`/audit/${audit.id}`);
  };

  const canProceed = step === 1
    ? name && facilityName && location && auditor
    : selectedRooms.length > 0;

  return (
    <div className="min-h-screen bg-background bg-grid">
      <header className="border-b border-border bg-card/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container flex items-center h-14">
          <Button variant="ghost" size="sm" onClick={() => step === 1 ? navigate('/') : setStep(1)} className="gap-2 font-mono text-xs">
            <ArrowLeft className="w-3.5 h-3.5" />
            {step === 1 ? 'Dashboard' : 'Back'}
          </Button>
          <div className="ml-4">
            <p className="text-xs font-mono text-muted-foreground tracking-widest uppercase">
              New Audit · Step {step}/2
            </p>
          </div>
        </div>
      </header>

      <main className="container max-w-lg py-8">
        {step === 1 ? (
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
            <div>
              <h2 className="font-mono text-lg font-bold text-foreground mb-1">Facility Details</h2>
              <p className="text-xs text-muted-foreground">Enter the data center information</p>
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <Label className="font-mono text-xs text-muted-foreground flex items-center gap-2">
                  <Layers className="w-3 h-3" /> Audit Name
                </Label>
                <Input value={name} onChange={e => setName(e.target.value)} placeholder="Q1 2026 Annual Audit" className="font-mono text-sm bg-card" />
              </div>
              <div className="space-y-2">
                <Label className="font-mono text-xs text-muted-foreground flex items-center gap-2">
                  <Building2 className="w-3 h-3" /> Facility Name
                </Label>
                <Input value={facilityName} onChange={e => setFacilityName(e.target.value)} placeholder="Equinix DC-5" className="font-mono text-sm bg-card" />
              </div>
              <div className="space-y-2">
                <Label className="font-mono text-xs text-muted-foreground flex items-center gap-2">
                  <MapPin className="w-3 h-3" /> Location
                </Label>
                <Input value={location} onChange={e => setLocation(e.target.value)} placeholder="Ashburn, VA" className="font-mono text-sm bg-card" />
              </div>
              <div className="space-y-2">
                <Label className="font-mono text-xs text-muted-foreground flex items-center gap-2">
                  <User className="w-3 h-3" /> Auditor Name
                </Label>
                <Input value={auditor} onChange={e => setAuditor(e.target.value)} placeholder="John Mitchell" className="font-mono text-sm bg-card" />
              </div>
            </div>

            <Button onClick={() => setStep(2)} disabled={!canProceed} className="w-full gap-2 font-mono text-xs">
              Select Rooms <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          </motion.div>
        ) : (
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
            <div>
              <h2 className="font-mono text-lg font-bold text-foreground mb-1">Select Areas to Audit</h2>
              <p className="text-xs text-muted-foreground">Choose the rooms and areas you'll be inspecting</p>
            </div>

            <div className="space-y-2">
              {STANDARD_ROOMS.map(room => (
                <label
                  key={room}
                  className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-all ${
                    selectedRooms.includes(room)
                      ? 'border-primary/40 bg-primary/5 glow-primary'
                      : 'border-border bg-card hover:border-border'
                  }`}
                >
                  <Checkbox
                    checked={selectedRooms.includes(room)}
                    onCheckedChange={() => toggleRoom(room)}
                  />
                  <span className="font-mono text-xs text-foreground">{room}</span>
                </label>
              ))}
            </div>

            <div className="flex gap-3">
              <Button variant="outline" onClick={() => setSelectedRooms(STANDARD_ROOMS)} className="flex-1 font-mono text-xs">
                Select All
              </Button>
              <Button onClick={handleCreate} disabled={!canProceed} className="flex-1 gap-2 font-mono text-xs">
                Start Audit <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            </div>
          </motion.div>
        )}
      </main>
    </div>
  );
};

export default NewAudit;
