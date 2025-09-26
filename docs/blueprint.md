# **App Name**: SmartOps Agent

## Core Features:

- Incident Ingestion: Ingest incident data from Splunk and Datadog using mocked JSON payloads.
- Incident Correlation: Correlate incoming incidents with historical incidents using HuggingFace embeddings and cosine similarity to identify potential root causes. This feature acts as a reasoning tool.
- ServiceNow Integration: Create and update ServiceNow incidents with AI-driven insights.
- ChatOps Notification: Send interactive notifications via Slack or Discord for incident diagnosis and fix approval.
- Runbook Execution: Execute mock runbooks based on approved fixes and log the resolution status.
- Resolution Logging: Log resolution data in an SQLite database for continuous learning.
- UI Dashboard: Display active incidents, root cause hypotheses, AI-recommended fixes, and provide approval/denial actions. The dashboard shows the status of past actions.

## Style Guidelines:

- Primary color: Deep blue (#293B5F) to convey professionalism and reliability, aligning with IT operations.
- Background color: Light gray (#F0F4F8) to provide a clean and neutral backdrop.
- Accent color: Teal (#3D9991) for interactive elements, drawing inspiration from system monitoring dashboards.
- Body and headline font: 'Inter', a grotesque-style sans-serif suitable for headlines or body text
- Use clear, minimalistic icons from a consistent set (e.g., Font Awesome or Material Icons) to represent incident status and actions.
- Use a grid-based layout to organize incident data and action panels, ensuring information is easily accessible and scannable.
- Incorporate subtle transitions and loading animations to provide feedback during data fetching and action execution.