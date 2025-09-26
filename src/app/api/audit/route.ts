
import { NextResponse } from 'next/server';
import type { IncidentResolutionFeedback } from '@/lib/types';

// This is a mock in-memory store. In a real app, you'd use a database.
const auditLog: IncidentResolutionFeedback[] = [];

// Log a new audit event (denial or failure)
export async function POST(request: Request) {
  const body = await request.json();
  
  const newAuditEvent: IncidentResolutionFeedback = {
      ...body,
      feedback_id: body.feedback_id || `feedback_${new Date().toISOString()}`
  };
  
  auditLog.push(newAuditEvent);
  console.log("Resolution/Feedback event logged:", newAuditEvent);
  
  return NextResponse.json({ success: true, event: newAuditEvent }, { status: 201 });
}

// Get all audit events
export async function GET() {
    return NextResponse.json(auditLog);
}

    