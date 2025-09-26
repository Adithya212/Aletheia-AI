import { NextResponse } from 'next/server';

// This is a mock in-memory store. In a real app, you'd use a database.
const incidentsStore: Record<string, any> = {};

export async function PUT(request: Request, { params }: { params: { id: string } }) {
  const { id } = params;
  const body = await request.json();

  if (!incidentsStore[id]) {
    // If incident doesn't exist, let's create it for robustness of the mock
    incidentsStore[id] = { incident_id: id, work_notes: [] };
  }

  const updatedIncident = { ...incidentsStore[id], ...body };
  
  // Append work notes instead of replacing
  if (body.work_notes) {
      const existingNotes = incidentsStore[id].work_notes || [];
      updatedIncident.work_notes = [...existingNotes, `${new Date().toISOString()}: ${body.work_notes}`];
  }
  
  incidentsStore[id] = updatedIncident;

  return NextResponse.json(updatedIncident);
}

export async function GET(request: Request, { params }: { params: { id: string } }) {
    const { id } = params;
    const incident = incidentsStore[id];

    if (incident) {
        return NextResponse.json(incident);
    } else {
        return NextResponse.json({ error: "Incident not found" }, { status: 404 });
    }
}
