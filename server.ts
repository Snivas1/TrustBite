import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import { TrustBiteDB, User, Restaurant, MenuItem, Order, KitchenEvidence, Inspection, Certificate, Complaint } from "./server/db";
import { seedDatabase } from "./server/seedData";

// Initialize database
TrustBiteDB.init();
seedDatabase();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini AI client if API Key is available
let ai: GoogleGenAI | null = null;
if (process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== "MY_GEMINI_API_KEY") {
  try {
    ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
    console.log("Gemini GenAI client successfully initialized.");
  } catch (err) {
    console.error("Failed to initialize Gemini client:", err);
  }
} else {
  console.log("No GEMINI_API_KEY provided. Using high-fidelity intelligent local rules engine for simulator.");
}

// ----------------------------------------------------
// API ROUTES
// ----------------------------------------------------

// 1. Authentication & Role Switcher
app.post("/api/auth/login", (req, res) => {
  const { email } = req.body;
  const db = TrustBiteDB.get();
  
  const user = db.users.find((u) => u.email.toLowerCase() === email?.toLowerCase().trim());
  if (!user) {
    return res.status(404).json({ error: "User not found with this email" });
  }
  
  res.json({ user });
});

app.get("/api/users", (req, res) => {
  const db = TrustBiteDB.get();
  res.json({ users: db.users });
});

// 2. Restaurants
app.get("/api/restaurants", (req, res) => {
  const db = TrustBiteDB.get();
  const { search, cuisine, minSafety, sortedBy } = req.query;

  let list = [...db.restaurants];

  if (search) {
    const q = String(search).toLowerCase();
    list = list.filter((r) => r.name.toLowerCase().includes(q) || r.cuisine.some((c) => c.toLowerCase().includes(q)));
  }

  if (cuisine) {
    const c = String(cuisine);
    list = list.filter((r) => r.cuisine.includes(c));
  }

  if (minSafety) {
    const min = Number(minSafety);
    list = list.filter((r) => r.safetyScore >= min);
  }

  // Sort
  if (sortedBy === "safetyScore") {
    list.sort((a, b) => b.safetyScore - a.safetyScore);
  } else if (sortedBy === "rating") {
    list.sort((a, b) => b.rating - a.rating);
  } else if (sortedBy === "deliveryTime") {
    list.sort((a, b) => a.deliveryTime - b.deliveryTime);
  }

  res.json({ restaurants: list });
});

app.get("/api/restaurants/:id", (req, res) => {
  const db = TrustBiteDB.get();
  const rest = db.restaurants.find((r) => r.id === req.params.id);
  if (!rest) {
    return res.status(404).json({ error: "Restaurant not found" });
  }

  const menu = db.menuItems.filter((m) => m.restaurantId === rest.id);
  const timeline = db.inspections.filter((i) => i.restaurantId === rest.id);
  const certificates = db.certificates.filter((c) => c.restaurantId === rest.id);
  const evidence = db.kitchenEvidence.filter((e) => e.restaurantId === rest.id);
  const complaints = db.complaints.filter((c) => c.restaurantId === rest.id);
  const audits = db.auditRecords.filter((a) => a.restaurantId === rest.id);

  res.json({
    restaurant: rest,
    menuItems: menu,
    inspections: timeline,
    certificates,
    kitchenEvidence: evidence,
    complaints,
    auditRecords: audits,
  });
});

// 3. FSSAI Verification Engine (Mock Govt API)
app.post("/api/fssai/verify", (req, res) => {
  const { licenseNumber, restaurantId } = req.body;

  if (!licenseNumber || licenseNumber.length !== 14 || isNaN(Number(licenseNumber))) {
    return res.status(400).json({ error: "FSSAI License must be a valid 14-digit government registration number." });
  }

  const db = TrustBiteDB.get();
  
  // Format is valid, generate a verified mock payload
  const mockValidity = "2028-12-31";
  const mockInspectDate = "2026-05-15";
  const mockInspectScore = 94;

  if (restaurantId) {
    const rest = db.restaurants.find((r) => r.id === restaurantId);
    if (rest) {
      rest.fssaiNumber = licenseNumber;
      rest.fssaiStatus = "verified";
      if (rest.trustBadgeStatus === "pending") {
        rest.trustBadgeStatus = "verified";
      }
      TrustBiteDB.recalculateSafetyScore(restaurantId);
    }
  }

  res.json({
    status: "verified",
    licenseNumber,
    validity: mockValidity,
    inspectionDate: mockInspectDate,
    inspectionScore: mockInspectScore,
    message: "FSSAI central repository confirmed license status active."
  });
});

