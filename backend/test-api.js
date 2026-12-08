/**
 * Backend API Test Script
 * Tests all 8 endpoints according to Section 11A of the master prompt
 */

const http = require('http');
const jwt = require('jsonwebtoken');
const dotenv = require('dotenv');

dotenv.config();
const JWT_SECRET = process.env.JWT_SECRET || 'swiftparcel_exam_secret_24dce026';

const BASE_URL = 'http://localhost:5000/api/v1';

// Helper function to make HTTP requests
function request(method, path, options = {}) {
  return new Promise((resolve, reject) => {
    // Ensure path starts with the full API path
    const fullPath = path.startsWith('/api/v1') ? path : `/api/v1${path}`;
    const reqOptions = {
      hostname: 'localhost',
      port: 5000,
      path: fullPath,
      method,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers
      }
    };

    const req = http.request(reqOptions, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const json = data ? JSON.parse(data) : {};
          resolve({ status: res.statusCode, headers: res.headers, data: json });
        } catch (e) {
          resolve({ status: res.statusCode, headers: res.headers, data: data });
        }
      });
    });

    req.on('error', reject);

    if (options.body) {
      req.write(JSON.stringify(options.body));
    }
    req.end();
  });
}

// Test results tracking
const results = {
  passed: 0,
  failed: 0,
  tests: []
};

function logTest(name, passed, details = '') {
  const status = passed ? 'PASS' : 'FAIL';
  console.log(`[${status}] ${name}${details ? ': ' + details : ''}`);
  if (passed) results.passed++;
  else results.failed++;
  results.tests.push({ name, passed, details });
}

function assertEqual(actual, expected, testName) {
  const passed = actual === expected;
  logTest(testName, passed, `Expected ${expected}, got ${actual}`);
  return passed;
}

function assertContains(obj, key, testName) {
  const passed = key in obj;
  logTest(testName, passed, passed ? `Object contains '${key}'` : `Object missing '${key}'`);
  return passed;
}

function assertNotContains(obj, key, testName) {
  const passed = !(key in obj);
  logTest(testName, passed, passed ? `Object correctly does not contain '${key}'` : `Object incorrectly contains '${key}'`);
  return passed;
}

