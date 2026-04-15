# Weski Fullstack Assignment

A fullstack hotel search application that aggregates results from multiple upstream hotel APIs and streams them to the frontend in real-time using Server-Sent Events (SSE).

## Project Structure

```
weski-fullstack-assignment/
├── weski-api/          # Backend — Node.js/Express API server
└── weski-hotels-app/   # Frontend — React + Vite application
```

## Prerequisites

- [Node.js](https://nodejs.org/) v18 or higher
- npm v9 or higher

## Setup

### 1. Backend (weski-api)

```bash
cd weski-api
npm install
```

Create a `.env` file (or set the following environment variables before running):

```
PORT=3000
SERVER_A_API_KEY=<your-server-a-api-key>
SERVER_B_API_KEY=<your-server-b-api-key>
```

### 2. Frontend (weski-hotels-app)

```bash
cd weski-hotels-app
npm install
```

## Running the Project

Both services must be running at the same time. Open two terminal windows.

### Terminal 1 — Start the backend

```bash
cd weski-api
npm run dev
```

The API server will start on `http://localhost:3000`.

### Terminal 2 — Start the frontend

```bash
cd weski-hotels-app
npm run dev
```

The frontend will be available at `http://localhost:5173`.

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/` | Health check |
| `POST` | `/hotels/search` | Synchronous hotel search (both servers) |
| `POST` | `/hotels/search/stream` | Streaming hotel search via SSE (Server B) |

### Example search request body

```json
{
  "query": {
    "ski_site": 1,
    "from_date": "2026-12-20",
    "to_date": "2026-12-27",
    "group_size": 4
  }
}
```

## Building for Production

### Backend

```bash
cd weski-api
npm run build   # Compiles TypeScript → dist/
npm start       # Runs the compiled server
```

### Frontend

```bash
cd weski-hotels-app
npm run build     # Outputs optimized static files to dist/
npm run preview   # Preview the production build locally
```

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, TypeScript, Vite, SCSS |
| Backend | Node.js, Express, TypeScript |
| Streaming | Server-Sent Events (SSE) |
| HTTP Client | Axios |
