import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { ResolutionStatus } from "@/lib/types";
import {
  AlertTriangle,
  CheckCircle2,
  CircleDashed,
  Loader2,
  Wrench,
  XCircle,
  FileSearch,
} from "lucide-react";

const statusConfig: Record<
  ResolutionStatus,
  { icon: React.ReactNode; className: string }
> = {
  New: {
    icon: <CircleDashed />,
    className: "bg-muted text-muted-foreground",
  },
  "Pending Correlation": {
    icon: <FileSearch />,
    className: "bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300",
  },
  Correlating: {
    icon: <Loader2 className="animate-spin" />,
    className: "bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300",
  },
  "Pending Approval": {
    icon: <AlertTriangle />,
    className: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/40 dark:text-yellow-300",
  },
  "Executing Fix": {
    icon: <Loader2 className="animate-spin" />,
    className: "bg-accent/20 text-accent-foreground dark:bg-accent/30 dark:text-accent",
  },
  Resolved: {
    icon: <CheckCircle2 />,
    className: "bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300",
  },
  "Manual Investigation": {
    icon: <Wrench />,
    className: "bg-orange-100 text-orange-800 dark:bg-orange-900/40 dark:text-orange-300",
  },
  "Execution Failed": {
    icon: <XCircle />,
    className: "bg-destructive/20 text-destructive",
  },
};

export function StatusBadge({ status }: { status: ResolutionStatus }) {
  const config = statusConfig[status] || statusConfig.New;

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
