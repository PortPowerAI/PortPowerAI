
<div align="center">

<img src="assest/logo.png" alt="PortPowerAI Logo" width="240">

# PortPowerAI

### Intelligence for Smarter Ports

**Live Vessel Intelligence • Port Operations • Resource-Aware Scheduling**

[Live Platform](https://port-power-ai-nu.vercel.app)

</div>

---

## Overview

PortPowerAI is a port operations intelligence platform that brings vessel tracking, berth management, equipment availability, and scheduling together in one unified workspace.

Ports operate at different scales. A high-traffic port such as PortMiami faces different operational challenges than a smaller port such as the Port of Gulfport.

PortPowerAI is designed to support port-specific workflows rather than assuming every port operates the same way.

Our goal is to give port managers better visibility into their operations, help coordinate resources, and support more informed scheduling decisions.

---

## Command Center

![PortPowerAI Command Dashboard](assest/overview.png)

The command center brings important operational information into one place.

It provides:

- Live AIS vessel monitoring and tracking statistics
- Berth capacity and availability
- Equipment inventory and operational status
- Upcoming planned vessel arrivals
- Operational alerts and resource summaries
- Interactive vessel maps

The dashboard separates live AIS observations from manager-entered operational records to keep data sources clear.

---

## Live Vessel Intelligence

![PortPowerAI Vessel Tracking](assest/vessel.png)

PortPowerAI integrates AIS vessel observations to track ships around supported ports.

Operators can:

- Monitor reported vessel positions and speeds
- Identify recent, aging, and stale observations
- Inspect vessels directly on the interactive map
- View historical vessel position trails
- Examine recorded movement and speed information

AIS observations represent reported vessel positions and should not be interpreted as guaranteed current locations.

---

## Planning Calendar & Scheduling Optimizer

![PortPowerAI Planning Calendar](assest/calendar.png)

The planning calendar provides a unified view of vessel arrivals, berth usage, and equipment assignments.

Managers can explore port operations through day, week, month, and year views.

### How the Scheduler Works

The scheduling engine considers:

- Registered vessel arrival times
- Estimated service durations
- Available berths
- Equipment availability
- Explicit equipment requirements

It generates proposed berth and equipment assignments while checking for overlapping resource reservations.

The platform highlights:

- Successfully scheduled vessel calls
- Vessels delayed beyond their planned arrival times
- Unscheduled vessels and reasons for scheduling failure
- Resource availability and potential operational constraints

The current implementation uses a deterministic, first-come-first-served scheduling heuristic.

**Scheduling results are read-only drafts.** They are not automatically dispatched or saved as confirmed operational assignments.

---

## Port-Specific Operations

PortPowerAI supports separate manager workspaces for:

**PortMiami — Florida**

A higher-traffic operating environment where vessel monitoring and resource coordination are especially important.

**Port of Gulfport — Mississippi**

A smaller-port operating environment with different operational requirements and resource availability.

PortPowerAI's architecture allows each workspace to maintain its own vessel plans, berth inventory, and equipment records.

Our longer-term vision is to make the platform configurable for ports of different sizes without requiring an entirely separate application for each port.

---

## Core Features

| Feature | Description |
|---|---|
| Command Dashboard | Unified operational information and live vessel statistics |
| AIS Vessel Tracking | Live observations and historical vessel movement |
| Berth Management | Berth inventory, availability, and operational status |
| Equipment Management | Equipment registration, status monitoring, and availability |
| Arrival Management | Planned vessel calls and estimated service durations |
| Planning Calendar | Day, week, month, and year scheduling views |
| Scheduling Optimizer | Resource-constrained FCFS scheduling drafts |
| Manager Authentication | Port-specific access and PostgreSQL-backed sessions |

---

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | React, TypeScript, Vite |
| Backend | Node.js, Express, TypeScript |
| Database | PostgreSQL |
| Vessel Data | AISStream WebSocket API |
| Interactive Maps | Leaflet, OpenStreetMap |
| Authentication | Express sessions with PostgreSQL storage |
| Scheduling | Deterministic constraint-aware FCFS |
| Frontend Hosting | Vercel |

---

## Live Demo

**[Explore PortPowerAI](https://port-power-ai-nu.vercel.app)**

The deployed frontend showcases the platform's interface. Availability of live and database-backed features depends on the connected backend services.

### Product Walkthrough

A recorded demonstration covering the command center, vessel tracking, resource management, and scheduling optimizer will be added here.

---

## Current Development

PortPowerAI is an evolving prototype intended to demonstrate integrated port operations and scheduling.

Current limitations include:

- Demonstration vessel arrivals may use simulated data.
- Live AIS observations and operational planning records are separate datasets.
- The scheduling optimizer uses a heuristic rather than a globally optimal solver.
- Some equipment requirements are demonstration assumptions rather than verified vessel-specific requirements.
- Generated scheduling drafts are not automatically dispatched or persisted.
- Detailed maintenance windows, workforce schedules, physical berth-fit validation, and energy optimization remain areas for future development.

---

## Future Direction

We are developing PortPowerAI toward a customizable port decision-support platform.

Planned areas of exploration include:

- Predictive vessel arrival estimation
- More advanced berth and equipment optimization
- Equipment utilization analytics
- Energy-aware resource planning
- Port-specific operational models
- Integration with additional real-world port management systems

Our long-term objective is to help ports reduce operational complexity, improve resource coordination, and make more efficient use of their infrastructure.

---

## Team LIMEN

PortPowerAI originated during the University of Southern Mississippi's Blue Economy hackathon.

The project has continued beyond the initial prototype as we explore its potential application to real port operations.

---

<div align="center">

### PortPowerAI

**Intelligence for Smarter Ports**

Built by **Team LIMEN**

</div>