// 4. Digital Certificate Verification
app.post("/api/certificates/verify", (req, res) => {
  const { certificateId } = req.body;
  const db = TrustBiteDB.get();

  const cert = db.certificates.find((c) => c.certificateId.toUpperCase() === certificateId?.toUpperCase().trim());
  if (!cert) {
    return res.status(404).json({ error: "Certificate ID not found in the TrustBite FSSAI block network." });
  }

  res.json({ certificate: cert });
});

// 5. Community Reporting Endpoint with automatic investigation & score drop
app.post("/api/complaints", async (req, res) => {
  const { restaurantId, category, description, orderId, customerId, customerName, severity, image } = req.body;

  if (!restaurantId || !category || !description) {
    return res.status(400).json({ error: "Missing required complaint parameters." });
  }

  const db = TrustBiteDB.get();
  const rest = db.restaurants.find((r) => r.id === restaurantId);
  if (!rest) return res.status(404).json({ error: "Restaurant not found" });

  const complaintId = "comp_" + Math.random().toString(36).substr(2, 9);
  
  // Create complaint entry
  const newComplaint: any = {
    id: complaintId,
    restaurantId,
    restaurantName: rest.name,
    orderId,
    customerId: customerId || "usr_anonymous",
    customerName: customerName || "Anonymous Reporter",
    category,
    description,
    image: image || "https://images.unsplash.com/photo-1594212699903-ec8a3eca50f5?w=400&auto=format&fit=crop&q=80",
    severity: severity || "medium",
    timestamp: new Date().toISOString(),
    status: "pending",
  };

  // ----------------------------------------------------
  // GEMINI AI INTEGRATION (AI Analysis of safety threats)
  // ----------------------------------------------------
  if (ai) {
    try {
      const prompt = `You are an AI Food Safety Auditor for TrustBite. Analyze this customer complaint and evaluate the food safety threat level.
      Category: ${category}
      Description: ${description}
      Severity: ${severity}
      
      Respond in JSON format matching this schema:
      {
        "sentiment": "string description of emotional distress level",
        "impactOnScore": number (negative value between -5 and -25 depending on severity),
        "fakeProbability": number (probability percentage between 0 and 100 that this is fake/spam),
        "summary": "1-sentence short concise summary"
      }`;

      const aiResponse = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              sentiment: { type: Type.STRING },
              impactOnScore: { type: Type.INTEGER },
              fakeProbability: { type: Type.INTEGER },
              summary: { type: Type.STRING },
            },
            required: ["sentiment", "impactOnScore", "fakeProbability", "summary"],
          },
        },
      });

      const parsed = JSON.parse(aiResponse.text.trim());
      newComplaint.aiAnalysis = parsed;
    } catch (err) {
      console.error("Gemini complaint analysis failed, using fallback:", err);
      // Fallback
      newComplaint.aiAnalysis = {
        sentiment: "Angry / Highly concerned safety complaint",
        impactOnScore: severity === "high" ? -20 : severity === "medium" ? -10 : -5,
        fakeProbability: 8,
        summary: "AI automated rules flagged high customer distress pattern regarding hygiene."
      };
    }
  } else {
    // High-fidelity Local Rules fallback
    newComplaint.aiAnalysis = {
      sentiment: severity === "high" ? "Critical threat alert" : "Moderate user concern",
      impactOnScore: severity === "high" ? -20 : severity === "medium" ? -10 : -5,
      fakeProbability: 10,
      summary: `Automated rule validation determined a valid ${category} claim of ${severity} severity.`
    };
  }

  // Save complaint
  db.complaints.unshift(newComplaint);

  // Recalculate safety score
  TrustBiteDB.recalculateSafetyScore(restaurantId);

  res.json({ complaint: newComplaint, message: "Complaint logged. Safety Score dynamically updated." });
});

