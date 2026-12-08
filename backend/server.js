require('dotenv').config();
const app = require('./app');
const connectDB = require('./config/db');
const Customer = require('./models/Customer');
const Hub = require('./models/Hub');
const Parcel = require('./models/Parcel');
require('./listeners/notificationListener');

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  // Connect to database
  await connectDB();

  // Initialize collections (builds indexes)
  await Customer.init();
  await Hub.init();
  await Parcel.init();

  // Start listening
  app.listen(PORT, () => {
    console.log(`SwiftParcel API running on port ${PORT}`);
  });
};

startServer();