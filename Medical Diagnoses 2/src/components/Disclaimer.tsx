// Abdullah Oussan | Abdullah Corp
import { ShieldAlert } from "lucide-react";

export const Disclaimer = ({ compact = false }: { compact?: boolean }) => (
  <div className={`flex items-start gap-3 rounded-xl border border-destructive/30 bg-destructive/5 ${compact ? "p-3 text-xs" : "p-4 text-sm"}`}>
    <ShieldAlert className={`${compact ? "h-4 w-4" : "h-5 w-5"} text-destructive shrink-0 mt-0.5`} />
    <p className="text-muted-foreground leading-relaxed">
      <span className="font-semibold text-destructive">⚠️ Disclaimer:</span>{" "}
      This tool is for informational purposes only. It is <strong>NOT</strong> a medical diagnosis. It can be wrong. Always consult a qualified healthcare professional.
    </p>
  </div>
);
