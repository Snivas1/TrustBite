import React, { useEffect, useState } from "react";
import {
  Star,
  Clock,
  ShieldCheck,
  ShoppingBag,
  ArrowLeft,
  ChevronRight,
  Filter,
  Plus,
  Minus,
  Sparkles,
  Search,
  BadgeAlert,
  ChevronDown,
  RotateCw,
  Heart
} from "lucide-react";

// Components
import Header from "./components/Header";
import Hero from "./components/Hero";
import RestaurantCard from "./components/RestaurantCard";
import SafetyPanel from "./components/SafetyPanel";
import CartModal from "./components/CartModal";
import OrderTracker from "./components/OrderTracker";
import OwnerDashboard from "./components/OwnerDashboard";
import AdminDashboard from "./components/AdminDashboard";
import SupportChat from "./components/SupportChat";

// Types
import { User, Restaurant, MenuItem, Order, Inspection, Certificate, KitchenEvidence, Complaint, AuditRecord } from "./types";

interface CartItem {
  menuItem: MenuItem;
  quantity: number;
}

export default function App() {
  // General view states
  const [currentView, setCurrentView] = useState<"home" | "restaurant" | "order-tracking" | "owner" | "admin">("home");
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [toastType, setToastType] = useState<"success" | "warning" | "error">("success");

  // Toggle dark mode class on document element
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [isDarkMode]);

  // Auth & Roles
  const [usersList, setUsersList] = useState<User[]>([]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  // Data collections
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [filteredRestaurants, setFilteredRestaurants] = useState<Restaurant[]>([]);
  
  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCuisine, setSelectedCuisine] = useState("");
  const [selectedMinSafety, setSelectedMinSafety] = useState(0);
  const [sortBy, setSortBy] = useState("popularity");

  // Restaurant detail page data
  const [selectedRestaurantId, setSelectedRestaurantId] = useState<string | null>(null);
  const [restaurantDetail, setRestaurantDetail] = useState<{
    restaurant: Restaurant;
    menuItems: MenuItem[];
    inspections: Inspection[];
    certificates: Certificate[];
    kitchenEvidence: KitchenEvidence[];
    complaints: Complaint[];
    auditRecords: AuditRecord[];
  } | null>(null);

  // Cart state
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);

  // Order state
  const [activeOrder, setActiveOrder] = useState<Order | null>(null);

  // Toast Helper
  const showToast = (msg: string, type: "success" | "warning" | "error" = "success") => {
    setToastMessage(msg);
    setToastType(type);
    setTimeout(() => {
      setToastMessage("");
    }, 4000);
  };

  // 1. Initial Load
  const loadInitialData = async () => {
    try {
      // Fetch users
      const usersRes = await fetch("/api/users");
      const usersData = await usersRes.json();
      setUsersList(usersData.users || []);
      
      // Default login to our main user (Customer: Nivas N)
      const primaryUser = usersData.users.find((u: User) => u.email === "nivasn227@gmail.com") || usersData.users[0];
      setCurrentUser(primaryUser);

      // Fetch restaurants
      const restRes = await fetch("/api/restaurants");
      const restData = await restRes.json();
      setRestaurants(restData.restaurants || []);
      setFilteredRestaurants(restData.restaurants || []);
    } catch (err) {
      console.error("Failed to load initial server data:", err);
    }
  };

  useEffect(() => {
    loadInitialData();
  }, []);

  // 2. Fetch Restaurant Details
  const fetchRestaurantDetails = async (id: string) => {
    try {
      const res = await fetch(`/api/restaurants/${id}`);
      const data = await res.json();
      setRestaurantDetail(data);
      setSelectedRestaurantId(id);
      setCurrentView("restaurant");
    } catch (err) {
      console.error("Failed to fetch restaurant details:", err);
      showToast("Failed to load restaurant profile.", "error");
    }
  };

  // 3. Filters and searches effect
  useEffect(() => {
    let list = [...restaurants];

    // Search query
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (r) =>
          r.name.toLowerCase().includes(q) ||
          r.cuisine.some((c) => c.toLowerCase().includes(q))
      );
    }

    // Cuisine Filter
    if (selectedCuisine) {
      list = list.filter((r) => r.cuisine.includes(selectedCuisine));
    }

    // Safety Score Filter
    if (selectedMinSafety > 0) {
      list = list.filter((r) => r.safetyScore >= selectedMinSafety);
    }

    // Sorting
    if (sortBy === "safetyScore") {
      list.sort((a, b) => b.safetyScore - a.safetyScore);
    } else if (sortBy === "rating") {
      list.sort((a, b) => b.rating - a.rating);
    } else if (sortBy === "deliveryTime") {
      list.sort((a, b) => a.deliveryTime - b.deliveryTime);
    }

    setFilteredRestaurants(list);
  }, [searchQuery, selectedCuisine, selectedMinSafety, sortBy, restaurants]);

  // 4. Role Switching Orchestrator
  const handleSwitchUser = async (email: string) => {
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (data.user) {
        setCurrentUser(data.user);
        showToast(`Logged in as ${data.user.name} (${data.user.role})`, "success");

        // Automatically switch view matching their professional role dashboard
        if (data.user.role === "admin") {
          setCurrentView("admin");
        } else if (data.user.role === "owner") {
          setCurrentView("owner");
        } else {
          setCurrentView("home");
        }
      }
    } catch (err) {
      console.error("Role switch login failed:", err);
    }
  };

  // 5. Cart operations
  const handleAddToCart = (menuItem: MenuItem) => {
    if (currentUser?.role !== "customer") {
      showToast("Log in as Customer to add food to cart.", "warning");
      return;
    }

    // Guard to ensure customer only orders from ONE restaurant at a time!
    if (cartItems.length > 0 && cartItems[0].menuItem.restaurantId !== menuItem.restaurantId) {
      if (confirm("Clear previous cart items to order from this restaurant?")) {
        setCartItems([{ menuItem, quantity: 1 }]);
        showToast(`${menuItem.name} added to cart!`, "success");
      }
      return;
    }

    setCartItems((prev) => {
      const existing = prev.find((item) => item.menuItem.id === menuItem.id);
      if (existing) {
        return prev.map((item) =>
          item.menuItem.id === menuItem.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { menuItem, quantity: 1 }];
    });

    showToast(`${menuItem.name} added to cart!`, "success");
  };

  const handleUpdateCartQuantity = (menuItemId: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((item) =>
          item.menuItem.id === menuItemId
            ? { ...item, quantity: Math.max(0, item.quantity + delta) }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  // 6. Food Ordering Checkout Placing
  const handleCheckout = async (address: string) => {
    if (cartItems.length === 0 || !restaurantDetail) return;

    const formattedItems = cartItems.map((item) => ({
      menuItemId: item.menuItem.id,
      name: item.menuItem.name,
      quantity: item.quantity,
      price: item.menuItem.price,
    }));

    const totalAmount = cartItems.reduce(
      (sum, item) => sum + item.menuItem.price * item.quantity,
      0
    );

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerId: currentUser?.id,
          customerName: currentUser?.name,
          restaurantId: restaurantDetail.restaurant.id,
          items: formattedItems,
          totalAmount: totalAmount + 50, // subtotal + platform fee & packaging delivery
        }),
      });

      const data = await res.json();
      if (data.order) {
        setActiveOrder(data.order);
        setCartItems([]);
        setCartOpen(false);
        setCurrentView("order-tracking");
        showToast("Order placed successfully! Tracking live food prep...", "success");

        // Automatically start real-time updates loop monitoring status change alerts!
        const interval = setInterval(async () => {
          try {
            const trackRes = await fetch(`/api/orders/${data.order.id}`);
            const trackData = await trackRes.json();
            if (trackData.order) {
              setActiveOrder(trackData.order);
              if (trackData.order.status === "delivered") {
                showToast("Your food is served hot and clean! Enjoy!", "success");
                clearInterval(interval);
              } else {
                showToast(`Order Status Updated: ${trackData.order.status.toUpperCase()}`, "success");
              }
            }
          } catch (err) {
            clearInterval(interval);
          }
        }, 10000);
      }
    } catch (err) {
      console.error("Order placing error:", err);
      showToast("Failed to place order.", "error");
    }
  };

  // 7. Lodge Safety Complaint (triggers dynamic score recalculations!)
  const handleLodgeComplaint = async (complaintData: {
    category: string;
    description: string;
    severity: string;
  }) => {
    if (!selectedRestaurantId) return;

    try {
      const res = await fetch("/api/complaints", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          restaurantId: selectedRestaurantId,
          category: complaintData.category,
          description: complaintData.description,
          severity: complaintData.severity,
          customerId: currentUser?.id,
          customerName: currentUser?.name,
        }),
      });

      const data = await res.json();
      if (data.complaint) {
        showToast("Incident reported! AI threat analysis logged and score recalculation triggered.", "warning");
        // Reload restaurant metrics to see score drop!
        fetchRestaurantDetails(selectedRestaurantId);
        // Refresh master list
        const restRes = await fetch("/api/restaurants");
        const restData = await restRes.json();
        setRestaurants(restData.restaurants || []);
      }
    } catch (err) {
      console.error("Failed to log complaint:", err);
    }
  };

  // 8. Owner uploads evidence (checks duplicates, GPS integrity)
  const handleOwnerEvidenceUpload = async (image: string, uploadedBy: string) => {
    const ownerRestId = currentUser?.restaurantId;
    if (!ownerRestId) return;

    try {
      const res = await fetch("/api/evidence/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          restaurantId: ownerRestId,
          image,
          uploadedBy,
        }),
      });

      const data = await res.json();
      if (data.evidence) {
        if (data.fraudAlert) {
          showToast("WARNING: AI FRAUD ALERTS FLAGGED! Duplicate kitchen image detected.", "error");
        } else {
          showToast("Kitchen daily evidence verified fresh. Score updated.", "success");
        }
        // Refresh master list
        const restRes = await fetch("/api/restaurants");
        const restData = await restRes.json();
        setRestaurants(restData.restaurants || []);
      }
    } catch (err) {
      console.error("Failed to upload evidence:", err);
    }
  };

  // 9. Re-inspection Scheduled
  const handleOwnerRequestReinspection = async () => {
    const ownerRestId = currentUser?.restaurantId;
    if (!ownerRestId) return;

    try {
      const res = await fetch(`/api/restaurants/${ownerRestId}/reinspect`, {
        method: "POST",
      });
      const data = await res.json();
      showToast(data.message, "success");
      
      // Auto refresh local and main state in 15 seconds!
      setTimeout(async () => {
        const restRes = await fetch("/api/restaurants");
        const restData = await restRes.json();
        setRestaurants(restData.restaurants || []);
        showToast("FSSAI auditor sweep complete! Restaurant rating and index restored.", "success");
      }, 15000);
    } catch (err) {
      console.error("Reinspection failed:", err);
    }
  };

  const handleAdminTriggerAction = async (restaurantId: string, action: "suspend" | "restore") => {
    showToast(`Badge ${action === "suspend" ? "Suspended" : "Restored"} for ${restaurantId}.`, "warning");
    const restRes = await fetch("/api/restaurants");
    const restData = await restRes.json();
    setRestaurants(restData.restaurants || []);
  };

  const getSafetyFilterLabel = (score: number) => {
    switch (score) {
      case 90: return "Elite (90+)";
      case 75: return "Compliant (75+)";
      case 60: return "Satisfactory (60+)";
      default: return "All Safety Scores";
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 flex flex-col font-sans relative overflow-x-hidden selection:bg-teal-100/50 transition-colors duration-300">
      {/* Background Mesh Gradients */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-emerald-200/40 rounded-full blur-[100px] -z-10 pointer-events-none" />
      <div className="absolute bottom-[10%] right-[-10%] w-[50%] h-[50%] bg-blue-200/30 rounded-full blur-[100px] -z-10 pointer-events-none" />
      
      {/* Dynamic Toast Floating notifications */}
      {toastMessage && (
        <div className={`fixed bottom-5 right-5 z-50 p-4 rounded-xl shadow-lg border text-white font-semibold text-xs flex items-center gap-2 animate-slideUp ${
          toastType === "error" ? "bg-red-500 border-red-400" : toastType === "warning" ? "bg-amber-500 border-amber-400" : "bg-emerald-500 border-emerald-400"
        }`}>
          <BadgeAlert className="w-4 h-4 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header Orchestrator */}
      {currentUser && (
        <Header
          currentUser={currentUser}
          allUsers={usersList}
          onSwitchUser={handleSwitchUser}
          cartCount={cartItems.reduce((sum, item) => sum + item.quantity, 0)}
          onOpenCart={() => setCartOpen(true)}
          currentView={currentView}
          onSetView={setCurrentView}
          isDarkMode={isDarkMode}
          onToggleTheme={() => setIsDarkMode(!isDarkMode)}
        />
      )}

      {/* Primary views routing */}
      <main className="flex-1 pb-16">
        
        {/* VIEW 1: Home List View */}
        {currentView === "home" && (
          <div className="space-y-10">
            {/* Hero & Category slide header */}
            <Hero
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              selectedCuisine={selectedCuisine}
              onCuisineSelect={setSelectedCuisine}
            />

            {/* Filter controls row */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-100 pb-5">
                <div>
                  <h2 className="text-xl font-extrabold text-gray-900 tracking-tight flex items-center gap-2">
                    Verified Quality Diners
                  </h2>
                  <p className="text-xs text-gray-400 font-semibold mt-0.5">
                    Showing {filteredRestaurants.length} restaurants with active hygiene timelines.
                  </p>
                </div>

                {/* Filter and sorting widgets */}
                <div className="flex items-center gap-3 self-start sm:self-auto text-xs font-semibold text-gray-600">
                  
                  {/* Safety Score selector filter */}
                  <div className="relative">
                    <select
                      value={selectedMinSafety}
                      onChange={(e) => setSelectedMinSafety(Number(e.target.value))}
                      className="bg-white border border-gray-200 py-2.5 pl-3 pr-8 rounded-xl focus:outline-none focus:border-emerald-500 text-gray-700 cursor-pointer"
                    >
                      <option value={0}>All Safety Indexes</option>
                      <option value={90}>Elite 90+ Hygiene</option>
                      <option value={75}>Compliant 75+</option>
                      <option value={60}>Warning 60+</option>
                    </select>
                  </div>

                  {/* Sort By selector */}
                  <div className="relative">
                    <select
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value)}
                      className="bg-white border border-gray-200 py-2.5 pl-3 pr-8 rounded-xl focus:outline-none focus:border-emerald-500 text-gray-700 cursor-pointer"
                    >
                      <option value="popularity">Popularity</option>
                      <option value="safetyScore">Safety Score</option>
                      <option value="rating">Ratings</option>
                      <option value="deliveryTime">Delivery Speed</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Grid lists of Restaurants */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mt-6">
                {filteredRestaurants.map((rest) => (
                  <RestaurantCard
                    key={rest.id}
                    restaurant={rest}
                    onClick={() => fetchRestaurantDetails(rest.id)}
                  />
                ))}

                {filteredRestaurants.length === 0 && (
                  <div className="col-span-full py-20 text-center text-gray-400">
                    <Search className="w-12 h-12 mx-auto text-gray-300 mb-3" />
                    <p className="text-sm font-semibold">No food safety matches found.</p>
                    <p className="text-xs text-gray-400 mt-1">Try resetting your search query or safety filters.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* VIEW 2: Restaurant Detail and Menu catalog */}
        {currentView === "restaurant" && restaurantDetail && (
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fadeIn">
            
            {/* Back to Home tab */}
            <button
              onClick={() => setCurrentView("home")}
              className="inline-flex items-center gap-1.5 text-gray-500 hover:text-emerald-500 text-xs font-bold transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Listings</span>
            </button>

            {/* Restaurant Cover Info card */}
            <div className="relative h-64 rounded-3xl overflow-hidden bg-gray-200 border border-gray-100 shadow-sm">
              <img
                src={restaurantDetail.restaurant.coverImage}
                alt={restaurantDetail.restaurant.name}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />

              <div className="absolute bottom-6 left-6 text-white max-w-xl">
                <div className="flex items-center gap-2 mb-2">
                  <span className="bg-amber-400 text-slate-900 text-xs font-black px-2 py-0.5 rounded-md flex items-center gap-0.5 shadow-sm">
                    ★ {restaurantDetail.restaurant.rating}
                  </span>
                  <span className="text-gray-300">•</span>
                  <span className="text-xs font-bold text-gray-100">{restaurantDetail.restaurant.cuisine.join(", ")}</span>
                </div>

                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">{restaurantDetail.restaurant.name}</h1>
                <p className="text-xs text-gray-300 mt-1 leading-normal">{restaurantDetail.restaurant.address}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              
              {/* Menu listings catalog Left */}
              <div className="lg:col-span-2 space-y-6">
                <div>
                  <h2 className="text-lg font-extrabold text-gray-900 tracking-tight uppercase">Menu Catalog</h2>
                  <p className="text-xs text-gray-400 mt-0.5">Explore curated dishes prepared in certified kitchens.</p>
                </div>

                <div className="space-y-4">
                  {restaurantDetail.menuItems.map((item) => (
                    <div
                      key={item.id}
                      className="bg-white border border-gray-100 rounded-2xl p-4 flex items-center justify-between gap-4 shadow-xs"
                    >
                      <div className="flex items-center gap-4">
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-16 h-16 rounded-xl object-cover shrink-0"
                        />
                        <div>
                          <div className="flex items-center gap-2">
                            <span className={`w-2.5 h-2.5 rounded-full ${item.isVeg ? "bg-emerald-500" : "bg-red-500"}`} />
                            <h4 className="text-xs font-bold text-gray-900">{item.name}</h4>
                          </div>
                          <p className="text-[10px] text-gray-400 leading-normal mt-1 line-clamp-2 pr-4">{item.description}</p>
                          <span className="block text-xs font-extrabold text-emerald-500 mt-1">₹{item.price}</span>
                        </div>
                      </div>

                      <button
                        onClick={() => handleAddToCart(item)}
                        className="bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-extrabold text-xs px-4 py-2.5 rounded-xl border border-emerald-100 cursor-pointer shrink-0"
                      >
                        Add to Cart
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Similar Restaurants Right */}
              <div className="space-y-6">
                <div>
                  <h3 className="text-sm font-bold uppercase tracking-wider text-gray-400 font-mono">
                    Similar Safe Restaurants
                  </h3>
                  <p className="text-xs text-gray-500 mt-0.5">Other diners in this area matching your profile.</p>
                </div>

                <div className="space-y-4">
                  {restaurants
                    .filter((r) => r.id !== selectedRestaurantId && r.safetyScore >= 80)
                    .slice(0, 3)
                    .map((r) => (
                      <div
                        key={r.id}
                        onClick={() => fetchRestaurantDetails(r.id)}
                        className="bg-white border border-gray-100 p-3.5 rounded-xl flex items-center justify-between cursor-pointer hover:border-emerald-300 transition"
                      >
                        <div>
                          <h4 className="text-xs font-bold text-gray-900">{r.name}</h4>
                          <span className="text-[10px] text-gray-400 block mt-0.5">{r.cuisine.slice(0, 2).join(", ")}</span>
                        </div>

                        <div className="bg-emerald-50 text-emerald-700 px-2.5 py-1.5 rounded-lg text-xs font-black">
                          {r.safetyScore}
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            </div>

            {/* Verification Safety Panel displayed in detail view */}
            <SafetyPanel
              restaurant={restaurantDetail.restaurant}
              inspections={restaurantDetail.inspections}
              certificates={restaurantDetail.certificates}
              evidence={restaurantDetail.kitchenEvidence}
              complaints={restaurantDetail.complaints}
              audits={restaurantDetail.auditRecords}
              onSubmitComplaint={handleLodgeComplaint}
              onVerifyCertificate={(cert) => {}}
            />
          </div>
        )}

        {/* VIEW 3: Live Order Tracking timelines */}
        {currentView === "order-tracking" && activeOrder && (
          <OrderTracker 
            order={activeOrder} 
            onClose={() => setCurrentView("home")} 
            customerId={currentUser ? currentUser.id : "usr_anonymous"}
            customerName={currentUser ? currentUser.name : "Anonymous Customer"}
          />
        )}

        {/* VIEW 4: Restaurant Owner Portal */}
        {currentView === "owner" && currentUser && (
          <>
            {currentUser.role === "owner" ? (
              <OwnerDashboard
                restaurantId={currentUser.restaurantId || ""}
                onUploadEvidence={handleOwnerEvidenceUpload}
                onVerifyFssai={() => {}}
                onRequestReinspection={handleOwnerRequestReinspection}
                complaints={[]}
                evidence={[]}
              />
            ) : (
              <div className="max-w-md mx-auto py-20 text-center space-y-4">
                <BadgeAlert className="w-12 h-12 text-amber-500 mx-auto" />
                <h3 className="text-base font-bold text-gray-900 uppercase">Owner Access Restricted</h3>
                <p className="text-xs text-gray-500 leading-relaxed">
                  You are currently logged in as {currentUser.name} ({currentUser.role}). Use the role selector in the top menu bar to switch to a **Restaurant Owner** profile to access your dashboard.
                </p>
              </div>
            )}
          </>
        )}

        {/* VIEW 5: Administration Panel */}
        {currentView === "admin" && currentUser && (
          <>
            {currentUser.role === "admin" ? (
              <AdminDashboard onTriggerAction={handleAdminTriggerAction} complaints={[]} />
            ) : (
              <div className="max-w-md mx-auto py-20 text-center space-y-4">
                <BadgeAlert className="w-12 h-12 text-amber-500 mx-auto" />
                <h3 className="text-base font-bold text-gray-900 uppercase">Inspector Access Restricted</h3>
                <p className="text-xs text-gray-500 leading-relaxed">
                  You are currently logged in as {currentUser.name} ({currentUser.role}). Use the role selector in the top menu bar to switch to the **Government Inspector** profile to access administrative audits.
                </p>
              </div>
            )}
          </>
        )}

      </main>

      {/* Cart Modal drawer */}
      {restaurantDetail && (
        <CartModal
          isOpen={cartOpen}
          onClose={() => setCartOpen(false)}
          cartItems={cartItems}
          restaurant={restaurantDetail.restaurant}
          onUpdateQuantity={handleUpdateCartQuantity}
          onCheckout={handleCheckout}
        />
      )}

      {/* Global AI Safety Support Chat */}
      {currentUser && (
        <SupportChat currentUser={currentUser} />
      )}
    </div>
  );
}
