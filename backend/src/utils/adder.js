import mongoose from 'mongoose';
import Property from '../models/property.model.js';
import Room from '../models/room.model.js';
import User from '../models/user.model.js';
import { CURATED_PROPERTIES } from './curatedDataset.js';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

/**
 * Safely populates curated properties & rooms without deleting existing user accounts.
 * Resolves a real verified OWNER/ADMIN user dynamically rather than using hardcoded IDs.
 */
const addCuratedProperties = async () => {
  try {
    if (!process.env.MONGODB_URI) {
      throw new Error("❌ MONGODB_URI not found in .env");
    }

    await mongoose.connect(process.env.MONGODB_URI);
    console.log("✅ Database Connected");

    const ownerUser =
      (await User.findOne({ email: 'ananya@pgowner.com' })) ||
      (await User.findOne({ role: { $in: ['OWNER', 'COMPANY_ADMIN', 'ADMIN'] } }));

    if (!ownerUser) {
      throw new Error("❌ No OWNER/ADMIN account found in database. Run `npm run seed` first.");
    }

    let insertedProperties = 0;
    let insertedRooms = 0;

    for (const item of CURATED_PROPERTIES) {
      const exists = await Property.findOne({ title: item.title });
      if (exists) continue;

      const { rooms: roomSpecs, ...propFields } = item;
      const lowestPrice = Math.min(...roomSpecs.map(r => r.basePrice));

      const createdProp = await Property.create({
        ...propFields,
        basePrice: lowestPrice,
        owner: ownerUser._id
      });

      const roomDocs = roomSpecs.map(r => ({
        ...r,
        property: createdProp._id,
        availableInventory: r.totalInventory
      }));

      await Room.insertMany(roomDocs);
      insertedProperties++;
      insertedRooms += roomDocs.length;
    }

    await Property.collection.createIndex({ "location.coordinates": "2dsphere" });

    console.log(`✅ Added ${insertedProperties} new curated properties and ${insertedRooms} rooms.`);
    await mongoose.connection.close();
  } catch (err) {
    console.error("❌ Adder Failed:", err.message);
    process.exit(1);
  }
};

addCuratedProperties();
