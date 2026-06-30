import { useEffect, useState } from 'react';
import { animate, useInView } from 'framer-motion';
import { useRef } from 'react';

export function useCountUp(
  target: number,
  options: {
    duration?: number;
    decimals?: number;
    once?: boolean;
    enabled?: boolean;
  } = {}
) {
  const { duration = 1.2, decimals = 0, once = true, enabled = true } = options;
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once, margin: '-50px' });
  const [display, setDisplay] = useState('0');

  useEffect(() => {
    if (!enabled || !isInView) return;
    const controls = animate(0, target, {
      duration,
      ease: 'easeOut',
      onUpdate: (latest) => {
        const factor = Math.pow(10, decimals);
        const rounded = Math.round(latest * factor) / factor;
        setDisplay(rounded.toLocaleString(undefined, {
          minimumFractionDigits: decimals,
          maximumFractionDigits: decimals,
        }));
      },
    });
    return () => controls.stop();
  }, [isInView, target, duration, decimals, enabled]);

  return { ref, display };
}
