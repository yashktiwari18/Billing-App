import { useEffect, useRef, useState } from 'react';
import { animate, useReducedMotion } from 'framer-motion';

export default function AnimatedNumber({ value, format = String }) {
  const reduceMotion = useReducedMotion();
  const [shown, setShown] = useState(reduceMotion ? value : 0);
  const current = useRef(shown);

  useEffect(() => {
    const show = (next) => {
      current.current = next;
      setShown(next);
    };

    if (reduceMotion || current.current === value) {
      show(value);
      return undefined;
    }

    const controls = animate(current.current, value, {
      duration: 0.7,
      ease: 'easeOut',
      // Whole numbers while counting, the exact figure at the end
      onUpdate: (latest) => show(Math.round(latest)),
      onComplete: () => show(value),
    });
    return () => controls.stop();
  }, [value, reduceMotion]);

  return (
    <>
      <span aria-hidden="true">{format(shown)}</span>
      <span className="sr-only">{format(value)}</span>
    </>
  );
}
