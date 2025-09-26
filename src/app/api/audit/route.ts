
import { NextResponse } from 'next/server';

// This is a mock in-memory store. In a real app, you'd use a database.
const auditLog: any[] = [];

// Log a new audit event (denial or failure)
export async function POST(request: Request) {
  const body = await request.json();
  
  const newAuditEvent = {
    ...body,
    logTimestamp: new Date().toISOString(),
  };
  
  auditLog.push(newAuditEvent);
  console.log("Audit event logged:", newAuditEvent);
  
  return NextResponse.json({ success: true, event: newAuditEvent }, { status: 201 });
}

// Get all audit events
export async function GET() {
    return NextResponse.json(auditLog);
}

    