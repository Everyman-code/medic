// Abdullah Oussan | Abdullah Corp
import { motion } from "framer-motion";

export const PulseLine = () => (
  <div className="relative h-16 w-full overflow-hidden opacity-40">
    <svg viewBox="0 0 600 60" className="w-full h-full" preserveAspectRatio="none">
      <motion.path
        d="M0,30 L100,30 L120,10 L140,50 L160,20 L180,40 L200,30 L300,30 L320,5 L340,55 L360,15 L380,45 L400,30 L600,30"
        fill="none"
        stroke="hsl(var(--medical-teal))"
        strokeWidth="2"
        initial={{ pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration: 2, ease: "easeInOut", repeat: Infinity, repeatDelay: 1 }}
      />
    </svg>
  </div>
);
