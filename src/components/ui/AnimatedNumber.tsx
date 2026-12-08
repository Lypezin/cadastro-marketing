'use client';

import React, { useEffect, useState } from 'react';
import { useMotionValue, useSpring } from 'framer-motion';

export function AnimatedNumber({
  value,
  className,
}: {
  value: number;
  className?: string;
}) {
  const mv = useMotionValue(value);
  const spring = useSpring(mv, { stiffness: 120, damping: 24, mass: 0.8 });
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    mv.set(value);
  }, [mv, value]);

  useEffect(() => {
    const unsub = spring.on('change', (latest) => {
      setDisplay(Math.round(latest));
    });
    return () => unsub();
  }, [spring]);

  return <span className={className}>{display}</span>;
}
