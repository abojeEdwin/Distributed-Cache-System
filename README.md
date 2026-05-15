# Consistent Hashing Gateway with Postgres Workers

## Overview
This project demonstrates consistent hashing with a gateway that routes user requests to three independent Node.js/Express apps, each backed by its own PostgreSQL database.

```
Client
  |
  v
Gateway (3000) --- consistent hashing ring
  |      |      |
  v      v      v
App-1  App-2  App-3
(3001)(3002)(3003)
  |      |      |
  v      v      v
DB-1   DB-2   DB-3
(5433)(5434)(5435)
```

## Prerequisites
- Node.js 18+
- Docker Desktop or Docker Engine

## Setup
1. Clone the repo
2. Start PostgreSQL instances:

```bash
docker-compose up -d
```

3. Install and run worker apps:

```bash
cd app1 && npm install && npm start
cd app2 && npm install && npm start
cd app3 && npm install && npm start
```

4. Install and run the gateway:

```bash
cd gateway && npm install && npm start
```

5. Install and run the client demo:

```bash
cd client && npm install && node index.js
```

## Gateway Endpoints
- `POST /users` - Create or update a user (routes by email)
- `GET /users/:email` - Fetch a user by email (routes by email)
- `DELETE /users/:email` - Delete a user (routes by email)
- `GET /ring` - Get current hash ring state
- `POST /ring/remove` - Remove a server from the ring
- `POST /ring/add` - Add a server to the ring
- `GET /storage` - Summary of what each app stores
- `GET /health` - Health check for all apps

## Worker App Endpoints (App-1/App-2/App-3)
- `POST /users` - Insert or update user
- `GET /users/:email` - Fetch user by email
- `DELETE /users/:email` - Delete user by email
- `GET /users` - Get all users in this app's database
- `GET /health` - Health check

## How Consistent Hashing Works Here
- The gateway hashes the user email into a ring position (0..`RING_SIZE - 1`).
- Each app is added to the ring with multiple **virtual nodes** (`VNODE_REPLICAS`) using keys like `App-1#0`, `App-1#1`, ...
- For any email, the gateway moves clockwise to the next available app.
- If it reaches the end, it wraps around to the first app.
- Removing or adding an app only reassigns a subset of users, reducing churn.

### Tuning
- `VNODE_REPLICAS` (default `100`): virtual nodes per app. More replicas generally improves balance.
- `RING_SIZE` (default `3600`): size of the hash space. Keep this comfortably larger than total vnodes across all apps.

## Project Layout
```
app1/
  index.js
  src/db.js
  src/routes.js
app2/
app3/
gateway/
  index.js
  src/HashRing.js
  src/router.js
client/
  index.js
docker-compose.yml
```
