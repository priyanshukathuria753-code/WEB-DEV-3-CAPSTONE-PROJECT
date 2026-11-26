// Run once: npm run seed  (creates demo users, lots and slots)
require('dotenv').config();
const bcrypt = require('bcrypt');
const connectDB = require('./config/db');
const User = require('./models/User');
const Lot = require('./models/Lot');
const Slot = require('./models/Slot');
const Reservation = require('./models/Reservation');

(async () => {
  await connectDB();
  await Promise.all([User.deleteMany(), Lot.deleteMany(), Slot.deleteMany(), Reservation.deleteMany()]);
  const pw = await bcrypt.hash('123456', 10);
  await User.create([
    { name: 'Admin', email: 'admin@park.com', password: pw, role: 'admin' },
    { name: 'Manager', email: 'manager@park.com', password: pw, role: 'manager' },
    { name: 'Driver', email: 'driver@park.com', password: pw, role: 'driver' }
  ]);
  const manager = await User.findOne({ role: 'manager' });
  const lots = await Lot.create([
    { name: 'City Center Lot', address: 'MG Road', hourlyRate: 30, manager: manager._id },
    { name: 'Airport Lot', address: 'Terminal 1', hourlyRate: 50, manager: manager._id }
  ]);
  for (const lot of lots) {
    for (let i = 1; i <= 5; i++) await Slot.create({ slotNumber: 'A' + i, lot: lot._id });
  }
  console.log('Seeded. Logins (password 123456): admin@park.com, manager@park.com, driver@park.com');
  process.exit();
})();
