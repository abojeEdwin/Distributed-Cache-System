import axios from 'axios';

const GATEWAY_URL = 'http://localhost:3000';

const COLOR_RESET = '\x1b[0m';
const COLOR_GREEN = '\x1b[32m';
const COLOR_BLUE = '\x1b[34m';
const COLOR_RED = '\x1b[31m';
const COLOR_YELLOW = '\x1b[33m';
const COLOR_CYAN = '\x1b[36m';

const users = [
  { email: 'james@gmail.com', name: 'James', age: 25, city: 'Lagos' },
  { email: 'fatima@gmail.com', name: 'Fatima', age: 28, city: 'Abuja' },
  { email: 'chidi@gmail.com', name: 'Chidi', age: 22, city: 'Enugu' },
  { email: 'amara@gmail.com', name: 'Amara', age: 30, city: 'Kano' },
  { email: 'tunde@gmail.com', name: 'Tunde', age: 27, city: 'Ibadan' },
  { email: 'ngozi@gmail.com', name: 'Ngozi', age: 24, city: 'PH' },
  { email: 'emeka@gmail.com', name: 'Emeka', age: 26, city: 'Asaba' },
  { email: 'halima@gmail.com', name: 'Halima', age: 29, city: 'Kaduna' },
  { email: 'seun@gmail.com', name: 'Seun', age: 23, city: 'Abeokuta' },
  { email: 'obiora@gmail.com', name: 'Obiora', age: 31, city: 'Onitsha' }
];


function logStep(title) {
  console.log(`\n${COLOR_CYAN}=== ${title} ===${COLOR_RESET}`);
}


async function getFromGateway(path) {
  try {
    const response = await axios.get(`${GATEWAY_URL}${path}`);
    return response.data;
  } catch (error) {
    if (error && error.response && error.response.data) {
      return error.response.data;
    }
    throw error;
  }
}

async function postToGateway(path, payload) {
  try {
    const response = await axios.post(`${GATEWAY_URL}${path}`, payload);
    return response.data;
  } catch (error) {
    if (error && error.response && error.response.data) {
      return error.response.data;
    }
    throw error;
  }
}

async function deleteFromGateway(path) {
  try {
    const response = await axios.delete(`${GATEWAY_URL}${path}`);
    return response.data;
  } catch (error) {
    if (error && error.response && error.response.data) {
      return error.response.data;
    }
    throw error;
  }
}

async function runDemo() {
  const storedMap = {};

  try {
    logStep('STEP 1 - Health check');
    const health = await getFromGateway('/health');
    for (const [name, status] of Object.entries(health.apps)) {
      if (status.success) {
        console.log(`${COLOR_GREEN}${name} is up${COLOR_RESET}`);
      } else {
        console.log(`${COLOR_RED}${name} is down${COLOR_RESET}`);
      }
    }

    logStep('STEP 2 - Print ring state');
    const ringState = await getFromGateway('/ring');
    for (const entry of ringState.ring) {
      console.log(`${COLOR_YELLOW}${entry.name} at position ${entry.position}${COLOR_RESET}`);
    }

    logStep('STEP 3 - Store 10 users');
    for (const user of users) {
      const response = await postToGateway('/users', user);
      storedMap[user.email] = response.routedTo;
      console.log(`${COLOR_GREEN}${user.email} -> stored on ${response.routedTo}${COLOR_RESET}`);
    }

    logStep('STEP 4 - Print storage summary');
    const storage = await getFromGateway('/storage');
    for (const [name, data] of Object.entries(storage)) {
      if (data.success === false) {
        console.log(`${COLOR_RED}${name}: ${data.message}${COLOR_RESET}`);
        continue;
      }
      console.log(`${COLOR_BLUE}${name} holds ${data.count} users${COLOR_RESET}`);
    }

    logStep('STEP 5 - Retrieve 3 users');
    const sampleEmails = ['james@gmail.com', 'fatima@gmail.com', 'chidi@gmail.com'];
    for (const email of sampleEmails) {
      const response = await getFromGateway(`/users/${encodeURIComponent(email)}`);
      if (response.success) {
        console.log(`${COLOR_GREEN}${email} served by ${response.routedTo}${COLOR_RESET}`);
      } else {
        console.log(`${COLOR_RED}${email} not found${COLOR_RESET}`);
      }
    }

    logStep('STEP 6 - Remove App-2 from the ring');
    const removal = await postToGateway('/ring/remove', { name: 'App-2' });
    for (const entry of removal.ring) {
      console.log(`${COLOR_YELLOW}${entry.name} at position ${entry.position}${COLOR_RESET}`);
    }

    const afterRemovalMap = {};
    for (const user of users) {
      const response = await getFromGateway(`/users/${encodeURIComponent(user.email)}`);
      afterRemovalMap[user.email] = response.routedTo || 'Unknown';
    }

    console.log(`${COLOR_YELLOW}Before/After Comparison:${COLOR_RESET}`);
    for (const user of users) {
      const before = storedMap[user.email];
      const after = afterRemovalMap[user.email];
      const indicator = before === after ? 'unchanged' : 'moved';
      const color = before === after ? COLOR_BLUE : COLOR_RED;
      console.log(`${color}${user.email}: ${before} -> ${after} (${indicator})${COLOR_RESET}`);
    }

    logStep('STEP 7 - Add App-4 to the ring');
    const addResponse = await postToGateway('/ring/add', {
      name: 'App-4',
      url: 'http://localhost:3004'
    });
    for (const entry of addResponse.ring) {
      console.log(`${COLOR_YELLOW}${entry.name} at position ${entry.position}${COLOR_RESET}`);
    }

    const movedToApp4 = [];
    for (const user of users) {
      const response = await getFromGateway(`/users/${encodeURIComponent(user.email)}`);
      if (response.routedTo === 'App-4') {
        movedToApp4.push(user.email);
      }
    }

    if (movedToApp4.length === 0) {
      console.log(`${COLOR_BLUE}No users would route to App-4 yet.${COLOR_RESET}`);
    } else {
      for (const email of movedToApp4) {
        console.log(`${COLOR_GREEN}${email} would route to App-4${COLOR_RESET}`);
      }
    }
  } catch (error) {
    console.error(`${COLOR_RED}Client error: ${error.message}${COLOR_RESET}`);
  }
}

runDemo();
