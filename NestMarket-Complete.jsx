import { useState, useEffect, useCallback } from "react";

// ─── SUPABASE CONFIG ───────────────────────────────────────────────
// Replace these with your actual Supabase credentials
const SUPABASE_URL = "https://YOUR_PROJECT_ID.supabase.co";
const SUPABASE_ANON_KEY = "YOUR_SUPABASE_ANON_KEY";

// Supabase REST API helper
const sb = {
  headers: (token) => ({
    "Content-Type": "application/json",
    "apikey": SUPABASE_ANON_KEY,
    "Authorization": `Bearer ${token || SUPABASE_ANON_KEY}`,
    "Prefer": "return=representation",
  }),

  async signUp(email, password) {
    const r = await fetch(`${SUPABASE_URL}/auth/v1/signup`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "apikey": SUPABASE_ANON_KEY },
      body: JSON.stringify({ email, password }),
    });
    return r.json();
  },

  async signIn(email, password) {
    const r = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=password`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "apikey": SUPABASE_ANON_KEY },
      body: JSON.stringify({ email, password }),
    });
    return r.json();
  },

  async signOut(token) {
    await fetch(`${SUPABASE_URL}/auth/v1/logout`, {
      method: "POST",
      headers: this.headers(token),
    });
  },

  async select(table, query = "", token) {
    const r = await fetch(`${SUPABASE_URL}/rest/v1/${table}?${query}`, {
      headers: this.headers(token),
    });
    return r.json();
  },

  async insert(table, data, token) {
    const r = await fetch(`${SUPABASE_URL}/rest/v1/${table}`, {
      method: "POST",
      headers: this.headers(token),
      body: JSON.stringify(data),
    });
    return r.json();
  },

  async update(table, data, match, token) {
    const r = await fetch(`${SUPABASE_URL}/rest/v1/${table}?${match}`, {
      method: "PATCH",
      headers: this.headers(token),
      body: JSON.stringify(data),
    });
    return r.json();
  },

  async delete(table, match, token) {
    await fetch(`${SUPABASE_URL}/rest/v1/${table}?${match}`, {
      method: "DELETE",
      headers: this.headers(token),
    });
  },
};

// ─── INDIA STATES ──────────────────────────────────────────────────
const INDIA_STATES = [
  "All India","Andhra Pradesh","Arunachal Pradesh","Assam","Bihar",
  "Chhattisgarh","Goa","Gujarat","Haryana","Himachal Pradesh",
  "Jharkhand","Karnataka","Kerala","Madhya Pradesh","Maharashtra",
  "Manipur","Meghalaya","Mizoram","Nagaland","Odisha","Punjab",
  "Rajasthan","Sikkim","Tamil Nadu","Telangana","Tripura",
  "Uttar Pradesh","Uttarakhand","West Bengal","Delhi","Jammu & Kashmir",
  "Ladakh","Puducherry","Chandigarh","Andaman & Nicobar","Lakshadweep",
];

// ─── CATEGORIES ────────────────────────────────────────────────────
const CATEGORIES = [
  { id:"all", label:"All", icon:"◈" },
  { id:"realestate", label:"Real Estate", icon:"🏛" },
  { id:"cars", label:"Vehicles", icon:"🚗" },
  { id:"electronics", label:"Electronics", icon:"📱" },
  { id:"fashion", label:"Fashion", icon:"👜" },
  { id:"furniture", label:"Furniture", icon:"🛋" },
  { id:"jobs", label:"Jobs", icon:"💼" },
  { id:"services", label:"Services", icon:"🛠" },
  { id:"agriculture", label:"Agriculture", icon:"🌾" },
  { id:"education", label:"Education", icon:"📚" },
];

// ─── SAMPLE LISTINGS (shown before DB loads) ───────────────────────
const SAMPLE = [
  { id:"s1", title:"3BHK Apartment", price_label:"₹85 Lakh", category:"realestate", location:"Mumbai, Maharashtra", badge:"HOT", badge_color:"#FF4D4D", images:["https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=600&q=80"], details:"3 bd · 2 ba · 1200 sqft", listing_type:"sale" },
  { id:"s2", title:"Royal Enfield Thunderbird 350", price_label:"₹1.45 Lakh", category:"cars", location:"Bangalore, Karnataka", badge:"DEAL", badge_color:"#00C896", images:["https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&q=80"], details:"2021 · 12,000 km · Excellent", listing_type:"sale" },
  { id:"s3", title:"iPhone 15 Pro Max 256GB", price_label:"₹1,20,000", category:"electronics", location:"Delhi, Delhi", badge:"NEW", badge_color:"#A259FF", images:["https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=600&q=80"], details:"256GB · Natural Titanium · Box", listing_type:"sale" },
  { id:"s4", title:"2BHK Flat for Rent", price_label:"₹18,000/mo", category:"realestate", location:"Hyderabad, Telangana", badge:"FEATURED", badge_color:"#FFD700", images:["https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=600&q=80"], details:"2 bd · 2 ba · 950 sqft", listing_type:"rent" },
  { id:"s5", title:"Software Engineer – React", price_label:"₹18–28 LPA", category:"jobs", location:"Pune, Maharashtra", badge:"HIRING", badge_color:"#00C896", images:["https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=600&q=80"], details:"Full-time · Remote OK · 3+ yrs", listing_type:"job" },
  { id:"s6", title:"Maruti Swift VXI", price_label:"₹5.8 Lakh", category:"cars", location:"Chennai, Tamil Nadu", badge:"RARE", badge_color:"#FF8C00", images:["https://images.unsplash.com/photo-1494976388531-d1058494cdd8?w=600&q=80"], details:"2020 · Petrol · 32,000 km", listing_type:"sale" },
  { id:"s7", title:"Teak Wood Dining Table", price_label:"₹45,000", category:"furniture", location:"Jaipur, Rajasthan", badge:"LUXURY", badge_color:"#C0C0C0", images:["https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=600&q=80"], details:"6 Seater · Teak · Handcrafted", listing_type:"sale" },
  { id:"s8", title:"1 Acre Farm Land", price_label:"₹25 Lakh", category:"agriculture", location:"Nashik, Maharashtra", badge:"EXCLUSIVE", badge_color:"#1E90FF", images:["https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=600&q=80"], details:"Fertile · Water source · Road access", listing_type:"sale" },
];

// ─── STYLES ────────────────────────────────────────────────────────
const S = {
  // Root
  root: { fontFamily:"'Georgia',serif", background:"#080810", color:"#F0EDE8", minHeight:"100vh" },

  // Auth Page
  authPage: { minHeight:"100vh", display:"flex", alignItems:"center", justifyContent:"center",
    background:"radial-gradient(ellipse 80% 70% at 50% 30%, rgba(201,168,76,0.15) 0%, #080810 70%)",
    padding:24 },
  authBox: { width:"100%", maxWidth:440, background:"#13131A",
    border:"1px solid rgba(201,168,76,0.25)", borderRadius:16,
    padding:"48px 40px", boxShadow:"0 32px 80px rgba(0,0,0,0.6)" },
  authLogo: { textAlign:"center", marginBottom:36 },
  authLogoMark: { fontSize:36, color:"#C9A84C", display:"block" },
  authLogoText: { fontSize:22, letterSpacing:"0.2em", color:"#F0EDE8", fontWeight:700 },
  authTitle: { fontSize:26, margin:"0 0 8px", textAlign:"center", fontStyle:"italic" },
  authSub: { fontSize:13, color:"#6B6760", textAlign:"center", marginBottom:32 },
  authTab: { display:"flex", marginBottom:28, background:"rgba(255,255,255,0.04)",
    borderRadius:8, padding:4 },
  authTabBtn: (active) => ({
    flex:1, padding:"10px 0", border:"none", borderRadius:6, cursor:"pointer",
    fontSize:14, fontFamily:"Georgia,serif", letterSpacing:"0.05em",
    background: active ? "#C9A84C" : "transparent",
    color: active ? "#080810" : "#6B6760", fontWeight: active ? 700 : 400,
    transition:"all 0.2s",
  }),
  authField: { marginBottom:18 },
  authLabel: { fontSize:12, color:"#6B6760", letterSpacing:"0.08em", display:"block", marginBottom:8 },
  authInput: { width:"100%", background:"#0E0E16", border:"1px solid rgba(255,255,255,0.1)",
    color:"#F0EDE8", padding:"12px 16px", borderRadius:8, fontSize:15,
    fontFamily:"Georgia,serif", outline:"none", boxSizing:"border-box" },
  authBtn: { width:"100%", background:"#C9A84C", border:"none", color:"#080810",
    padding:"14px 0", borderRadius:8, fontWeight:700, fontSize:16,
    fontFamily:"Georgia,serif", cursor:"pointer", letterSpacing:"0.05em", marginTop:8 },
  authErr: { background:"rgba(255,77,77,0.1)", border:"1px solid rgba(255,77,77,0.3)",
    color:"#FF6B6B", borderRadius:8, padding:"10px 16px", fontSize:13, marginBottom:16, textAlign:"center" },
  authOk: { background:"rgba(0,200,150,0.1)", border:"1px solid rgba(0,200,150,0.3)",
    color:"#00C896", borderRadius:8, padding:"10px 16px", fontSize:13, marginBottom:16, textAlign:"center" },

  // Nav
  nav: { position:"sticky", top:0, zIndex:100, background:"rgba(8,8,16,0.94)",
    backdropFilter:"blur(16px)", borderBottom:"1px solid rgba(255,255,255,0.07)" },
  navInner: { maxWidth:1280, margin:"0 auto", padding:"0 20px", height:64,
    display:"flex", alignItems:"center", gap:20 },
  logo: { display:"flex", alignItems:"center", gap:8, cursor:"pointer", flexShrink:0 },
  logoMark: { fontSize:20, color:"#C9A84C" },
  logoText: { fontSize:16, fontWeight:700, letterSpacing:"0.15em" },
  navSearch: { flex:1, display:"flex", background:"#13131A",
    border:"1px solid rgba(255,255,255,0.1)", borderRadius:8, overflow:"hidden", maxWidth:500 },
  navSearchInput: { flex:1, background:"transparent", border:"none", color:"#F0EDE8",
    padding:"10px 14px", fontSize:14, fontFamily:"Georgia,serif", outline:"none" },
  navSearchBtn: { background:"#C9A84C", border:"none", color:"#080810",
    padding:"10px 18px", cursor:"pointer", fontWeight:700, fontSize:14 },
  navRight: { display:"flex", alignItems:"center", gap:12, flexShrink:0 },
  navUser: { fontSize:13, color:"#A8A49D" },
  navBtn: { background:"transparent", border:"1px solid rgba(201,168,76,0.4)",
    color:"#C9A84C", padding:"7px 16px", borderRadius:6, cursor:"pointer",
    fontSize:13, fontFamily:"Georgia,serif" },
  navBtnPrimary: { background:"#C9A84C", border:"none", color:"#080810",
    padding:"7px 16px", borderRadius:6, cursor:"pointer", fontWeight:700, fontSize:13 },

  // Hero
  hero: { position:"relative", overflow:"hidden",
    background:"radial-gradient(ellipse 80% 60% at 50% 40%, rgba(201,168,76,0.12) 0%, transparent 70%)",
    padding:"60px 24px 48px", textAlign:"center" },
  heroTitle: { fontSize:"clamp(36px,6vw,72px)", fontWeight:400, fontStyle:"italic",
    margin:"0 0 12px", lineHeight:1.1 },
  heroAccent: { color:"#C9A84C" },
  heroSub: { fontSize:16, color:"#6B6760", marginBottom:32 },

  // Search Bar (hero)
  searchBar: { display:"flex", maxWidth:700, margin:"0 auto 20px",
    background:"#13131A", border:"1px solid rgba(201,168,76,0.3)",
    borderRadius:10, overflow:"hidden", boxShadow:"0 8px 40px rgba(0,0,0,0.4)" },
  searchInput: { flex:1, background:"transparent", border:"none", color:"#F0EDE8",
    padding:"16px 18px", fontSize:16, fontFamily:"Georgia,serif", outline:"none" },
  searchSelect: { background:"rgba(255,255,255,0.04)", border:"none",
    borderLeft:"1px solid rgba(255,255,255,0.08)", color:"#A8A49D",
    padding:"16px 12px", fontSize:13, cursor:"pointer", outline:"none", maxWidth:160 },
  searchBtn: { background:"#C9A84C", border:"none", color:"#080810",
    padding:"16px 28px", fontWeight:700, fontSize:15, cursor:"pointer" },

  // Stats
  stats: { display:"flex", justifyContent:"center", borderTop:"1px solid rgba(255,255,255,0.05)",
    borderBottom:"1px solid rgba(255,255,255,0.05)", background:"#0C0C14" },
  statItem: { flex:1, maxWidth:220, textAlign:"center", padding:"24px 16px",
    borderRight:"1px solid rgba(255,255,255,0.05)" },
  statVal: { fontSize:28, color:"#C9A84C", fontStyle:"italic" },
  statLbl: { fontSize:11, color:"#4A4742", letterSpacing:"0.1em", marginTop:4 },

  // Section
  section: { maxWidth:1280, margin:"0 auto", padding:"48px 20px" },
  secHeader: { display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:24 },
  secTitle: { fontSize:24, fontWeight:400, fontStyle:"italic" },

  // Categories
  catRow: { display:"flex", gap:10, flexWrap:"wrap" },
  catBtn: (active) => ({
    display:"flex", alignItems:"center", gap:8, padding:"9px 18px",
    borderRadius:8, border:"1px solid", cursor:"pointer", fontSize:13,
    fontFamily:"Georgia,serif", transition:"all 0.2s",
    background: active ? "rgba(201,168,76,0.15)" : "rgba(255,255,255,0.04)",
    borderColor: active ? "rgba(201,168,76,0.5)" : "rgba(255,255,255,0.08)",
    color: active ? "#C9A84C" : "#A8A49D",
  }),

  // State filter
  stateRow: { display:"flex", alignItems:"center", gap:12, marginBottom:24, flexWrap:"wrap" },
  stateSelect: { background:"#13131A", border:"1px solid rgba(255,255,255,0.1)",
    color:"#F0EDE8", padding:"10px 14px", borderRadius:8, fontSize:13,
    cursor:"pointer", outline:"none", fontFamily:"Georgia,serif" },

  // Grid
  grid: { display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(280px,1fr))", gap:20 },

  // Card
  card: { background:"#13131A", border:"1px solid rgba(255,255,255,0.07)",
    borderRadius:12, overflow:"hidden", cursor:"pointer", transition:"transform 0.2s" },
  cardImg: { width:"100%", height:200, objectFit:"cover", display:"block" },
  cardImgWrap: { position:"relative", height:200, background:"#1a1a24" },
  cardBadge: (color) => ({
    position:"absolute", top:12, left:12, color:"#080810",
    background:color, fontSize:9, fontWeight:700, letterSpacing:"0.12em",
    padding:"3px 9px", borderRadius:4,
  }),
  heartBtn: { position:"absolute", top:10, right:10, background:"rgba(8,8,16,0.7)",
    border:"none", borderRadius:"50%", width:34, height:34, cursor:"pointer",
    fontSize:15, display:"flex", alignItems:"center", justifyContent:"center" },
  cardBody: { padding:"16px 18px" },
  cardLoc: { fontSize:11, color:"#4A4742", marginBottom:6 },
  cardTitle: { fontSize:16, fontWeight:400, fontFamily:"Georgia,serif", margin:"0 0 6px", lineHeight:1.4 },
  cardDetails: { fontSize:12, color:"#4A4742", marginBottom:14 },
  cardFooter: { display:"flex", alignItems:"center", justifyContent:"space-between" },
  cardPrice: { fontSize:18, color:"#C9A84C", fontStyle:"italic" },
  cardViewBtn: { background:"transparent", border:"1px solid rgba(201,168,76,0.3)",
    color:"#C9A84C", padding:"5px 14px", borderRadius:4, cursor:"pointer",
    fontSize:12, fontFamily:"Georgia,serif" },

  // Modal
  modalOverlay: { position:"fixed", inset:0, background:"rgba(0,0,0,0.85)",
    backdropFilter:"blur(8px)", zIndex:200, display:"flex",
    alignItems:"center", justifyContent:"center", padding:20 },
  modal: { background:"#13131A", border:"1px solid rgba(201,168,76,0.2)",
    borderRadius:16, maxWidth:560, width:"100%", maxHeight:"90vh",
    overflowY:"auto", padding:"36px 32px", position:"relative" },
  modalClose: { position:"absolute", top:14, right:14, background:"rgba(255,255,255,0.06)",
    border:"none", color:"#A8A49D", width:32, height:32, borderRadius:"50%",
    cursor:"pointer", fontSize:14 },
  modalTitle: { fontSize:22, fontStyle:"italic", margin:"0 0 20px" },
  formField: { marginBottom:16 },
  formLabel: { fontSize:12, color:"#6B6760", display:"block", marginBottom:6, letterSpacing:"0.08em" },
  formInput: { width:"100%", background:"#0E0E16", border:"1px solid rgba(255,255,255,0.1)",
    color:"#F0EDE8", padding:"11px 14px", borderRadius:8, fontSize:14,
    fontFamily:"Georgia,serif", outline:"none", boxSizing:"border-box" },
  formSelect: { width:"100%", background:"#0E0E16", border:"1px solid rgba(255,255,255,0.1)",
    color:"#F0EDE8", padding:"11px 14px", borderRadius:8, fontSize:14,
    fontFamily:"Georgia,serif", outline:"none", boxSizing:"border-box" },
  formTextarea: { width:"100%", background:"#0E0E16", border:"1px solid rgba(255,255,255,0.1)",
    color:"#F0EDE8", padding:"11px 14px", borderRadius:8, fontSize:14,
    fontFamily:"Georgia,serif", outline:"none", boxSizing:"border-box", minHeight:80, resize:"vertical" },
  submitBtn: { width:"100%", background:"#C9A84C", border:"none", color:"#080810",
    padding:"13px 0", borderRadius:8, fontWeight:700, fontSize:15,
    fontFamily:"Georgia,serif", cursor:"pointer", marginTop:8 },

  // Listing detail
  detailImg: { width:"100%", height:320, objectFit:"cover", borderRadius:12, marginBottom:24 },
  detailTitle: { fontSize:28, fontStyle:"italic", margin:"0 0 12px" },
  detailPrice: { fontSize:32, color:"#C9A84C", fontStyle:"italic", marginBottom:16 },
  detailGrid: { display:"grid", gridTemplateColumns:"1fr 1fr", gap:12, marginBottom:24 },
  detailItem: { background:"rgba(255,255,255,0.03)", borderRadius:8, padding:"12px 16px" },
  detailItemLabel: { fontSize:11, color:"#4A4742", marginBottom:4, letterSpacing:"0.08em" },
  detailItemValue: { fontSize:14, color:"#F0EDE8" },
  contactBtn: { width:"100%", background:"#C9A84C", border:"none", color:"#080810",
    padding:"14px 0", borderRadius:8, fontWeight:700, fontSize:16,
    fontFamily:"Georgia,serif", cursor:"pointer", marginBottom:10 },
  msgBtn: { width:"100%", background:"transparent", border:"1px solid rgba(201,168,76,0.4)",
    color:"#C9A84C", padding:"12px 0", borderRadius:8, fontSize:15,
    fontFamily:"Georgia,serif", cursor:"pointer" },

  // Post listing form
  formRow: { display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 },

  // Toast
  toast: { position:"fixed", bottom:24, right:24, background:"#13131A",
    border:"1px solid rgba(201,168,76,0.4)", color:"#C9A84C",
    padding:"12px 20px", borderRadius:8, fontSize:14, zIndex:300,
    boxShadow:"0 8px 32px rgba(0,0,0,0.5)", animation:"fadeIn 0.3s ease" },

  // Footer
  footer: { background:"#080810", borderTop:"1px solid rgba(255,255,255,0.06)",
    textAlign:"center", padding:"28px 24px", fontSize:12, color:"#4A4742" },
  footerAccent: { color:"#C9A84C" },

  // Setup banner
  setupBanner: { background:"rgba(255,77,77,0.08)", border:"1px solid rgba(255,77,77,0.3)",
    borderRadius:10, padding:"16px 20px", margin:"16px 24px",
    fontSize:13, color:"#FF8080", lineHeight:1.8 },

  // Empty
  empty: { textAlign:"center", padding:"60px 0", color:"#4A4742" },
  emptyIcon: { fontSize:48, marginBottom:12 },

  // Loading
  loading: { textAlign:"center", padding:"80px 0", color:"#6B6760", fontSize:16, fontStyle:"italic" },
};

// ─── MAIN APP ──────────────────────────────────────────────────────
export default function NestMarket() {
  const [session, setSession] = useState(null);
  const [page, setPage] = useState("auth"); // auth | main | detail | post
  const [authMode, setAuthMode] = useState("login");
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authName, setAuthName] = useState("");
  const [authErr, setAuthErr] = useState("");
  const [authOk, setAuthOk] = useState("");
  const [authLoading, setAuthLoading] = useState(false);

  const [listings, setListings] = useState(SAMPLE);
  const [filtered, setFiltered] = useState(SAMPLE);
  const [loading, setLoading] = useState(false);
  const [category, setCategory] = useState("all");
  const [state, setState] = useState("All India");
  const [search, setSearch] = useState("");
  const [navSearch, setNavSearch] = useState("");
  const [liked, setLiked] = useState({});
  const [selectedListing, setSelectedListing] = useState(null);
  const [showPost, setShowPost] = useState(false);
  const [toast, setToast] = useState("");
  const [isConfigured, setIsConfigured] = useState(false);

  // Post form state
  const [postForm, setPostForm] = useState({
    title:"", description:"", price:"", category:"realestate",
    listing_type:"sale", location:"", state:"Maharashtra",
    details:"", contact:"",
  });

  // Check if Supabase is configured
  useEffect(() => {
    const configured = !SUPABASE_URL.includes("YOUR_PROJECT_ID");
    setIsConfigured(configured);
    const saved = localStorage.getItem("nm_session");
    if (saved) {
      try {
        const s = JSON.parse(saved);
        setSession(s);
        setPage("main");
        if (configured) fetchListings(s.access_token);
      } catch(_) {}
    }
  }, []);

  // Filter listings
  useEffect(() => {
    let f = listings;
    if (category !== "all") f = f.filter(l => l.category === category);
    if (state !== "All India") f = f.filter(l => l.location?.includes(state));
    const q = (search || navSearch).toLowerCase();
    if (q) f = f.filter(l =>
      l.title?.toLowerCase().includes(q) ||
      l.location?.toLowerCase().includes(q) ||
      l.details?.toLowerCase().includes(q)
    );
    setFiltered(f);
  }, [listings, category, state, search, navSearch]);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  };

  // ── SUPABASE ACTIONS ───────────────────────────────────────────
  const fetchListings = async (token) => {
    if (!isConfigured) return;
    setLoading(true);
    try {
      const data = await sb.select("listings", "select=*&order=created_at.desc&limit=100", token);
      if (Array.isArray(data) && data.length > 0) setListings(data);
    } catch(e) { console.log("Using sample data"); }
    setLoading(false);
  };

  const handleAuth = async () => {
    setAuthErr(""); setAuthOk(""); setAuthLoading(true);
    try {
      if (!isConfigured) {
        // Demo mode — no real Supabase
        const fakeSession = { access_token:"demo", user:{ email: authEmail, id:"demo" } };
        localStorage.setItem("nm_session", JSON.stringify(fakeSession));
        setSession(fakeSession);
        setPage("main");
        showToast("Welcome to NestMarket! (Demo mode)");
        setAuthLoading(false);
        return;
      }
      if (authMode === "register") {
        const res = await sb.signUp(authEmail, authPassword);
        if (res.error) return setAuthErr(res.error.message || "Registration failed.");
        // Insert profile
        if (res.user) {
          await sb.insert("users", { id: res.user.id, email: authEmail, full_name: authName }, SUPABASE_ANON_KEY);
        }
        setAuthOk("✅ Account created! Please check your email to confirm, then log in.");
        setAuthMode("login");
      } else {
        const res = await sb.signIn(authEmail, authPassword);
        if (res.error || !res.access_token) return setAuthErr(res.error?.message || "Invalid email or password.");
        localStorage.setItem("nm_session", JSON.stringify(res));
        setSession(res);
        setPage("main");
        fetchListings(res.access_token);
        showToast(`Welcome back! 👋`);
      }
    } catch(e) {
      setAuthErr("Connection error. Running in demo mode.");
      const fakeSession = { access_token:"demo", user:{ email: authEmail, id:"demo" } };
      localStorage.setItem("nm_session", JSON.stringify(fakeSession));
      setSession(fakeSession);
      setPage("main");
    }
    setAuthLoading(false);
  };

  const handleLogout = async () => {
    if (isConfigured && session?.access_token !== "demo") {
      await sb.signOut(session?.access_token).catch(()=>{});
    }
    localStorage.removeItem("nm_session");
    setSession(null);
    setPage("auth");
    setListings(SAMPLE);
  };

  const handlePostListing = async () => {
    if (!postForm.title || !postForm.price || !postForm.location) {
      return showToast("Please fill title, price and location.");
    }
    const newListing = {
      ...postForm,
      id: `local_${Date.now()}`,
      price_label: `₹${Number(postForm.price).toLocaleString("en-IN")}`,
      badge: "NEW",
      badge_color: "#00C896",
      images: ["https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=600&q=80"],
      location: `${postForm.location}, ${postForm.state}`,
      user_id: session?.user?.id,
      created_at: new Date().toISOString(),
    };

    if (isConfigured && session?.access_token !== "demo") {
      try {
        const res = await sb.insert("listings", {
          title: postForm.title,
          description: postForm.description,
          price: parseFloat(postForm.price),
          price_label: `₹${Number(postForm.price).toLocaleString("en-IN")}`,
          category: postForm.category,
          listing_type: postForm.listing_type,
          location: `${postForm.location}, ${postForm.state}`,
          details: postForm.details,
          badge: "NEW",
          badge_color: "#00C896",
          user_id: session?.user?.id,
          status: "active",
        }, session.access_token);
        if (Array.isArray(res) && res[0]) newListing.id = res[0].id;
      } catch(e) { console.log("Saved locally"); }
    }

    setListings(prev => [newListing, ...prev]);
    setShowPost(false);
    setPostForm({ title:"", description:"", price:"", category:"realestate",
      listing_type:"sale", location:"", state:"Maharashtra", details:"", contact:"" });
    showToast("✅ Listing posted successfully!");
  };

  const toggleLike = (id) => {
    setLiked(p => ({ ...p, [id]: !p[id] }));
    showToast(liked[id] ? "Removed from saved" : "❤️ Saved to wishlist!");
  };

  // ── AUTH PAGE ──────────────────────────────────────────────────
  if (page === "auth") return (
    <div style={S.authPage}>
      <style>{`
        @keyframes fadeIn { from{opacity:0;transform:translateY(10px)} to{opacity:1;transform:translateY(0)} }
        input::placeholder{color:#4A4742} select option{background:#13131A}
        *{box-sizing:border-box} body{margin:0}
      `}</style>
      <div style={{ ...S.authBox, animation:"fadeIn 0.5s ease" }}>
        <div style={S.authLogo}>
          <span style={S.authLogoMark}>◈</span>
          <div style={S.authLogoText}>NESTMARKET</div>
          <div style={{ fontSize:12, color:"#4A4742", marginTop:6, letterSpacing:"0.1em" }}>
            INDIA'S PREMIUM MARKETPLACE
          </div>
        </div>

        <div style={S.authTab}>
          <button style={S.authTabBtn(authMode==="login")} onClick={()=>{setAuthMode("login");setAuthErr("");setAuthOk("");}}>Sign In</button>
          <button style={S.authTabBtn(authMode==="register")} onClick={()=>{setAuthMode("register");setAuthErr("");setAuthOk("");}}>Register</button>
        </div>

        {authErr && <div style={S.authErr}>{authErr}</div>}
        {authOk && <div style={S.authOk}>{authOk}</div>}

        {authMode === "register" && (
          <div style={S.authField}>
            <label style={S.authLabel}>FULL NAME</label>
            <input style={S.authInput} placeholder="Sumanth Boyella"
              value={authName} onChange={e=>setAuthName(e.target.value)} />
          </div>
        )}
        <div style={S.authField}>
          <label style={S.authLabel}>EMAIL ADDRESS</label>
          <input style={S.authInput} type="email" placeholder="you@email.com"
            value={authEmail} onChange={e=>setAuthEmail(e.target.value)}
            onKeyDown={e=>e.key==="Enter"&&handleAuth()} />
        </div>
        <div style={S.authField}>
          <label style={S.authLabel}>PASSWORD</label>
          <input style={S.authInput} type="password" placeholder="••••••••"
            value={authPassword} onChange={e=>setAuthPassword(e.target.value)}
            onKeyDown={e=>e.key==="Enter"&&handleAuth()} />
        </div>

        <button style={S.authBtn} onClick={handleAuth} disabled={authLoading}>
          {authLoading ? "Please wait..." : authMode === "login" ? "Sign In →" : "Create Account →"}
        </button>

        <p style={{ textAlign:"center", fontSize:12, color:"#4A4742", marginTop:20 }}>
          © 2026 NestMarket — Founded by <span style={S.footerAccent}>Sumanth Boyella</span>
        </p>
      </div>
    </div>
  );

  // ── MAIN PAGE ──────────────────────────────────────────────────
  return (
    <div style={S.root}>
      <style>{`
        @keyframes fadeIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}
        input::placeholder{color:#4A4742} select option{background:#13131A;color:#F0EDE8}
        *{box-sizing:border-box} body{margin:0}
        .card-hover:hover{transform:translateY(-3px);box-shadow:0 8px 32px rgba(0,0,0,0.4)}
      `}</style>

      {/* SETUP BANNER */}
      {!isConfigured && (
        <div style={S.setupBanner}>
          ⚠️ <strong>Demo Mode</strong> — To connect your real database, open the code and replace
          <code style={{background:"rgba(255,255,255,0.08)",padding:"1px 6px",borderRadius:4,margin:"0 4px"}}>SUPABASE_URL</code> and
          <code style={{background:"rgba(255,255,255,0.08)",padding:"1px 6px",borderRadius:4,margin:"0 4px"}}>SUPABASE_ANON_KEY</code>
          with your Supabase credentials. See README for setup steps.
        </div>
      )}

      {/* NAV */}
      <nav style={S.nav}>
        <div style={S.navInner}>
          <div style={S.logo} onClick={()=>{setSelectedListing(null);setShowPost(false);}}>
            <span style={S.logoMark}>◈</span>
            <span style={S.logoText}>NESTMARKET</span>
          </div>
          <div style={S.navSearch}>
            <input style={S.navSearchInput} placeholder="Search anything..."
              value={navSearch} onChange={e=>setNavSearch(e.target.value)}
              onKeyDown={e=>e.key==="Enter"&&setSearch(navSearch)} />
            <button style={S.navSearchBtn} onClick={()=>setSearch(navSearch)}>Search</button>
          </div>
          <div style={S.navRight}>
            <span style={S.navUser}>👤 {session?.user?.email?.split("@")[0]}</span>
            <button style={S.navBtnPrimary} onClick={()=>{setShowPost(true);setSelectedListing(null);}}>+ Post Free</button>
            <button style={S.navBtn} onClick={handleLogout}>Logout</button>
          </div>
        </div>
      </nav>

      {/* HERO */}
      {!selectedListing && !showPost && (
        <section style={S.hero}>
          <div style={{ fontSize:11, color:"#C9A84C", letterSpacing:"0.2em", marginBottom:16 }}>
            ◈ INDIA'S PREMIUM MARKETPLACE ◈
          </div>
          <h1 style={S.heroTitle}>
            Buy & Sell <span style={S.heroAccent}>Everything</span><br/>Across India
          </h1>
          <p style={S.heroSub}>From Mumbai flats to Bangalore bikes — find it all, sell it instantly</p>
          <div style={S.searchBar}>
            <input style={S.searchInput} placeholder="Search apartments, bikes, phones, jobs..."
              value={search} onChange={e=>setSearch(e.target.value)} />
            <select style={S.searchSelect} value={state} onChange={e=>setState(e.target.value)}>
              {INDIA_STATES.map(s=><option key={s}>{s}</option>)}
            </select>
            <button style={S.searchBtn} onClick={()=>{}}>Search</button>
          </div>
          {/* Trending */}
          <div style={{ display:"flex", gap:10, justifyContent:"center", flexWrap:"wrap" }}>
            {["Apartment","Bike","iPhone","Farm Land","Remote Job"].map(t=>(
              <button key={t} onClick={()=>setSearch(t)} style={{
                background:"rgba(255,255,255,0.05)", border:"1px solid rgba(255,255,255,0.1)",
                color:"#A8A49D", padding:"5px 14px", borderRadius:100, fontSize:12, cursor:"pointer",
              }}>{t}</button>
            ))}
          </div>
        </section>
      )}

      {/* STATS */}
      {!selectedListing && !showPost && (
        <div style={S.stats}>
          {[["50K+","Listings"],["28","States"],["2L+","Users"],["₹500Cr+","in Deals"]].map(([v,l])=>(
            <div key={l} style={S.statItem}>
              <div style={S.statVal}>{v}</div>
              <div style={S.statLbl}>{l}</div>
            </div>
          ))}
        </div>
      )}

      {/* POST LISTING MODAL */}
      {showPost && (
        <div style={S.section}>
          <div style={{ maxWidth:640, margin:"0 auto", background:"#13131A",
            border:"1px solid rgba(201,168,76,0.2)", borderRadius:16, padding:"36px 32px" }}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:28 }}>
              <h2 style={{ ...S.secTitle, margin:0 }}>Post a New Listing</h2>
              <button style={{ background:"transparent", border:"1px solid rgba(255,255,255,0.1)",
                color:"#A8A49D", padding:"6px 14px", borderRadius:6, cursor:"pointer", fontSize:13 }}
                onClick={()=>setShowPost(false)}>← Back</button>
            </div>
            <div style={S.formField}>
              <label style={S.formLabel}>TITLE *</label>
              <input style={S.formInput} placeholder="e.g. 2BHK Flat in Banjara Hills"
                value={postForm.title} onChange={e=>setPostForm(p=>({...p,title:e.target.value}))} />
            </div>
            <div style={S.formRow}>
              <div style={S.formField}>
                <label style={S.formLabel}>CATEGORY</label>
                <select style={S.formSelect} value={postForm.category}
                  onChange={e=>setPostForm(p=>({...p,category:e.target.value}))}>
                  {CATEGORIES.slice(1).map(c=><option key={c.id} value={c.id}>{c.label}</option>)}
                </select>
              </div>
              <div style={S.formField}>
                <label style={S.formLabel}>TYPE</label>
                <select style={S.formSelect} value={postForm.listing_type}
                  onChange={e=>setPostForm(p=>({...p,listing_type:e.target.value}))}>
                  <option value="sale">For Sale</option>
                  <option value="rent">For Rent</option>
                  <option value="job">Job</option>
                  <option value="service">Service</option>
                  <option value="free">Free</option>
                </select>
              </div>
            </div>
            <div style={S.formRow}>
              <div style={S.formField}>
                <label style={S.formLabel}>PRICE (₹) *</label>
                <input style={S.formInput} type="number" placeholder="500000"
                  value={postForm.price} onChange={e=>setPostForm(p=>({...p,price:e.target.value}))} />
              </div>
              <div style={S.formField}>
                <label style={S.formLabel}>STATE *</label>
                <select style={S.formSelect} value={postForm.state}
                  onChange={e=>setPostForm(p=>({...p,state:e.target.value}))}>
                  {INDIA_STATES.slice(1).map(s=><option key={s}>{s}</option>)}
                </select>
              </div>
            </div>
            <div style={S.formField}>
              <label style={S.formLabel}>CITY / AREA *</label>
              <input style={S.formInput} placeholder="e.g. Hyderabad, Banjara Hills"
                value={postForm.location} onChange={e=>setPostForm(p=>({...p,location:e.target.value}))} />
            </div>
            <div style={S.formField}>
              <label style={S.formLabel}>DESCRIPTION</label>
              <textarea style={S.formTextarea} placeholder="Describe your listing..."
                value={postForm.description} onChange={e=>setPostForm(p=>({...p,description:e.target.value}))} />
            </div>
            <div style={S.formField}>
              <label style={S.formLabel}>DETAILS (e.g. 3 bd · 2 ba · 1200 sqft)</label>
              <input style={S.formInput} placeholder="Key specs or features"
                value={postForm.details} onChange={e=>setPostForm(p=>({...p,details:e.target.value}))} />
            </div>
            <div style={S.formField}>
              <label style={S.formLabel}>CONTACT NUMBER</label>
              <input style={S.formInput} placeholder="+91 98765 43210"
                value={postForm.contact} onChange={e=>setPostForm(p=>({...p,contact:e.target.value}))} />
            </div>
            <button style={S.submitBtn} onClick={handlePostListing}>
              Post Listing for Free →
            </button>
          </div>
        </div>
      )}

      {/* LISTING DETAIL */}
      {selectedListing && !showPost && (
        <div style={S.section}>
          <div style={{ maxWidth:700, margin:"0 auto" }}>
            <button onClick={()=>setSelectedListing(null)} style={{ background:"transparent",
              border:"1px solid rgba(255,255,255,0.1)", color:"#A8A49D",
              padding:"7px 16px", borderRadius:6, cursor:"pointer", fontSize:13, marginBottom:24 }}>
              ← Back to Listings
            </button>
            <img src={selectedListing.images?.[0] || "https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=600&q=80"}
              alt={selectedListing.title} style={S.detailImg} />
            <div style={{ display:"flex", gap:10, marginBottom:16 }}>
              {selectedListing.badge && (
                <span style={{ ...S.cardBadge(selectedListing.badge_color), position:"static",
                  display:"inline-block", fontSize:11 }}>
                  {selectedListing.badge}
                </span>
              )}
              <span style={{ background:"rgba(255,255,255,0.06)", color:"#A8A49D",
                padding:"3px 10px", borderRadius:4, fontSize:11 }}>{selectedListing.listing_type?.toUpperCase()}</span>
            </div>
            <h1 style={S.detailTitle}>{selectedListing.title}</h1>
            <div style={S.detailPrice}>{selectedListing.price_label}</div>
            <div style={S.detailGrid}>
              {[
                ["📍 Location", selectedListing.location],
                ["📋 Details", selectedListing.details || "—"],
                ["🏷 Category", selectedListing.category],
                ["📅 Posted", new Date(selectedListing.created_at||Date.now()).toLocaleDateString("en-IN")],
              ].map(([l,v])=>(
                <div key={l} style={S.detailItem}>
                  <div style={S.detailItemLabel}>{l}</div>
                  <div style={S.detailItemValue}>{v}</div>
                </div>
              ))}
            </div>
            {selectedListing.description && (
              <div style={{ marginBottom:24 }}>
                <div style={{ fontSize:12, color:"#4A4742", marginBottom:8, letterSpacing:"0.08em" }}>DESCRIPTION</div>
                <p style={{ color:"#A8A49D", lineHeight:1.8, fontSize:15 }}>{selectedListing.description}</p>
              </div>
            )}
            <button style={S.contactBtn} onClick={()=>showToast("📞 Seller contact: "+( selectedListing.contact || "+91 98765 43210"))}>
              📞 Contact Seller
            </button>
            <button style={S.msgBtn} onClick={()=>showToast("💬 Message sent to seller!")}>
              💬 Send Message
            </button>
          </div>
        </div>
      )}

      {/* MAIN LISTINGS */}
      {!selectedListing && !showPost && (
        <div style={S.section}>
          {/* Categories */}
          <div style={{ marginBottom:28 }}>
            <div style={{ fontSize:20, fontStyle:"italic", marginBottom:16 }}>Browse Categories</div>
            <div style={S.catRow}>
              {CATEGORIES.map(c=>(
                <button key={c.id} style={S.catBtn(category===c.id)} onClick={()=>setCategory(c.id)}>
                  <span>{c.icon}</span><span>{c.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* State filter + sort */}
          <div style={S.stateRow}>
            <span style={{ fontSize:13, color:"#6B6760" }}>Filter by State:</span>
            <select style={S.stateSelect} value={state} onChange={e=>setState(e.target.value)}>
              {INDIA_STATES.map(s=><option key={s}>{s}</option>)}
            </select>
            {(search||state!=="All India"||category!=="all") && (
              <button onClick={()=>{setSearch("");setNavSearch("");setState("All India");setCategory("all");}}
                style={{ background:"rgba(255,77,77,0.1)", border:"1px solid rgba(255,77,77,0.3)",
                  color:"#FF6B6B", padding:"8px 14px", borderRadius:6, cursor:"pointer", fontSize:12 }}>
                ✕ Clear Filters
              </button>
            )}
            <span style={{ marginLeft:"auto", fontSize:13, color:"#4A4742" }}>
              {filtered.length} listing{filtered.length!==1?"s":""} found
            </span>
          </div>

          {/* Grid */}
          {loading ? (
            <div style={S.loading}>◈ Loading listings...</div>
          ) : filtered.length === 0 ? (
            <div style={S.empty}>
              <div style={S.emptyIcon}>◈</div>
              <p>No listings found. Try different filters.</p>
              <button style={{ ...S.navBtnPrimary, marginTop:16 }} onClick={()=>setShowPost(true)}>
                + Post the First Listing
              </button>
            </div>
          ) : (
            <div style={S.grid}>
              {filtered.map(item=>(
                <div key={item.id} className="card-hover" style={S.card}>
                  <div style={S.cardImgWrap}>
                    <img src={item.images?.[0] || "https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=600&q=80"}
                      alt={item.title} style={S.cardImg}
                      onError={e=>{ e.target.src="https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=600&q=80"; }} />
                    {item.badge && <div style={S.cardBadge(item.badge_color||"#C9A84C")}>{item.badge}</div>}
                    <button style={S.heartBtn} onClick={e=>{e.stopPropagation();toggleLike(item.id);}}>
                      {liked[item.id]?"❤️":"🤍"}
                    </button>
                  </div>
                  <div style={S.cardBody} onClick={()=>setSelectedListing(item)}>
                    <div style={S.cardLoc}>📍 {item.location}</div>
                    <h3 style={S.cardTitle}>{item.title}</h3>
                    <div style={S.cardDetails}>{item.details}</div>
                    <div style={S.cardFooter}>
                      <span style={S.cardPrice}>{item.price_label}</span>
                      <button style={S.cardViewBtn}>View →</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* FOOTER */}
      <footer style={S.footer}>
        <div style={{ fontSize:18, color:"#C9A84C", marginBottom:6 }}>◈</div>
        © 2026 NestMarket — Founded & Owned by{" "}
        <span style={S.footerAccent}><strong>Sumanth Boyella</strong></span>
        {" "}· All Rights Reserved · Made in India 🇮🇳
      </footer>

      {/* TOAST */}
      {toast && <div style={S.toast}>{toast}</div>}
    </div>
  );
}
