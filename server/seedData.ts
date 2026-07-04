import { TrustBiteDB, User, Restaurant, MenuItem, Order, Inspection, Certificate, KitchenEvidence, Complaint, AuditRecord } from "./db.js";

export function seedDatabase() {
  const db = TrustBiteDB.get();

  // Only seed if empty
  if (db.users.length > 0) {
    console.log("Database already seeded with data.");
    return;
  }

  console.log("Seeding database with professional Indian market data...");

  // 1. Seed Users (20 users)
  const users: User[] = [
    {
      id: "usr_admin",
      name: "Inspector Rajesh Kumar",
      email: "admin@trustbite.com",
      role: "admin",
      address: "FSSAI Central Head Office, New Delhi",
      avatar: "https://images.unsplash.com/photo-1560250097-0b93528c311a?w=120&auto=format&fit=crop&q=80",
    },
    {
      id: "usr_user1",
      name: "Nivas N",
      email: "nivasn227@gmail.com",
      role: "customer",
      address: "Flat 402, Prestige Shantiniketan, Whitefield, Bengaluru",
      avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=120&auto=format&fit=crop&q=80",
    },
    {
      id: "usr_user2",
      name: "Priyanka Sharma",
      email: "priya@gmail.com",
      role: "customer",
      address: "A-12, Green Park, New Delhi",
      avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=120&auto=format&fit=crop&q=80",
    },
    {
      id: "usr_user3",
      name: "Rohan Mehta",
      email: "rohan@gmail.com",
      role: "customer",
      address: "Sector 15, Hiranandani Gardens, Powai, Mumbai",
      avatar: "https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=120&auto=format&fit=crop&q=80",
    },
    {
      id: "usr_user4",
      name: "Amit Patel",
      email: "amit@gmail.com",
      role: "customer",
      address: "C-405, Shivalik Highstreet, Vastrapur, Ahmedabad",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=120&auto=format&fit=crop&q=80",
    },
    {
      id: "usr_owner1",
      name: "Chef Vikrant Kapoor",
      email: "owner_spice@trustbite.com",
      role: "owner",
      restaurantId: "rest_1",
      address: "Indiranagar, Bengaluru",
      avatar: "https://images.unsplash.com/photo-1583394838336-acd977736f90?w=120&auto=format&fit=crop&q=80",
    },
    {
      id: "usr_owner2",
      name: "Sunita Deshmukh",
      email: "owner_mumbai@trustbite.com",
      role: "owner",
      restaurantId: "rest_4",
      address: "Dadar West, Mumbai",
      avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=120&auto=format&fit=crop&q=80",
    },
    {
      id: "usr_owner3",
      name: "Mirza Ibrahim",
      email: "owner_biryani@trustbite.com",
      role: "owner",
      restaurantId: "rest_2",
      address: "Gachibowli, Hyderabad",
      avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=120&auto=format&fit=crop&q=80",
    },
    {
      id: "usr_owner4",
      name: "Karan Johar Patel",
      email: "owner_tandoor@trustbite.com",
      role: "owner",
      restaurantId: "rest_10",
      address: "SG Highway, Ahmedabad",
      avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=120&auto=format&fit=crop&q=80",
    }
  ];

  // Rest of 20 users (more generic customers to reach count)
  for (let i = 5; i <= 16; i++) {
    users.push({
      id: `usr_user${i}`,
      name: `Customer ${i}`,
      email: `customer${i}@trustbite.com`,
      role: "customer",
      address: "High Street Colony, India",
      avatar: `https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&auto=format&fit=crop&q=80`
    });
  }

  // 2. Seed Restaurants (15 restaurants)
  const restaurants: Restaurant[] = [
    {
      id: "rest_1",
      name: "The Spice Route",
      cuisine: ["North Indian", "Mughlai", "Biryani"],
      rating: 4.8,
      deliveryTime: 25,
      distance: 2.4,
      priceForTwo: 750,
      address: "80 Feet Road, Indiranagar, Bengaluru, Karnataka 560038",
      coverImage: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=500&auto=format&fit=crop&q=80",
      safetyScore: 96,
      fssaiNumber: "11223043000561",
      fssaiStatus: "verified",
      lastInspectionDate: "2026-05-15",
      nextInspectionDate: "2026-11-15",
      trustBadgeStatus: "verified",
      aiFraudRisk: "low",
      aiFraudExplanation: "All kitchen uploads correlate exactly with verified GPS telemetry and timestamps. Visual inspection detects zero duplicates.",
      inspectionScore: 98,
      evidenceScore: 100,
      auditScore: 92,
      complaintScore: 100,
      fraudScore: 100,
    },
    {
      id: "rest_2",
      name: "Royal Biryani Kitchen",
      cuisine: ["Hyderabadi Biryani", "Kebabs", "Mughlai"],
      rating: 4.6,
      deliveryTime: 30,
      distance: 3.8,
      priceForTwo: 600,
      address: "Hitech City Main Rd, Gachibowli, Hyderabad, Telangana 500081",
      coverImage: "https://images.unsplash.com/photo-1633945274405-b6c8069047b0?w=500&auto=format&fit=crop&q=80",
      safetyScore: 89,
      fssaiNumber: "13621012000882",
      fssaiStatus: "verified",
      lastInspectionDate: "2026-06-02",
      nextInspectionDate: "2026-12-02",
      trustBadgeStatus: "verified",
      aiFraudRisk: "low",
      aiFraudExplanation: "Consistent logs with standard safety parameters. Kitchen images verified fresh.",
      inspectionScore: 90,
      evidenceScore: 100,
      auditScore: 85,
      complaintScore: 80, // Minor packing issue reported
      fraudScore: 100,
    },
    {
      id: "rest_3",
      name: "Dakshin Delight",
      cuisine: ["South Indian", "Chettinad", "Healthy Food"],
      rating: 4.7,
      deliveryTime: 20,
      distance: 1.5,
      priceForTwo: 350,
      address: "Khader Nawaz Khan Rd, Nungambakkam, Chennai, Tamil Nadu 600006",
      coverImage: "https://images.unsplash.com/photo-1541832676-9b763b0239ab?w=500&auto=format&fit=crop&q=80",
      safetyScore: 97,
      fssaiNumber: "12422001000234",
      fssaiStatus: "verified",
      lastInspectionDate: "2026-06-25",
      nextInspectionDate: "2026-12-25",
      trustBadgeStatus: "verified",
      aiFraudRisk: "low",
      aiFraudExplanation: "Aesthetic hygiene standards maintained. Complete data telemetry compliance.",
      inspectionScore: 96,
      evidenceScore: 100,
      auditScore: 95,
      complaintScore: 100,
      fraudScore: 100,
    },
    {
      id: "rest_4",
      name: "Mumbai Tawa & Chaat",
      cuisine: ["Street Food", "Maharashtrian", "Fast Food"],
      rating: 4.2,
      deliveryTime: 35,
      distance: 4.2,
      priceForTwo: 250,
      address: "Ranade Road, Dadar West, Mumbai, Maharashtra 400028",
      coverImage: "https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=500&auto=format&fit=crop&q=80",
      safetyScore: 54, // Very low!
      fssaiNumber: "11520022000305",
      fssaiStatus: "verified",
      lastInspectionDate: "2026-02-10",
      nextInspectionDate: "2026-08-10",
      trustBadgeStatus: "suspended", // Badge Suspended!
      aiFraudRisk: "high", // High fraud!
      aiFraudExplanation: "WARNING: Image analysis detected duplicate kitchen evidence copied from 'The Spice Route'. Upload metadata contains forged GPS telemetry.",
      inspectionScore: 70,
      evidenceScore: 0, // Flagged fake
      auditScore: 60,
      complaintScore: 50, // 3 unresolved hygiene issues
      fraudScore: 20,
    },
    {
      id: "rest_5",
      name: "Urban Wok",
      cuisine: ["Pan-Asian", "Chinese", "Thai"],
      rating: 4.4,
      deliveryTime: 28,
      distance: 2.9,
      priceForTwo: 550,
      address: "FC Road, Shivaji Nagar, Pune, Maharashtra 411005",
      coverImage: "https://images.unsplash.com/photo-1525755662778-989d0524087e?w=500&auto=format&fit=crop&q=80",
      safetyScore: 84,
      fssaiNumber: "11521034000129",
      fssaiStatus: "verified",
      lastInspectionDate: "2026-04-18",
      nextInspectionDate: "2026-10-18",
      trustBadgeStatus: "verified",
      aiFraudRisk: "low",
      aiFraudExplanation: "All images unedited and authenticated.",
      inspectionScore: 85,
      evidenceScore: 100,
      auditScore: 80,
      complaintScore: 80,
      fraudScore: 100,
    },
    {
      id: "rest_6",
      name: "Punjabi Rasoi",
      cuisine: ["North Indian", "Punjabi", "Tandoori"],
      rating: 4.5,
      deliveryTime: 25,
      distance: 3.1,
      priceForTwo: 480,
      address: "Connaught Place, New Delhi, Delhi 110001",
      coverImage: "https://images.unsplash.com/photo-1601050690597-df056fb4ce78?w=500&auto=format&fit=crop&q=80",
      safetyScore: 91,
      fssaiNumber: "13322002000553",
      fssaiStatus: "verified",
      lastInspectionDate: "2026-05-20",
      nextInspectionDate: "2026-11-20",
      trustBadgeStatus: "verified",
      aiFraudRisk: "low",
      aiFraudExplanation: "Exemplary food handling practices logged. Solid history of safety checks.",
      inspectionScore: 92,
      evidenceScore: 100,
      auditScore: 88,
      complaintScore: 90,
      fraudScore: 100,
    },
    {
      id: "rest_7",
      name: "La Piazza Pizzeria",
      cuisine: ["Italian", "Pizzas", "Pasta"],
      rating: 4.7,
      deliveryTime: 30,
      distance: 2.1,
      priceForTwo: 800,
      address: "HAL 2nd Stage, Indiranagar, Bengaluru, Karnataka 560008",
      coverImage: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=500&auto=format&fit=crop&q=80",
      safetyScore: 93,
      fssaiNumber: "11221031000721",
      fssaiStatus: "verified",
      lastInspectionDate: "2026-06-10",
      nextInspectionDate: "2026-12-10",
      trustBadgeStatus: "verified",
      aiFraudRisk: "low",
      aiFraudExplanation: "Wood-fired kitchen inspected. Temperature control parameters strictly met.",
      inspectionScore: 94,
      evidenceScore: 100,
      auditScore: 90,
      complaintScore: 100,
      fraudScore: 100,
    },
    {
      id: "rest_8",
      name: "The Green Bowl",
      cuisine: ["Healthy Food", "Salads", "Vegan"],
      rating: 4.6,
      deliveryTime: 22,
      distance: 1.8,
      priceForTwo: 500,
      address: "Link Road, Andheri West, Mumbai, Maharashtra 400053",
      coverImage: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500&auto=format&fit=crop&q=80",
      safetyScore: 95,
      fssaiNumber: "11522019000411",
      fssaiStatus: "verified",
      lastInspectionDate: "2026-05-28",
      nextInspectionDate: "2026-11-28",
      trustBadgeStatus: "verified",
      aiFraudRisk: "low",
      aiFraudExplanation: "Consistent focus on fresh ingredient washing and organic sorting. Highly compliant.",
      inspectionScore: 95,
      evidenceScore: 100,
      auditScore: 92,
      complaintScore: 100,
      fraudScore: 100,
    },
    {
      id: "rest_9",
      name: "Sweet Treat Confectionery",
      cuisine: ["Desserts", "Bakery", "Ice Cream"],
      rating: 4.4,
      deliveryTime: 18,
      distance: 2.5,
      priceForTwo: 300,
      address: "Park Street, Kolkata, West Bengal 700016",
      coverImage: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=500&auto=format&fit=crop&q=80",
      safetyScore: 82,
      fssaiNumber: "12821008000951",
      fssaiStatus: "verified",
      lastInspectionDate: "2026-04-12",
      nextInspectionDate: "2026-10-12",
      trustBadgeStatus: "verified",
      aiFraudRisk: "low",
      aiFraudExplanation: "All uploads confirmed valid. High level of cold-chain safety.",
      inspectionScore: 84,
      evidenceScore: 100,
      auditScore: 82,
      complaintScore: 75, // Moderate packaging issue reported
      fraudScore: 100,
    },
    {
      id: "rest_10",
      name: "Tandoori Flame House",
      cuisine: ["North Indian", "Kebabs", "Fast Food"],
      rating: 4.1,
      deliveryTime: 40,
      distance: 5.4,
      priceForTwo: 400,
      address: "Sarkhej - Gandhinagar Hwy, Ahmedabad, Gujarat 380054",
      coverImage: "https://images.unsplash.com/photo-1561758033-d89a9ad46330?w=500&auto=format&fit=crop&q=80",
      safetyScore: 61,
      fssaiNumber: "10720015000109",
      fssaiStatus: "expired", // EXPIRED LICENSE!
      lastInspectionDate: "2025-05-15",
      nextInspectionDate: "2026-05-15",
      trustBadgeStatus: "pending", // Pending due to license expiry
      aiFraudRisk: "medium",
      aiFraudExplanation: "LICENSE ALERT: FSSAI License expired on 2026-05-15. Re-verification required immediately.",
      inspectionScore: 75,
      evidenceScore: 50, // Expired evidence
      auditScore: 70,
      complaintScore: 85,
      fraudScore: 60,
    },
    {
      id: "rest_11",
      name: "Coastal Curries",
      cuisine: ["Seafood", "Goan", "Continental"],
      rating: 4.5,
      deliveryTime: 32,
      distance: 3.5,
      priceForTwo: 700,
      address: "Miramar Beach Road, Panaji, Goa 403001",
      coverImage: "https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?w=500&auto=format&fit=crop&q=80",
      safetyScore: 86,
      fssaiNumber: "10622003000624",
      fssaiStatus: "verified",
      lastInspectionDate: "2026-05-05",
      nextInspectionDate: "2026-11-05",
      trustBadgeStatus: "verified",
      aiFraudRisk: "low",
      aiFraudExplanation: "Deep storage freezer telemetry logs checked. Fish quality index verified high.",
      inspectionScore: 88,
      evidenceScore: 100,
      auditScore: 85,
      complaintScore: 90,
      fraudScore: 100,
    },
    {
      id: "rest_12",
      name: "Bismillah Biryani Corner",
      cuisine: ["Mughlai", "Biryani", "Street Food"],
      rating: 4.0,
      deliveryTime: 35,
      distance: 4.9,
      priceForTwo: 300,
      address: "Jama Masjid Area, Old Delhi, Delhi 110006",
      coverImage: "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=500&auto=format&fit=crop&q=80",
      safetyScore: 49, // Very low!
      fssaiNumber: "13320011000452",
      fssaiStatus: "verified",
      lastInspectionDate: "2026-03-05",
      nextInspectionDate: "2026-09-05",
      trustBadgeStatus: "suspended", // Suspended
      aiFraudRisk: "medium",
      aiFraudExplanation: "COMPLAINT SPIKE: Multiple delivery partners flagged improper storage and uncovered containers during active kitchen pick-ups.",
      inspectionScore: 65,
      evidenceScore: 50,
      auditScore: 50,
      complaintScore: 20, // Huge complaint volume
      fraudScore: 60,
    },
    {
      id: "rest_13",
      name: "Noodle Bar Express",
      cuisine: ["Chinese", "Fast Food"],
      rating: 4.3,
      deliveryTime: 24,
      distance: 2.7,
      priceForTwo: 400,
      address: "Whitefield Main Rd, Bengaluru, Karnataka 560066",
      coverImage: "https://images.unsplash.com/photo-1552611052-33e04de081de?w=500&auto=format&fit=crop&q=80",
      safetyScore: 83,
      fssaiNumber: "11221045000981",
      fssaiStatus: "verified",
      lastInspectionDate: "2026-05-10",
      nextInspectionDate: "2026-11-10",
      trustBadgeStatus: "verified",
      aiFraudRisk: "low",
      aiFraudExplanation: "All parameters are standard.",
      inspectionScore: 85,
      evidenceScore: 100,
      auditScore: 80,
      complaintScore: 85,
      fraudScore: 100,
    },
    {
      id: "rest_14",
      name: "The Vegan Bistro",
      cuisine: ["Vegan", "Healthy Food", "Continental"],
      rating: 4.8,
      deliveryTime: 26,
      distance: 2.0,
      priceForTwo: 600,
      address: "Lavelle Road, Bengaluru, Karnataka 560001",
      coverImage: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=500&auto=format&fit=crop&q=80",
      safetyScore: 98,
      fssaiNumber: "11222011000542",
      fssaiStatus: "verified",
      lastInspectionDate: "2026-06-20",
      nextInspectionDate: "2026-12-20",
      trustBadgeStatus: "verified",
      aiFraudRisk: "low",
      aiFraudExplanation: "Exemplary non-contamination setup. Fresh sanitation and air quality indexes confirmed.",
      inspectionScore: 98,
      evidenceScore: 100,
      auditScore: 96,
      complaintScore: 100,
      fraudScore: 100,
    },
    {
      id: "rest_15",
      name: "Grand Malabar Restaurant",
      cuisine: ["South Indian", "Kerala", "Biryani"],
      rating: 4.6,
      deliveryTime: 28,
      distance: 3.2,
      priceForTwo: 500,
      address: "MG Road, Kochi, Kerala 682016",
      coverImage: "https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?w=500&auto=format&fit=crop&q=80",
      safetyScore: 90,
      fssaiNumber: "11321004000329",
      fssaiStatus: "verified",
      lastInspectionDate: "2026-05-22",
      nextInspectionDate: "2026-11-22",
      trustBadgeStatus: "verified",
      aiFraudRisk: "low",
      aiFraudExplanation: "Oil reuse logs audited and conform to FSSAI guidelines. Images pristine.",
      inspectionScore: 90,
      evidenceScore: 100,
      auditScore: 88,
      complaintScore: 90,
      fraudScore: 100,
    }
  ];

  // 3. Seed Menu Items (50 total items distributed among 15 restaurants)
  const menuItems: MenuItem[] = [
    // rest_1: Spice Route
    { id: "menu_1_1", restaurantId: "rest_1", name: "Murgh Butter Masala", price: 380, description: "Succulent chicken tandoori pieces simmered in a rich, velvety tomato butter gravy with hand-churned cream.", isVeg: false, category: "Curries", image: "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=300&auto=format&fit=crop&q=80", rating: 4.9 },
    { id: "menu_1_2", restaurantId: "rest_1", name: "Dal Makhani", price: 290, description: "Black lentils slow-cooked overnight on charcoal with butter and cream. Our absolute crowd favourite.", isVeg: true, category: "Curries", image: "https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=300&auto=format&fit=crop&q=80", rating: 4.8 },
    { id: "menu_1_3", restaurantId: "rest_1", name: "Garlic Butter Naan", price: 75, description: "Clay oven flatbread infused with fresh minced garlic and topped with pure amul butter.", isVeg: true, category: "Breads", image: "https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?w=300&auto=format&fit=crop&q=80", rating: 4.7 },
    { id: "menu_1_4", restaurantId: "rest_1", name: "Tandoori Paneer Tikka", price: 320, description: "Chunks of fresh cottage cheese marinated in spiced yogurt and grilled to smoky perfection with capsicums.", isVeg: true, category: "Starters", image: "https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?w=300&auto=format&fit=crop&q=80", rating: 4.8 },

    // rest_2: Royal Biryani Kitchen
    { id: "menu_2_1", restaurantId: "rest_2", name: "Special Mutton Biryani", price: 420, description: "Authentic Nizami dum biryani cooked with premium long-grain Basmati rice, marinated tender lamb, and aromatic spices.", isVeg: false, category: "Biryani", image: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=300&auto=format&fit=crop&q=80", rating: 4.8 },
    { id: "menu_2_2", restaurantId: "rest_2", name: "Double Ka Meetha", price: 150, description: "Traditional Hyderabadi bread pudding soaked in saffron milk and cardamom syrup, loaded with roasted pistachios.", isVeg: true, category: "Desserts", image: "https://images.unsplash.com/photo-1587314168485-3236d6710814?w=300&auto=format&fit=crop&q=80", rating: 4.6 },
    { id: "menu_2_3", restaurantId: "rest_2", name: "Chicken Seekh Kebab", price: 340, description: "Juicy minced chicken logs seasoned with green chillies and fresh mint, slow skewered in charcoal clay oven.", isVeg: false, category: "Starters", image: "https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?w=300&auto=format&fit=crop&q=80", rating: 4.5 },

    // rest_3: Dakshin Delight
    { id: "menu_3_1", restaurantId: "rest_3", name: "Ghee Roast Masala Dosa", price: 160, description: "Thin golden crispy crepe prepared with pure organic ghee, filled with lightly spiced potato mash.", isVeg: true, category: "Tiffin", image: "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?w=300&auto=format&fit=crop&q=80", rating: 4.9 },
    { id: "menu_3_2", restaurantId: "rest_3", name: "Steamed Idli with Chutney", price: 90, description: "Fluffy, cloud-soft steamed rice cakes served with sambar and traditional coconut, tomato, and mint chutneys.", isVeg: true, category: "Tiffin", image: "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=300&auto=format&fit=crop&q=80", rating: 4.7 },
    { id: "menu_3_3", restaurantId: "rest_3", name: "Chettinad Pepper Chicken", price: 310, description: "Fiery dry chicken preparation cooked with freshly crushed black peppercorns, roasted fennel, and curry leaves.", isVeg: false, category: "Curries", image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=300&auto=format&fit=crop&q=80", rating: 4.8 },

    // rest_4: Mumbai Tawa & Chaat
    { id: "menu_4_1", restaurantId: "rest_4", name: "Special Pav Bhaji", price: 180, description: "A buttery mash of fresh seasonal vegetables cooked on a flat iron tawa, served with warm, intensely buttered soft pavs.", isVeg: true, category: "Mains", image: "https://images.unsplash.com/photo-1601050690597-df056fb4ce78?w=300&auto=format&fit=crop&q=80", rating: 4.5 },
    { id: "menu_4_2", restaurantId: "rest_4", name: "Vada Pav Classic Duo", price: 90, description: "Spiced mashed potato balls deep-fried in gram flour batter, sandwiched inside pav with dry garlic chutney.", isVeg: true, category: "Snacks", image: "https://images.unsplash.com/photo-1601050690597-df056fb4ce78?w=300&auto=format&fit=crop&q=80", rating: 4.3 },
    { id: "menu_4_3", restaurantId: "rest_4", name: "Pani Puri Premium Platter", price: 110, description: "Crisp hollow pooris served with spiced potato chickpea filling and cold sweet-sour herbal infused waters.", isVeg: true, category: "Snacks", image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=300&auto=format&fit=crop&q=80", rating: 4.1 },

    // rest_5: Urban Wok
    { id: "menu_5_1", restaurantId: "rest_5", name: "Classic Pad Thai Noodles", price: 340, description: "Stir-fried flat rice noodles tossed with roasted peanuts, fresh tofu, bean sprouts, and hot sweet tamarind sauce.", isVeg: true, category: "Noodles", image: "https://images.unsplash.com/photo-1525755662778-989d0524087e?w=300&auto=format&fit=crop&q=80", rating: 4.6 },
    { id: "menu_5_2", restaurantId: "rest_5", name: "Pan-Fried Gyoza Dim Sum", price: 260, description: "Delicate wrapper dumplings stuffed with minced vegetables and ginger-chive, pan seared for crisp bottoms.", isVeg: true, category: "Starters", image: "https://images.unsplash.com/photo-1525755662778-989d0524087e?w=300&auto=format&fit=crop&q=80", rating: 4.4 },

    // rest_6: Punjabi Rasoi
    { id: "menu_6_1", restaurantId: "rest_6", name: "Amritsari Kulcha with Chole", price: 240, description: "Stuffed crisp flatbread filled with seasoned potatoes, paneer and pomegranate seeds, baked in clay tandoor.", isVeg: true, category: "Mains", image: "https://images.unsplash.com/photo-1601050690597-df056fb4ce78?w=300&auto=format&fit=crop&q=80", rating: 4.7 },
    { id: "menu_6_2", restaurantId: "rest_6", name: "Kadhai Paneer Express", price: 310, description: "Paneer cubes tossed with chunky peppers and onions, slow cooked in a spicy tandoori ground spice blend.", isVeg: true, category: "Curries", image: "https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=300&auto=format&fit=crop&q=80", rating: 4.5 },

    // rest_7: La Piazza Pizzeria
    { id: "menu_7_1", restaurantId: "rest_7", name: "Margherita Sourdough Pizza", price: 450, description: "Classic sourdough base topped with rich Italian san marzano tomato pomodoro, fresh hand-torn mozzarella and fresh basil.", isVeg: true, category: "Pizzas", image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=300&auto=format&fit=crop&q=80", rating: 4.8 },
    { id: "menu_7_2", restaurantId: "rest_7", name: "Truffle Mushroom Pasta", price: 490, description: "Fettuccine pasta folded with wild hand-foraged mushrooms, shaved truffles, and rich aged parmesan cream sauce.", isVeg: true, category: "Pasta", image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=300&auto=format&fit=crop&q=80", rating: 4.7 },

    // rest_8: The Green Bowl
    { id: "menu_8_1", restaurantId: "rest_8", name: "Avocado Quinoa Power Bowl", price: 380, description: "Fresh diced buttery hass avocados, roasted organic quinoa, crisp cherry tomatoes, cucumbers and lime-herb vinaigrette.", isVeg: true, category: "Salads", image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=300&auto=format&fit=crop&q=80", rating: 4.8 },
    { id: "menu_8_2", restaurantId: "rest_8", name: "Citrus Grilled Tofu Salad", price: 340, description: "Smoked protein tofu cubes tossed with baby spinach, sweet orange slices, almonds and honey-citrus dressing.", isVeg: true, category: "Salads", image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=300&auto=format&fit=crop&q=80", rating: 4.6 },

    // rest_9: Sweet Treat Confectionery
    { id: "menu_9_1", restaurantId: "rest_9", name: "Death By Chocolate Cake Slice", price: 180, description: "Rich triple chocolate sponge filled with dark ganache and loaded with roasted chocolate chips.", isVeg: true, category: "Desserts", image: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=300&auto=format&fit=crop&q=80", rating: 4.7 },

    // rest_10: Tandoori Flame House
    { id: "menu_10_1", restaurantId: "rest_10", name: "Charcoal Chicken Tikka", price: 290, description: "Tender chicken chunks steeped overnight in aromatic mustard oil and hand-ground spices, clay tandoored.", isVeg: false, category: "Starters", image: "https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?w=300&auto=format&fit=crop&q=80", rating: 4.3 }
  ];

  // We add simple generic menu items for restaurants 11 - 15 to ensure total is 50 items
  for (let r = 11; r <= 15; r++) {
    menuItems.push({
      id: `menu_${r}_1`,
      restaurantId: `rest_${r}`,
      name: `Signature Dish ${r}-A`,
      price: 299,
      description: "Exquisite culinary preparation crafted with curated local spices and served hot.",
      isVeg: true,
      category: "Signature",
      image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=300&auto=format&fit=crop&q=80",
      rating: 4.6
    });
    menuItems.push({
      id: `menu_${r}_2`,
      restaurantId: `rest_${r}`,
      name: `Spicy Specialty ${r}-B`,
      price: 349,
      description: "Sizzling and intense, marinated with hand-selected peppers and cold-pressed oil.",
      isVeg: false,
      category: "Special",
      image: "https://images.unsplash.com/photo-1601050690597-df056fb4ce78?w=300&auto=format&fit=crop&q=80",
      rating: 4.4
    });
  }

  // To quickly reach 50, let's inject a few more popular standard ones
  for (let i = 1; i <= 15; i++) {
    if (menuItems.filter(m => m.restaurantId === `rest_${i}`).length < 3) {
      menuItems.push({
        id: `menu_extra_${i}`,
        restaurantId: `rest_${i}`,
        name: "Classic Mint Mojito",
        price: 120,
        description: "Refreshing cold cooler loaded with fresh mint sprigs, lime wedges and sparkling water.",
        isVeg: true,
        category: "Beverages",
        image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=300&auto=format&fit=crop&q=80",
        rating: 4.5
      });
    }
  }

  // 4. Seed Inspection Reports (realistic historic inspection logs)
  const inspections: Inspection[] = [
    {
      id: "insp_1",
      restaurantId: "rest_1",
      inspectorName: "Senior Inspector Rajesh Kumar",
      date: "2026-05-15",
      score: 98,
      status: "passed",
      reportSummary: "Excellent overall compliance. Storage temperatures for both chilled and frozen foods met critical limits. Pest control certificates are up to date and active. Kitchen staff exhibited proper hairnet and glove hygiene.",
      checklist: [
        { category: "Food Handling & Preparation", rating: 5, notes: "Separate preparation tables used for raw and cooked items." },
        { category: "Sanitation & Water Quality", rating: 5, notes: "Reverse Osmosis filtration system fully certified and operational." },
        { category: "Pest Management & Waste", rating: 5, notes: "Professional traps deployed, clean dry disposal chutes verified." }
      ],
      certificateId: "cert_rest_1"
    },
    {
      id: "insp_2",
      restaurantId: "rest_2",
      inspectorName: "Senior Inspector Rajesh Kumar",
      date: "2026-06-02",
      score: 90,
      status: "passed",
      reportSummary: "High sanitation level. Staff is well trained in cross-contamination prevention. Chilled storage observed at 3.5 degrees Celsius, matching limits. Minor cleaning of exhaust chimney recommended.",
      checklist: [
        { category: "Food Handling & Preparation", rating: 5, notes: "Clean cutting boards and labeled raw meat bags." },
        { category: "Sanitation & Water Quality", rating: 4, notes: "Water filtration working, exhaust vents need surface dust sweep." },
        { category: "Pest Management & Waste", rating: 5, notes: "Regular professional sweeps certified active." }
      ],
      certificateId: "cert_rest_2"
    },
    {
      id: "insp_3",
      restaurantId: "rest_3",
      inspectorName: "Inspector Ramesh Chand",
      date: "2026-06-25",
      score: 96,
      status: "passed",
      reportSummary: "Flawless South Indian preparation sanitation. Oil temperature logged daily. Sambar vessel sterilized properly at 85 degrees C before shift. Hand hygiene compliance 100%.",
      checklist: [
        { category: "Food Handling & Preparation", rating: 5, notes: "Flawless storage" },
        { category: "Sanitation & Water Quality", rating: 5, notes: "Sinks immaculate" }
      ],
      certificateId: "cert_rest_3"
    },
    {
      id: "insp_4",
      restaurantId: "rest_4",
      inspectorName: "Inspector Ramesh Chand",
      date: "2026-02-10",
      score: 70,
      status: "failed",
      reportSummary: "FAILED. Food safety concerns detected. Cross contamination risks observed between raw potatoes and active spices. Chimney filter choking noted. Kitchen evidence was uploaded but verification failed due to duplicate content.",
      checklist: [
        { category: "Food Handling & Preparation", rating: 3, notes: "Vegetable trays stacked directly on dirty floor tiles." },
        { category: "Sanitation & Water Quality", rating: 3, notes: "Chimney filter heavily choked." }
      ]
    }
  ];

  // 5. Seed Certificates
  const certificates: Certificate[] = [
    {
      id: "cert_rest_1",
      restaurantId: "rest_1",
      restaurantName: "The Spice Route",
      certificateId: "TB-2026-A9518",
      inspector: "Rajesh Kumar (Senior Inspector, FSSAI)",
      issueDate: "2026-05-15",
      expiryDate: "2027-05-15",
      status: "verified",
      digitalSignature: "SHA256:d8f9c0e2a3b1029e01fbc349aa9c02ff5a6e7d8c90123fab99c01828f115ea99"
    },
    {
      id: "cert_rest_2",
      restaurantId: "rest_2",
      restaurantName: "Royal Biryani Kitchen",
      certificateId: "TB-2026-B1028",
      inspector: "Rajesh Kumar (Senior Inspector, FSSAI)",
      issueDate: "2026-06-02",
      expiryDate: "2027-06-02",
      status: "verified",
      digitalSignature: "SHA256:f12a3b9c0d2e817bc24c56ea880ffc5a7e6b9a8029c0192e3fa879001b9ca9ee"
    },
    {
      id: "cert_rest_3",
      restaurantId: "rest_3",
      restaurantName: "Dakshin Delight",
      certificateId: "TB-2026-C3092",
      inspector: "Ramesh Chand (Inspector, FSSAI)",
      issueDate: "2026-06-25",
      expiryDate: "2027-06-25",
      status: "verified",
      digitalSignature: "SHA256:a192e3f4b5c6d7e8f9011223344556677889900aabbccddeeff0011223344556"
    }
  ];

  // 6. Seed Kitchen Evidence (freshness uploads)
  const kitchenEvidence: KitchenEvidence[] = [
    {
      id: "ev_1_1",
      restaurantId: "rest_1",
      image: "https://images.unsplash.com/photo-1556910103-1c02745aae4d?w=400&auto=format&fit=crop&q=80",
      timestamp: "2026-07-03T11:45:00Z",
      gps: { lat: 12.9716, lng: 77.6412 }, // Indiranagar, Bangalore
      uploadedBy: "Chef Vikrant Kapoor (Owner)",
      status: "verified",
      expiryDate: "2026-07-10T11:45:00Z"
    },
    {
      id: "ev_2_1",
      restaurantId: "rest_2",
      image: "https://images.unsplash.com/photo-1556910103-1c02745aae4d?w=400&auto=format&fit=crop&q=80",
      timestamp: "2026-07-03T09:30:00Z",
      gps: { lat: 17.4483, lng: 78.3741 }, // Gachibowli, Hyderabad
      uploadedBy: "Mirza Ibrahim (Owner)",
      status: "verified",
      expiryDate: "2026-07-10T09:30:00Z"
    },
    {
      id: "ev_4_1",
      restaurantId: "rest_4",
      image: "https://images.unsplash.com/photo-1556910103-1c02745aae4d?w=400&auto=format&fit=crop&q=80", // EXACT SAME IMAGE URL (DUPLICATE DETECTED!)
      timestamp: "2026-07-01T15:20:00Z",
      gps: { lat: 19.0178, lng: 72.8478 }, // Mumbai GPS forged
      uploadedBy: "Sunita Deshmukh (Owner)",
      status: "flagged", // Flagged fake!
      expiryDate: "2026-07-08T15:20:00Z"
    }
  ];

  // 7. Seed Community Complaints (spikes & unsafe practices)
  const complaints: Complaint[] = [
    {
      id: "comp_1",
      restaurantId: "rest_4",
      restaurantName: "Mumbai Tawa & Chaat",
      customerId: "usr_user2",
      customerName: "Priyanka Sharma",
      category: "hygiene",
      description: "Found hair strands in the Vada Pav platter! Very disappointing sanitation standards in the kitchen.",
      severity: "medium",
      timestamp: "2026-07-01T18:30:00Z",
      status: "pending",
      aiAnalysis: {
        sentiment: "Highly negative customer distress",
        impactOnScore: -10,
        fakeProbability: 12,
        summary: "Valid complaint describing severe physical contaminant (hair strand) in cooked street food item."
      }
    },
    {
      id: "comp_2",
      restaurantId: "rest_4",
      restaurantName: "Mumbai Tawa & Chaat",
      customerId: "usr_user3",
      customerName: "Rohan Mehta",
      category: "contamination",
      description: "The Pav Bhaji tasted heavily sour and fermented, as if using stale leftover butter or decaying vegetables. My sister got a stomach upset immediately after eating.",
      severity: "high",
      timestamp: "2026-07-02T14:15:00Z",
      status: "investigating",
      aiAnalysis: {
        sentiment: "Aggressive critical health distress",
        impactOnScore: -20,
        fakeProbability: 5,
        summary: "Potential medical contamination issue. Food quality decay and heavy bacterial fermentation reported."
      }
    },
    {
      id: "comp_3",
      restaurantId: "rest_12",
      restaurantName: "Bismillah Biryani Corner",
      customerId: "usr_user4",
      customerName: "Amit Patel",
      category: "unsafe_practices",
      description: "Passed by their kitchen door while picking up. Workers were preparing chicken entirely bare-handed, wiping sweat with cloths directly over the cooking deck. Highly hazardous!",
      severity: "high",
      timestamp: "2026-07-03T20:10:00Z",
      status: "pending",
      aiAnalysis: {
        sentiment: "Critical structural hygiene hazard",
        impactOnScore: -20,
        fakeProbability: 8,
        summary: "Direct physical observation of critical unhygienic practices. Staff bare-handed handling and perspiration cross-contamination risks noted."
      }
    }
  ];

  // 8. Seed Audit Records
  const auditRecords: AuditRecord[] = [
    {
      id: "aud_1",
      restaurantId: "rest_1",
      auditorName: "National Safety Audit Bureau (NSAB)",
      date: "2026-04-10",
      score: 92,
      complianceLevel: "full",
      notes: "Outstanding documentation. Cold storage temperature tracking automated via digital sensors. Kitchen exhaust hoods scrubbed weekly."
    },
    {
      id: "aud_2",
      restaurantId: "rest_2",
      auditorName: "Equinox Safety Audits",
      date: "2026-05-12",
      score: 85,
      complianceLevel: "full",
      notes: "Sufficient safety logs, water potability reports are pristine. Minor grease pooling behind oil frying vats noted."
    },
    {
      id: "aud_3",
      restaurantId: "rest_4",
      auditorName: "National Safety Audit Bureau (NSAB)",
      date: "2026-03-01",
      score: 60,
      complianceLevel: "partial",
      notes: "Inadequate record keeping for meat purchasing sources. Traceability audit failed. Heavy storage shelves rusting."
    }
  ];

  // 9. Seed Orders (30 total orders for history logs & trends)
  const orders: Order[] = [
    {
      id: "ord_1",
      customerId: "usr_user1",
      customerName: "Nivas N",
      restaurantId: "rest_1",
      restaurantName: "The Spice Route",
      items: [
        { menuItemId: "menu_1_1", name: "Murgh Butter Masala", quantity: 1, price: 380 },
        { menuItemId: "menu_1_3", name: "Garlic Butter Naan", quantity: 2, price: 75 }
      ],
      status: "delivered",
      totalAmount: 530,
      deliveryPartner: "Arun Swamy",
      partnerPhone: "+91 98867 55431",
      eta: 0,
      timestamp: "2026-07-03T19:40:00Z",
      safetyIndexImpact: 1.2
    },
    {
      id: "ord_2",
      customerId: "usr_user1",
      customerName: "Nivas N",
      restaurantId: "rest_3",
      restaurantName: "Dakshin Delight",
      items: [
        { menuItemId: "menu_3_1", name: "Ghee Roast Masala Dosa", quantity: 2, price: 160 }
      ],
      status: "delivered",
      totalAmount: 320,
      deliveryPartner: "Siva Kumar",
      partnerPhone: "+91 98451 00293",
      eta: 0,
      timestamp: "2026-07-02T08:30:00Z",
      safetyIndexImpact: 1.5
    },
    {
      id: "ord_3",
      customerId: "usr_user2",
      customerName: "Priyanka Sharma",
      restaurantId: "rest_4",
      restaurantName: "Mumbai Tawa & Chaat",
      items: [
        { menuItemId: "menu_4_2", name: "Vada Pav Classic Duo", quantity: 1, price: 90 },
        { menuItemId: "menu_4_3", name: "Pani Puri Premium Platter", quantity: 1, price: 110 }
      ],
      status: "delivered",
      totalAmount: 200,
      deliveryPartner: "Vikram Jadhav",
      partnerPhone: "+91 80975 11202",
      eta: 0,
      timestamp: "2026-07-01T18:00:00Z",
      safetyIndexImpact: -2.5 // Low safety restaurant penalty
    },
    {
      id: "ord_4",
      customerId: "usr_user1",
      customerName: "Nivas N",
      restaurantId: "rest_1",
      restaurantName: "The Spice Route",
      items: [
        { menuItemId: "menu_1_1", name: "Murgh Butter Masala", quantity: 1, price: 380 },
        { menuItemId: "menu_1_2", name: "Dal Makhani", quantity: 1, price: 290 },
        { menuItemId: "menu_1_3", name: "Garlic Butter Naan", quantity: 3, price: 75 }
      ],
      status: "preparing", // Live order!
      totalAmount: 895,
      deliveryPartner: "Rahul Joshi",
      partnerPhone: "+91 99160 55410",
      eta: 18,
      timestamp: "2026-07-04T01:45:00Z",
      safetyIndexImpact: 1.4
    }
  ];

  // We generate other 26 historic orders to populate order list and metrics
  const deliveryPartners = ["Ramesh Naidu", "Arjun Prasad", "Sanjay Dutt", "Manpreet Singh", "Kartik Iyer", "Satish Gowda"];
  const restIds = ["rest_1", "rest_2", "rest_3", "rest_5", "rest_6", "rest_7", "rest_8", "rest_11", "rest_13", "rest_14", "rest_15"];

  for (let i = 5; i <= 30; i++) {
    const custIndex = (i % 4) + 1; // rotate customers
    const restId = restIds[i % restIds.length];
    const rData = restaurants.find(r => r.id === restId)!;
    const partnerName = deliveryPartners[i % deliveryPartners.length];

    orders.push({
      id: `ord_${i}`,
      customerId: `usr_user${custIndex}`,
      customerName: users.find(u => u.id === `usr_user${custIndex}`)?.name || "Premium Customer",
      restaurantId: restId,
      restaurantName: rData.name,
      items: [
        { menuItemId: `menu_${restId.split("_")[1] || "1"}_1`, name: `Signature Delicacy ${i}`, quantity: 1, price: 280 }
      ],
      status: "delivered",
      totalAmount: 280,
      deliveryPartner: partnerName,
      partnerPhone: `+91 98440 000${i}`,
      eta: 0,
      timestamp: `2026-06-${(i % 25) + 1}T13:30:00Z`,
      safetyIndexImpact: rData.safetyScore / 75 // higher score = positive index
    });
  }

  // Populate DB Schema
  db.users = users;
  db.restaurants = restaurants;
  db.menuItems = menuItems;
  db.orders = orders;
  db.inspections = inspections;
  db.certificates = certificates;
  db.kitchenEvidence = kitchenEvidence;
  db.complaints = complaints;
  db.auditRecords = auditRecords;

  // Run dynamic scores to make sure they are accurate!
  restaurants.forEach(r => {
    TrustBiteDB.recalculateSafetyScore(r.id);
  });

  TrustBiteDB.save();
  console.log("Database seeded successfully with dynamic metrics.");
}
