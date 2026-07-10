# C2 Phantom — Beginner C2 Framework

```
 ██████╗██████╗     ██████╗ ██╗  ██╗ █████╗ ███╗   ██╗████████╗ ██████╗ ███╗   ███╗
██╔════╝╚════██╗    ██╔══██╗██║  ██║██╔══██╗████╗  ██║╚══██╔══╝██╔═══██╗████╗ ████║
██║      █████╔╝    ██████╔╝███████║███████║██╔██╗ ██║   ██║   ██║   ██║██╔████╔██║
██║     ██╔═══╝     ██╔═══╝ ██╔══██║██╔══██║██║╚██╗██║   ██║   ██║   ██║██║╚██╔╝██║
╚██████╗███████╗    ██║     ██║  ██║██║  ██║██║ ╚████║   ██║   ╚██████╔╝██║ ╚═╝ ██║
 ╚═════╝╚══════╝    ╚═╝     ╚═╝  ╚═╝╚═╝  ╚═╝╚═╝  ╚═══╝   ╚═╝    ╚═════╝ ╚═╝     ╚═╝
```

> A beginner-level educational C2 framework with **AES-256 encryption**, **8 commands**, **token auth**, and a **real-time dashboard**.

> Built for learning — inspired by [CarterPerez-dev/Cybersecurity-Projects](https://github.com/CarterPerez-dev/Cybersecurity-Projects).

---

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                      Docker Compose                          │
│                                                              │
│  ┌──────────┐      ┌────────────────┐     ┌───────────────┐  │
│  │  Nginx   │      │ FastAPI Backend │     │    SQLite      │  │
│  │ (48430)  │────▶|  (port 8000)  │────▶│  (3 tables)    │  │
│  │          │      │                │     │                │  │
│  │ Frontend │      │ /ws/beacon     │     │ beacons        │  │
│  │ Proxy/api│      │ /ws/operator   │     │ tasks          │  │
│  └──────────┘      └────────────────┘     │ task_results   │  │
│                                           └───────────────┘  │
└──────────────────────────────────────────────────────────────┘
```

---

## Quick Start

### Prerequisites

- **Docker** & **Docker Compose**
- **Python 3.13+** with [`uv`](https://docs.astral.sh/uv/) (for running the beacon)

### 1. Setup

```bash
cp .env.example .env
```

### 2. Start the Server

```bash
docker compose -f dev.compose.yml up -d
```

### 3. Open Dashboard

Navigate to **http://localhost:48430**

### 4. Run a Beacon

```powershell
cd beacon
$env:C2_SERVER_URL="ws://localhost:48430/api/ws/beacon"
$env:C2_AES_KEY="phantom-c2-32byte-key-change-me!"
$env:C2_AUTH_TOKEN="phantom-beacon-auth-token-change-me"
$env:PYTHONPATH="."
uv run python app/main.py
```

---

## 8 Commands

| Command             | Description                         |
| ------------------- | ----------------------------------- |
| `shell <cmd>`     | Execute a system command            |
| `sysinfo`         | System info (CPU, memory, network)  |
| `proclist`        | List running processes              |
| `upload`          | Upload a file to the target         |
| `download <path>` | Download a file from the target     |
| `screenshot`      | Capture the screen                  |
| `persist`         | Install persistence (cron/registry) |
| `sleep`           | Change beacon timing                |

---

## Database Schema (3 Tables)

| Table            | Purpose                  |
| ---------------- | ------------------------ |
| `beacons`      | Registered beacons       |
| `tasks`        | Operator-issued commands |
| `task_results` | Beacon responses         |

---

## Tech Stack

| Layer              | Technologies                                            |
| ------------------ | ------------------------------------------------------- |
| **Backend**  | Python 3.13, FastAPI, aiosqlite, Pydantic, cryptography |
| **Frontend** | React 19, TypeScript, Vite, Zustand, Sonner             |
| **Beacon**   | Python asyncio, websockets, psutil, mss, cryptography   |
| **Infra**    | Docker Compose, Nginx                                   |

---

## Project Structure

```
c2-beacon/
├── beacon/
│   ├── app/
│   │   ├── __init__.py
│   │   ├── config.py          # AES crypto + settings
│   │   ├── network.py         # Message pack/unpack
│   │   ├── handlers.py        # 8 command handlers
│   │   └── main.py            # Entry point
│   └── pyproject.toml
├── backend/
│   ├── app/
│   │   ├── __init__.py        # App factory
│   │   ├── __main__.py        # Entry point
│   │   ├── config.py          # Settings
│   │   ├── database.py        # SQLite (3 tables)
│   │   └── routes.py          # All routes in one file
│   └── pyproject.toml
├── frontend/
│   └── src/
│       ├── App.tsx             # Router (2 pages)
│       ├── pages/
│       │   ├── Dashboard.tsx   # Beacon grid
│       │   └── Session.tsx     # Terminal
│       └── hooks/
│           └── useWebSocket.ts
├── infra/
│   ├── docker/
│   └── nginx/
├── .env.example
├── .gitignore
├── compose.yml
└── dev.compose.yml
```

---

## Environment Variables

| Variable              | Default                      | Description                            |
| --------------------- | ---------------------------- | -------------------------------------- |
| `AES_KEY`           | `phantom-c2-32byte-key...` | AES-256 encryption key (32 chars)      |
| `BEACON_AUTH_TOKEN` | `phantom-beacon-auth...`   | Token beacons must present to register |
| `NGINX_HOST_PORT`   | `48430`                    | Web UI port                            |

---

## License

Educational use only. Not for unauthorized access.