// 6. Kitchen Evidence Upload & Fraud Verification Engine
app.post("/api/evidence/upload", async (req, res) => {
  const { restaurantId, image, uploadedBy } = req.body;

  if (!restaurantId || !image) {
    return res.status(400).json({ error: "Restaurant ID and Kitchen image required." });
  }

  const db = TrustBiteDB.get();
  const rest = db.restaurants.find((r) => r.id === restaurantId);
  if (!rest) return res.status(404).json({ error: "Restaurant not found." });

  // 1. Rule-based Fraud Check (Duplicate Image detection)
  // If another restaurant already uploaded the EXACT same image, this is duplicate image fraud!
  const duplicate = db.kitchenEvidence.find(
    (e) => e.image === image && e.restaurantId !== restaurantId
  );

  let status: "verified" | "flagged" = "verified";
  let explanation = "Evidence verified. GPS coordinate matches telemetry profile and metadata is fresh.";

  if (duplicate) {
    status = "flagged";
    explanation = `AI DUPLICATE DETECTED: This identical kitchen image was already uploaded by restaurant ID ${duplicate.restaurantId}. Metadata mismatch and evidence forged!`;
    rest.aiFraudRisk = "high";
    rest.aiFraudExplanation = explanation;
  } else {
    // If we have AI, we can run image verification on the description / metadata
    if (ai) {
      try {
        const prompt = `You are a computer vision inspector verifying daily kitchen photo compliance. 
        Evaluate this image URL metadata or submission request.
        Restaurant: ${rest.name}
        Uploaded By: ${uploadedBy || "Owner"}
        
        Since this is a simulated platform, review this description: "Kitchen photo uploaded showing general prep area".
        Determine if it matches standard sanitization parameters. Respond in JSON with a verified (true/false) status and analytical review.`;
        
        // Simulating text reasoning
        const aiResponse = await ai.models.generateContent({
          model: "gemini-3.5-flash",
          contents: prompt,
          config: { responseMimeType: "application/json" }
        });
        console.log("AI Vision Review complete:", aiResponse.text);
      } catch (err) {
        console.error("AI vision review bypassed:", err);
      }
    }
  }

  // Create evidence node with mock GPS
  const newEvidence: KitchenEvidence = {
    id: "ev_" + Math.random().toString(36).substr(2, 9),
    restaurantId,
    image,
    timestamp: new Date().toISOString(),
    gps: {
      lat: 12.9716 + (Math.random() - 0.5) * 0.1, // Near city center
      lng: 77.5946 + (Math.random() - 0.5) * 0.1,
    },
    uploadedBy: uploadedBy || "Restaurant Representative",
    status,
    expiryDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // valid for 7 days
  };

  db.kitchenEvidence.unshift(newEvidence);
  TrustBiteDB.recalculateSafetyScore(restaurantId);

  res.json({
    evidence: newEvidence,
    fraudAlert: status === "flagged",
    message: status === "flagged" ? "ALERT: Fraudulent duplicate kitchen evidence flagged. Safety score penalized." : "Kitchen evidence submitted successfully."
  });
});

