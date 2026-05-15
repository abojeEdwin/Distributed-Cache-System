import axios from 'axios';
import { getConfiguredApps } from '../../router.js';

function getCoreApps() {
  return getConfiguredApps();
}

export async function handleGetStorage(req, res) {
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

export async function handleGetHealth(req, res) {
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

