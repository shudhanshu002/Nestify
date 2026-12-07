/**
 * Curated Pan-India Hospitality & Co-Living Dataset
 * Covers every major Indian region (North, NCR, South, West, East, Central),
 * every property category (PG, Hostel, Guest House, Hotel, Motel),
 * every tier (FLAGSHIP, LUXURY, STANDARD, BUDGET),
 * and every room classification (CLASSIC, DELUXE, PREMIUM, SUITE).
 */

export const CURATED_PROPERTIES = [
  // ==========================================================
  // 1. NORTH / NCR — GURUGRAM (CYBER CITY) — PG / LUXURY
  // ==========================================================
  {
    title: "DLF Phase II Executive Residence",
    description: "Designed for corporate consultants and tech leads working around DLF Cyber City and MG Road. Features acoustic double-glazed windows, ergonomic work desks, 300 Mbps dual-ISP fiber, and chef-curated dining.",
    category: "PG",
    tier: "LUXURY",
    genderPreference: "UNISEX",
    verificationStatus: "VERIFIED",
    isVerified: true,
    averageRating: 4.9,
    location: {
      address: "Plot 42, DLF Phase 2, Near CyberHub",
      city: "Gurugram",
      state: "Haryana",
      coordinates: { type: "Point", coordinates: [77.0888, 28.4950] }
    },
    safetyMetrics: {
      noiseLevel: "Ultra Quiet",
      internetSpeed: "300 Mbps Fiber",
      powerBackup: true,
      cctv: true
    },
    amenities: ["High-Speed WiFi", "AC", "Power Backup", "Daily Housekeeping", "Attached Washroom", "Food Included", "Gym", "CCTV", "RO Water"],
    images: [
      { url: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80", public_id: "ggn_exec_1" },
      { url: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=80", public_id: "ggn_exec_2" },
      { url: "https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?auto=format&fit=crop&w=1200&q=80", public_id: "ggn_exec_3" }
    ],
    rooms: [
      {
        roomType: "DELUXE",
        basePrice: 14500,
        totalInventory: 8,
        capacity: 2,
        roomSize: "210 sq.ft",
        amenities: ["Split AC", "Work Desk", "Attached Bath", "300 Mbps WiFi"],
        images: [
          { url: "https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?auto=format&fit=crop&w=800&q=80", public_id: "ggn_rm_deluxe" },
          { url: "https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=800&q=80", public_id: "ggn_rm_deluxe2" }
        ]
      },
      {
        roomType: "PREMIUM",
        basePrice: 18500,
        totalInventory: 6,
        capacity: 1,
        roomSize: "260 sq.ft",
        amenities: ["Private Balcony", "Split AC", "Smart TV", "Mini Fridge"],
        images: [
          { url: "https://images.unsplash.com/photo-1598928506311-c55ded91a20c?auto=format&fit=crop&w=800&q=80", public_id: "ggn_rm_prem" },
          { url: "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=800&q=80", public_id: "ggn_rm_prem2" }
        ]
      },
      {
        roomType: "SUITE",
        basePrice: 25500,
        totalInventory: 3,
        capacity: 1,
        roomSize: "380 sq.ft",
        amenities: ["Private Lounge", "Kitchenette", "4K Smart TV", "Priority Housekeeping"],
        images: [
          { url: "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=800&q=80", public_id: "ggn_rm_suite" },
          { url: "https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=800&q=80", public_id: "ggn_rm_suite2" }
        ]
      }
    ]
  },

  // ==========================================================
  // 2. NORTH / NCR — GURUGRAM (GOLF COURSE ROAD) — HOTEL / FLAGSHIP
  // ==========================================================
  {
    title: "The Meridian Business Suites",
    description: "Full-service corporate hotel and long-stay residency along Golf Course Road. Offers executive boardroom access, daily buffet breakfast, valet parking, and 24-hour concierge reception.",
    category: "Hotel",
    tier: "FLAGSHIP",
    genderPreference: "UNISEX",
    verificationStatus: "VERIFIED",
    isVerified: true,
    averageRating: 4.8,
    location: {
      address: "Sector 53, Golf Course Road",
      city: "Gurugram",
      state: "Haryana",
      coordinates: { type: "Point", coordinates: [77.1025, 28.4395] }
    },
    safetyMetrics: {
      noiseLevel: "Ultra Quiet",
      internetSpeed: "500 Mbps Enterprise",
      powerBackup: true,
      cctv: true
    },
    amenities: ["High-Speed WiFi", "AC", "Power Backup", "Laundry", "Parking", "Lift", "Gym", "CCTV"],
    images: [
      { url: "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=1200&q=80", public_id: "meridian_1" },
      { url: "https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=1200&q=80", public_id: "meridian_2" },
      { url: "https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1200&q=80", public_id: "meridian_3" }
    ],
    rooms: [
      {
        roomType: "PREMIUM",
        basePrice: 17500,
        totalInventory: 10,
        capacity: 1,
        roomSize: "280 sq.ft",
        amenities: ["King Bed", "Workstation", "Espresso Bar", "Breakfast Included"],
        images: [
          { url: "https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=800&q=80", public_id: "meridian_rm_1" }
        ]
      },
      {
        roomType: "SUITE",
        basePrice: 28000,
        totalInventory: 4,
        capacity: 2,
        roomSize: "440 sq.ft",
        amenities: ["Living Room", "Bathtub", "Airport Transfer Credit", "Meeting Lounge"],
        images: [
          { url: "https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=800&q=80", public_id: "meridian_rm_2" }
        ]
      }
    ]
  },

  // ==========================================================
  // 3. NORTH / NCR — NOIDA (SECTOR 62) — PG / FLAGSHIP
  // ==========================================================
  {
    title: "Sector 62 Meridian Tech Co-Living",
    description: "Strategically located 400m from Sector 62 Electronic City Metro and major IT campuses. Features quiet study pods, biometric access, freshly prepared four-time meals, and high-capacity laundry.",
    category: "PG",
    tier: "FLAGSHIP",
    genderPreference: "UNISEX",
    verificationStatus: "VERIFIED",
    isVerified: true,
    averageRating: 4.7,
    location: {
      address: "B-24, Institutional Area, Sector 62",
      city: "Noida",
      state: "Uttar Pradesh",
      coordinates: { type: "Point", coordinates: [77.3673, 28.6297] }
    },
    safetyMetrics: {
      noiseLevel: "Low",
      internetSpeed: "200 Mbps Fiber",
      powerBackup: true,
      cctv: true
    },
    amenities: ["High-Speed WiFi", "AC", "Food Included", "Power Backup", "RO Water", "CCTV", "Laundry"],
    images: [
      { url: "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1200&q=80", public_id: "noida_sec62_1" },
      { url: "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1200&q=80", public_id: "noida_sec62_2" },
      { url: "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1200&q=80", public_id: "noida_sec62_3" }
    ],
    rooms: [
      {
        roomType: "CLASSIC",
        basePrice: 8200,
        totalInventory: 12,
        capacity: 2,
        roomSize: "175 sq.ft",
        amenities: ["Twin Beds", "AC", "Study Table", "3 Meals Included"],
        images: [
          { url: "https://images.unsplash.com/photo-1560185127-6ed189bf02f4?auto=format&fit=crop&w=800&q=80", public_id: "noida_c1" }
        ]
      },
      {
        roomType: "DELUXE",
        basePrice: 11200,
        totalInventory: 8,
        capacity: 2,
        roomSize: "215 sq.ft",
        amenities: ["Balcony", "AC", "Attached Washroom", "Wardrobe"],
        images: [
          { url: "https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?auto=format&fit=crop&w=800&q=80", public_id: "noida_d1" }
        ]
      },
      {
        roomType: "PREMIUM",
        basePrice: 14800,
        totalInventory: 5,
        capacity: 1,
        roomSize: "200 sq.ft",
        amenities: ["Private Studio", "AC", "Mini Refrigerator", "Dedicated Fiber Port"],
        images: [
          { url: "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=800&q=80", public_id: "noida_p1" }
        ]
      }
    ]
  },

  // ==========================================================
  // 4. NORTH / NCR — NOIDA (SECTOR 125) — GIRLS PG / STANDARD
  // ==========================================================
  {
    title: "Lotus Residency Women's Suites",
    description: "24/7 warden-supervised women's residence near Amity University and HCL Expressway campus. Equipped with biometric gate locks, hygienic home-style kitchen, and sunlit study lounges.",
    category: "PG",
    tier: "STANDARD",
    genderPreference: "FEMALE",
    verificationStatus: "VERIFIED",
    isVerified: true,
    averageRating: 4.8,
    location: {
      address: "Plot 18, Sector 125 Expressway",
      city: "Noida",
      state: "Uttar Pradesh",
      coordinates: { type: "Point", coordinates: [77.3330, 28.5450] }
    },
    safetyMetrics: {
      noiseLevel: "Low",
      internetSpeed: "150 Mbps Fiber",
      powerBackup: true,
      cctv: true
    },
    amenities: ["High-Speed WiFi", "AC", "Food Included", "CCTV", "Power Backup", "Daily Housekeeping", "RO Water"],
    images: [
      { url: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=1200&q=80", public_id: "lotus_1" },
      { url: "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1200&q=80", public_id: "lotus_2" }
    ],
    rooms: [
      {
        roomType: "CLASSIC",
        basePrice: 7800,
        totalInventory: 10,
        capacity: 2,
        roomSize: "170 sq.ft",
        amenities: ["Twin Bed", "AC", "All Meals", "Biometric Entry"],
        images: [
          { url: "https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=800&q=80", public_id: "lotus_rm1" }
        ]
      },
      {
        roomType: "DELUXE",
        basePrice: 12400,
        totalInventory: 6,
        capacity: 1,
        roomSize: "190 sq.ft",
        amenities: ["Single Occupancy", "AC", "Attached Bath", "Full-Length Wardrobe"],
        images: [
          { url: "https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=800&q=80", public_id: "lotus_rm2" }
        ]
      }
    ]
  },

  // ==========================================================
  // 5. NORTH — DELHI NCR (NORTH CAMPUS) — HOSTEL / BUDGET
  // ==========================================================
  {
    title: "North Campus Scholars Hostel",
    description: "Dedicated student residency steps from Vishwavidyalaya Metro and Delhi University North Campus colleges. Features a quiet 24-hour reading library, filtered chilled drinking water, and wholesome student dining.",
    category: "Hostel",
    tier: "BUDGET",
    genderPreference: "MALE",
    verificationStatus: "VERIFIED",
    isVerified: true,
    averageRating: 4.5,
    location: {
      address: "14-A, Kamla Nagar Main Road, North Campus",
      city: "Delhi NCR",
      state: "Delhi",
      coordinates: { type: "Point", coordinates: [77.2035, 28.6815] }
    },
    safetyMetrics: {
      noiseLevel: "Low",
      internetSpeed: "150 Mbps Dual Band",
      powerBackup: true,
      cctv: true
    },
    amenities: ["High-Speed WiFi", "Food Included", "Power Backup", "RO Water", "Laundry", "CCTV"],
    images: [
      { url: "https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=1200&q=80", public_id: "du_hostel_1" },
      { url: "https://images.unsplash.com/photo-1587474260584-136574528ed5?auto=format&fit=crop&w=1200&q=80", public_id: "du_hostel_2" }
    ],
    rooms: [
      {
        roomType: "CLASSIC",
        basePrice: 6800,
        totalInventory: 18,
        capacity: 3,
        roomSize: "190 sq.ft",
        amenities: ["3 Study Desks", "Book Racks", "Common AC Lounge", "3 Meals"],
        images: [
          { url: "https://images.unsplash.com/photo-1560185007-cde436f6a4d0?auto=format&fit=crop&w=800&q=80", public_id: "du_rm1" }
        ]
      },
      {
        roomType: "DELUXE",
        basePrice: 9200,
        totalInventory: 8,
        capacity: 2,
        roomSize: "185 sq.ft",
        amenities: ["Split AC", "Twin Beds", "Attached Washroom", "WiFi"],
        images: [
          { url: "https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?auto=format&fit=crop&w=800&q=80", public_id: "du_rm2" }
        ]
      }
    ]
  },

  // ==========================================================
  // 6. SOUTH — BENGALURU (KORAMANGALA) — PG / FLAGSHIP
  // ==========================================================
  {
    title: "Koramangala Founders Co-Living",
    description: "Built for startup engineers, product builders, and designers in Koramangala 4th Block. Includes a 24/7 rooftop coworking deck, specialty coffee station, ergonomic seating, and zero curfew freedom.",
    category: "PG",
    tier: "FLAGSHIP",
    genderPreference: "UNISEX",
    verificationStatus: "VERIFIED",
    isVerified: true,
    averageRating: 4.9,
    location: {
      address: "80 Feet Road, 4th Block, Koramangala",
      city: "Bengaluru",
      state: "Karnataka",
      coordinates: { type: "Point", coordinates: [77.6245, 12.9352] }
    },
    safetyMetrics: {
      noiseLevel: "Low",
      internetSpeed: "400 Mbps Symmetrical",
      powerBackup: true,
      cctv: true
    },
    amenities: ["High-Speed WiFi", "AC", "Power Backup", "Gym", "Daily Housekeeping", "Attached Washroom", "CCTV", "Parking"],
    images: [
      { url: "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80", public_id: "blr_kora_1" },
      { url: "https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=1200&q=80", public_id: "blr_kora_2" },
      { url: "https://images.unsplash.com/photo-1493809842364-78817add7ffb?auto=format&fit=crop&w=1200&q=80", public_id: "blr_kora_3" }
    ],
    rooms: [
      {
        roomType: "DELUXE",
        basePrice: 12200,
        totalInventory: 10,
        capacity: 2,
        roomSize: "210 sq.ft",
        amenities: ["Queen Beds", "Standing Desk", "Attached Bath", "400 Mbps WiFi"],
        images: [
          { url: "https://images.unsplash.com/photo-1512918728675-ed5a9ecdebfd?auto=format&fit=crop&w=800&q=80", public_id: "blr_rm_1" }
        ]
      },
      {
        roomType: "PREMIUM",
        basePrice: 16800,
        totalInventory: 7,
        capacity: 1,
        roomSize: "240 sq.ft",
        amenities: ["Private Studio", "Balcony", "Kitchenette", "Smart Lock"],
        images: [
          { url: "https://images.unsplash.com/photo-1598928506311-c55ded91a20c?auto=format&fit=crop&w=800&q=80", public_id: "blr_rm_2" }
        ]
      },
      {
        roomType: "SUITE",
        basePrice: 22500,
        totalInventory: 3,
        capacity: 1,
        roomSize: "340 sq.ft",
        amenities: ["Corner Penthouse", "Work Alcove", "Private Washer", "Terrace Access"],
        images: [
          { url: "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=800&q=80", public_id: "blr_rm_3" }
        ]
      }
    ]
  },

  // ==========================================================
  // 7. SOUTH — BENGALURU (HSR LAYOUT) — WOMEN PG / LUXURY
  // ==========================================================
  {
    title: "HSR Sector 2 Ivory Women's Lofts",
    description: "Boutique women-only co-living residence on 27th Main HSR Layout. Offers sunlit studio suites, organic meal options, facial biometric entry, and direct connectivity to Bellandur and Outer Ring Road tech parks.",
    category: "PG",
    tier: "LUXURY",
    genderPreference: "FEMALE",
    verificationStatus: "VERIFIED",
    isVerified: true,
    averageRating: 4.8,
    location: {
      address: "27th Main Road, Sector 2, HSR Layout",
      city: "Bengaluru",
      state: "Karnataka",
      coordinates: { type: "Point", coordinates: [77.6412, 12.9121] }
    },
    safetyMetrics: {
      noiseLevel: "Ultra Quiet",
      internetSpeed: "250 Mbps Fiber",
      powerBackup: true,
      cctv: true
    },
    amenities: ["High-Speed WiFi", "AC", "Food Included", "Daily Housekeeping", "CCTV", "Power Backup", "RO Water", "Lift"],
    images: [
      { url: "https://images.unsplash.com/photo-1560448075-bb485b067938?auto=format&fit=crop&w=1200&q=80", public_id: "hsr_1" },
      { url: "https://images.unsplash.com/photo-1554995207-c18c203602cb?auto=format&fit=crop&w=1200&q=80", public_id: "hsr_2" }
    ],
    rooms: [
      {
        roomType: "DELUXE",
        basePrice: 11800,
        totalInventory: 8,
        capacity: 2,
        roomSize: "200 sq.ft",
        amenities: ["Sunlit Windows", "Ergonomic Chair", "Healthy Meals", "Geyser"],
        images: [
          { url: "https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=800&q=80", public_id: "hsr_rm1" }
        ]
      },
      {
        roomType: "PREMIUM",
        basePrice: 17900,
        totalInventory: 5,
        capacity: 1,
        roomSize: "250 sq.ft",
        amenities: ["Private Balcony", "Split AC", "Refrigerator", "Smart TV"],
        images: [
          { url: "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=800&q=80", public_id: "hsr_rm2" }
        ]
      }
    ]
  },

  // ==========================================================
  // 8. SOUTH — HYDERABAD (HITEC CITY) — GUEST HOUSE / LUXURY
  // ==========================================================
  {
    title: "Gachibowli Cyber Horizon Guest House",
    description: "Refined executive guest house situated 5 minutes from Mindspace IT Park and Financial District. Tailored for visiting executives, interns, and software professionals seeking quiet serviced suites.",
    category: "Guest House",
    tier: "LUXURY",
    genderPreference: "UNISEX",
    verificationStatus: "VERIFIED",
    isVerified: true,
    averageRating: 4.7,
    location: {
      address: "DLF Cyber City Road, Gachibowli",
      city: "Hyderabad",
      state: "Telangana",
      coordinates: { type: "Point", coordinates: [78.3489, 17.4401] }
    },
    safetyMetrics: {
      noiseLevel: "Ultra Quiet",
      internetSpeed: "300 Mbps Fiber",
      powerBackup: true,
      cctv: true
    },
    amenities: ["High-Speed WiFi", "AC", "Power Backup", "Parking", "Daily Housekeeping", "Attached Washroom", "CCTV"],
    images: [
      { url: "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80", public_id: "hyd_gh_1" },
      { url: "https://images.unsplash.com/photo-1591088398332-8a7791972843?auto=format&fit=crop&w=1200&q=80", public_id: "hyd_gh_2" }
    ],
    rooms: [
      {
        roomType: "DELUXE",
        basePrice: 11000,
        totalInventory: 9,
        capacity: 2,
        roomSize: "225 sq.ft",
        amenities: ["Queen Bed", "Work Desk", "Smart TV", "Housekeeping"],
        images: [
          { url: "https://images.unsplash.com/photo-1591088398332-8a7791972843?auto=format&fit=crop&w=800&q=80", public_id: "hyd_rm1" }
        ]
      },
      {
        roomType: "SUITE",
        basePrice: 19800,
        totalInventory: 4,
        capacity: 2,
        roomSize: "370 sq.ft",
        amenities: ["Executive Lounge", "Dining Nook", "Split AC", "Breakfast Included"],
        images: [
          { url: "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=800&q=80", public_id: "hyd_rm2" }
        ]
      }
    ]
  },

  // ==========================================================
  // 9. SOUTH — CHENNAI (OMR SHOLINGANALLUR) — PG / STANDARD
  // ==========================================================
  {
    title: "OMR Coastal Breeze Residency",
    description: "Clean, well-ventilated accommodation along Old Mahabalipuram Road (IT Expressway) serving TCS, Infosys, and Zoho professionals. Includes South & North Indian homestyle meals and generator backup.",
    category: "PG",
    tier: "STANDARD",
    genderPreference: "MALE",
    verificationStatus: "VERIFIED",
    isVerified: true,
    averageRating: 4.5,
    location: {
      address: "Rajiv Gandhi Salai, Sholinganallur, OMR",
      city: "Chennai",
      state: "Tamil Nadu",
      coordinates: { type: "Point", coordinates: [80.2279, 12.9010] }
    },
    safetyMetrics: {
      noiseLevel: "Low",
      internetSpeed: "150 Mbps ACT Fiber",
      powerBackup: true,
      cctv: true
    },
    amenities: ["High-Speed WiFi", "AC", "Food Included", "Power Backup", "RO Water", "Parking", "CCTV"],
    images: [
      { url: "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1200&q=80", public_id: "chn_1" },
      { url: "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1200&q=80", public_id: "chn_2" }
    ],
    rooms: [
      {
        roomType: "CLASSIC",
        basePrice: 7900,
        totalInventory: 12,
        capacity: 2,
        roomSize: "175 sq.ft",
        amenities: ["AC", "3 Daily Meals", "Attached Washroom", "WiFi"],
        images: [
          { url: "https://images.unsplash.com/photo-1560185127-6ed189bf02f4?auto=format&fit=crop&w=800&q=80", public_id: "chn_rm1" }
        ]
      },
      {
        roomType: "PREMIUM",
        basePrice: 13200,
        totalInventory: 5,
        capacity: 1,
        roomSize: "210 sq.ft",
        amenities: ["Private Room", "Split AC", "Workstation", "Covered Bike Parking"],
        images: [
          { url: "https://images.unsplash.com/photo-1598928506311-c55ded91a20c?auto=format&fit=crop&w=800&q=80", public_id: "chn_rm2" }
        ]
      }
    ]
  },

  // ==========================================================
  // 10. WEST — MUMBAI (POWAI) — HOTEL / LUXURY
  // ==========================================================
  {
    title: "Powai Lakeview Executive Suites",
    description: "Upscale serviced hotel residences in Hiranandani Gardens overlooking Powai Lake. Engineered for finance analysts, IIT Bombay visiting researchers, and corporate relocations in Mumbai.",
    category: "Hotel",
    tier: "LUXURY",
    genderPreference: "UNISEX",
    verificationStatus: "VERIFIED",
    isVerified: true,
    averageRating: 4.9,
    location: {
      address: "Central Avenue, Hiranandani Gardens, Powai",
      city: "Mumbai",
      state: "Maharashtra",
      coordinates: { type: "Point", coordinates: [72.9051, 19.1176] }
    },
    safetyMetrics: {
      noiseLevel: "Ultra Quiet",
      internetSpeed: "400 Mbps Fiber",
      powerBackup: true,
      cctv: true
    },
    amenities: ["High-Speed WiFi", "AC", "Power Backup", "Gym", "Lift", "Daily Housekeeping", "CCTV", "Attached Washroom"],
    images: [
      { url: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80", public_id: "bom_1" },
      { url: "https://images.unsplash.com/photo-1570168007204-dfb528c6958f?auto=format&fit=crop&w=1200&q=80", public_id: "bom_2" },
      { url: "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=1200&q=80", public_id: "bom_3" }
    ],
    rooms: [
      {
        roomType: "DELUXE",
        basePrice: 17500,
        totalInventory: 8,
        capacity: 2,
        roomSize: "230 sq.ft",
        amenities: ["Lake View", "AC", "Work Desk", "Housekeeping"],
        images: [
          { url: "https://images.unsplash.com/photo-1512918728675-ed5a9ecdebfd?auto=format&fit=crop&w=800&q=80", public_id: "bom_rm1" }
        ]
      },
      {
        roomType: "SUITE",
        basePrice: 29500,
        totalInventory: 3,
        capacity: 1,
        roomSize: "390 sq.ft",
        amenities: ["Private Balcony", "Microwave & Pantry", "Smart TV", "Concierge"],
        images: [
          { url: "https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=800&q=80", public_id: "bom_rm2" }
        ]
      }
    ]
  },

  // ==========================================================
  // 11. WEST — PUNE (HINJEWADI) — PG / FLAGSHIP
  // ==========================================================
  {
    title: "Hinjewadi Phase II Horizon Co-Living",
    description: "Modern co-living campus walking distance from Rajiv Gandhi Infotech Park Phase 2. Includes dedicated co-working mezzanine, indoor games, hygienic dining hall, and shuttle drop access.",
    category: "PG",
    tier: "FLAGSHIP",
    genderPreference: "UNISEX",
    verificationStatus: "VERIFIED",
    isVerified: true,
    averageRating: 4.7,
    location: {
      address: "Phase 2 Road, Rajiv Gandhi Infotech Park, Hinjewadi",
      city: "Pune",
      state: "Maharashtra",
      coordinates: { type: "Point", coordinates: [73.7133, 18.5913] }
    },
    safetyMetrics: {
      noiseLevel: "Low",
      internetSpeed: "200 Mbps Fiber",
      powerBackup: true,
      cctv: true
    },
    amenities: ["High-Speed WiFi", "AC", "Food Included", "Gym", "Power Backup", "Parking", "CCTV"],
    images: [
      { url: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80", public_id: "pnq_1" },
      { url: "https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=1200&q=80", public_id: "pnq_2" }
    ],
    rooms: [
      {
        roomType: "CLASSIC",
        basePrice: 8200,
        totalInventory: 14,
        capacity: 2,
        roomSize: "180 sq.ft",
        amenities: ["Twin Bed", "Wardrobe", "Attached Bath", "WiFi"],
        images: [
          { url: "https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=800&q=80", public_id: "pnq_rm1" }
        ]
      },
      {
        roomType: "PREMIUM",
        basePrice: 14500,
        totalInventory: 6,
        capacity: 1,
        roomSize: "215 sq.ft",
        amenities: ["Private Balcony", "AC", "Study Desk", "Mini Fridge"],
        images: [
          { url: "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=800&q=80", public_id: "pnq_rm2" }
        ]
      }
    ]
  },

  // ==========================================================
  // 12. EAST — KOLKATA (SALT LAKE SECTOR V) — GUEST HOUSE / STANDARD
  // ==========================================================
  {
    title: "Salt Lake Sector V Regency",
    description: "Well-appointed guest house and corporate residency in Kolkata's premier IT hub near Technopolis and Webel More. Offers quiet work-ready rooms, Bengali & North Indian meals, and airport express access.",
    category: "Guest House",
    tier: "STANDARD",
    genderPreference: "UNISEX",
    verificationStatus: "VERIFIED",
    isVerified: true,
    averageRating: 4.6,
    location: {
      address: "EN Block, Sector V, Bidhannagar",
      city: "Kolkata",
      state: "West Bengal",
      coordinates: { type: "Point", coordinates: [88.4321, 22.5735] }
    },
    safetyMetrics: {
      noiseLevel: "Low",
      internetSpeed: "150 Mbps Fiber",
      powerBackup: true,
      cctv: true
    },
    amenities: ["High-Speed WiFi", "AC", "Food Included", "Power Backup", "Daily Housekeeping", "CCTV", "RO Water"],
    images: [
      { url: "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1200&q=80", public_id: "ccu_1" },
      { url: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=80", public_id: "ccu_2" }
    ],
    rooms: [
      {
        roomType: "CLASSIC",
        basePrice: 7200,
        totalInventory: 10,
        capacity: 2,
        roomSize: "180 sq.ft",
        amenities: ["Split AC", "Study Chair", "2 Meals Included", "WiFi"],
        images: [
          { url: "https://images.unsplash.com/photo-1560185007-cde436f6a4d0?auto=format&fit=crop&w=800&q=80", public_id: "ccu_rm1" }
        ]
      },
      {
        roomType: "DELUXE",
        basePrice: 11800,
        totalInventory: 6,
        capacity: 1,
        roomSize: "210 sq.ft",
        amenities: ["Private Room", "Attached Bath", "Smart TV", "Workstation"],
        images: [
          { url: "https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?auto=format&fit=crop&w=800&q=80", public_id: "ccu_rm2" }
        ]
      }
    ]
  },

  // ==========================================================
  // 13. WEST / NORTH HUB — KOTA (LANDMARK CITY) — HOSTEL / BUDGET
  // ==========================================================
  {
    title: "Landmark City Scholars Hostel",
    description: "Purpose-built academic hostel adjacent to Allen Sangyan and major coaching institutes in Kota. Features silent study floors, 4 balanced nutritious meals daily, warden care, and zero-distraction ambience.",
    category: "Hostel",
    tier: "BUDGET",
    genderPreference: "MALE",
    verificationStatus: "VERIFIED",
    isVerified: true,
    averageRating: 4.6,
    location: {
      address: "Plot 112, Landmark City, Kunhari",
      city: "Kota",
      state: "Rajasthan",
      coordinates: { type: "Point", coordinates: [75.8390, 25.1995] }
    },
    safetyMetrics: {
      noiseLevel: "Ultra Quiet",
      internetSpeed: "100 Mbps Filtered Study WiFi",
      powerBackup: true,
      cctv: true
    },
    amenities: ["Food Included", "AC", "Power Backup", "RO Water", "Laundry", "CCTV", "Daily Housekeeping"],
    images: [
      { url: "https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=1200&q=80", public_id: "kota_1" },
      { url: "https://images.unsplash.com/photo-1560185127-6ed189bf02f4?auto=format&fit=crop&w=1200&q=80", public_id: "kota_2" }
    ],
    rooms: [
      {
        roomType: "CLASSIC",
        basePrice: 6200,
        totalInventory: 20,
        capacity: 2,
        roomSize: "165 sq.ft",
        amenities: ["Ergonomic Study Chair", "Bookshelf", "4 Meals Daily", "Cooling"],
        images: [
          { url: "https://images.unsplash.com/photo-1560185127-6ed189bf02f4?auto=format&fit=crop&w=800&q=80", public_id: "kota_rm1" }
        ]
      },
      {
        roomType: "DELUXE",
        basePrice: 8400,
        totalInventory: 12,
        capacity: 1,
        roomSize: "155 sq.ft",
        amenities: ["Single Room", "Split AC", "Attached Washroom", "4 Meals Daily"],
        images: [
          { url: "https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=800&q=80", public_id: "kota_rm2" }
        ]
      }
    ]
  },

  // ==========================================================
  // 14. NORTH — CHANDIGARH / MOHALI CORRIDOR — MOTEL / STANDARD
  // ==========================================================
  {
    title: "Grand Trunk Executive Motel & Stays",
    description: "Convenient highway motel and extended-stay lodge along the Chandigarh-Kharar corridor. Designed for corporate road travelers, medical visitors, and Chandigarh University faculty seeking ample parking.",
    category: "Motel",
    tier: "STANDARD",
    genderPreference: "UNISEX",
    verificationStatus: "VERIFIED",
    isVerified: true,
    averageRating: 4.4,
    location: {
      address: "NH-5 Expressway, Sector 117, Mohali",
      city: "Chandigarh",
      state: "Punjab",
      coordinates: { type: "Point", coordinates: [76.6820, 30.7333] }
    },
    safetyMetrics: {
      noiseLevel: "Low",
      internetSpeed: "150 Mbps Fiber",
      powerBackup: true,
      cctv: true
    },
    amenities: ["Parking", "High-Speed WiFi", "AC", "Power Backup", "CCTV", "Attached Washroom", "RO Water"],
    images: [
      { url: "https://images.unsplash.com/photo-1596176530529-78163a4f7af2?auto=format&fit=crop&w=1200&q=80", public_id: "chd_motel_1" },
      { url: "https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=1200&q=80", public_id: "chd_motel_2" }
    ],
    rooms: [
      {
        roomType: "CLASSIC",
        basePrice: 7900,
        totalInventory: 10,
        capacity: 2,
        roomSize: "200 sq.ft",
        amenities: ["Drive-Up Parking", "Split AC", "Smart TV", "24h Check-in"],
        images: [
          { url: "https://images.unsplash.com/photo-1591088398332-8a7791972843?auto=format&fit=crop&w=800&q=80", public_id: "chd_rm1" }
        ]
      },
      {
        roomType: "DELUXE",
        basePrice: 12900,
        totalInventory: 6,
        capacity: 2,
        roomSize: "250 sq.ft",
        amenities: ["King Bed", "Coffee Maker", "Complimentary Breakfast", "Garage Bay"],
        images: [
          { url: "https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=800&q=80", public_id: "chd_rm2" }
        ]
      }
    ]
  },

  // ==========================================================
  // 15. WEST / CENTRAL — AHMEDABAD (SG HIGHWAY) — PG / FLAGSHIP
  // ==========================================================
  {
    title: "Navrangpura Courtyard Women's PG",
    description: "Peaceful, tree-lined co-living courtyard in Navrangpura minutes from IIM Ahmedabad, CEPT, and SG Highway offices. Includes pure vegetarian home dining, roof garden, and biometric security.",
    category: "PG",
    tier: "FLAGSHIP",
    genderPreference: "FEMALE",
    verificationStatus: "VERIFIED",
    isVerified: true,
    averageRating: 4.8,
    location: {
      address: "C.G. Road Cross, Navrangpura",
      city: "Ahmedabad",
      state: "Gujarat",
      coordinates: { type: "Point", coordinates: [72.5562, 23.0365] }
    },
    safetyMetrics: {
      noiseLevel: "Ultra Quiet",
      internetSpeed: "200 Mbps Fiber",
      powerBackup: true,
      cctv: true
    },
    amenities: ["High-Speed WiFi", "AC", "Food Included", "Daily Housekeeping", "RO Water", "CCTV", "Power Backup"],
    images: [
      { url: "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1200&q=80", public_id: "amd_1" },
      { url: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=1200&q=80", public_id: "amd_2" }
    ],
    rooms: [
      {
        roomType: "CLASSIC",
        basePrice: 8400,
        totalInventory: 10,
        capacity: 2,
        roomSize: "185 sq.ft",
        amenities: ["Vegetarian Meals", "AC", "Study Corner", "WiFi"],
        images: [
          { url: "https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=800&q=80", public_id: "amd_rm1" }
        ]
      },
      {
        roomType: "PREMIUM",
        basePrice: 13800,
        totalInventory: 5,
        capacity: 1,
        roomSize: "215 sq.ft",
        amenities: ["Private Balcony", "Split AC", "Attached Washroom", "Daily Housekeeping"],
        images: [
          { url: "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=800&q=80", public_id: "amd_rm2" }
        ]
      }
    ]
  }
];
