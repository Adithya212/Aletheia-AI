
"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { IncidentDetails } from "./incident-details";
import type { Incident } from "@/lib/types";
import { getPriorityText } from "@/lib/utils";
import { StatusBadge } from "./status-badge";

interface IncidentDetailsModalProps {
  incident: Incident | null;
  isOpen: boolean;
  onClose: () => void;
}

export function IncidentDetailsModal({ incident, isOpen, onClose }: IncidentDetailsModalProps) {
  if (!incident) return null;
  
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl h-auto max-h-[90vh] flex flex-col">
        <DialogHeader>
          <div className="flex justify-between items-start">
            <div>
                <DialogTitle className="text-2xl">{incident.incident_id}</DialogTitle>
                <DialogDescription>{getPriorityText(incident.priority)}</DialogDescription>
            </div>
            <StatusBadge status={incident.automation_status} />
          </div>
        </DialogHeader>
        <div className="overflow-y-auto pr-6 -mr-6 flex-grow">
            <IncidentDetails incident={incident} />
        </div>
      </DialogContent>
    </Dialog>
  );
}
