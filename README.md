
<div align="center">

<img src="assets/logo.png" alt="PortPowerAI Logo" width="360"/>

# PortPowerAI

### Intelligence for Smarter Ports

**Live vessel intelligence · Port operations · Resource-aware scheduling**

[Live Demo](https://port-power-ai-nu.vercel.app) · [GitHub Repository](https://github.com/PortPowerAI/PortPowerAI)

</div>

---

## Overview

PortPowerAI is a port operations management platform designed to bring vessel tracking, berth management, equipment availability, and scheduling into a single workspace.

Ports operate at very different scales. A high-traffic port such as PortMiami has different operational requirements from a smaller port such as the Port of Gulfport.

Instead of assuming that every port operates the same way, PortPowerAI is designed around customizable, port-specific workspaces.

Our goal is to help port operators improve resource visibility, identify scheduling conflicts, and make more informed operational decisions.

## Platform Preview

### Command Overview

![PortPowerAI Command Overview](assets/overview.png)

The command dashboard combines live AIS vessel observations with operational information, including berth capacity, equipment availability, planned arrivals, and alerts.

### Live Vessel Tracking

![PortPowerAI Vessel Tracking](assets/vessel.png)

PortPowerAI integrates AIS vessel observations to display ship positions, reported speeds, and historical movement.

Operators can inspect individual vessels and view recorded position trails.

### Planning Calendar & Optimizer

![PortPowerAI Planning Calendar](assets/calendar.png)

The planning calendar provides day, week, month, and year views of port operations.

The scheduling engine generates draft berth and equipment assignments using:

- Registered vessel arrival times
- Estimated service durations
- Available berths
- Equipment availability
- Explicit equipment requirements

The system identifies delayed or unscheduled vessel calls and prevents overlapping assignments to the same resources within a generated draft.

Generated schedules are currently read-only previews and are not automatically dispatched or saved.

---

## Key Features

**Live AIS Vessel Intelligence**

Monitor vessel positions, speeds, freshness of observations, and historical movement using AIS data.

**Port-Specific Dashboards**

Separate manager workspaces for PortMiami and the Port of Gulfport.

**Berth Management**

Track berth availability and manage operational berth information.

**Equipment Management**

Register equipment, monitor availability, and update statuses such as Available, In Use, Maintenance, and Out of Service.

**Vessel Arrival Management**

Maintain planned vessel calls, arrival times, and estimated service durations.

**Resource-Aware Scheduling**

Generate deterministic, first-come-first-served scheduling drafts based on registered arrivals and available resources.

**Operational Visibility**

Identify equipment shortages, incomplete arrival information, and potential scheduling delays.

---

## Architecture

PortPowerAI combines a React frontend, Node.js backend, and PostgreSQL database.

| Component | Technology |
|---|---|
| Frontend | React, TypeScript, Vite |
| Backend | Node.js, Express, TypeScript |
| Database | PostgreSQL |
| Vessel Tracking | AISStream WebSocket API |
| Maps | Leaflet, OpenStreetMap |
| Authentication | PostgreSQL-backed sessions |
| Scheduling | Deterministic FCFS heuristic |
| Hosting | Vercel frontend; backend deployment configuration in progress |

### Repository Structure

```text
PortPowerAI/
├── apps/
│   └── web/                 # React frontend
├── services/
│   └── vessel-api/          # Express backend
├── packages/
│   └── core/                # Shared TypeScript scheduling logic
├── assets/
│   ├── logo.png
│   ├── overview.png
│   ├── vessel.png
│   └── calendar.png
├── docs/                    # Documentation
└── README.md
```

---

## Getting Started

### Prerequisites

- Node.js compatible with the repository's dependencies
- npm
- PostgreSQL
- AISStream API key (optional for live vessel tracking)

### Clone the Repository

```bash
git clone https://github.com/PortPowerAI/PortPowerAI.git
cd PortPowerAI
```

### Backend Setup

```bash
cd services/vessel-api
npm ci
```

Configure the backend environment using your own credentials.

```env
PORT=3000
NODE_ENV=development

DATABASE_URL=your_postgresql_connection_url

SESSION_SECRET=your_long_random_session_secret

AISSTREAM_API_KEY=your_optional_aisstream_key
```

The backend also supports individual PostgreSQL connection settings when `DATABASE_URL` is not supplied.

The database must contain the required application schema and manager accounts.

Start the backend:

```bash
npm run dev
```

Backend address:

```text
http://localhost:3000
```

### Frontend Setup

Open another terminal:

```bash
cd apps/web
npm ci
npm run dev
```

Open:

```text
http://localhost:5173
```

The development server proxies `/api` requests to the local Express backend.

### Production Builds

Frontend:

```bash
cd apps/web
npm run build
```

Backend:

```bash
cd services/vessel-api
npm run build
```

---

## Deployment

The frontend is accessible through the linked Vercel deployment.

A complete production deployment also requires:

- A running Express backend
- PostgreSQL connectivity
- Required backend environment variables
- HTTPS-compatible session configuration
- Correct frontend-to-backend API routing
- React Router fallback handling

See the repository's deployment documentation for configuration details.

A successful frontend deployment alone does not guarantee that authentication and database-backed features are operational.

---

## Demo Video

A walkthrough demonstrating the command dashboard, live vessel tracking, equipment management, and planning calendar will be added here.

<!-- Replace this section with the public demo-video URL when available. -->

---

## Current Limitations

PortPowerAI is a working prototype and is not certified for real-world port dispatch.

- Demonstration vessel arrivals may contain simulated data.
- AIS observations are distinct from manager-entered arrival plans.
- The scheduling engine is a deterministic heuristic, not a globally optimal solver.
- Equipment requirements can be explicit demonstration assumptions rather than verified cargo requirements.
- Generated scheduling drafts are not automatically saved or dispatched.
- Detailed workforce, physical berth-fit, maintenance-window, and energy optimization constraints require further development.

---

## Project Direction

We are developing PortPowerAI toward a configurable decision-support platform for ports of different sizes and operational requirements.

Future development areas include predictive vessel arrival estimates, richer scheduling constraints, equipment utilization analysis, and energy-aware operations.

The long-term goal is to help port operators reduce unnecessary delays, improve resource utilization, and support more efficient operations.

---

## Team

**Team LIMEN**

Built as part of the University of Southern Mississippi's Blue Economy hackathon initiative and continued as an independent project.

**GitHub:** [PortPowerAI Organization](https://github.com/PortPowerAI)

---

<div align="center">

**PortPowerAI — Intelligence for Smarter Ports**

</div>
