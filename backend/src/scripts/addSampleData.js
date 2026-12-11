/**
 * Adds clearly-marked SAMPLE listings (and sample accounts that own them).
 *
 *   node src/scripts/addSampleData.js            -> add sample PGs (skips if already added)
 *   node src/scripts/addSampleData.js --remove   -> delete everything this script added
 *
 * Every sample account uses an @sample.nestify.invalid email and a random
 * password that is never stored or printed, so nobody can log in with it.
 * Sample listings are owned by the sample owner and say "Sample listing" in
 * their description. Prices are per night.
 */
import dotenv from 'dotenv';
dotenv.config();
import crypto from 'crypto';
import mongoose from 'mongoose';
import User from '../models/user.model.js';
import Property from '../models/property.model.js';
import Room from '../models/room.model.js';
import { CURATED_PROPERTIES } from '../utils/curatedDataset.js';

export const SAMPLE_DOMAIN = 'sample.nestify.invalid';
const SAMPLE_NOTE = 'Sample listing for demonstration only.';
const randomPassword = () => crypto.randomBytes(24).toString('base64url');

const SAMPLE_ACCOUNTS = [
  { firstName: 'Nestify', lastName: 'Sample Host', email: `sample-owner@${SAMPLE_DOMAIN}`, role: 'OWNER', isOwnerOnboarded: true },
  { firstName: 'Sample', lastName: 'Resident One', email: `sample-tenant-1@${SAMPLE_DOMAIN}`, role: 'TENANT' },
  { firstName: 'Sample', lastName: 'Resident Two', email: `sample-tenant-2@${SAMPLE_DOMAIN}`, role: 'TENANT' }
];

// [title, category, tier, gender, city, state, address, lng, lat, rooms[[type, pricePerNight, units, capacity]]]
const SAMPLE_PGS = [
  ['Malviya Nagar Pink City Co-Living', 'PG', 'STANDARD', 'UNISEX', 'Jaipur', 'Rajasthan', 'D-14, Malviya Nagar, Near World Trade Park', 75.8069, 26.8530, [['CLASSIC', 549, 6, 2], ['DELUXE', 799, 4, 1]]],
  ['Vijay Nagar Scholars PG', 'PG', 'BUDGET', 'MALE', 'Indore', 'Madhya Pradesh', 'Scheme 54, Vijay Nagar, Near C21 Mall', 75.8937, 22.7533, [['CLASSIC', 399, 10, 3], ['DELUXE', 599, 4, 2]]],
  ['Gomti Nagar Garden Residency', 'PG', 'STANDARD', 'FEMALE', 'Lucknow', 'Uttar Pradesh', 'Vibhuti Khand, Gomti Nagar', 80.9993, 26.8650, [['CLASSIC', 499, 8, 2], ['PREMIUM', 899, 3, 1]]],
  ['Kakkanad Infopark Tech Stays', 'PG', 'LUXURY', 'UNISEX', 'Kochi', 'Kerala', 'Infopark Expressway, Kakkanad', 76.3570, 10.0159, [['DELUXE', 999, 6, 1], ['SUITE', 1599, 2, 1]]],
  ['Peelamedu Campus Hostel', 'Hostel', 'BUDGET', 'MALE', 'Coimbatore', 'Tamil Nadu', 'Avinashi Road, Peelamedu', 76.9989, 11.0270, [['CLASSIC', 349, 12, 4]]],
  ['Patia Tech Park Women\'s PG', 'PG', 'STANDARD', 'FEMALE', 'Bhubaneswar', 'Odisha', 'Infocity Road, Patia', 85.8186, 20.3533, [['CLASSIC', 449, 8, 2], ['DELUXE', 699, 4, 1]]],
  ['Dharampeth Lakeside Guest House', 'Guest House', 'STANDARD', 'UNISEX', 'Nagpur', 'Maharashtra', 'West High Court Road, Dharampeth', 79.0645, 21.1458, [['DELUXE', 1199, 5, 2], ['SUITE', 1899, 2, 2]]],
  ['Rajpur Road Hillview Co-Living', 'PG', 'LUXURY', 'UNISEX', 'Dehradun', 'Uttarakhand', 'Rajpur Road, Near Pacific Mall', 78.0750, 30.3550, [['DELUXE', 899, 6, 1], ['PREMIUM', 1299, 3, 1]]],
  ['MVP Colony Seaside PG', 'PG', 'STANDARD', 'UNISEX', 'Visakhapatnam', 'Andhra Pradesh', 'Sector 4, MVP Colony', 83.3300, 17.7400, [['CLASSIC', 479, 8, 2], ['DELUXE', 749, 4, 1]]],
  ['Gokulam Heritage Residency', 'PG', 'STANDARD', 'FEMALE', 'Mysuru', 'Karnataka', '3rd Stage, Gokulam', 76.6394, 12.3302, [['CLASSIC', 449, 6, 2], ['PREMIUM', 799, 2, 1]]],
  ['MP Nagar Exam Prep Hostel', 'Hostel', 'BUDGET', 'MALE', 'Bhopal', 'Madhya Pradesh', 'Zone II, MP Nagar', 77.4340, 23.2330, [['CLASSIC', 299, 14, 4]]],
  ['Sohna Road Corporate Suites', 'Hotel', 'FLAGSHIP', 'UNISEX', 'Gurugram', 'Haryana', 'Sector 49, Sohna Road', 77.0430, 28.4120, [['PREMIUM', 2499, 6, 2], ['SUITE', 3999, 2, 2]]]
];