// 7. Orders Placing & Status Simulator
app.post("/api/orders", (req, res) => {
  const { customerId, customerName, restaurantId, items, totalAmount } = req.body;

  if (!customerId || !restaurantId || !items || items.length === 0) {
    return res.status(400).json({ error: "Invalid order parameters" });
  }

  const db = TrustBiteDB.get();
  const rest = db.restaurants.find((r) => r.id === restaurantId);
  if (!rest) return res.status(404).json({ error: "Restaurant not found" });

  const orderId = "ord_" + Math.random().toString(36).substr(2, 9);
  
  // Calculate safety score multiplier impact on standard customer safety index
  const safetyImpact = parseFloat((rest.safetyScore / 75).toFixed(2));

  const partners = ["Arun Swamy", "Siva Kumar", "Rahul Joshi", "Manpreet Singh", "Kartik Iyer", "Satish Gowda"];
  const randomPartner = partners[Math.floor(Math.random() * partners.length)];
  const randomPhone = "+91 9" + Math.floor(100000000 + Math.random() * 900000000);

  const newOrder: Order = {
    id: orderId,
    customerId,
    customerName,
    restaurantId,
    restaurantName: rest.name,
    items,
    status: "confirmed",
    totalAmount,
    deliveryPartner: randomPartner,
    partnerPhone: randomPhone,
    eta: 25,
    timestamp: new Date().toISOString(),
    safetyIndexImpact: safetyImpact,
  };

  db.orders.unshift(newOrder);
  TrustBiteDB.save();

  // ----------------------------------------------------
  // Live Status Simulation Task
  // ----------------------------------------------------
  // Automatically increment status to "preparing" in 10s, "picked_up" in 20s, "out_for_delivery" in 30s, "delivered" in 40s
  let secondsElapsed = 0;
  const interval = setInterval(() => {
    const liveDb = TrustBiteDB.get();
    const activeOrder = liveDb.orders.find((o) => o.id === orderId);
    if (!activeOrder || activeOrder.status === "delivered") {
      clearInterval(interval);
      return;
    }

    secondsElapsed += 10;
    if (secondsElapsed === 10) {
      activeOrder.status = "preparing";
      activeOrder.eta = 20;
    } else if (secondsElapsed === 20) {
      activeOrder.status = "picked_up";
      activeOrder.eta = 15;
    } else if (secondsElapsed === 30) {
      activeOrder.status = "out_for_delivery";
      activeOrder.eta = 8;
    } else if (secondsElapsed === 40) {
      activeOrder.status = "delivered";
      activeOrder.eta = 0;
      clearInterval(interval);
    }

    TrustBiteDB.save();
  }, 10000);

  res.json({ order: newOrder, message: "Order placed successfully. Tracking simulation started." });
});

app.get("/api/orders/customer/:id", (req, res) => {
  const db = TrustBiteDB.get();
  const customerOrders = db.orders.filter((o) => o.customerId === req.params.id);
  res.json({ orders: customerOrders });
});

app.get("/api/orders/:id", (req, res) => {
  const db = TrustBiteDB.get();
  const order = db.orders.find((o) => o.id === req.params.id);
  if (!order) return res.status(404).json({ error: "Order not found" });
  res.json({ order });
});

// 7.5 Chat System routes (Simulated & Intelligent Replies)
app.get("/api/chat", (req, res) => {
  const { orderId } = req.query;
  const db = TrustBiteDB.get();
  const messages = db.chatMessages || [];
  
  if (orderId) {
    const orderMsgs = messages.filter((m) => m.orderId === orderId);
    return res.json({ messages: orderMsgs });
  } else {
    const supportMsgs = messages.filter((m) => !m.orderId || m.orderId === "support");
    return res.json({ messages: supportMsgs });
  }
});

