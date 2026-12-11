import mongoose from 'mongoose';
import crypto from 'crypto';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

// Import Models
import User from '../models/user.model.js';
import Property from '../models/property.model.js';
import Room from '../models/room.model.js';
import Company from '../models/company.model.js';
import { CURATED_PROPERTIES } from './curatedDataset.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const envPath = path.resolve(__dirname, '../../.env');
dotenv.config({ path: envPath });

const seedData = async () => {
  if (!process.env.MONGODB_URI) {
    console.error("❌ ERROR: MONGODB_URI is undefined.");
    process.exit(1);
  }

  // This script DELETES every user, property and room. Never let it run by
  // accident: refuse in production and require an explicit --wipe flag.
  if (process.env.NODE_ENV === 'production' || !process.argv.includes('--wipe')) {
    console.error("❌ Refusing to run: the seeder wipes ALL users and listings. Run `npm run seed -- --wipe` on a local/dev database only.");
    process.exit(1);
  }

  // Sample accounts get a random password nobody knows, so they can never be
  // used to log in. There is no sample admin account.
  const samplePassword = () => crypto.randomBytes(24).toString('base64url');

  try {
    console.log("🛠️  Connecting to Database...");
    await mongoose.connect(process.env.MONGODB_URI);

    console.log("🗑️  Wiping existing seed collections...");
    await User.deleteMany();
    await Property.deleteMany();
    await Room.deleteMany();
    await Company.deleteMany();

    console.log("🏗️  Building Pan-India Hospitality & Co-Living Ecosystem...");

    // 1. CREATE USERS
    const individualOwner = await User.create({
      firstName: "Ananya", lastName: "Iyer",
      email: "ananya@pgowner.com", password: samplePassword(),
      role: "OWNER", kycStatus: "VERIFIED", isEmailVerified: true,
      isPhoneVerified: true, isOwnerOnboarded: true
    });

    const companyAdmin = await User.create({
      firstName: "Vikram", lastName: "Aditya",
      email: "owner@royalhotels.com", password: samplePassword(),
      role: "COMPANY_ADMIN", kycStatus: "VERIFIED", isEmailVerified: true,
      isPhoneVerified: true, isOwnerOnboarded: true
    });

    const rajeshManager = await User.create({
      firstName: "Rajesh", lastName: "Reddy",
      email: "motel_owner@test.com", password: samplePassword(),
      role: "COMPANY_MANAGER", kycStatus: "VERIFIED", isEmailVerified: true,
      isPhoneVerified: true
    });

    await User.create({
      firstName: "Sudha", lastName: "Singh",
      email: "sudha@test.com", password: samplePassword(),
      role: "TENANT", kycStatus: "VERIFIED", isEmailVerified: true,
      isPhoneVerified: true
    });

    console.log("👥 Core accounts initialized.");

    // 2. CREATE CORPORATE HOSPITALITY GROUP
    const royalCompany = await Company.create({
      name: "Meridian Urban Residences",
      admin: companyAdmin._id,
      managers: [rajeshManager._id],
      isVerified: true,
      commissionPolicy: { type: 'PERCENTAGE', value: 10 }
    });

    // 3. SEED CURATED PAN-INDIA PROPERTIES & ROOMS
    let totalRooms = 0;

    for (let i = 0; i < CURATED_PROPERTIES.length; i++) {
      const item = CURATED_PROPERTIES[i];
      // The curated dataset lists monthly rents; prices are stored per night.
      const { rooms: monthlyRoomSpecs, ...propFields } = item;
      const roomSpecs = monthlyRoomSpecs.map(r => ({ ...r, basePrice: Math.round(r.basePrice / 30) }));
      const lowestPrice = Math.min(...roomSpecs.map(r => r.basePrice));
      const isCorporate = ['Hotel', 'Motel', 'Guest House'].includes(item.category) || i % 2 === 0;

      const createdProp = await Property.create({
        ...propFields,
        basePrice: lowestPrice,
        owner: isCorporate ? companyAdmin._id : individualOwner._id,
        company: isCorporate ? royalCompany._id : null,
        manager: isCorporate ? rajeshManager._id : null
      });

      const roomDocs = roomSpecs.map(r => ({
        ...r,
        property: createdProp._id,
        availableInventory: r.totalInventory
      }));

      await Room.insertMany(roomDocs);
      totalRooms += roomDocs.length;
    }

    await Property.collection.createIndex({ "location.coordinates": "2dsphere" });

    console.log(`🏢 Seeded ${CURATED_PROPERTIES.length} properties & ${totalRooms} room configurations across India.`);
    console.log("✅ SUCCESS: Ready for production showcase.");
    process.exit(0);
  } catch (error) {
    console.error("❌ Seeding Failed:", error);
    process.exit(1);
  }
};

seedData();
