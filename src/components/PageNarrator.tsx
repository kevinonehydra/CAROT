import { useState, useEffect, useCallback, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Volume2, Square, Pause, Play } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface PageNarratorProps {
  text: string;
}

type VoiceGender = 'male' | 'female';

function pickVoice(voices: SpeechSynthesisVoice[], gender: VoiceGender): SpeechSynthesisVoice | null {
  const lang = navigator.language || 'en-US';
  const langPrefix = lang.split('-')[0];

  // Keywords commonly found in voice names
  const maleHints = ['male', 'david', 'james', 'daniel', 'george', 'mark', 'richard', 'thomas'];
  const femaleHints = ['female', 'zira', 'samantha', 'karen', 'victoria', 'susan', 'hazel', 'fiona', 'moira', 'alice'];
  const hints = gender === 'male' ? maleHints : femaleHints;

  // Filter to matching language voices
  const langVoices = voices.filter(v => v.lang.startsWith(langPrefix));
  const pool = langVoices.length > 0 ? langVoices : voices.filter(v => v.lang.startsWith('en'));

  // Try to find a voice matching the gender hints
  const match = pool.find(v => hints.some(h => v.name.toLowerCase().includes(h)));
  if (match) return match;

  // Fallback: pick by index parity (even = female-ish, odd = male-ish in most systems)
  if (pool.length >= 2) {
    return gender === 'female' ? pool[0] : pool[1];
  }

  return pool[0] || voices[0] || null;
}

export function PageNarrator({ text }: PageNarratorProps) {
  const [status, setStatus] = useState<'idle' | 'playing' | 'paused'>('idle');
  const [gender, setGender] = useState<VoiceGender>('female');
  const [supported, setSupported] = useState(true);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  useEffect(() => {
    if (!('speechSynthesis' in window)) {
      setSupported(false);
    }
  }, []);

  // Stop on unmount
  useEffect(() => {
    return () => {
      window.speechSynthesis?.cancel();
    };
  }, []);

  const handlePlay = useCallback(() => {
    if (status === 'paused') {
      window.speechSynthesis.resume();
      setStatus('playing');
      return;
    }

    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.95;
    utterance.pitch = gender === 'female' ? 1.1 : 0.9;

    // Voices may load async
    const setVoice = () => {
      const voices = window.speechSynthesis.getVoices();
      const voice = pickVoice(voices, gender);
      if (voice) utterance.voice = voice;
    };

    setVoice();
    if (window.speechSynthesis.getVoices().length === 0) {
      window.speechSynthesis.onvoiceschanged = () => {
        setVoice();
        window.speechSynthesis.speak(utterance);
        setStatus('playing');
      };
      utteranceRef.current = utterance;
      return;
    }

    utterance.onend = () => setStatus('idle');
    utterance.onerror = () => setStatus('idle');

    utteranceRef.current = utterance;
    window.speechSynthesis.speak(utterance);
    setStatus('playing');
  }, [text, gender, status]);

  const handlePause = useCallback(() => {
    window.speechSynthesis.pause();
    setStatus('paused');
  }, []);

  const handleStop = useCallback(() => {
    window.speechSynthesis.cancel();
    setStatus('idle');
  }, []);

  if (!supported) return null;

  return (
    <div className="flex items-center gap-2">
      <Select value={gender} onValueChange={(v) => { setGender(v as VoiceGender); if (status !== 'idle') handleStop(); }}>
        <SelectTrigger className="w-[120px] h-8 font-mono text-[11px] bg-background border-border/50">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="female" className="font-mono text-[11px]">Female Voice</SelectItem>
          <SelectItem value="male" className="font-mono text-[11px]">Male Voice</SelectItem>
        </SelectContent>
      </Select>

      {status === 'idle' && (
        <Button onClick={handlePlay} variant="outline" size="sm" className="gap-1.5 font-mono text-[11px] h-8">
          <Volume2 className="w-3.5 h-3.5" /> Listen
        </Button>
      )}
      {status === 'playing' && (
        <div className="flex gap-1">
          <Button onClick={handlePause} variant="outline" size="sm" className="gap-1.5 font-mono text-[11px] h-8">
            <Pause className="w-3.5 h-3.5" /> Pause
          </Button>
          <Button onClick={handleStop} variant="outline" size="sm" className="font-mono text-[11px] h-8 px-2">
            <Square className="w-3 h-3" />
          </Button>
        </div>
      )}
      {status === 'paused' && (
        <div className="flex gap-1">
          <Button onClick={handlePlay} variant="outline" size="sm" className="gap-1.5 font-mono text-[11px] h-8">
            <Play className="w-3.5 h-3.5" /> Resume
          </Button>
          <Button onClick={handleStop} variant="outline" size="sm" className="font-mono text-[11px] h-8 px-2">
            <Square className="w-3 h-3" />
          </Button>
        </div>
      )}
    </div>
  );
}
