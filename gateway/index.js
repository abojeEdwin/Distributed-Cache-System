import express from 'express';
import axios from 'axios';
import dotenv from 'dotenv';
import {
  addAppToRing,
  getConfiguredApps,
  getRingState,
  getRoutingInfo,
  removeAppFromRing,
  routeRequest
} from './src/router.js';

dotenv.config();

const app = express();
app.use(express.json());

const PORT = Number(process.env.PORT) || 3000;
const trackedUsers = new Set();


//TODO: Refactor logic into a service and route file.

function logGateway(message) {
  console.log(`[Gateway] ${message}`);
}

function mapUsersToServers(emails) {
  const mapping = {};
  for (const email of emails) {
    const routing = getRoutingInfo(email);
    mapping[email] = routing ? routing.server.name : 'No Server';
  }
  return mapping;
}

function respondAppUnreachable(res, appName, routing) {
  return res.status(503).json({
    success: false,
    message: `${appName} is unreachable`,
    routedTo: appName,
    position: routing ? routing.keyPosition : undefined
  });
}

function handleProxyError(res, appName, routing, error) {
  if (error && typeof error === 'object' && 'response' in error) {
    const axiosError = error;
    if (axiosError.response) {
      return res.status(axiosError.response.status).json({
        ...axiosError.response.data,
        routedTo: appName,
        position: routing ? routing.keyPosition : undefined
      });
    }
  }
  return respondAppUnreachable(res, appName, routing);
}

function getCoreApps() {
  return getConfiguredApps();
}

async function handleCreateUser(req, res) {
  const { email } = req.body;
  if (!email) {
    return res.status(400).json({ success: false, message: 'Email is required' });
  }

  const target = routeRequest(email);
  const routing = getRoutingInfo(email);
  if (!target || !routing) {
    return res.status(503).json({ success: false, message: 'No app available' });
  }

  logGateway(`POST /users ${email} -> ${target.name}`);

  try {
    const response = await axios.post(`${target.url}/users`, req.body);
    trackedUsers.add(email);
    return res.json({
      ...response.data,
      routedTo: target.name,
      position: routing.keyPosition
    });
  } catch (error) {
    return handleProxyError(res, target.name, routing, error);
  }
}

async function handleGetUser(req, res) {
  const { email } = req.params;
  const target = routeRequest(email);
  const routing = getRoutingInfo(email);
  if (!target || !routing) {
    return res.status(503).json({ success: false, message: 'No app available' });
  }

  logGateway(`GET /users ${email} -> ${target.name}`);

  try {
    const response = await axios.get(`${target.url}/users/${encodeURIComponent(email)}`);
    return res.json({
      ...response.data,
      routedTo: target.name,
      position: routing.keyPosition
    });
  } catch (error) {
    return handleProxyError(res, target.name, routing, error);
  }
}

async function handleDeleteUser(req, res) {
  const { email } = req.params;
  const target = routeRequest(email);
  const routing = getRoutingInfo(email);
  if (!target || !routing) {
    return res.status(503).json({ success: false, message: 'No app available' });
  }

  logGateway(`DELETE /users ${email} -> ${target.name}`);

  try {
    const response = await axios.delete(`${target.url}/users/${encodeURIComponent(email)}`);
    trackedUsers.delete(email);
    return res.json({
      ...response.data,
      routedTo: target.name,
      position: routing.keyPosition
    });
  } catch (error) {
    return handleProxyError(res, target.name, routing, error);
  }
}

function handleGetRing(req, res) {
  return res.json({ success: true, ring: getRingState() });
}

function handleRemoveRing(req, res) {
  const { name } = req.body;
  if (!name) {
    return res.status(400).json({ success: false, message: 'Name is required' });
  }

  const before = mapUsersToServers(trackedUsers);
  removeAppFromRing(name);
  const after = mapUsersToServers(trackedUsers);

  const movedUsers = [];
  for (const email of trackedUsers) {
    if (before[email] !== after[email]) {
      movedUsers.push({ email, from: before[email], to: after[email] });
    }
  }

  logGateway(`Removed ${name} from ring. Users affected: ${movedUsers.length}`);
  logMovedUsers(movedUsers);

  return res.json({
    success: true,
    removed: name,
    ring: getRingState(),
    movedUsers
  });
}

function handleAddRing(req, res) {
  const { name, url } = req.body;
  if (!name || !url) {
    return res.status(400).json({ success: false, message: 'Name and url are required' });
  }

  addAppToRing({ name, url });
  logGateway(`Added ${name} to ring.`);

  return res.json({ success: true, ring: getRingState() });
}

async function handleGetStorage(req, res) {
  const results = {};
  const apps = getCoreApps();

  for (const appInfo of apps) {
    try {
      const response = await axios.get(`${appInfo.url}/users`);
      results[appInfo.name] = response.data;
    } catch (error) {
      results[appInfo.name] = { success: false, message: `${appInfo.name} is unreachable` };
    }
  }

  return res.json(results);
}

async function handleGetHealth(req, res) {
  const apps = getCoreApps();
  const status = {};

  for (const appInfo of apps) {
    try {
      const response = await axios.get(`${appInfo.url}/health`);
      status[appInfo.name] = response.data;
    } catch (error) {
      status[appInfo.name] = { success: false, message: `${appInfo.name} is unreachable` };
    }
  }

  return res.json({ success: true, apps: status });
}

app.post('/users', handleCreateUser);
app.get('/users/:email', handleGetUser);
app.delete('/users/:email', handleDeleteUser);
app.get('/ring', handleGetRing);
app.post('/ring/remove', handleRemoveRing);
app.post('/ring/add', handleAddRing);
app.get('/storage', handleGetStorage);
app.get('/health', handleGetHealth);

function logGatewayBanner() {
  console.log('================================');
  console.log(`  Gateway running on port ${PORT}  `);
  console.log('  Consistent Hashing Active     ');
  console.log('  Apps: App-1, App-2, App-3     ');
  console.log('================================');
}

function startGateway() {
  app.listen(PORT, logGatewayBanner);
}

startGateway();

function logMovedUsers(movedUsers) {
  if (movedUsers.length === 0) {
    logGateway('No users moved after ring change.');
    return;
  }

  for (const user of movedUsers) {
    logGateway(`User ${user.email} moved from ${user.from} to ${user.to}`);
  }
}