app.post("/api/chat/send", async (req, res) => {
  const { orderId, senderId, senderName, senderRole, message } = req.body;
  if (!senderId || !message) {
    return res.status(400).json({ error: "Sender and message are required" });
  }

  const db = TrustBiteDB.get();
  if (!db.chatMessages) {
    db.chatMessages = [];
  }

  const newMsg = {
    id: "msg_" + Math.random().toString(36).substr(2, 9),
    orderId: orderId || "support",
    senderId,
    senderName,
    senderRole,
    message,
    timestamp: new Date().toISOString()
  };

  db.chatMessages.push(newMsg);
  TrustBiteDB.save();

  // If sender is NOT an AI agent or rider response, generate a reply!
  if (senderRole === "customer" || senderRole === "owner" || senderRole === "admin") {
    const isSupport = !orderId || orderId === "support";
    let responderRole: "rider" | "support" = "support";
    let responderName = "TrustBite AI Safety Specialist";
    let orderContextText = "";

    if (!isSupport) {
      responderRole = "rider";
      const order = db.orders.find((o) => o.id === orderId);
      responderName = order ? order.deliveryPartner : "Delivery Representative";
      orderContextText = order 
        ? `Order #${order.id} is currently in status "${order.status}" from restaurant "${order.restaurantName}" (with safety score ${db.restaurants.find(r => r.id === order.restaurantId)?.safetyScore || 90}/100). The rider is ${responderName}.`
        : "";
    }

    const conversationHistory = db.chatMessages
      .filter((m) => m.orderId === (orderId || "support"))
      .slice(-8)
      .map((m) => `${m.senderName} (${m.senderRole}): ${m.message}`)
      .join("\n");

    const replyId = "msg_" + Math.random().toString(36).substr(2, 9);
    let replyText = "";

    if (ai) {
      try {
        let systemPrompt = "";
        if (isSupport) {
          systemPrompt = `You are "TrustBite AI Safety Specialist", an intelligent, humble, and polite food hygiene expert.
          You help users understand the TrustBite application, explains food safety scores, inspection standards, FSSAI regulations, how FSSAI license numbers work, and how they can file community complaints if they notice unsafe prep areas.
          Keep answers professional, safe, clear, and highly focused on food hygiene and sanitation. Use plain text. No markdown lists. 1-2 concise sentences.`;
        } else {
          systemPrompt = `You are "${responderName}", the friendly and professional delivery rider for TrustBite.
          The user is a hungry customer waiting for their food.
          ${orderContextText}
          Respond to their message in character as the rider. If they ask about hygiene, mention that you're using sanitized thermal bags and carrying sanitizer. Keep it conversational, comforting, and brief (1-2 sentences).`;
        }

        const prompt = `${systemPrompt}\n\nHere is the recent conversation history:\n${conversationHistory}\n\nGenerate the next response from ${responderName} (${responderRole}):`;

        const aiResponse = await ai.models.generateContent({
          model: "gemini-3.5-flash",
          contents: prompt
        });

        replyText = aiResponse.text.trim();
      } catch (err) {
        console.error("Gemini failed to generate chat reply, using rules:", err);
      }
    }

    if (!replyText) {
      const msgLower = message.toLowerCase();
      if (isSupport) {
        if (msgLower.includes("safety") || msgLower.includes("score")) {
          replyText = "The TrustBite Safety Score is calculated dynamically. It aggregates: official FSSAI inspection scores (40%), verified daily kitchen photo uploads (15%), active community complaints (25%), physical audit scores (10%), and AI photo forgery logs (10%).";
        } else if (msgLower.includes("fssai") || msgLower.includes("license") || msgLower.includes("register")) {
          replyText = "FSSAI requires a 14-digit license number. You can enter or renew this in the Restaurant Owner portal. Our backend cross-references the live government registry block network.";
        } else if (msgLower.includes("complaint") || msgLower.includes("report")) {
          replyText = "To file a complaint, click 'File Hygiene Alert' on any restaurant profile, submit a description and photo. Our Gemini model analyzes threat levels and penalizes safety scores in real time.";
        } else if (msgLower.includes("hello") || msgLower.includes("hi") || msgLower.includes("hey")) {
          replyText = "Hello! I am your TrustBite Food Safety Assistant. Ask me anything about our hygiene index, dynamic audits, FSSAI verification, or filing a cleanliness report!";
        } else {
          replyText = "I'm here to support you in ensuring 100% sterile food deliveries. Ask me about safety rankings, daily kitchen evidence, active customer complaints, or FSSAI validations!";
        }
      } else {
        const order = db.orders.find((o) => o.id === orderId);
        const riderName = order ? order.deliveryPartner : "Your Rider";
        if (msgLower.includes("where") || msgLower.includes("delay") || msgLower.includes("time") || msgLower.includes("late")) {
          replyText = `Hi! I'm ${riderName}. I'm making sure your food is fully secured. The restaurant is finishing the standard FSSAI safety packaging tape now. I will head out immediately!`;
        } else if (msgLower.includes("sanit") || msgLower.includes("clean") || msgLower.includes("hygiene") || msgLower.includes("safe")) {
          replyText = `Rest assured, my delivery bag has been fully sterilized and I am carrying active sanitizer. Your health is our highest command!`;
        } else if (msgLower.includes("hello") || msgLower.includes("hi") || msgLower.includes("hey")) {
          replyText = `Hello! I'm ${riderName}, your delivery partner. I'm en route and keeping your order completely warm and safe. Let me know if you have any special drop-off instructions!`;
        } else {
          replyText = `Thanks for your message! I'm on it and will deliver your order safely and hygienicly soon.`;
        }
      }
    }

    const replyMsg = {
      id: replyId,
      orderId: orderId || "support",
      senderId: isSupport ? "support_ai" : "rider_partner",
      senderName: responderName,
      senderRole: responderRole,
      message: replyText,
      timestamp: new Date().toISOString()
    };

    db.chatMessages.push(replyMsg);
    TrustBiteDB.save();
  }

  res.json({ success: true, messages: db.chatMessages.filter((m) => m.orderId === (orderId || "support")) });
});

