import dotenv from 'dotenv';
import { connectDB } from '../config/database.js';
import { User } from '../models/User.js';
import { Shipment } from '../models/Shipment.js';

dotenv.config();

const carriers = ['FedEx', 'UPS', 'DHL', 'USPS', 'XPO Logistics', 'J.B. Hunt', 'Schneider', 'Swift Transportation'];
const shippers = ['Walmart', 'Amazon', 'Target', 'Home Depot', 'Costco', 'Best Buy', 'Wayfair', 'Apple'];
const statuses = ['pending', 'in-transit', 'delivered', 'cancelled'];

const cities = [
  { city: 'New York', state: 'NY', zipCode: '10001' },
  { city: 'Los Angeles', state: 'CA', zipCode: '90001' },
  { city: 'Chicago', state: 'IL', zipCode: '60601' },
  { city: 'Houston', state: 'TX', zipCode: '77001' },
  { city: 'Phoenix', state: 'AZ', zipCode: '85001' },
  { city: 'Philadelphia', state: 'PA', zipCode: '19101' },
  { city: 'San Antonio', state: 'TX', zipCode: '78201' },
  { city: 'San Diego', state: 'CA', zipCode: '92101' },
  { city: 'Dallas', state: 'TX', zipCode: '75201' },
  { city: 'San Jose', state: 'CA', zipCode: '95101' },
  { city: 'Austin', state: 'TX', zipCode: '78701' },
  { city: 'Jacksonville', state: 'FL', zipCode: '32099' },
  { city: 'Fort Worth', state: 'TX', zipCode: '76101' },
  { city: 'Columbus', state: 'OH', zipCode: '43004' },
  { city: 'Charlotte', state: 'NC', zipCode: '28201' },
  { city: 'Seattle', state: 'WA', zipCode: '98101' },
  { city: 'Denver', state: 'CO', zipCode: '80201' },
  { city: 'Boston', state: 'MA', zipCode: '02101' },
  { city: 'Nashville', state: 'TN', zipCode: '37201' },
  { city: 'Miami', state: 'FL', zipCode: '33101' },
];

function randomItem<T>(array: T[]): T {
  return array[Math.floor(Math.random() * array.length)];
}

function randomNumber(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomDate(start: Date, end: Date): Date {
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
}

function generateLocation() {
  const cityData = randomItem(cities);
  return {
    address: `${randomNumber(100, 9999)} ${randomItem(['Main', 'Oak', 'Maple', 'Pine', 'Cedar', 'Elm'])} ${randomItem(['St', 'Ave', 'Blvd', 'Dr', 'Way'])}`,
    city: cityData.city,
    state: cityData.state,
    zipCode: cityData.zipCode,
    country: 'USA',
  };
}

async function seed() {
  try {
    console.log('🌱 Starting database seeding...');

    await connectDB();

    // Clear existing data
    console.log('🗑️  Clearing existing data...');
    await User.deleteMany({});
    await Shipment.deleteMany({});

    // Create admin user
    console.log('👤 Creating users...');
    const admin = await User.create({
      email: 'admin@tms.com',
      password: 'Admin123!',
      name: 'Admin User',
      role: 'admin',
    });

    // Create employee user
    const employee = await User.create({
      email: 'employee@tms.com',
      password: 'Employee123!',
      name: 'Employee User',
      role: 'employee',
    });

    console.log('✅ Users created successfully');
    console.log(`   Admin: admin@tms.com / Admin123!`);
    console.log(`   Employee: employee@tms.com / Employee123!`);

    // Create shipments
    console.log('📦 Creating shipments...');

    const shipments = [];
    const now = new Date();

    for (let i = 0; i < 50; i++) {
      const pickupDate = randomDate(new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000), now);
      const estimatedDeliveryDate = new Date(pickupDate.getTime() + randomNumber(2, 10) * 24 * 60 * 60 * 1000);
      const status = randomItem(statuses);

      // Generate shipmentId manually with index to ensure uniqueness
      const timestamp = Date.now().toString().slice(-6);
      const uniqueId = (i + 1).toString().padStart(4, '0');
      const shipmentId = `TMS${timestamp}${uniqueId}`;

      const shipment = {
        shipmentId,
        shipperName: randomItem(shippers),
        carrierName: randomItem(carriers),
        pickupLocation: generateLocation(),
        deliveryLocation: generateLocation(),
        trackingNumber: `TRK${randomNumber(100000000, 999999999)}`,
        status,
        rate: randomNumber(50, 5000) + Math.random(),
        weight: randomNumber(1, 5000) + Math.random(),
        dimensions: {
          length: randomNumber(10, 100) + Math.random(),
          width: randomNumber(10, 100) + Math.random(),
          height: randomNumber(10, 100) + Math.random(),
        },
        pickupDate,
        deliveryDate: status === 'delivered' ? new Date(pickupDate.getTime() + randomNumber(2, 8) * 24 * 60 * 60 * 1000) : undefined,
        estimatedDeliveryDate,
        notes: Math.random() > 0.7 ? `Shipment ${i + 1} - ${randomItem(['Handle with care', 'Fragile items', 'Priority delivery', 'Signature required', 'Time-sensitive'])}` : undefined,
        flagged: Math.random() > 0.85,
        createdBy: Math.random() > 0.5 ? admin._id : employee._id,
      };

      shipments.push(shipment);
    }

    await Shipment.insertMany(shipments);

    console.log(`✅ Created ${shipments.length} shipments`);

    // Display summary
    console.log('\n📊 Seeding Summary:');
    console.log(`   Total Users: ${await User.countDocuments()}`);
    console.log(`   Total Shipments: ${await Shipment.countDocuments()}`);
    console.log(`   - Pending: ${await Shipment.countDocuments({ status: 'pending' })}`);
    console.log(`   - In Transit: ${await Shipment.countDocuments({ status: 'in-transit' })}`);
    console.log(`   - Delivered: ${await Shipment.countDocuments({ status: 'delivered' })}`);
    console.log(`   - Cancelled: ${await Shipment.countDocuments({ status: 'cancelled' })}`);
    console.log(`   - Flagged: ${await Shipment.countDocuments({ flagged: true })}`);

    console.log('\n✨ Database seeded successfully!');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
}

seed();
