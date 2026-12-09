'use client';

import { motion, useMotionValue, useSpring } from 'framer-motion';
import { ReactNode, useEffect, useState } from 'react';

export const MOTION_EASE = [0.22, 1, 0.36, 1] as const;

/** Animasi angka bergulir halus (spring) untuk metrik KPI & total payroll. */
export function AnimatedNumber({
  value,
  format = (n) => Math.round(n).toLocaleString('id-ID'),
  className,
}: {
  value: number;
  format?: (n: number) => string;
  className?: string;
}) {
  const mv = useMotionValue(0);
  const spring = useSpring(mv, { stiffness: 120, damping: 24, mass: 0.8 });
  const [display, setDisplay] = useState(() => format(0));

  useEffect(() => {
    mv.set(value);
  }, [mv, value]);

  useEffect(() => {
    return spring.on('change', (latest) => {
      setDisplay(format(latest));
    });
  }, [spring, format]);

  return <span className={className}>{display}</span>;
}

/** Transisi masuk halus untuk kartu dan seksi halaman. */
export function FadeIn({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay, ease: MOTION_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
