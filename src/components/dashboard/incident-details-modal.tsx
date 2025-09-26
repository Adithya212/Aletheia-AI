
"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { IncidentDetails } from "./incident-details";
import type { Incident } from "@/lib/types";
import { getPriorityText } from "@/lib/utils";
import { StatusBadge } from "./status-badge";

interface IncidentDetailsModalProps {
  incident: Incident;
  isOpen: boolean;
  onClose: () => void;
  onIncidentUpdate: (incident: Incident) => void;
}

export function IncidentDetailsModal({ incident, isOpen, onClose, onIncidentUpdate }: IncidentDetailsModalProps) {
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
            <IncidentDetails incident={incident} onIncidentUpdate={onIncidentUpdate} />
        </div>
      </DialogContent>
    </Dialog>
  );
}
