import fs from "fs";
import path from "path";

export interface User {
  id: string;
  name: string;
  email: string;
  role: "customer" | "owner" | "admin";
  restaurantId?: string;
  address: string;
  avatar: string;
}

export interface Restaurant {
  id: string;
  name: string;
  cuisine: string[];
  rating: number;
  deliveryTime: number; // in mins
  distance: number; // in km
  priceForTwo: number;
  address: string;
  coverImage: string;
  safetyScore: number; // 0 - 100
  fssaiNumber: string;
  fssaiStatus: "verified" | "expired" | "pending" | "invalid";
  lastInspectionDate: string;
  nextInspectionDate: string;
  trustBadgeStatus: "verified" | "suspended" | "pending";
  aiFraudRisk: "low" | "medium" | "high";
  aiFraudExplanation: string;
  inspectionScore: number;
  evidenceScore: number;
  auditScore: number;
  complaintScore: number;
  fraudScore: number;
}

export interface MenuItem {
  id: string;
  restaurantId: string;
  name: string;
  price: number;
  description: string;
  isVeg: boolean;
  category: string;
  image: string;
  rating: number;
}

export interface OrderItem {
  menuItemId: string;
  name: string;
  quantity: number;
  price: number;
}

export interface Order {
  id: string;
  customerId: string;
  customerName: string;
  restaurantId: string;
  restaurantName: string;
  items: OrderItem[];
  status: "confirmed" | "preparing" | "picked_up" | "out_for_delivery" | "delivered";
  totalAmount: number;
  deliveryPartner: string;
  partnerPhone: string;
  eta: number; // remaining minutes
  timestamp: string;
  safetyIndexImpact: number;
}

export interface Inspection {
  id: string;
  restaurantId: string;
  inspectorName: string;
  date: string;
  score: number;
  status: "passed" | "failed" | "pending_reinspection";
  reportSummary: string;
  checklist: {
    category: string;
    rating: number; // 1-5
    notes: string;
  }[];
  certificateId?: string;
}

export interface Certificate {
  id: string;
  restaurantId: string;
  restaurantName: string;
  certificateId: string; // unique code e.g. TB-2026-X123
  inspector: string;
  issueDate: string;
  expiryDate: string;
  status: "verified" | "expired" | "revoked";
  digitalSignature: string;
}

export interface KitchenEvidence {
  id: string;
  restaurantId: string;
  image: string;
  timestamp: string;
  gps: {
    lat: number;
    lng: number;
  };
  uploadedBy: string;
  status: "verified" | "pending" | "expired" | "flagged";
  expiryDate: string;
}

export interface Complaint {
  id: string;
  restaurantId: string;
  restaurantName: string;
  orderId?: string;
  customerId: string;
  customerName: string;
  category: "hygiene" | "contamination" | "unsafe_practices" | "packaging";
  description: string;
  image?: string;
  severity: "low" | "medium" | "high";
  timestamp: string;
  status: "pending" | "investigating" | "resolved" | "dismissed";
  aiAnalysis?: {
    sentiment: string;
    impactOnScore: number;
    fakeProbability: number; // percentage
    summary: string;
  };
}

export interface AuditRecord {
  id: string;
  restaurantId: string;
  auditorName: string;
  date: string;
  score: number;
  complianceLevel: "full" | "partial" | "non-compliant";
  notes: string;
}

export interface ChatMessage {
  id: string;
  orderId?: string; // empty/absent for support AI bot
  senderId: string;
  senderName: string;
  senderRole: "customer" | "rider" | "support" | "owner" | "admin";
  message: string;
  timestamp: string;
}

export interface DatabaseSchema {
  users: User[];
  restaurants: Restaurant[];
  menuItems: MenuItem[];
  orders: Order[];
  inspections: Inspection[];
  certificates: Certificate[];
  kitchenEvidence: KitchenEvidence[];
  complaints: Complaint[];
  auditRecords: AuditRecord[];
  chatMessages?: ChatMessage[];
}

const DB_FILE = path.join(process.cwd(), "db.json");

export class TrustBiteDB {
  private static data: DatabaseSchema | null = null;