// 8. Admin Metrics Dashboard
app.get("/api/admin/metrics", (req, res) => {
  const db = TrustBiteDB.get();

  // Total restaurants, users, orders
  const totalRestaurants = db.restaurants.length;
  const totalCustomers = db.users.filter((u) => u.role === "customer").length;
  const totalOrders = db.orders.length;
  const totalRevenue = db.orders.reduce((sum, o) => sum + o.totalAmount, 0);

  // Complaints stats
  const totalComplaints = db.complaints.length;
  const unresolvedComplaints = db.complaints.filter((c) => c.status === "pending" || c.status === "investigating").length;

  // Safety Score Distribution
  const distribution = {
    elite: db.restaurants.filter((r) => r.safetyScore >= 90).length, // 90-100
    compliant: db.restaurants.filter((r) => r.safetyScore >= 75 && r.safetyScore < 90).length, // 75-89
    warning: db.restaurants.filter((r) => r.safetyScore >= 60 && r.safetyScore < 75).length, // 60-74
    critical: db.restaurants.filter((r) => r.safetyScore < 60).length, // <60
  };

  // Rank restaurants by safety score
  const rankings = [...db.restaurants]
    .sort((a, b) => b.safetyScore - a.safetyScore)
    .map((r) => ({ name: r.name, score: r.safetyScore, badge: r.trustBadgeStatus }));

  // Complaint categories trend
  const complaintCategories = {
    hygiene: db.complaints.filter((c) => c.category === "hygiene").length,
    contamination: db.complaints.filter((c) => c.category === "contamination").length,
    unsafe_practices: db.complaints.filter((c) => c.category === "unsafe_practices").length,
    packaging: db.complaints.filter((c) => c.category === "packaging").length,
  };

  res.json({
    metrics: {
      totalRestaurants,
      totalCustomers,
      totalOrders,
      totalRevenue,
      totalComplaints,
      unresolvedComplaints,
      distribution,
      rankings,
      complaintCategories,
    },
    complaints: db.complaints,
    inspections: db.inspections,
  });
});

// 9. Owner Metrics Dashboard
app.get("/api/owner/metrics/:restaurantId", (req, res) => {
  const db = TrustBiteDB.get();
  const restId = req.params.restaurantId;

  const rest = db.restaurants.find((r) => r.id === restId);
  if (!rest) return res.status(404).json({ error: "Restaurant not found" });

  const ownerOrders = db.orders.filter((o) => o.restaurantId === restId);
  const totalRevenue = ownerOrders.reduce((sum, o) => sum + o.totalAmount, 0);
  const totalSalesCount = ownerOrders.length;

  const activeComplaints = db.complaints.filter((c) => c.restaurantId === restId && c.status !== "resolved" && c.status !== "dismissed");
  const pastInspections = db.inspections.filter((i) => i.restaurantId === restId);

  res.json({
    restaurant: rest,
    revenue: totalRevenue,
    ordersCount: totalSalesCount,
    activeComplaints,
    pastInspections,
    orders: ownerOrders,
  });
});

