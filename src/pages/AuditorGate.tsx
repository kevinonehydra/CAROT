import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Shield, ArrowLeft, Loader2 } from 'lucide-react';
import { InputOTP, InputOTPGroup, InputOTPSlot } from '@/components/ui/input-otp';
import { useToast } from '@/hooks/use-toast';

const AUDITOR_CODE = '0000';

const AuditorGate = () => {
  const [code, setCode] = useState('');
  const [checking, setChecking] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleSubmit = () => {
    setChecking(true);
    setTimeout(() => {
      if (code === AUDITOR_CODE) {
        sessionStorage.setItem('auditor_unlocked', 'true');
        navigate('/auditor/dashboard', { replace: true });
      } else {
        toast({ title: 'Invalid code', description: 'The access code you entered is incorrect.', variant: 'destructive' });
        setCode('');
      }
      setChecking(false);
    }, 500);
  };

  return (
    <div className="min-h-screen bg-background bg-grid flex items-center justify-center p-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-sm space-y-8 text-center"
      >
        <div className="w-16 h-16 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center mx-auto">
          <Shield className="w-8 h-8 text-primary" />
        </div>

        <div className="space-y-2">
          <h1 className="font-mono text-xl font-bold text-foreground">Auditor Access</h1>
          <p className="text-xs text-muted-foreground font-mono">
            Enter the 4-digit access code to continue.
          </p>
        </div>

        <div className="flex justify-center">
          <InputOTP maxLength={4} value={code} onChange={setCode} onComplete={handleSubmit}>
            <InputOTPGroup>
              <InputOTPSlot index={0} className="w-14 h-14 text-lg font-mono" />
              <InputOTPSlot index={1} className="w-14 h-14 text-lg font-mono" />
              <InputOTPSlot index={2} className="w-14 h-14 text-lg font-mono" />
              <InputOTPSlot index={3} className="w-14 h-14 text-lg font-mono" />
            </InputOTPGroup>
          </InputOTP>
        </div>

        <div className="flex flex-col items-center gap-3">
          <Button
            onClick={handleSubmit}
            disabled={code.length < 4 || checking}
            className="w-full font-mono text-xs h-11"
          >
            {checking ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Unlock'}
          </Button>
          <Button variant="ghost" size="sm" onClick={() => navigate('/portal')} className="font-mono text-xs text-muted-foreground gap-2">
            <ArrowLeft className="w-3 h-3" /> Back to Portal Selection
          </Button>
        </div>
      </motion.div>
    </div>
  );
};

export default AuditorGate;