  static init() {
    if (this.data) return;

    if (fs.existsSync(DB_FILE)) {
      try {
        const raw = fs.readFileSync(DB_FILE, "utf-8");
        this.data = JSON.parse(raw);
        if (!this.data!.chatMessages) {
          this.data!.chatMessages = [];
        }
        console.log("Database loaded from file:", DB_FILE);
        return;
      } catch (err) {
        console.error("Error loading database file, reinitializing", err);
      }
    }

    // Seed memory first, write to file on save
    this.data = {
      users: [],
      restaurants: [],
      menuItems: [],
      orders: [],
      inspections: [],
      certificates: [],
      kitchenEvidence: [],
      complaints: [],
      auditRecords: [],
      chatMessages: [],
    };
    this.save();
  }

  static get(): DatabaseSchema {
    this.init();
    return this.data!;
  }

  static save() {
    this.init();
    try {
      fs.writeFileSync(DB_FILE, JSON.stringify(this.data, null, 2), "utf-8");
    } catch (err) {
      console.error("Failed to save database file", err);
    }
  }

  // Recalculates TrustBite Safety Score for a restaurant (0 - 100)
  static recalculateSafetyScore(restaurantId: string) {
    const db = this.get();
    const rest = db.restaurants.find((r) => r.id === restaurantId);
    if (!rest) return;

    // 1. Inspection Score (40%)
    // Defaults to 85 if no inspections. Otherwise average of latest 3 inspections.
    const inspections = db.inspections
      .filter((i) => i.restaurantId === restaurantId)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    let inspectScore = rest.inspectionScore || 85;
    if (inspections.length > 0) {
      inspectScore = inspections[0].score; // Use latest score
    }

    // 2. Complaint Score (25%)
    // Starts at 100. Decreases by 15 per "high" active/pending complaint, 10 for "medium", 5 for "low".
    const activeComplaints = db.complaints.filter(
      (c) => c.restaurantId === restaurantId && (c.status === "pending" || c.status === "investigating")
    );
    let compScore = 100;
    activeComplaints.forEach((c) => {
      if (c.severity === "high") compScore -= 20;
      else if (c.severity === "medium") compScore -= 10;
      else compScore -= 5;
    });
    compScore = Math.max(0, compScore);

    // 3. Evidence Freshness (15%)
    // Based on uploaded kitchen evidence. 100% if we have unexpired evidence, else decreases.
    const evidence = db.kitchenEvidence.filter((e) => e.restaurantId === restaurantId);
    const validEvidence = evidence.filter((e) => new Date(e.expiryDate).getTime() > Date.now() && e.status !== "flagged");
    let evScore = 0;
    if (evidence.length === 0) {
      evScore = 20; // minimal base score
    } else if (validEvidence.length > 0) {
      evScore = 100;
    } else {
      evScore = 50; // expired evidence exists
    }

    // 4. Audit Compliance (10%)
    const audits = db.auditRecords.filter((a) => a.restaurantId === restaurantId);
    let audScore = rest.auditScore || 80;
    if (audits.length > 0) {
      audScore = audits.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0].score;
    }

    // 5. AI Fraud Confidence (10%)
    // Deduct based on AI Fraud Risk
    let frScore = 100;
    if (rest.aiFraudRisk === "high") {
      frScore = 20;
    } else if (rest.aiFraudRisk === "medium") {
      frScore = 60;
    } else {
      frScore = 100;
    }

    // Calculate overall
    const overall = Math.round(
      inspectScore * 0.4 +
      compScore * 0.25 +
      evScore * 0.15 +
      audScore * 0.1 +
      frScore * 0.1
    );

    // Update restaurant
    rest.inspectionScore = inspectScore;
    rest.complaintScore = compScore;
    rest.evidenceScore = evScore;
    rest.auditScore = audScore;
    rest.fraudScore = frScore;
    rest.safetyScore = overall;

    // Auto-suspend Trust Badge if safety score falls below 60 or high risk fraud is detected
    if (overall < 60 || rest.aiFraudRisk === "high") {
      rest.trustBadgeStatus = "suspended";
    } else if (overall >= 75 && rest.fssaiStatus === "verified") {
      rest.trustBadgeStatus = "verified";
    }

    this.save();
  }
}