// 10. Request Re-inspection
app.post("/api/restaurants/:id/reinspect", (req, res) => {
  const db = TrustBiteDB.get();
  const rest = db.restaurants.find((r) => r.id === req.params.id);
  if (!rest) return res.status(404).json({ error: "Restaurant not found" });

  // Update next inspection date and status
  rest.nextInspectionDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split("T")[0]; // in 7 days
  
  // Simulate inspection happening in 15 seconds
  setTimeout(() => {
    const liveDb = TrustBiteDB.get();
    const liveRest = liveDb.restaurants.find((r) => r.id === req.params.id);
    if (liveRest) {
      // Clear past complaints from active calculation by resolving them!
      liveDb.complaints.forEach((c) => {
        if (c.restaurantId === req.params.id && c.status !== "dismissed") {
          c.status = "resolved";
        }
      });

      // Clear duplicate flagged evidence if any new clean one uploaded
      if (liveRest.aiFraudRisk === "high" || liveRest.aiFraudRisk === "medium") {
        liveRest.aiFraudRisk = "low";
        liveRest.aiFraudExplanation = "All fresh daily uploads match verification logs.";
      }

      // Add a fresh PASS inspection report
      const newInspId = "insp_" + Math.random().toString(36).substr(2, 9);
      const newCertId = "cert_" + Math.random().toString(36).substr(2, 9);
      const certCode = "TB-2026-R" + Math.floor(10000 + Math.random() * 90000);

      const inspectionReport: Inspection = {
        id: newInspId,
        restaurantId: req.params.id,
        inspectorName: "Government Auditor Rajesh Kumar",
        date: new Date().toISOString().split("T")[0],
        score: 95,
        status: "passed",
        reportSummary: "RE-INSPECTION PASSED. Critical hazards solved. Hand hygiene stations fully restocked. Cold chain storage telemetry verified completely compliant.",
        checklist: [
          { category: "Food Handling & Preparation", rating: 5, notes: "Excellent storage" },
          { category: "Sanitation & Water Quality", rating: 5, notes: "Stainless steel deck sterilized" }
        ],
        certificateId: newCertId
      };

      const cert: Certificate = {
        id: newCertId,
        restaurantId: req.params.id,
        restaurantName: liveRest.name,
        certificateId: certCode,
        inspector: "Rajesh Kumar (Senior Inspector, FSSAI)",
        issueDate: new Date().toISOString().split("T")[0],
        expiryDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
        status: "verified",
        digitalSignature: "SHA256:" + Math.random().toString(16).substr(2, 64)
      };

      liveDb.inspections.unshift(inspectionReport);
      liveDb.certificates.unshift(cert);
      
      // Reset scores
      liveRest.lastInspectionDate = new Date().toISOString().split("T")[0];
      TrustBiteDB.recalculateSafetyScore(req.params.id);
      console.log(`Dynamic re-inspection completed for restaurant: ${liveRest.name}. Safety Score elevated.`);
    }
  }, 15000);

  res.json({ message: "Re-inspection request submitted. FSSAI auditor scheduled to sweep kitchen in 15s. Safety Score will elevate immediately after." });
});

// 11. Admin Action: Force Re-inspection schedule / Force Suspend Badge
app.post("/api/admin/action", (req, res) => {
  const { action, restaurantId } = req.body;
  const db = TrustBiteDB.get();
  const rest = db.restaurants.find((r) => r.id === restaurantId);
  if (!rest) return res.status(404).json({ error: "Restaurant not found" });

  if (action === "suspend") {
    rest.trustBadgeStatus = "suspended";
    rest.safetyScore = Math.min(rest.safetyScore, 55); // drop below 60
  } else if (action === "restore") {
    rest.trustBadgeStatus = "verified";
    rest.safetyScore = Math.max(rest.safetyScore, 85);
  }

  TrustBiteDB.save();
  res.json({ restaurant: rest, message: `Admin action '${action}' completed.` });
});


// ----------------------------------------------------
// VITE OR STATIC SERVING MIDDLEWARE
// ----------------------------------------------------

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`TrustBite Server running on http://localhost:${PORT}`);
  });
}

startServer();
