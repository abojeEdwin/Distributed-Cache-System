import axios from 'axios';
import { getRoutingInfo, routeRequest } from '../../router.js';
import { handleProxyError } from '../../services/proxy.js';
import { logGateway } from '../../utils/log.js';
import { trackUser, untrackUser } from '../../state/trackedUsers.js';

export async function handleCreateUser(req, res) {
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
    trackUser(email);
    return res.json({
      ...response.data,
      routedTo: target.name,
      position: routing.keyPosition
    });
  } catch (error) {
    return handleProxyError(res, target.name, routing, error);
  }
}

export async function handleGetUser(req, res) {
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

export async function handleDeleteUser(req, res) {
  const { email } = req.params;
  const target = routeRequest(email);
  const routing = getRoutingInfo(email);
  if (!target || !routing) {
    return res.status(503).json({ success: false, message: 'No app available' });
  }

  logGateway(`DELETE /users ${email} -> ${target.name}`);

  try {
    const response = await axios.delete(`${target.url}/users/${encodeURIComponent(email)}`);
    untrackUser(email);
    return res.json({
      ...response.data,
      routedTo: target.name,
      position: routing.keyPosition
    });
  } catch (error) {
    return handleProxyError(res, target.name, routing, error);
  }
}