async function runTests() {
  console.log('========================================');
  console.log('SWIFTPARCEL BACKEND API VERIFICATION');
  console.log('========================================\n');

  let customerToken, agentToken, customerId, agentId;
  let hubId1, hubId2, parcelId1, parcelId2;

  // ========================================
  // TEST 1: Register new user
  // ========================================
  console.log('--- TEST 1: Register new user ---\n');

  // 1a: Register new user gives 201 with no password field
  const newUser = {
    name: 'Test User',
    email: 'testuser@example.com',
    password: 'testpass123',
    phone: '9999999999'
  };
  let res = await request('POST', '/auth/register', { body: newUser });
  assertEqual(res.status, 201, 'Register returns 201');
  customerId = res.data.data?._id;
  assertContains(res.data.data, '_id', 'Response has _id');
  assertNotContains(res.data.data, 'password', 'Response has no password');
  assertNotContains(res.data.data, '__v', 'Response has no __v (Mongoose internal)');

  // 1b: Sending role: "admin" still gives role "customer"
  const adminAttempt = {
    name: 'Fake Admin',
    email: 'fakeadmin@example.com',
    password: 'adminpass123',
    role: 'admin'  // Client tries to send role
  };
  res = await request('POST', '/auth/register', { body: adminAttempt });
  assertEqual(res.status, 201, 'Admin role attempt returns 201');
  assertEqual(res.data.data.role, 'customer', 'Role is forced to customer');

  // 1c: Registering same email again gives 409
  res = await request('POST', '/auth/register', { body: newUser });
  assertEqual(res.status, 409, 'Duplicate email returns 409');

  // ========================================
  // TEST 2: Login
  // ========================================
  console.log('\n--- TEST 2: Login ---\n');

  // 2a: Login with wrong password gives 401
  res = await request('POST', '/auth/login', { body: { email: 'customer@swiftparcel.com', password: 'wrongpassword' } });
  assertEqual(res.status, 401, 'Wrong password returns 401');

  // 2b: Correct password gives 200 with token
  res = await request('POST', '/auth/login', { body: { email: 'customer@swiftparcel.com', password: 'Customer@123' } });
  assertEqual(res.status, 200, 'Correct login returns 200');
  assertContains(res.data.data, 'token', 'Response has token');
  customerToken = res.data.data.token;

  // 2c: Decode token and confirm it holds id and role
  const customerDecoded = jwt.verify(customerToken, JWT_SECRET);
  assertContains(customerDecoded, 'id', 'Token has id');
  assertContains(customerDecoded, 'role', 'Token has role');
  assertEqual(customerDecoded.role, 'customer', 'Token role is customer');

  // 2d: Login as agent
  res = await request('POST', '/auth/login', { body: { email: 'agent@swiftparcel.com', password: 'Agent@123' } });
  assertEqual(res.status, 200, 'Agent login returns 200');
  agentToken = res.data.data.token;
  const agentDecoded = jwt.verify(agentToken, JWT_SECRET);
  assertEqual(agentDecoded.role, 'agent', 'Agent token role is agent');

  // ========================================
  // TEST 3: GET /hubs (public, cached)
  // ========================================
  console.log('\n--- TEST 3: GET /hubs ---\n');

  // 3a: Without token gives 200, header X-Cache MISS
  res = await request('GET', '/hubs');
  assertEqual(res.status, 200, 'Public access returns 200');
  assertEqual(res.headers['x-cache'], 'MISS', 'First request is MISS');
  assertContains(res.data, 'data', 'Response has data array');
  assertEqual(res.data.count, 4, 'Returns 4 hubs');
  hubId1 = res.data.data[0]._id;
  hubId2 = res.data.data[1]._id;

  // 3b: Second call gives HIT
  res = await request('GET', '/hubs');
  assertEqual(res.status, 200, 'Second request returns 200');
  assertEqual(res.headers['x-cache'], 'HIT', 'Second request is HIT');

  // 3c: PATCH as agent gives 200, next GET is MISS
  res = await request('PATCH', `/hubs/${hubId1}`, {
    headers: { Authorization: `Bearer ${agentToken}` }
  });
  assertEqual(res.status, 200, 'Agent PATCH returns 200');
  assertContains(res.data.data, 'isOperational', 'Response has isOperational');
  const newOpStatus = res.data.data.isOperational;

  // Next GET should be MISS and show updated status
  res = await request('GET', '/hubs');
  assertEqual(res.status, 200, 'GET after PATCH returns 200');
  assertEqual(res.headers['x-cache'], 'MISS', 'After PATCH, GET is MISS');
  const updatedHub = res.data.data.find(h => h._id === hubId1);
  assertEqual(updatedHub.isOperational, newOpStatus, 'Hub shows updated status');

  // Toggle back
  await request('PATCH', `/hubs/${hubId1}`, {
    headers: { Authorization: `Bearer ${agentToken}` }
  });

  // 3d: PATCH as customer gives 403
  res = await request('PATCH', `/hubs/${hubId1}`, {
    headers: { Authorization: `Bearer ${customerToken}` }
  });
  assertEqual(res.status, 403, 'Customer cannot PATCH hubs (403)');

  // 3e: PATCH with no token gives 401
  res = await request('PATCH', `/hubs/${hubId1}`);
  assertEqual(res.status, 401, 'No token PATCH returns 401');

  // ========================================
  // TEST 4: POST /parcels
  // ========================================
  console.log('\n--- TEST 4: POST /parcels ---\n');

  // 4a: No token gives 401
  res = await request('POST', '/parcels', { body: { originHubId: hubId1, destinationCity: 'Mumbai', weightKg: 1, serviceType: 'standard' } });
  assertEqual(res.status, 401, 'No token returns 401');

  // 4b: Agent token gives 403
  res = await request('POST', '/parcels', {
    body: { originHubId: hubId1, destinationCity: 'Mumbai', weightKg: 1, serviceType: 'standard' },
    headers: { Authorization: `Bearer ${agentToken}` }
  });
  assertEqual(res.status, 403, 'Agent cannot create parcels (403)');

  // 4c: Missing destinationCity gives 400
  res = await request('POST', '/parcels', {
    body: { originHubId: hubId1, weightKg: 1, serviceType: 'standard' },
    headers: { Authorization: `Bearer ${customerToken}` }
  });
  assertEqual(res.status, 400, 'Missing destinationCity returns 400');
  assertContains(res.data, 'errors', 'Response has errors array');

  // 4d: Weight too high gives 400
  res = await request('POST', '/parcels', {
    body: { originHubId: hubId1, destinationCity: 'Mumbai', weightKg: 50, serviceType: 'standard' },
    headers: { Authorization: `Bearer ${customerToken}` }
  });
  assertEqual(res.status, 400, 'Weight 50kg returns 400');
  assertContains(res.data, 'errors', 'Response has ValidationError errors');

  // 4e: Non-operational hub gives 400
  const nonOpHub = res.data.data?.find?.() || (await request('GET', '/hubs')).data.data.find(h => !h.isOperational);
  if (nonOpHub) {
    res = await request('POST', '/parcels', {
      body: { originHubId: nonOpHub._id, destinationCity: 'Mumbai', weightKg: 1, serviceType: 'standard' },
      headers: { Authorization: `Bearer ${customerToken}` }
    });
    assertEqual(res.status, 400, 'Non-operational hub returns 400');
  }

  // 4f: Valid booking of 2kg express gives 201 with charge 135
  res = await request('POST', '/parcels', {
    body: { originHubId: hubId1, destinationCity: 'Chennai', weightKg: 2, serviceType: 'express' },
    headers: { Authorization: `Bearer ${customerToken}` }
  });
  assertEqual(res.status, 201, 'Valid parcel creation returns 201');
  assertEqual(res.data.data.charge, 135, '2kg express charge is 135');
  assertContains(res.data.data, 'trackingId', 'Response has trackingId');
  assertTrue(res.data.data.trackingId.startsWith('SP'), 'Tracking ID starts with SP');

  // 4g: Fake charge is ignored
  res = await request('POST', '/parcels', {
    body: { originHubId: hubId1, destinationCity: 'Kolkata', weightKg: 1, serviceType: 'standard', charge: 9999 },
    headers: { Authorization: `Bearer ${customerToken}` }
  });
  assertEqual(res.status, 201, 'Fake charge ignored, returns 201');
  assertNotEqual(res.data.data.charge, 9999, 'Fake charge not used');
  parcelId1 = res.data.data._id;

  // ========================================
  // TEST 5: GET /parcels/my
  // ========================================
  console.log('\n--- TEST 5: GET /parcels/my ---\n');

  res = await request('GET', '/parcels/my', {
    headers: { Authorization: `Bearer ${customerToken}` }
  });
  assertEqual(res.status, 200, 'GET /parcels/my returns 200');
  assertContains(res.data, 'data', 'Response has data array');

  // Check sorting (newest first)
  for (let i = 1; i < res.data.data.length; i++) {
    assertTrue(
      new Date(res.data.data[i-1].createdAt) >= new Date(res.data.data[i].createdAt),
      'Parcels sorted newest first'
    );
  }

  // Check originHubId populated
  if (res.data.data.length > 0) {
    assertContains(res.data.data[0].originHubId, 'name', 'originHubId has name');
    assertContains(res.data.data[0].originHubId, 'city', 'originHubId has city');
  }

  // ========================================
  // TEST 6: Cancel parcel
  // ========================================
  console.log('\n--- TEST 6: Cancel parcel ---\n');

  // 6a: Find a booked parcel and cancel it
  const bookedParcel = res.data.data.find(p => p.status === 'booked');
  if (bookedParcel) {
    res = await request('PATCH', `/parcels/${bookedParcel._id}/cancel`, {
      headers: { Authorization: `Bearer ${customerToken}` }
    });
    assertEqual(res.status, 200, 'Cancel own booked parcel returns 200');
    assertEqual(res.data.data.status, 'cancelled', 'Status is cancelled');

    // 6b: Cancel again gives 400
    res = await request('PATCH', `/parcels/${bookedParcel._id}/cancel`, {
      headers: { Authorization: `Bearer ${customerToken}` }
    });
    assertEqual(res.status, 400, 'Cancel again returns 400');
  } else {
    console.log('  [SKIP] No booked parcel found to cancel');
  }

  // 6c: Cannot cancel someone else's parcel
  if (parcelId1) {
    res = await request('PATCH', `/parcels/${parcelId1}/cancel`, {
      headers: { Authorization: `Bearer ${agentToken}` }
    });
    assertEqual(res.status, 403, 'Cannot cancel others parcel (403)');
  }

  // 6d: Invalid ObjectId gives 400
  res = await request('PATCH', '/parcels/abc/cancel', {
    headers: { Authorization: `Bearer ${customerToken}` }
  });
  assertEqual(res.status, 400, 'Invalid ObjectId returns 400');

  // 6e: Non-existent id gives 404
  res = await request('PATCH', '/parcels/507f1f77bcf86cd799439011/cancel', {
    headers: { Authorization: `Bearer ${customerToken}` }
  });
  assertEqual(res.status, 404, 'Non-existent id returns 404');

  // ========================================
  // TEST 7: Update status (agent only)
  // ========================================
  console.log('\n--- TEST 7: Update parcel status ---\n');

  // Get a booked parcel
  res = await request('GET', '/parcels/my', {
    headers: { Authorization: `Bearer ${customerToken}` }
  });
  const targetParcel = res.data.data.find(p => p.status === 'booked');

  if (targetParcel) {
    parcelId2 = targetParcel._id;

    // 7a: booked -> in-transit gives 200
    res = await request('PATCH', `/parcels/${parcelId2}/status`, {
      body: { status: 'in-transit' },
      headers: { Authorization: `Bearer ${agentToken}` }
    });
    assertEqual(res.status, 200, 'booked -> in-transit returns 200');
    assertEqual(res.data.data.status, 'in-transit', 'Status is now in-transit');
  } else {
    console.log('  [SKIP] No booked parcel found for status update');
  }

  // 7b: Skip (booked -> delivered) gives 400
  const deliveredParcel = res.data.data.find(p => p.status === 'booked');
  if (deliveredParcel) {
    res = await request('PATCH', `/parcels/${deliveredParcel._id}/status`, {
      body: { status: 'delivered' },
      headers: { Authorization: `Bearer ${agentToken}` }
    });
    assertEqual(res.status, 400, 'Skip status returns 400');
  }

  // 7c: Backward status gives 400
  const transitParcel = res.data.data.find(p => p.status === 'in-transit');
  if (transitParcel) {
    res = await request('PATCH', `/parcels/${transitParcel._id}/status`, {
      body: { status: 'booked' },
      headers: { Authorization: `Bearer ${agentToken}` }
    });
    assertEqual(res.status, 400, 'Backward status returns 400');
  }

  // 7d: Customer token gives 403
  if (transitParcel) {
    res = await request('PATCH', `/parcels/${transitParcel._id}/status`, {
      body: { status: 'out-for-delivery' },
      headers: { Authorization: `Bearer ${customerToken}` }
    });
    assertEqual(res.status, 403, 'Customer cannot update status (403)');
  }

  // ========================================
  // TEST 8: Error handling
  // ========================================
  console.log('\n--- TEST 8: Error handling ---\n');

  // 8a: Unknown route gives 404
  res = await request('GET', '/api/v1/unknown');
  assertEqual(res.status, 404, 'Unknown route returns 404');
  assertEqual(res.data.success, false, 'Response success is false');
  assertContains(res.data.message, 'Route not found', 'Message contains Route not found');

  // 8b: Malformed JSON gives 400
  const http = require('http');
  const url = new URL('/api/v1/auth/login', BASE_URL);
  const malReq = http.request({
    hostname: url.hostname,
    port: url.port,
    path: url.pathname,
    method: 'POST',
    headers: { 'Content-Type': 'application/json' }
  }, (malRes) => {
    let data = '';
    malRes.on('data', chunk => data += chunk);
    malRes.on('end', () => {
      const malJson = JSON.parse(data);
      assertEqual(malRes.statusCode, 400, 'Malformed JSON returns 400');
      assertEqual(malJson.success, false, 'Malformed JSON response success is false');
      // This is async, will be handled in final summary
    });
  });
  malReq.write('{invalid json}');
  malReq.end();

  // 8c: No stack trace in response
  res = await request('POST', '/auth/login', { body: { email: 'test@test.com', password: 'test' } });
  const hasNoStack = !JSON.stringify(res.data).includes('stack');
  assertTrue(hasNoStack, 'No stack trace in error response');

  // ========================================
  // SUMMARY
  // ========================================
  console.log('\n========================================');
  console.log('TEST SUMMARY');
  console.log('========================================');
  console.log(`Total: ${results.passed + results.failed}`);
  console.log(`Passed: ${results.passed}`);
  console.log(`Failed: ${results.failed}`);
  console.log('========================================\n');

  if (results.failed > 0) {
    console.log('Failed tests:');
    results.tests.filter(t => !t.passed).forEach(t => {
      console.log(`  - ${t.name}: ${t.details}`);
    });
    console.log('');
  }
}

function assertTrue(condition, testName) {
  logTest(testName, condition, condition ? 'true' : 'false');
}

function assertNotEqual(actual, expected, testName) {
  const passed = actual !== expected;
  logTest(testName, passed, `Expected not ${expected}, got ${actual}`);
  return passed;
}

// Run tests
runTests().catch(err => {
  console.error('Test execution error:', err);
  process.exit(1);
});