"use client";

import { motion } from "framer-motion";

/** Thin ink probability meter. Optional label + value. */
export function ProbabilityBar({
  value,
  label,
  accent = false,
}: {
  value: number;
  label?: string;
  accent?: boolean;
}) {
  return (
    <div>
      {label !== undefined && (
        <div className="mb-1.5 flex items-center justify-between text-xs">
          <span className="text-muted-foreground/70">{label}</span>
          <span className="font-semibold tabular-nums">{value}%</span>
        </div>
      )}
      <div className="h-1.5 w-full overflow-hidden bg-muted">
        <motion.div
          className="h-full"
          style={{ background: accent ? "var(--muted-red)" : "var(--ink)" }}
          initial={{ width: 0 }}
          whileInView={{ width: `${value}%` }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        />
      </div>
    </div>
  );
}
