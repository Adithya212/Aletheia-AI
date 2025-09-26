import { NextResponse } from 'next/server';

let incidents: Record<string, any> = {};

// Create a new incident
export async function POST(request: Request) {
  const body = await request.json();
  const incidentId = `INC${Math.floor(1000000 + Math.random() * 9000000)}`;
  
  const newIncident = {
    incident_id: incidentId,
    service: body.service,
    description: body.description,
    priority: body.priority,
    state: "New",
    work_notes: "Incident created via API.",
    created_at: new Date().toISOString()
  };
  
  incidents[incidentId] = newIncident;
  
  return NextResponse.json(newIncident, { status: 201 });
}

export async function GET() {
    return NextResponse.json(Object.values(incidents));
}
