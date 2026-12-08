const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

// Import models
const Customer = require('../models/Customer');
const Hub = require('../models/Hub');
const Parcel = require('../models/Parcel');
const calculateCharge = require('../utils/calculateCharge');
const generateTrackingId = require('../utils/generateTrackingId');

async function seed() {
  try {
    // Connect to MongoDB
    console.log('Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB connected');

    // Clear existing data
    console.log('Clearing existing data...');
    await Customer.deleteMany({});
    await Hub.deleteMany({});
    await Parcel.deleteMany({});

    // Create 4 Hubs
    console.log('Creating hubs...');
    const hubs = await Hub.insertMany([
      {
        name: 'Ahmedabad Central Hub',
        city: 'Ahmedabad',
        pincode: '380001',
        isOperational: true
      },
      {
        name: 'Vadodara Gateway Hub',
        city: 'Vadodara',
        pincode: '390001',
        isOperational: true
      },
      {
        name: 'Surat Sorting Hub',
        city: 'Surat',
        pincode: '395003',
        isOperational: true
      },
      {
        name: 'Rajkot Depot Hub',
        city: 'Rajkot',
        pincode: '360001',
        isOperational: false
      }
    ]);
    console.log(`Created ${hubs.length} hubs`);

    // Create 2 Users
    console.log('Creating users...');
    const hashedPassword = await bcrypt.hash('Customer@123', 10);
    const agentHashedPassword = await bcrypt.hash('Agent@123', 10);

    const customer = await Customer.create({
      name: 'Demo Customer',
      email: 'customer@swiftparcel.com',
      password: hashedPassword,
      phone: '9876543210',
      role: 'customer'
    });

    const agent = await Customer.create({
      name: 'Demo Agent',
      email: 'agent@swiftparcel.com',
      password: agentHashedPassword,
      phone: '9876500000',
      role: 'agent'
    });

    console.log('Created 2 users');

    // Get hub IDs (use first 3 operational hubs)
    const hubAhmedabad = hubs.find(h => h.city === 'Ahmedabad');
    const hubVadodara = hubs.find(h => h.city === 'Vadodara');
    const hubSurat = hubs.find(h => h.city === 'Surat');

    // Create 6 Parcels
    console.log('Creating parcels...');
    const parcels = await Parcel.insertMany([
      {
        trackingId: generateTrackingId(),
        customerId: customer._id,
        originHubId: hubAhmedabad._id,
        destinationCity: 'Mumbai',
        weightKg: 2,
        serviceType: 'express',
        charge: calculateCharge(2, 'express'),
        status: 'booked'
      },
      {
        trackingId: generateTrackingId(),
        customerId: customer._id,
        originHubId: hubVadodara._id,
        destinationCity: 'Delhi',
        weightKg: 5,
        serviceType: 'standard',
        charge: calculateCharge(5, 'standard'),
        status: 'in-transit'
      },
      {
        trackingId: generateTrackingId(),
        customerId: customer._id,
        originHubId: hubSurat._id,
        destinationCity: 'Pune',
        weightKg: 1.5,
        serviceType: 'standard',
        charge: calculateCharge(1.5, 'standard'),
        status: 'out-for-delivery'
      },
      {
        trackingId: generateTrackingId(),
        customerId: customer._id,
        originHubId: hubAhmedabad._id,
        destinationCity: 'Jaipur',
        weightKg: 10,
        serviceType: 'express',
        charge: calculateCharge(10, 'express'),
        status: 'delivered'
      },
      {
        trackingId: generateTrackingId(),
        customerId: customer._id,
        originHubId: hubVadodara._id,
        destinationCity: 'Bengaluru',
        weightKg: 3,
        serviceType: 'standard',
        charge: calculateCharge(3, 'standard'),
        status: 'cancelled'
      },
      {
        trackingId: generateTrackingId(),
        customerId: customer._id,
        originHubId: hubSurat._id,
        destinationCity: 'Surat',
        weightKg: 0.5,
        serviceType: 'standard',
        charge: calculateCharge(0.5, 'standard'),
        status: 'booked'
      }
    ]);
    console.log(`Created ${parcels.length} parcels`);

    // Print Summary
    console.log('\n========== SEED SUMMARY ==========');
    console.log(`Hubs: ${hubs.length} (3 operational, 1 not operational)`);
    console.log(`Users: ${2} (1 customer, 1 agent)`);
    console.log(`Parcels: ${parcels.length} (with all 5 status types)`);
    console.log('\nDemo Logins:');
    console.log('----------------------------------');
    console.log('Customer: customer@swiftparcel.com / Customer@123');
    console.log('Agent:    agent@swiftparcel.com / Agent@123');
    console.log('==================================\n');

    // Disconnect
    await mongoose.disconnect();
    console.log('Database seeded and disconnected');

  } catch (error) {
    console.error('Seed error:', error.message);
    process.exit(1);
  }
}

seed();