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
  deliveryTime: number;
  distance: number;
  priceForTwo: number;
  address: string;
  coverImage: string;
  safetyScore: number;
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
  eta: number;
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
    rating: number;
    notes: string;
  }[];
  certificateId?: string;
}

export interface Certificate {
  id: string;
  restaurantId: string;
  restaurantName: string;
  certificateId: string;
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
    fakeProbability: number;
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
  orderId?: string;
  senderId: string;
  senderName: string;
  senderRole: "customer" | "rider" | "support" | "owner" | "admin";
  message: string;
  timestamp: string;
}
