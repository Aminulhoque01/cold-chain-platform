# Cold Chain Platform

## Run the complete application with Docker

After cloning the repository, run this single command from the project root:

```bash
docker compose up --build
```

Once the containers are healthy, open:

- **Frontend:** http://localhost:8080
- **Backend health check:** http://localhost:5000/api/health
- **MongoDB:** localhost:27017

To stop the application, press `Ctrl + C`. To stop and remove the containers while keeping the database volume, run:

```bash
docker compose down
```

To remove the containers and the persisted MongoDB data volume as well, run:

```bash
docker compose down -v
```

## Overview

Cold Chain Platform is a B2B cold-chain cargo capacity and emergency re-allocation platform. It helps operators manage trucks, shipment capacity, temperature requirements, emergencies, and rescue operations for time-sensitive perishable cargo.

The platform supports the cold-chain scenarios described in the assignment:

- **Frozen cargo:** target temperature around -20°C.
- **Chilled cargo:** temperature range of 2°C to 8°C.
- Shipment allocation and truck-capacity management.
- Emergency triage and rescue planning for disrupted shipments.
- Temperature monitoring and alerts.
- Operational visibility through a dashboard and audit logs.

## Main capabilities

- **Dashboard:** operational overview and key platform metrics.
- **Truck management:** manage truck records, availability, capacity, and temperature capabilities.
- **Shipment management:** create and manage shipments and their allocation lifecycle.
- **Emergency management:** record disruptions and assess affected shipments/trucks.
- **Rescue planning:** generate, review, approve, and execute rescue plans, including dispatcher override and transfer confirmation workflows.
- **Temperature monitoring:** view temperature readings and alerts.
- **Audit logs:** review recorded operational actions.
- **API idempotency:** support safe handling of repeated requests where idempotency keys are used.

## Technology stack

### Frontend

- React
- TypeScript
- Vite
- Redux Toolkit and RTK Query
- React Router
- Tailwind CSS
- Recharts
- Lucide React

### Backend

- Node.js
- Express 5
- TypeScript
- MongoDB
- Mongoose
- Zod
- Helmet, CORS, and Morgan

### Infrastructure

- Docker
- Docker Compose
- Nginx
- MongoDB replica set

## Project structure

```text
cold-chain-platform/
├── apps/
│   ├── api/                 # Express + TypeScript backend
│   │   ├── src/
│   │   └── Dockerfile
│   └── web/                 # React + Vite frontend
│       ├── src/
│       ├── Dockerfile
│       └── nginx.conf
├── docker-compose.yml
├── package.json
└── README.md
```

## Docker services

Docker Compose starts the following services:

| Service | Purpose | Local address |
|---|---|---|
| `web` | Nginx-hosted frontend and API reverse proxy | http://localhost:8080 |
| `api` | Express REST API | http://localhost:5000 |
| `mongo` | MongoDB replica-set database | localhost:27017 |

The frontend sends API requests to the relative `/api` path. Nginx forwards those requests to the backend service inside the Docker network.

MongoDB data is stored in the named Docker volume `mongo_data`, so it remains available when containers are stopped and started again. Removing the volume with `docker compose down -v` permanently removes that local Docker database data.

## AI-assisted development

The following AI tool was used during development:

- **ChatGPT (OpenAI):** assistance with architecture planning, implementation guidance, code generation, debugging, refactoring, and technical documentation.

  - **Development conversation transcript:** start at [`git-log.md`](./git-log.md), which links to the complete transcript in three consecutive parts: [Part 1](./git-log-part-01.md), [Part 2](./git-log-part-02.md), and [Part 3](./git-log-part-03.md). Project-related visible message bodies are transcribed verbatim from the ChatGPT data export. Four opening personal messages in Part 1 were redacted at the user's request; the redaction is marked in the transcript. The index and transcript metadata are added for navigation and provenance.
  - **Supporting project reference:** [Cold Chain Platform ChatGPT Project](https://chatgpt.com/g/g-p-6b2a06db08b08191aaf2cf966f56c1b1-cold-chain-platfrom/project) (shared project; access requires a signed-in ChatGPT account).

## Notes

- Docker Desktop (or Docker Engine with the Compose plugin) must be installed and running.
- Run Docker Compose commands from the repository root.
- The first build may take several minutes while Docker downloads base images and installs dependencies.
- The application is configured for local Docker development using the service names defined in `docker-compose.yml`.
