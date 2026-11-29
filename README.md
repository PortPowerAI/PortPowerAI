
<div align="center">

<img src="assests/logo.png" alt="PortPowerAI Logo" width="240">

# PortPowerAI

### Intelligence for Smarter Ports

**Live Vessel Intelligence • Port Operations • Resource-Aware Scheduling**

[Live Platform](https://port-power-ai-nu.vercel.app)

</div>

---

## Overview

PortPowerAI is a customizable port operations intelligence platform that brings vessel tracking, berth management, equipment availability, and scheduling together in one unified workspace.

Every port operates differently. A high-traffic port such as PortMiami faces different operational challenges than a smaller port such as the Port of Gulfport. Their vessel traffic, infrastructure, equipment, and scheduling requirements vary significantly.

Rather than following a one-size-fits-all approach, **PortPowerAI is designed to be customized for each port's specific operational needs**, allowing port managers to configure their workspaces around their own vessel arrivals, berth capacities, equipment fleets, and resource constraints.

Our goal is to provide ports of all sizes with a scalable, adaptable platform that improves operational visibility, coordinates resources, and supports smarter, data-driven scheduling decisions.

---

## Command Center

![PortPowerAI Command Dashboard](assests/overview.png)

The command center brings essential operational information into one place.

It provides:

- Live AIS vessel monitoring and tracking statistics
- Berth capacity and availability
- Equipment inventory and operational status
- Upcoming planned vessel arrivals
- Operational alerts and resource summaries
- Interactive vessel maps

The dashboard distinguishes live AIS observations from manager-entered operational records.

---

## Live Vessel Intelligence

![PortPowerAI Vessel Tracking](assests/vessel.png)

PortPowerAI integrates AIS vessel observations to monitor ships around supported ports.

Operators can:

- Monitor reported vessel positions and speeds
- Identify recent, aging, and stale vessel observations
- Inspect individual vessels on an interactive map
- View historical vessel position trails
- Explore recorded movement and speed information

AIS observations represent reported vessel positions, not guaranteed real-time locations.

---

## Planning Calendar & Scheduling Optimizer

![PortPowerAI Planning Calendar](assests/calendar.png)

The planning calendar provides a unified view of vessel arrivals, berth utilization, and equipment assignments.

Managers can explore operations through day, week, month, and year views.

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
- Available resources and operational constraints

The current scheduler uses a deterministic, constraint-aware first-come-first-served (FCFS) heuristic.

**Generated schedules are read-only drafts.** They are not automatically dispatched or saved as confirmed operational assignments.

---

## Port-Specific Operations

PortPowerAI supports separate manager workspaces for:

### PortMiami — Florida

A higher-traffic operating environment where vessel monitoring and resource coordination are especially important.

### Port of Gulfport — Mississippi

A smaller-port operating environment with different vessel volumes and resource requirements.

Each workspace maintains its own operational records, including vessel arrivals, berth inventory, and equipment availability.

Our longer-term vision is to make the platform configurable for ports of different sizes without building an entirely separate application for each facility.

---

## Core Features

| Feature | Description |
|---|---|
| Command Dashboard | Unified operational information and vessel statistics |
| AIS Vessel Tracking | Vessel observations and historical movement |
| Berth Management | Berth inventory, availability, and operational status |
| Equipment Management | Equipment registration and availability tracking |
| Arrival Management | Planned vessel calls and estimated service durations |
| Planning Calendar | Day, week, month, and year scheduling views |
| Scheduling Optimizer | Resource-constrained FCFS scheduling drafts |
| Manager Authentication | Port-specific access with PostgreSQL-backed sessions |

---

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | React, TypeScript, Vite |
| Backend | Node.js, Express, TypeScript |
| Database | PostgreSQL |
| Vessel Data | AISStream WebSocket API |
| Maps | Leaflet, OpenStreetMap |
| Authentication | Express sessions with PostgreSQL storage |
| Scheduling | Deterministic constraint-aware FCFS |
| Frontend Hosting | Vercel |

---

## Live Demo

### [Explore PortPowerAI](https://port-power-ai-nu.vercel.app)

The deployed frontend provides access to the platform interface. Live vessel intelligence and database-backed features depend on the availability of the connected backend services.

### Product Walkthrough

A recorded demonstration covering the command center, live vessel tracking, berth and equipment management, and scheduling optimizer will be added here.

---

## Current Development

PortPowerAI is an evolving prototype designed to demonstrate integrated port operations and resource-aware scheduling.

Current limitations include:

- Demonstration vessel arrivals may use simulated data.
- Live AIS observations and operational planning records are separate datasets.
- The scheduling optimizer uses a deterministic heuristic rather than a globally optimal solver.
- Some equipment requirements are demonstration assumptions rather than verified vessel-specific requirements.
- Generated scheduling drafts are not automatically dispatched or persisted.
- Detailed maintenance windows, workforce scheduling, physical berth-fit validation, and energy optimization remain areas for future development.

---

## Future Direction

We are developing PortPowerAI toward a customizable decision-support platform for ports of different sizes.

Potential development areas include:

- Predictive vessel arrival estimation
- Advanced berth and equipment optimization
- Equipment utilization analytics
- Energy-aware operational planning
- Port-specific operational models
- Integration with additional real-world port management systems

Our long-term objective is to help ports reduce operational complexity, improve resource coordination, and make more efficient use of their infrastructure.

---

## Team LIMEN

PortPowerAI originated during the University of Southern Mississippi's Blue Economy hackathon.

The project has continued beyond the initial prototype as we explore its potential commercial applications and opportunities to work with port operators.

---

<div align="center">

### PortPowerAI

**Intelligence for Smarter Ports**

Built by **Team LIMEN**

</div>
