const dotenv = require('dotenv');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const User = require('./models/User');
const Lot = require('./models/Lot');
const Slot = require('./models/Slot');
const Reservation = require('./models/Reservation');

dotenv.config();

const seedData = async () => {
  try {
    await connectDB();

    await Promise.all([
      Reservation.deleteMany(),
      Slot.deleteMany(),
      Lot.deleteMany(),
      User.deleteMany(),
    ]);

    // Use User.create so bcrypt pre-save middleware hashes passwords
    const admin = await User.create({
      name: 'Aarav Sharma (Admin)',
      email: 'admin@park.com',
      password: '123456',
      role: 'admin',
    });

    const manager = await User.create({
      name: 'Riya Verma (Manager)',
      email: 'manager@park.com',
      password: '123456',
      role: 'manager',
    });

    const driver = await User.create({
      name: 'Priyanshu Kathuria (Driver)',
      email: 'driver@park.com',
      password: '123456',
      role: 'driver',
    });

    const lots = await Lot.insertMany([
      {
        name: 'Central Plaza Parking',
        address: 'MG Road, Sector 14, Gurugram',
        hourlyRate: 40,
        manager: manager._id,
      },
      {
        name: 'Cyber Hub Garage',
        address: 'DLF Cyber City, Phase 2',
        hourlyRate: 60,
        manager: manager._id,
      },
      {
        name: 'Metro Station Lot',
        address: 'Rajiv Chowk Gate 3, New Delhi',
        hourlyRate: 30,
        manager: manager._id,
      },
    ]);

    const createSlotsForLot = (lotId, prefix, count) =>
      Array.from({ length: count }, (_, i) => ({
        slotNumber: `${prefix}${i + 1}`,
        lot: lotId,
      }));

    const plazaSlots = await Slot.insertMany(
      createSlotsForLot(lots[0]._id, 'A', 8)
    );
    const cyberSlots = await Slot.insertMany(
      createSlotsForLot(lots[1]._id, 'B', 6)
    );
    const metroSlots = await Slot.insertMany(
      createSlotsForLot(lots[2]._id, 'C', 6)
    );

    const now = new Date();
    const hourMs = 60 * 60 * 1000;

    await Reservation.insertMany([
      // Active bookings right now so live slot availability shows occupied slots
      {
        user: driver._id,
        slot: plazaSlots[0]._id,
        lot: lots[0]._id,
        vehicleNumber: 'DL-01-CA-4821',
        startTime: new Date(now.getTime() - 30 * 60 * 1000),
        endTime: new Date(now.getTime() + 90 * 60 * 1000),
        status: 'active',
        fee: 0,
      },
      {
        user: driver._id,
        slot: cyberSlots[1]._id,
        lot: lots[1]._id,
        vehicleNumber: 'HR-26-DK-9012',
        startTime: new Date(now.getTime() - 15 * 60 * 1000),
        endTime: new Date(now.getTime() + 105 * 60 * 1000),
        status: 'active',
        fee: 0,
      },
      // Completed historical bookings for aggregation revenue reports
      {
        user: driver._id,
        slot: plazaSlots[2]._id,
        lot: lots[0]._id,
        vehicleNumber: 'DL-01-CA-4821',
        startTime: new Date(now.getTime() - 10 * hourMs),
        endTime: new Date(now.getTime() - 7 * hourMs),
        status: 'completed',
        fee: 120,
      },
      {
        user: driver._id,
        slot: plazaSlots[3]._id,
        lot: lots[0]._id,
        vehicleNumber: 'DL-03-XY-1122',
        startTime: new Date(now.getTime() - 6 * hourMs),
        endTime: new Date(now.getTime() - 4 * hourMs),
        status: 'completed',
        fee: 80,
      },
      {
        user: driver._id,
        slot: cyberSlots[0]._id,
        lot: lots[1]._id,
        vehicleNumber: 'HR-26-DK-9012',
        startTime: new Date(now.getTime() - 8 * hourMs),
        endTime: new Date(now.getTime() - 5 * hourMs),
        status: 'completed',
        fee: 180,
      },
      {
        user: driver._id,
        slot: metroSlots[0]._id,
        lot: lots[2]._id,
        vehicleNumber: 'DL-08-MN-5544',
        startTime: new Date(now.getTime() - 5 * hourMs),
        endTime: new Date(now.getTime() - 3 * hourMs),
        status: 'completed',
        fee: 60,
      },
    ]);

    console.log('Seed completed successfully!');
    console.log('Demo accounts (password: 123456):');
    console.log(`  Admin:   ${admin.email}`);
    console.log(`  Manager: ${manager.email}`);
    console.log(`  Driver:  ${driver.email}`);

    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
};

seedData();
