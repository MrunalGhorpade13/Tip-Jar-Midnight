import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";
import { ThemeMode } from "../types";

const STAGES = [
  "Generating Zero-Knowledge Proof locally…",
  "Hiding sender identity…",
  "Submitting shielded transaction…",
];

interface ShieldingOverlayProps {
  active: boolean;
  theme?: ThemeMode;
}

export function ShieldingOverlay({ active, theme = "purple" }: ShieldingOverlayProps) {
  const [stageIndex, setStageIndex] = useState(0);
  const isEmerald = theme === "emerald";

  useEffect(() => {
    if (!active) return;
    setStageIndex(0);
    const interval = setInterval(() => {
      setStageIndex((i) => Math.min(i + 1, STAGES.length - 1));
    }, 900);
    return () => clearInterval(interval);
  }, [active]);

  return (
    <AnimatePresence>
      {active && (
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.97 }}
          transition={{ duration: 0.25 }}
          className={`absolute inset-0 flex flex-col items-center justify-center
                     rounded-3xl backdrop-blur-xl bg-black/60 border ${
                       isEmerald
                         ? "border-emerald-400/40 shadow-[0_0_50px_rgba(16,185,129,0.35)]"
                         : "border-purple-400/40 shadow-[0_0_50px_rgba(168,85,247,0.35)]"
                     }`}
          style={{ zIndex: 30 }}
        >
          {/* Animated ZK shield ring */}
          <motion.div
            animate={{
              boxShadow: isEmerald
                ? [
                    "0 0 20px rgba(16,185,129,0.3)",
                    "0 0 55px rgba(16,185,129,0.65)",
                    "0 0 20px rgba(16,185,129,0.3)",
                  ]
                : [
                    "0 0 20px rgba(168,85,247,0.3)",
                    "0 0 55px rgba(168,85,247,0.65)",
                    "0 0 20px rgba(168,85,247,0.3)",
                  ],
            }}
            transition={{ repeat: Infinity, duration: 1.6, ease: "easeInOut" }}
            className={`w-20 h-20 rounded-full border-2 mb-6 flex items-center justify-center ${
              isEmerald ? "border-emerald-400" : "border-purple-400"
            }`}
          >
            <svg
              className={`w-8 h-8 ${isEmerald ? "text-emerald-300" : "text-purple-300"}`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
              />
            </svg>
          </motion.div>

          {/* Cycling Status Text */}
          <motion.p
            key={stageIndex}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className={`text-sm tracking-wide text-center px-8 font-medium ${
              isEmerald ? "text-emerald-200" : "text-purple-200"
            }`}
          >
            {STAGES[stageIndex]}
          </motion.p>

          {/* Progress dots */}
          <div className="flex gap-2 mt-5">
            {STAGES.map((_, i) => (
              <motion.div
                key={i}
                animate={{
                  backgroundColor:
                    i <= stageIndex
                      ? isEmerald
                        ? "rgba(16,185,129,0.9)"
                        : "rgba(168,85,247,0.9)"
                      : isEmerald
                      ? "rgba(16,185,129,0.2)"
                      : "rgba(168,85,247,0.2)",
                  scale: i === stageIndex ? 1.3 : 1,
                }}
                transition={{ duration: 0.3 }}
                className="w-2 h-2 rounded-full"
              />
            ))}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
