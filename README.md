
<div align="center">

<img src="assets/logo.png" alt="PortPowerAI" width="220">

# PortPowerAI

### Intelligence for Smarter Ports

**Live Vessel Intelligence • Port Operations • Resource-Aware Scheduling**

[Live Platform](https://port-power-ai-nu.vercel.app)

</div>

---

## What is PortPowerAI?

PortPowerAI is a port operations intelligence platform that brings vessel tracking, berth availability, equipment management, and scheduling into one workspace.

Every port operates differently. Large ports like PortMiami manage far greater traffic volumes than smaller ports like the Port of Gulfport.

PortPowerAI is designed to adapt to those differences rather than forcing every port into the same operating model.

Our goal is to help port managers understand their operations, coordinate resources, and make better scheduling decisions.

## Command Center

![PortPowerAI Dashboard](assets/overview.png)

The command center provides a unified view of port operations, including:

- Live vessel observations and tracking statistics
- Available berths and equipment
- Planned vessel arrivals
- Operational alerts
- Interactive vessel monitoring

## Live Vessel Intelligence

![Vessel Tracking](assets/vessel.png)

PortPowerAI integrates live AIS data to monitor vessel movements around supported ports.

Operators can inspect individual vessels, examine reported positions and speeds, and explore historical vessel movement trails.

Vessel observations are kept separate from manager-entered operational plans.

## Planning Calendar & Optimizer

![Planning Calendar](assets/calendar.png)

The planning calendar brings vessel arrivals, berth assignments, and equipment availability into one timeline.

The scheduling engine uses:

- Registered vessel arrival times
- Estimated service durations
- Available berths
- Available equipment
- Explicit equipment requirements

It generates a proposed schedule while checking for overlapping resource assignments.

Managers can identify vessels that may need to wait, inspect equipment allocations, and understand why certain vessel calls cannot be scheduled.

The current optimizer uses a deterministic first-come-first-served scheduling heuristic. Generated schedules are read-only previews, not automatic dispatch instructions.

## Built for Different Ports

PortPowerAI supports separate operational workspaces for PortMiami and the Port of Gulfport.

Each workspace can reflect its own vessel arrivals, berth inventory, equipment fleet, and operating conditions.

This port-specific approach forms the foundation for a customizable platform that can serve facilities of different sizes.

## Technology

**Frontend:** React, TypeScript, Vite

**Backend:** Node.js, Express, TypeScript

**Database:** PostgreSQL

**Vessel Intelligence:** AISStream

**Mapping:** Leaflet and OpenStreetMap

**Scheduling:** Constraint-aware FCFS heuristic

## Demo

[Explore PortPowerAI](https://port-power-ai-nu.vercel.app)

A recorded product walkthrough will be added here.

## What's Next?

We are exploring further development in:

- Predictive vessel arrival estimation
- Advanced berth and equipment scheduling
- Equipment utilization analytics
- Energy-aware operational planning
- Port-specific optimization models

Our longer-term vision is to build an intelligent decision-support system that helps ports operate more efficiently while improving resource utilization.

---

<div align="center">

### PortPowerAI
**Intelligence for Smarter Ports**

Built by **Team LIMEN**

</div>
