import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { AutomationStatus } from "@/lib/types";
import {
  AlertTriangle,
  CheckCircle2,
  CircleDashed,
  Loader2,
  Wrench,
  XCircle,
  FileSearch,
  ShieldCheck,
  PackageCheck,
} from "lucide-react";

const statusConfig: Record<
  AutomationStatus,
  { icon: React.ReactNode; className: string }
> = {
  "Pending Correlation": {
    icon: <FileSearch />,
    className: "bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300",
  },
  Correlating: {
    icon: <Loader2 className="animate-spin" />,
    className: "bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300",
  },
  "Awaiting Approval": {
    icon: <AlertTriangle />,
    className: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/40 dark:text-yellow-300",
  },
  "Runbook Executing": {
    icon: <Loader2 className="animate-spin" />,
    className: "bg-accent/20 text-accent-foreground dark:bg-accent/30 dark:text-accent",
  },
  "Resolution Applied": { // Legacy
    icon: <CheckCircle2 />,
    className: "bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300",
  },
  "Under Verification": {
    icon: <ShieldCheck />,
    className: "bg-purple-100 text-purple-800 dark:bg-purple-900/40 dark:text-purple-300",
  },
  "Resolved": {
    icon: <PackageCheck />,
    className: "bg-gray-100 text-gray-800 dark:bg-gray-900/40 dark:text-gray-300",
  },
  "Manual Investigation": {
    icon: <Wrench />,
    className: "bg-orange-100 text-orange-800 dark:bg-orange-900/40 dark:text-orange-300",
  },
  "Runbook Failed": {
    icon: <XCircle />,
    className: "bg-destructive/20 text-destructive",
  },
  "Approval Granted": {
    icon: <CheckCircle2 />,
    className: "bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300",
  },
};

export function StatusBadge({ status }: { status: AutomationStatus }) {
  const config = statusConfig[status];

  if (!config) {
    return <Badge>{status}</Badge>;
  }

  return (
    <Badge
      variant="outline"
      className={cn(
        "gap-1.5 border-transparent font-medium whitespace-nowrap",
        config.className
      )}
    >
      <div className="[&>svg]:size-3.5">{config.icon}</div>
      {status}
    </Badge>
  );
}
