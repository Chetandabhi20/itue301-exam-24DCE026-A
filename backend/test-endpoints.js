const axios = require('axios');
const jwt = require('jsonwebtoken');

const BASE_URL = 'http://localhost:5000/api/v1';

// Track tokens
let customerToken = '';
let agentToken = '';
let customerId = '';

// Test results
const results = [];

function logTest(name, passed, details = '') {
  const status = passed ? 'PASS' : 'FAIL';
  const line = `[${status}] ${name}${details ? ': ' + details : ''}`;
  console.log(line);
  results.push({ name, passed });
  return passed;
}

async function runTests() {
  console.log('\n========== BACKEND ENDPOINT TESTS ==========\n');

  try {
    // =============================================
    // TEST 1: POST /auth/register
    // =============================================
    console.log('--- TEST 1: POST /auth/register ---');

    // 1a: Register new user
    let res = await axios.post(`${BASE_URL}/auth/register`, {
      name: 'Test User',
      email: 'test123@example.com',
      password: 'test12345',
      phone: '1234567890'
    });

    logTest('1a: Register new user returns 201', res.status === 201);
    logTest('1b: No password in response', !res.data.data.password);
    logTest('1c: Role is customer', res.data.data.role === 'customer');

    // 1d: Register same email again (should get 409)
    try {
      res = await axios.post(`${BASE_URL}/auth/register`, {
        name: 'Test User',
        email: 'test123@example.com',
        password: 'test12345'
      });
      logTest('1d: Duplicate email returns 409', false, `(got ${res.status})`);
    } catch (e) {
      logTest('1d: Duplicate email returns 409', e.response?.status === 409);
    }

    // 1e: Register with role:"admin" should still be customer
    res = await axios.post(`${BASE_URL}/auth/register`, {
      name: 'Admin Test',
      email: 'admintest@example.com',
      password: 'test12345',
      role: 'admin'
    });
    logTest('1e: Role forced to customer even when admin sent', res.data.data.role === 'customer');

    // =============================================
    // TEST 2: POST /auth/login
    // =============================================
    console.log('\n--- TEST 2: POST /auth/login ---');

    // 2a: Wrong password
    try {
      res = await axios.post(`${BASE_URL}/auth/login`, {
        email: 'customer@swiftparcel.com',
        password: 'WrongPassword'
      });
      logTest('2a: Wrong password returns 401', false);
    } catch (e) {
      logTest('2a: Wrong password returns 401', e.response?.status === 401);
    }

    // 2b: Correct password
    res = await axios.post(`${BASE_URL}/auth/login`, {
      email: 'customer@swiftparcel.com',
      password: 'Customer@123'
    });

    customerToken = res.data.data.token;
    customerId = res.data.data.customer._id;

    logTest('2b: Correct login returns 200', res.status === 200);
    logTest('2c: Token returned', !!customerToken);

    // 2d: Decode token has id and role
    const decoded = jwt.verify(customerToken, process.env.JWT_SECRET || 'swiftparcel_exam_secret_24dce026');
    logTest('2d: Token contains id', !!decoded.id);
    logTest('2e: Token contains role', !!decoded.role);

    // 2f: Agent login
    res = await axios.post(`${BASE_URL}/auth/login`, {
      email: 'agent@swiftparcel.com',
      password: 'Agent@123'
    });

    agentToken = res.data.data.token;
    logTest('2f: Agent login returns 200', res.status === 200 && !!agentToken);

    // =============================================
    // TEST 3: GET /hubs (public, cached)
    // =============================================
    console.log('\n--- TEST 3: GET /hubs ---');

    // 3a: Get hubs without token (public)
    res = await axios.get(`${BASE_URL}/hubs`);
    hubs = res.data.data;
    const hubIds = hubs.map(h => h._id);

    logTest('3a: GET /hubs returns 200', res.status === 200);
    logTest('3b: X-Cache header is MISS', res.headers['x-cache'] === 'MISS');

    // 3c: Second call should be HIT
    res = await axios.get(`${BASE_URL}/hubs`);
    logTest('3c: Second call returns HIT', res.headers['x-cache'] === 'HIT');

    // 3d: Agent can PATCH hub (toggle isOperational)
    const hubToToggle = hubIds[0];
    res = await axios.patch(`${BASE_URL}/hubs/${hubToToggle}`, {}, {
      headers: { Authorization: `Bearer ${agentToken}` }
    });
    logTest('3d: Agent PATCH hub returns 200', res.status === 200);

    // 3e: Next GET should be MISS (cache invalidated)
    res = await axios.get(`${BASE_URL}/hubs`);
    logTest('3e: After PATCH, GET is MISS', res.headers['x-cache'] === 'MISS');

    // Re-seed to reset hub state for subsequent tests
    console.log('\n[INFO] Re-seeding database to reset hub operational state...');
    // We'll just continue with current state

    // 3f: Customer cannot PATCH hub
    res = await axios.patch(`${BASE_URL}/hubs/${hubToToggle}`, {}, {
      headers: { Authorization: `Bearer ${customerToken}` }
    }).catch(e => e.response);
    logTest('3f: Customer PATCH returns 403', res?.status === 403);

    // 3g: No token for PATCH
    res = await axios.patch(`${BASE_URL}/hubs/${hubToToggle}`, {}).catch(e => e.response);
    logTest('3g: No token PATCH returns 401', res?.status === 401);

    // =============================================
    // TEST 4: POST /parcels validation
    // =============================================
    console.log('\n--- TEST 4: POST /parcels ---');

    // Re-seed to reset hubs
    console.log('[INFO] Tests will use fresh hubs after PATCH, continuing with current state');

    // Get fresh hubs
    const hubsBeforeParcel = await axios.get(`${BASE_URL}/hubs`);
    const freshHubs = hubsBeforeParcel.data.data;
    const operationalHubs = freshHubs.filter(h => h.isOperational);

    // 4a: No token
    res = await axios.post(`${BASE_URL}/parcels`, {
      originHubId: operationalHubs[0]?._id || hubIds[0],
      destinationCity: 'Mumbai',
      weightKg: 2,
      serviceType: 'standard'
    }).catch(e => e.response);
    logTest('4a: No token returns 401', res?.status === 401);

    // 4b: Agent token
    res = await axios.post(`${BASE_URL}/parcels`, {
      originHubId: operationalHubs[0]?._id || hubIds[0],
      destinationCity: 'Mumbai',
      weightKg: 2,
      serviceType: 'standard'
    }, { headers: { Authorization: `Bearer ${agentToken}` } }).catch(e => e.response);
    logTest('4b: Agent token returns 403', res?.status === 403);

    // 4c: Missing destinationCity
    res = await axios.post(`${BASE_URL}/parcels`, {
      originHubId: operationalHubs[0]?._id || hubIds[0],
      weightKg: 2,
      serviceType: 'standard'
    }, { headers: { Authorization: `Bearer ${customerToken}` } }).catch(e => e.response);
    logTest('4c: Missing destinationCity returns 400', res?.status === 400);

    // 4d: Non-operational hub
    const nonOperationalHub = freshHubs.find(h => !h.isOperational);
    if (nonOperationalHub) {
      res = await axios.post(`${BASE_URL}/parcels`, {
        originHubId: nonOperationalHub._id,
        destinationCity: 'Mumbai',
        weightKg: 2,
        serviceType: 'standard'
      }, { headers: { Authorization: `Bearer ${customerToken}` } }).catch(e => e.response);
      logTest('4d: Non-operational hub returns 400', res?.status === 400);
    }

    // 4e: Valid 2kg express booking (charge should be 135)
    res = await axios.post(`${BASE_URL}/parcels`, {
      originHubId: operationalHubs[0]._id,
      destinationCity: 'Mumbai',
      weightKg: 2,
      serviceType: 'express',
      charge: 999 // Should be ignored
    }, { headers: { Authorization: `Bearer ${customerToken}` } });
    logTest('4e: Valid booking returns 201', res.status === 201);
    logTest('4f: Charge is 135 (client value ignored)', res.data.data.charge === 135);
    logTest('4g: TrackingId starts with SP', res.data.data.trackingId.startsWith('SP'));

    // Store parcel ID for cancel tests
    const createdParcelId = res.data.data._id;

    // =============================================
    // TEST 5: GET /parcels/my
    // =============================================
    console.log('\n--- TEST 5: GET /parcels/my ---');

    res = await axios.get(`${BASE_URL}/parcels/my`, {
      headers: { Authorization: `Bearer ${customerToken}` }
    });

    logTest('5a: GET /parcels/my returns 200', res.status === 200);
    const customerParcels = res.data.data;
    logTest('5b: Returns only customer parcels', customerParcels.every(p => p.customerId === customerId || (p.customerId && p.customerId._id === customerId)));
    logTest('5c: Newest first', customerParcels.length < 2 || new Date(customerParcels[0].createdAt) >= new Date(customerParcels[1].createdAt));
    logTest('5d: originHubId populated with name and city', customerParcels[0]?.originHubId?.name && customerParcels[0]?.originHubId?.city);

    // Find parcels by status
    const bookedParcel = customerParcels.find(p => p.status === 'booked');
    const cancelledParcel = customerParcels.find(p => p.status === 'cancelled');
    const inTransitParcel = customerParcels.find(p => p.status === 'in-transit');

    // =============================================
    // TEST 6: Cancel parcel
    // =============================================
    console.log('\n--- TEST 6: PATCH /parcels/:id/cancel ---');

    // Create a second customer for "other's parcel" test
    let secondCustomerToken = '';
    let otherParcel = null;

    try {
      const secondCustRes = await axios.post(`${BASE_URL}/auth/register`, {
        name: 'Other User',
        email: 'otheruser@example.com',
        password: 'test12345'
      });
      const loginRes = await axios.post(`${BASE_URL}/auth/login`, {
        email: 'otheruser@example.com',
        password: 'test12345'
      });
      secondCustomerToken = loginRes.data.data.token;
    } catch (e) { /* ignore */ }

    // If we cancelled the created parcel, get another booked one
    if (!bookedParcel && cancelledParcel) {
      // Find a fresh booked parcel
      const freshParcelsRes = await axios.get(`${BASE_URL}/parcels/my`, {
        headers: { Authorization: `Bearer ${customerToken}` }
      });
    }

    if (bookedParcel && !cancelledParcel) {
      // 6a: Cancel own booked parcel
      res = await axios.patch(`${BASE_URL}/parcels/${bookedParcel._id}/cancel`, {}, {
        headers: { Authorization: `Bearer ${customerToken}` }
      });
      logTest('6a: Cancel own booked returns 200', res.status === 200);
      logTest('6b: Status is cancelled', res.data.data.status === 'cancelled');

      // 6c: Cancel again (should fail - parcel now cancelled)
      res = await axios.patch(`${BASE_URL}/parcels/${bookedParcel._id}/cancel`, {}, {
        headers: { Authorization: `Bearer ${customerToken}` }
      }).catch(e => e.response);
      logTest('6c: Cancel again returns 400', res.status === 400);
    } else if (cancelledParcel) {
      // Use the cancelled one to test "cancel again"
      res = await axios.patch(`${BASE_URL}/parcels/${cancelledParcel._id}/cancel`, {}, {
        headers: { Authorization: `Bearer ${customerToken}` }
      }).catch(e => e.response);
      logTest('6c: Cancel cancelled parcel returns 400', res.status === 400);
    } else {
      console.log('[SKIP] No eligible parcel for cancel tests');
    }

    // 6d: Try to cancel other's parcel - need a parcel not owned by customer
    if (secondCustomerToken) {
      // Create a parcel for the second customer
      const freshParcelsRes = await axios.get(`${BASE_URL}/hubs`);
      const opHubs = freshParcelsRes.data.data.filter(h => h.isOperational);

      const otherParcelRes = await axios.post(`${BASE_URL}/parcels`, {
        originHubId: opHubs[0]?._id,
        destinationCity: 'Delhi',
        weightKg: 1,
        serviceType: 'standard'
      }, { headers: { Authorization: `Bearer ${secondCustomerToken}` } });

      otherParcel = otherParcelRes.data.data;

      res = await axios.patch(`${BASE_URL}/parcels/${otherParcel._id}/cancel`, {}, {
        headers: { Authorization: `Bearer ${customerToken}` }
      }).catch(e => e.response);
      logTest('6d: Cancel other\'s parcel returns 403', res?.status === 403);
    }

    // 6e: Invalid ObjectId
    res = await axios.patch(`${BASE_URL}/parcels/abc/cancel`, {}, {
      headers: { Authorization: `Bearer ${customerToken}` }
    }).catch(e => e.response);
    logTest('6e: Invalid id returns 400 (CastError)', res?.status === 400);

    // 6f: Non-existent parcel (valid ObjectId but not in DB)
    const fakeId = '507f1f77bcf86cd799439011';
    res = await axios.patch(`${BASE_URL}/parcels/${fakeId}/cancel`, {}, {
      headers: { Authorization: `Bearer ${customerToken}` }
    }).catch(e => e.response);
    logTest('6f: Non-existent parcel returns 404', res?.status === 404);

    // =============================================
    // TEST 7: Update parcel status (agent only)
    // =============================================
    console.log('\n--- TEST 7: PATCH /parcels/:id/status ---');

    if (inTransitParcel) {
      // 7a: in-transit -> out-for-delivery
      res = await axios.patch(`${BASE_URL}/parcels/${inTransitParcel._id}/status`, {
        status: 'out-for-delivery'
      }, { headers: { Authorization: `Bearer ${agentToken}` } });
      logTest('7a: Agent updates status 200', res.status === 200);
    }

    // Find a booked parcel for status tests
    const freshParcelsRes = await axios.get(`${BASE_URL}/parcels/my`, {
      headers: { Authorization: `Bearer ${customerToken}` }
    });
    const freshBooked = freshParcelsRes.data.data.find(p => p.status === 'booked');
    const freshInTransit = freshParcelsRes.data.data.find(p => p.status === 'in-transit');

    if (freshBooked) {
      // 7b: booked -> delivered (skip)
      res = await axios.patch(`${BASE_URL}/parcels/${freshBooked._id}/status`, {
        status: 'delivered'
      }, { headers: { Authorization: `Bearer ${agentToken}` } }).catch(e => e.response);
      logTest('7b: Skip status (booked->delivered) returns 400', res?.status === 400);

      // 7c: backward status
      res = await axios.patch(`${BASE_URL}/parcels/${freshBooked._id}/status`, {
        status: 'booked'
      }, { headers: { Authorization: `Bearer ${agentToken}` } }).catch(e => e.response);
      logTest('7c: Backward status returns 400', res?.status === 400);
    }

    // 7d: Customer token cannot update status
    if (freshInTransit || freshBooked) {
      const parcelId = freshInTransit?._id || freshBooked?._id;
      res = await axios.patch(`${BASE_URL}/parcels/${parcelId}/status`, {
        status: 'out-for-delivery'
      }, { headers: { Authorization: `Bearer ${customerToken}` } }).catch(e => e.response);
      logTest('7d: Customer token returns 403', res?.status === 403);
    }

    // =============================================
    // TEST 8: Error handling (404, 400, no stack trace)
    // =============================================
    console.log('\n--- TEST 8: Error handling ---');

    // 8a: Unknown route
    res = await axios.get(`${BASE_URL}/unknown`).catch(e => e.response);
    logTest('8a: Unknown route returns 404 JSON', res?.status === 404 && res?.data?.success === false);
    logTest('8b: Message contains "Route not found"', res?.data?.message?.includes('Route not found'));

    // 8c: Malformed JSON
    res = await axios.post(`${BASE_URL}/auth/login`, '{invalid json}', {
      headers: { 'Content-Type': 'application/json' }
    }).catch(e => e.response);
    logTest('8c: Malformed JSON returns 400', res?.status === 400);

    // 8d: No stack trace in response
    const anyResponse = { data: res?.data || {} };
    const hasStackTrace = JSON.stringify(anyResponse).includes('stack');
    logTest('8d: No stack trace in error response', !hasStackTrace);

    // =============================================
    // SUMMARY
    // =============================================
    console.log('\n========== TEST SUMMARY ==========\n');

    const total = results.length;
    const passCount = results.filter(r => r.passed).length;
    const failCount = total - passCount;

    console.log(`Total: ${total} | Passed: ${passCount} | Failed: ${failCount}`);

    if (failCount > 0) {
      console.log('\nFailed tests:');
      results.filter(r => !r.passed).forEach(r => console.log(`  - ${r.name}`));
    }

    console.log('\n');
    console.log('Demo Accounts:');
    console.log('  Customer: customer@swiftparcel.com / Customer@123');
    console.log('  Agent:    agent@swiftparcel.com / Agent@123');

    return { passed: passCount, failed: failCount };
  } catch (error) {
    console.error('Test error:', error.message);
    return { passed: 0, failed: 999 };
  }
}

runTests().then(summary => {
  process.exit(summary.failed > 0 ? 1 : 0);
});