const AMENITIES = ['High-Speed WiFi', 'Power Backup', 'CCTV', 'RO Water', 'Daily Housekeeping', 'Laundry', 'Food Included', 'AC', 'Attached Washroom'];

const imagePool = () => {
  const property = [], room = [];
  for (const p of CURATED_PROPERTIES) {
    (p.images || []).forEach(i => property.push(i.url));
    (p.rooms || []).forEach(r => (r.images || []).forEach(i => room.push(i.url)));
  }
  return { property: [...new Set(property)], room: [...new Set(room)] };
};

const addSamples = async () => {
  const existingOwner = await User.findOne({ email: `sample-owner@${SAMPLE_DOMAIN}` });
  if (existingOwner && await Property.exists({ owner: existingOwner._id })) {
    console.log('Sample data already present. Run with --remove first to recreate it.');
    return;
  }

  const accounts = {};
  for (const a of SAMPLE_ACCOUNTS) {
    accounts[a.role === 'OWNER' ? 'owner' : a.email] =
      (await User.findOne({ email: a.email })) ||
      (await User.create({
        ...a,
        password: randomPassword(),
        isEmailVerified: true,
        kycStatus: a.role === 'OWNER' ? 'VERIFIED' : 'NOT_SUBMITTED'
      }));
  }

  const pool = imagePool();
  let roomCount = 0;
  for (const [i, [title, category, tier, gender, city, state, address, lng, lat, rooms]] of SAMPLE_PGS.entries()) {
    const pick = (arr, n, offset) => Array.from({ length: n }, (_, k) => ({ url: arr[(offset + k) % arr.length], public_id: `sample_${i}_${k}` }));
    const property = await Property.create({
      title,
      description: `Comfortable ${category === 'Hostel' ? 'hostel' : 'co-living'} stay in ${city} with WiFi, power backup and daily housekeeping. ${SAMPLE_NOTE}`,
      category,
      tier,
      genderPreference: gender,
      owner: accounts.owner._id,
      verificationStatus: 'VERIFIED',
      location: { address, city, state, coordinates: { type: 'Point', coordinates: [lng, lat] } },
      amenities: AMENITIES.slice(0, 5 + (i % 4)),
      images: pick(pool.property, 3, i * 3),
      basePrice: Math.min(...rooms.map(r => r[1])),
      averageRating: Number((4 + ((i * 7) % 10) / 10).toFixed(1))
    });
    for (const [j, [roomType, price, units, capacity]] of rooms.entries()) {
      await Room.create({
        property: property._id,
        roomType,
        basePrice: price,
        totalInventory: units,
        availableInventory: units,
        capacity,
        amenities: ['WiFi', 'Wardrobe', 'Study Table'],
        images: pick(pool.room, 2, i * 2 + j)
      });
      roomCount++;
    }
  }
  console.log(`Added ${SAMPLE_PGS.length} sample listings with ${roomCount} room types, and ${SAMPLE_ACCOUNTS.length} sample accounts (no usable passwords).`);
};

const removeSamples = async () => {
  const users = await User.find({ email: new RegExp(`@${SAMPLE_DOMAIN.replace(/\./g, '\\.')}$`) }).select('_id');
  const ids = users.map(u => u._id);
  const props = await Property.find({ owner: { $in: ids } }).select('_id');
  const rooms = await Room.deleteMany({ property: { $in: props.map(p => p._id) } });
  const properties = await Property.deleteMany({ _id: { $in: props.map(p => p._id) } });
  const accounts = await User.deleteMany({ _id: { $in: ids } });
  console.log(`Removed ${properties.deletedCount} sample listings, ${rooms.deletedCount} rooms, ${accounts.deletedCount} sample accounts.`);
};

const run = async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  try {
    if (process.argv.includes('--remove')) await removeSamples();
    else await addSamples();
  } finally {
    await mongoose.disconnect();
  }
};

run().catch(err => { console.error(err.message); process.exit(1); });
