"use client";

import { useState, useSyncExternalStore } from "react";
import { motion, useReducedMotion, type Transition } from "motion/react";
import { cn } from "@/lib/utils";

const EASE_OUT: Transition = {
  duration: 0.7,
  ease: [0.22, 1, 0.36, 1],
};

const noopSubscribe = () => () => {};

// true only for components hydrated from the server HTML, i.e. the page the visitor
// landed on; false for anything mounted by a client-side navigation. Latched at mount:
// right after hydration React re-renders with the client snapshot (false), which would
// otherwise unmount the animation halfway through.
function useLanded(): boolean {
  const hydrating = useSyncExternalStore(noopSubscribe, () => false, () => true);
  const [landed] = useState(hydrating);
  return landed;
}

export function Rise({
  children,
  delay = 0,
  distance = 16,
  once = false,
  className,
}: {
  children: React.ReactNode;
  delay?: number;
  distance?: number;
  // Play only on the landing page, not on client navigations.
  once?: boolean;
  className?: string;
}) {
  const reduce = useReducedMotion();
  const landed = useLanded();
  if (reduce || (once && !landed)) return <div className={className}>{children}</div>;

  return (
    <motion.div
      className={className}
      initial={{ y: distance }}
      animate={{ y: 0 }}
      transition={{ ...EASE_OUT, delay }}
    >
      {children}
    </motion.div>
  );
}

export function Curtain({
  children,
  delay = 0,
  once = false,
  className,
}: {
  children: React.ReactNode;
  delay?: number;
  // Play only on the landing page, not on client navigations.
  once?: boolean;
  className?: string;
}) {
  const reduce = useReducedMotion();
  const landed = useLanded();
  if (reduce || (once && !landed)) return <div className={className}>{children}</div>;

  return (
    <div
      className={cn("-mt-[0.8em] -mb-[0.25em]", className)}
      style={{ overflow: "hidden" }}
    >
      <motion.div
        className="pt-[0.8em] pb-[0.25em]"
        initial={{ y: "105%" }}
        animate={{ y: "0%" }}
        transition={{ ...EASE_OUT, duration: 0.85, delay }}
      >
        {children}
      </motion.div>
    </div>
  );
}

export function RiseInView({
  children,
  delay = 0,
  distance = 22,
  className,
}: {
  children: React.ReactNode;
  delay?: number;
  distance?: number;
  className?: string;
}) {
  const reduce = useReducedMotion();
  if (reduce) return <div className={className}>{children}</div>;

  return (
    <motion.div
      className={className}
      initial={{ y: distance }}
      whileInView={{ y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ ...EASE_OUT, delay }}
    >
      {children}
    </motion.div>
  );
}
