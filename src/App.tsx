import { useState, useEffect } from 'react';
import { SparklesCore } from './components/ui/sparkles';
import { AuroraBackground } from './components/ui/aurora-background';
import { AuroraBackgroundDemo } from './components/ui/demo';
import { AccountabilityMatrix } from './components/AccountabilityMatrix';
import { ChatSheetDrawer } from './components/ChatSheetDrawer';
import { GrievanceModal } from './components/GrievanceModal';
import { Layers, ShieldCheck, Wifi, WifiOff, RefreshCw, AlertTriangle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// ─── GLOBAL SOVEREIGN JURISDICTION FRAMEWORK ────────────────────────────────
export type RegionKey = 'APAC' | 'AMER' | 'EMEA' | 'GLOBAL';

export interface RegionRoad {
  id: string;
  name: string;
  type: string;
  /** Sanctioned capital budget in the region's native denomination unit (CR or M) */
  sanctionedFunds: number;
  /** Capital expenditure spent in the region's native denomination unit */
  capitalExpenditure: number;
  /** Remaining capital runway (sanctioned - spent) in the region's native denomination unit */
  remainingRunway: number;
  /** Primary contracting agency for this road segment */
  contractorName: string;
  /** Year of original construction */
  constructionYear: number;
  /** Date string of the last major maintenance event */
  lastRepair: string;
  /** Months remaining in the Defect Liability Period (0 = expired) */
  warrantyMonthsRemaining: number;
}

export interface RegionConfig {
  currency: string;
  denom: string;
  label: string;
  admin: string;
  adminEmail: string;
  locale: string;
  roads: RegionRoad[];
}

export const regionConfig: Record<RegionKey, RegionConfig> = {
  APAC: {
    currency: '₹', denom: 'CR', label: 'PWD Contract Clause 14', admin: 'PWD Executive Engineer', adminEmail: 'ee.hyd@pwd.telangana.gov.in', locale: 'Asia-Pacific Ledger',
    roads: [
      { id: 'sh1',   name: 'SH-1 Jubilee Hills Link',    type: 'State Highway',       sanctionedFunds: 45.0,  capitalExpenditure: 41.0,  remainingRunway: 4.0,   contractorName: 'Megha Engineering & Infra Ltd.',       constructionYear: 2021, lastRepair: 'November 2024',  warrantyMonthsRemaining: 14 },
      { id: 'nh44',  name: 'NH-44 Hyderabad Bypass',      type: 'National Highway',     sanctionedFunds: 120.0, capitalExpenditure: 115.0, remainingRunway: 5.0,   contractorName: 'L&T Construction (Roads Division)',    constructionYear: 2019, lastRepair: 'April 2025',     warrantyMonthsRemaining: 8  },
      { id: 'mdr12', name: 'MDR-12 Tech Corridor Road',   type: 'Major District Road',  sanctionedFunds: 12.0,  capitalExpenditure: 6.0,   remainingRunway: 6.0,   contractorName: 'IVRCL Infrastructure & Projects Ltd.', constructionYear: 2023, lastRepair: 'January 2025',   warrantyMonthsRemaining: 22 },
    ],
  },
  AMER: {
    currency: '$', denom: 'M', label: 'DOT Section 404 Standard', admin: 'DOT Regional Director', adminEmail: 'regional.director@dot.gov', locale: 'Americas Sovereign Ledger',
    roads: [
      { id: 'i95',   name: 'I-95 Northeast Corridor Link',      type: 'Interstate',       sanctionedFunds: 85.0,  capitalExpenditure: 78.2,  remainingRunway: 6.8,  contractorName: 'Walsh Construction Co. (DOT Division)',    constructionYear: 2018, lastRepair: 'March 2025',     warrantyMonthsRemaining: 11 },
      { id: 'us101', name: 'US-101 Pacific Coast Highway',       type: 'Federal Highway',  sanctionedFunds: 45.0,  capitalExpenditure: 41.0,  remainingRunway: 4.0,  contractorName: 'Granite Construction Company',             constructionYear: 2020, lastRepair: 'September 2024', warrantyMonthsRemaining: 6  },
      { id: 'sr27',  name: 'SR-27 Sunset Boulevard Segment',     type: 'State Route',      sanctionedFunds: 22.5,  capitalExpenditure: 24.1,  remainingRunway: -1.6, contractorName: 'Caltrans District 7 Maintenance Corp.',   constructionYear: 2016, lastRepair: 'October 2023',   warrantyMonthsRemaining: 0  },
    ],
  },
  EMEA: {
    currency: '€', denom: 'M', label: 'EU Infra Directive / DfT Sch7', admin: 'Ministry of Transport Inspector', adminEmail: 'inspector@dft.gov.uk', locale: 'Euro/Mideast/Africa Ledger',
    roads: [
      { id: 'm25',  name: 'M25 London Orbital Sector',        type: 'Motorway',       sanctionedFunds: 120.0, capitalExpenditure: 108.5, remainingRunway: 11.5, contractorName: 'Highways England - National Motorway Contract',   constructionYear: 2017, lastRepair: 'February 2025',  warrantyMonthsRemaining: 18 },
      { id: 'a1',   name: 'A1 Autoroute du Nord Segment',     type: 'Autoroute',      sanctionedFunds: 63.0,  capitalExpenditure: 59.4,  remainingRunway: 3.6,  contractorName: 'VINCI Construction Grands Projets',               constructionYear: 2020, lastRepair: 'June 2025',      warrantyMonthsRemaining: 9  },
      { id: 'b500', name: 'B500 Black Forest High Road',       type: 'Bundesstraße',   sanctionedFunds: 31.0,  capitalExpenditure: 28.7,  remainingRunway: 2.3,  contractorName: 'STRABAG SE (Baden-Wuerttemberg Division)',        constructionYear: 2022, lastRepair: 'August 2024',    warrantyMonthsRemaining: 24 },
    ],
  },
  GLOBAL: {
    currency: 'USD ', denom: 'M', label: 'World Bank Framework 2.1', admin: 'International Procurement Director', adminEmail: 'procurement@worldbank.org', locale: 'Global/UN-Habitat Framework',
    roads: [
      { id: 'panam', name: 'Pan-American Highway Sector 4',    type: 'Transcontinental Corridor',  sanctionedFunds: 210.0, capitalExpenditure: 187.3, remainingRunway: 22.7, contractorName: 'Inter-American Development Bank Consortium',  constructionYear: 2015, lastRepair: 'December 2024',  warrantyMonthsRemaining: 16 },
      { id: 'ah2',   name: 'AH-2 Asian Highway Interlink',     type: 'International Highway',       sanctionedFunds: 95.0,  capitalExpenditure: 91.2,  remainingRunway: 3.8,  contractorName: 'UNESCAP Asia-Pacific Infra Alliance',        constructionYear: 2019, lastRepair: 'May 2025',       warrantyMonthsRemaining: 5  },
      { id: 'tah1',  name: 'TAH-1 Trans-African Highway Node', type: 'Global Trade Route',          sanctionedFunds: 155.0, capitalExpenditure: 142.6, remainingRunway: 12.4, contractorName: 'African Development Bank - Works Division', constructionYear: 2018, lastRepair: 'January 2025',   warrantyMonthsRemaining: 13 },
    ],
  },
};
// ────────────────────────────────────────────────────────────────────────────

interface RoadData {
  id: number;
  name: string;
  class: string;
  authority: {
    designation: string;
    email: string;
  };
  contractor: string;
  budget: {
    sanctioned: number;
    spent: number;
  };
  timestamps: {
    constructed: number;
    lastRepair: string;
  };
  dlp: {
    period: string;
    isActive: boolean;
    status: string;
  };
  source: string;
  legalPenalty: string;
  issues: string[];
}

// Full Fallback Database matching server specification to ensure maximum client-side robustness
const FALLBACK_DB: RoadData[] = [
  {
    id: 1,
    name: "NH-44 Hyderabad Bypass",
    class: "National Highway",
    authority: {
      designation: "NHAI Regional Project Director",
      email: "hyd.pd@nhai.gov.in"
    },
    contractor: "MegaCorp Infrastructure Ltd.",
    budget: {
      sanctioned: 1200000000,
      spent: 1150000000
    },
    timestamps: {
      constructed: 2022,
      lastRepair: "October 2025"
    },
    dlp: {
      period: "Expired (Warranty ended Nov 2025)",
      isActive: false,
      status: "PUBLIC FUNDING EXPOSED"
    },
    source: "MoRTH e-Procurement Portal",
    legalPenalty: "Section 198A MV Act: Up to ₹1 Lakh penalty per day for design non-compliance.",
    issues: [
      "Severe longitudinal cracking along the elevated fast lanes.",
      "Structural failure at expansion joints of the main bypass flyover.",
      "Water drainage blockages causing extensive flooding during monsoon spells."
    ]
  },
  {
    id: 2,
    name: "SH-1 Jubilee Hills Link",
    class: "State Highway",
    authority: {
      designation: "PWD Executive Engineer",
      email: "ee.hyd@pwd.telangana.gov.in"
    },
    contractor: "City Roads & Traffic Lines Ltd.",
    budget: {
      sanctioned: 450000000,
      spent: 410000000
    },
    timestamps: {
      constructed: 2024,
      lastRepair: "December 2025"
    },
    dlp: {
      period: "Active (6 Months Remaining)",
      isActive: true,
      status: "CONTRACTOR LIABLE FOR ALL REPAIRS"
    },
    source: "Telangana PWD Tender Circular",
    legalPenalty: "PWD Contract Clause 14: Automated 10% contract value forfeiture for unaddressed structural distress.",
    issues: [
      "Extensive alligator potholes emerging in high-traffic sections.",
      "Crumbling asphalt road shoulders near metro pillar foundations.",
      "Retroreflective street paint fade leading to poor night navigation."
    ]
  },
  {
    id: 3,
    name: "MDR-12 Tech Corridor Road",
    class: "Major District Road",
    authority: {
      designation: "Zonal Municipal Commissioner",
      email: "zonal.comm@ghmc.gov.in"
    },
    contractor: "Local Works Urban Infra Pvt Ltd.",
    budget: {
      sanctioned: 120000000,
      spent: 60000000
    },
    timestamps: {
      constructed: 2025,
      lastRepair: "Never Repaired (New Asset Class)"
    },
    dlp: {
      period: "Active (24 Months Remaining)",
      isActive: true,
      status: "CONTRACTOR LIABLE FOR ALL REPAIRS"
    },
    source: "GHMC Municipal Infrastructure Fund",
    legalPenalty: "GHMC Act Section 302: Summary engineering prosecution and immediate contractor blacklisting.",
    issues: [
      "Open utility sewer trench cutting without restoration or warning barriers.",
      "Edge ravelling along residential borders due to heavy machinery hauling.",
      "Inadequate layout slope resulting in standing puddles and mosquito breeding."
    ]
  }
];

function App() {
  const [roads, setRoads] = useState<RoadData[]>([]);
  const [selectedRoadId, setSelectedRoadId] = useState<number | null>(null);
  const [isOffline, setIsOffline] = useState(false);
  const [theme, setTheme] = useState<'light' | 'dark'>('dark');

  // ── Sovereign Jurisdiction Region State ──────────────────────────────────
  const [globalRegion, setGlobalRegion] = useState<RegionKey>('APAC');
  const sys: RegionConfig = regionConfig[globalRegion];

  // String-keyed active road for the region-aware manual selector.
  // Initialised to the first road of the default APAC region.
  const [activeRoadId, setActiveRoadId] = useState<string>(regionConfig['APAC'].roads[0].id);

  // Whenever the region changes, safely reset to the first road of the new list.
  // For APAC, also mirror the numeric selectedRoadId so the live DB record loads.
  useEffect(() => {
    const firstRoad = sys.roads[0];
    setActiveRoadId(firstRoad.id);
    // Mirror APAC road IDs into the numeric DB key so backend data loads correctly.
    const apacMap: Record<string, number> = { sh1: 2, nh44: 1, mdr12: 3 };
    if (globalRegion === 'APAC' && apacMap[firstRoad.id] !== undefined) {
      setSelectedRoadId(apacMap[firstRoad.id]);
    } else {
      setSelectedRoadId(null);
    }
  }, [globalRegion]); // eslint-disable-line react-hooks/exhaustive-deps
  // ─────────────────────────────────────────────────────────────────────────

  // Dual-mode Location Presets
  const [locationMode, setLocationMode] = useState<'gps' | 'manual'>('gps');
  const [isScanning, setIsScanning] = useState(false);
  
  // Modals & Overlays
  const [isGrievanceOpen, setIsGrievanceOpen] = useState(false);
  const [successReceipt, setSuccessReceipt] = useState<{ txHash: string; email: string; roadName: string } | null>(null);
  const [showAuroraDemo, setShowAuroraDemo] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  /** Dynamic status label shown inside the verifying spinner */
  const [authStatusMsg, setAuthStatusMsg] = useState('Verifying cryptographic credentials...');
  /** Controlled value for the global-region email auth input */
  const [globalAuthEmail, setGlobalAuthEmail] = useState('');
  const [tickerIndex, setTickerIndex] = useState(0);

  const tickerMessages = [
    "🟢 [LOG] 2 mins ago: Cryptographic grievance petition securely dispatched to NHAI Project Director via API endpoint.",
    `🟢 [LOG] 7 mins ago: Automated DLP ${sys.label} Compliance Enforcement penalty assessment triggered for SH-1 Jubilee Hills Link.`,
    "🟢 [LOG] 15 mins ago: New multi-modal smartphone asset distress image upload received and cached from geofenced coordinates."
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setTickerIndex(prev => (prev + 1) % tickerMessages.length);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  const isDark = theme === 'dark';

  // Fetch static data from Express backend
  useEffect(() => {
    const fetchRoads = async () => {
      try {
        const res = await fetch('/api/roads');
        if (res.ok) {
          const data = await res.json();
          setRoads(data);
          if (data.length > 0) {
            setSelectedRoadId(2); // Lock onto Location 2 by default
          }
        } else {
          throw new Error("API return code error");
        }
      } catch (err) {
        console.warn("[RoadWatch API] Using offline fallback db store.", err);
        setRoads(FALLBACK_DB);
        setSelectedRoadId(2);
      }
    };
    fetchRoads();
  }, []);

  // Handle GPS locking simulation
  const triggerAutoGpsLock = () => {
    setIsScanning(true);
    setLocationMode('gps');
    setTimeout(() => {
      setIsScanning(false);
      setSelectedRoadId(2); // Automatically locks onto SH-1 Jubilee Hills Link
    }, 1000);
  };

  // Region-aware road selection handler for the manual dropdown.
  // Atomically updates the string-keyed road ID, mirrors the numeric DB key for
  // APAC backend lookups, and logs the resolved name/type for diagnostic clarity.
  const handleRoadSelectionChange = (roadId: string) => {
    setActiveRoadId(roadId);

    // Resolve the display name and type from the active region road list.
    const entry = sys.roads.find(r => r.id === roadId);
    const resolvedName = entry?.name ?? 'Unknown Asset';
    const resolvedType = entry?.type ?? 'Unknown Classification';
    console.log(`[RoadWatch] Road selection: ${resolvedName} (${resolvedType}) [id=${roadId}, region=${globalRegion}]`);

    // Mirror into numeric selectedRoadId only for APAC (backend-matched data).
    const apacMap: Record<string, number> = { sh1: 2, nh44: 1, mdr12: 3 };
    if (globalRegion === 'APAC' && apacMap[roadId] !== undefined) {
      setSelectedRoadId(apacMap[roadId]);
    } else {
      // Non-APAC regions have no backend record; clear the numeric key so the
      // synthetic stub path in AccountabilityMatrix activates correctly.
      setSelectedRoadId(null);
    }
  };

  const toggleOfflineMode = () => {
    setIsOffline(prev => !prev);
  };

  // ── Logout workflow ─────────────────────────────────────────────────
  const handleLogoutWorkflow = () => {
    // Clear persistent local caches, session states, and active flags safely
    localStorage.removeItem('auth_token');
    sessionStorage.clear();
    // Reset reactive state hooks back to default secure portal baselines
    setIsAuthenticated(false);
    setGlobalRegion('APAC');
    setActiveRoadId('sh1');
    setSelectedRoadId(2);
    setLocationMode('gps');
    setIsGrievanceOpen(false);
    setSuccessReceipt(null);
    console.log('[SYSTEM] User configuration cleared. Routing to secure entry framework landing box.');
  };

  // ── Conditional auth flow initiator (login card) ───────────────────────
  const handleAuthenticationVerify = (method: 'digilocker' | 'global_biometrics' | 'global_email') => {

    // ── APAC: DigiLocker / Passkey fast-path ────────────────────────────
    if (method === 'digilocker') {
      setAuthStatusMsg('Verifying cryptographic credentials...');
      setIsVerifying(true);
      setTimeout(() => {
        setIsVerifying(false);
        setIsAuthenticated(true);
      }, 500);
      return;
    }

    // ── GLOBAL: Hardware biometrics simulation ─────────────────────────
    if (method === 'global_biometrics') {
      // Show native WebAuthn-style prompt to simulate secure enclave handshake
      window.alert(
        '\ud83e\uddec RoadWatch WebAuthn Gateway: Synchronizing with device secure enclave...\n\nPlease scan your fingerprint or FaceID now.'
      );
      // Begin hardware-scan loading state for 1.5 s then grant access
      setAuthStatusMsg('\ud83d\udd10 Secure enclave handshake in progress...');
      setIsVerifying(true);
      setTimeout(() => {
        setIsVerifying(false);
        setIsAuthenticated(true);
        console.log('[WebAuthn] Hardware biometric credential verified. Session token issued.');
      }, 1500);
      return;
    }

    // ── GLOBAL: Magic-link email dispatch simulation ────────────────────
    if (method === 'global_email') {
      const trimmedEmail = globalAuthEmail.trim();
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      // Guard: reject empty or malformed address before dispatching
      if (!trimmedEmail || !emailRegex.test(trimmedEmail)) {
        window.alert(
          '\u274c Authentication Failure: A valid Sovereign Identity Email Endpoint is required to dispatch an encrypted magic link token.'
        );
        return;
      }

      // Transition button to dispatching state
      setAuthStatusMsg('\u2709\ufe0f Encrypting and dispatching magic link token...');
      setIsVerifying(true);

      // Simulate network round-trip to the token dispatch API (800 ms)
      setTimeout(() => {
        setIsVerifying(false);
        // Show confirmation dialog — user clicking OK finalises authentication
        const confirmed = window.confirm(
          `\u2709\ufe0f Encrypted Session Token Dispatched!\n\nA secure magic identity link has been routed to ${trimmedEmail}.\n\nPlease click OK to authorize this session.`
        );
        if (confirmed) {
          setIsAuthenticated(true);
          console.log(`[MagicLink] Session token accepted for ${trimmedEmail}. Dashboard access granted.`);
        }
        // If user clicks Cancel, verifying is already false — login screen stays open cleanly
      }, 800);
      return;
    }
  };
  // ─────────────────────────────────────────────────────────────────────────

  // Receipt Notification trigger
  const handleDispatchSuccess = (txHash: string, authorityEmail: string) => {
    const matched = roads.find(r => r.id === selectedRoadId);
    setSuccessReceipt({
      txHash,
      email: authorityEmail,
      roadName: matched ? matched.name : "Active Segment"
    });
    setTimeout(() => {
      setSuccessReceipt(null);
    }, 7000);
  };

  // Resolve the rich RoadData object: only available for APAC (backend data).
  const activeRoad = roads.find(r => r.id === selectedRoadId) || null;

  // Resolve display name & type from the active region road list for the PDF report.
  const activeRoadEntry = sys.roads.find(r => r.id === activeRoadId);
  const activeRoadName = activeRoadEntry?.name ?? activeRoad?.name ?? 'Unknown Asset';
  const activeRoadType = activeRoadEntry?.type ?? activeRoad?.class ?? 'Unknown Classification';

  // Theming definitions
  const pageBg = isDark ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900';
  const textSecondary = isDark ? 'text-slate-400' : 'text-slate-500';
  const headerBg = isDark ? 'bg-slate-900/60 border-slate-800 text-slate-200' : 'bg-white/85 border-slate-200 text-slate-800 shadow-sm';
  const warningBarBg = isDark ? 'bg-amber-500/15 border-amber-500/20 text-amber-400' : 'bg-amber-50 border-amber-200 text-amber-800';
  const controlPanelBg = isDark ? 'bg-slate-900/60 border-slate-800' : 'bg-white border-slate-200 shadow-sm';
  const pillContainerBg = isDark ? 'bg-slate-950 border-slate-850' : 'bg-slate-100 border-slate-200';
  const selectStyle = isDark 
    ? 'bg-slate-950 text-slate-200 border-slate-850 focus:border-emerald-500/50' 
    : 'bg-white text-slate-800 border-slate-200 focus:border-emerald-500 shadow-sm';
  const switchBoxBg = isDark ? 'bg-slate-950 border-slate-850' : 'bg-white border-slate-200 shadow-sm';
  const receiptBg = isDark ? 'bg-slate-900 border-emerald-500/30' : 'bg-white border-slate-200 shadow-2xl';
  const footerBg = isDark ? 'bg-slate-950 border-slate-900 text-slate-500' : 'bg-slate-100 border-slate-200 text-slate-500';

  if (showAuroraDemo) {
    return (
      <div className="relative min-h-screen w-full overflow-hidden bg-slate-950">
        <AuroraBackgroundDemo onDebug={() => setShowAuroraDemo(false)} />
        <button
          onClick={() => setShowAuroraDemo(false)}
          className="fixed top-6 right-6 z-50 px-4 py-2 bg-black/65 hover:bg-black/85 text-white rounded-full border border-white/10 backdrop-blur-md text-xs font-mono font-bold flex items-center gap-1.5 hover:scale-105 active:scale-95 transition-all duration-200 shadow-lg select-none"
        >
          ✕ Back to Dashboard
        </button>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <AuroraBackground
        showRadialGradient={true}
        className={`min-h-screen w-full flex items-center justify-center font-sans selection:bg-emerald-500/20 selection:text-emerald-300 transition-colors duration-300 ${pageBg}`}
      >
        <div className="w-full max-w-6xl mx-auto px-6 py-12 flex flex-col md:flex-row items-center justify-between gap-12 z-10">
          
          {/* LEFT SIDE: BRANDING BLOCK */}
          <div className="flex-1 text-center md:text-left space-y-4">
            <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight">
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-white via-emerald-100 to-emerald-400 drop-shadow-sm">
                RoadWatch
              </span>
            </h1>
            <p className={`text-sm md:text-lg max-w-md ${textSecondary}`}>
              Public Infrastructure Audit & Cryptographic Grievance Dispatch Portal.
            </p>
          </div>

          {/* RIGHT SIDE: ONE-CLICK VERIFICATION CARD */}
          <div className="w-full md:w-[450px] shrink-0">
            <div className={`p-8 md:p-10 rounded-3xl border shadow-2xl backdrop-blur-md flex flex-col space-y-6 transition-all duration-300 ${
              isDark ? 'bg-slate-900/40 border-slate-800/80 shadow-slate-950/50' : 'bg-white/70 border-slate-200 shadow-slate-200/50'
            }`}>
              <div className="space-y-1 text-left">
                <span className={`text-[10px] font-bold tracking-widest font-mono uppercase ${isDark ? 'text-emerald-400' : 'text-emerald-600'}`}>GATEWAY CONNECT</span>
                <h2 className={`text-lg font-black ${isDark ? 'text-slate-100' : 'text-slate-900'}`}>
                  Secure Citizen Authentication Framework
                </h2>
                <p className={`text-xs ${textSecondary}`}>
                  Confirm identity cryptographically to unlock secure audits and submit signed petitions.
                </p>
              </div>

              {/* ── SOVEREIGN JURISDICTION FRAMEWORK SELECTOR ─────────────── */}
              <div className="mb-4 text-left">
                <label className="block text-xs font-semibold text-gray-400 mb-1 uppercase tracking-wider">
                  Select Sovereign Jurisdiction Framework
                </label>
                <select
                  id="region-selector"
                  value={globalRegion}
                  onChange={(e) => setGlobalRegion(e.target.value as RegionKey)}
                  className="w-full bg-[#161b26] border border-[#2d3748] text-sm text-emerald-400 rounded-lg p-2.5 outline-none focus:border-emerald-500 transition-colors cursor-pointer"
                >
                  <option value="APAC">🌏 APAC Region (India / SAARC / ASEAN - PWD Metrics)</option>
                  <option value="AMER">🌎 AMER Region (United States / Canada / LATAM - DOT Standards)</option>
                  <option value="EMEA">🌍 EMEA Region (United Kingdom / European Union / Middle East)</option>
                  <option value="GLOBAL">🌐 GLOBAL Market (UN-Habitat / World Bank International Standards)</option>
                </select>
              </div>
              {/* ──────────────────────────────────────────────────────────── */}

              {/* CONDITIONAL AUTHENTICATION UI LAYER RUNTIME LOOP */}
              <div className="mt-4 transition-all duration-300 ease-in-out">
                {isVerifying ? (
                  <div className="flex flex-col items-center justify-center py-4 space-y-3">
                    <RefreshCw className={`w-6 h-6 animate-spin ${isDark ? 'text-emerald-400' : 'text-emerald-600'}`} />
                    <span className={`text-xs font-mono font-bold animate-pulse text-center px-2 ${isDark ? 'text-emerald-400' : 'text-emerald-600'}`}>
                      {authStatusMsg}
                    </span>
                  </div>
                ) : globalRegion === 'APAC' ? (
                  /* SOVEREIGN INDIA HOOK: DIGILOCKER/AADHAAR COMPLIANCE INTEGRATION ENGINE */
                  <button
                    id="apac-auth-btn"
                    onClick={() => handleAuthenticationVerify('digilocker')}
                    className="w-full flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-black text-sm font-bold rounded-lg p-3 transition-colors shadow-lg active:scale-[0.99]"
                  >
                    🔑 Secure Portal Entry via Passkey / DigiLocker
                  </button>
                ) : (
                  /* SOVEREIGN GLOBAL HOOKS: ADAPTIVE BIOMETRIC / ENTERPRISE EMAIL VERIFICATION PIPELINE */
                  <div className="space-y-3">
                    {/* ENTERPRISE INTERNATIONAL EMAIL GATEWAY INJECTION FIELD */}
                    <div className="text-left">
                      <label className="block text-[10px] font-bold text-gray-400 mb-1 uppercase tracking-widest">
                        Sovereign Identity Email Endpoint
                      </label>
                      <input
                        id="global-auth-email"
                        type="email"
                        value={globalAuthEmail}
                        onChange={(e) => setGlobalAuthEmail(e.target.value)}
                        placeholder="citizen@agency.gov"
                        className="w-full bg-[#161b26] border border-[#2d3748] text-sm text-gray-200 rounded-lg p-2.5 outline-none focus:border-emerald-500 transition-colors"
                      />
                    </div>

                    {/* DYNAMIC BIOMETRIC AND UNIVERSAL HARDWARE ATTRIBUTES ACCESS INITIATOR */}
                    <button
                      id="global-auth-biometrics-btn"
                      onClick={() => handleAuthenticationVerify('global_biometrics')}
                      className="w-full flex items-center justify-center gap-2 bg-[#1a202c] hover:bg-[#2d3748] border border-emerald-500 text-emerald-400 hover:text-emerald-300 text-sm font-bold rounded-lg p-3 transition-colors shadow-md"
                    >
                      🧬 Initialize Local Hardware Biometrics (FaceID / TouchID)
                    </button>

                    <button
                      id="global-auth-email-btn"
                      onClick={() => handleAuthenticationVerify('global_email')}
                      className="w-full flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-black text-sm font-bold rounded-lg p-3 transition-colors shadow-lg"
                    >
                      ✉️ Verify via Encrypted Magic Link Dispatch
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </AuroraBackground>
    );
  }

  return (
    <AuroraBackground
      showRadialGradient={true}
      className={`min-h-screen h-auto w-full flex flex-col items-stretch justify-start font-sans selection:bg-emerald-500/20 selection:text-emerald-300 transition-colors duration-300 ${pageBg}`}
    >
      
      {/* GLOBAL BACKGROUND PARTICLES */}
      <div className="absolute inset-0 z-0 pointer-events-none select-none">
        <SparklesCore 
          className={`w-full h-full transition-opacity duration-500 ${isDark ? 'opacity-35' : 'opacity-15'}`} 
          particleColor={isDark ? '#10b981' : '#059669'}
        />
        <div className={`absolute inset-0 transition-colors duration-500 bg-[radial-gradient(circle_at_center,transparent_30%,${isDark ? '#020617' : '#f8fafc'}_90%)]`} />
      </div>

      {/* TOP HEADER STATUS GATES */}
      <header className={`px-6 py-4 flex items-center justify-between sticky top-0 z-40 select-none transition-all duration-300 ${headerBg}`}>
        <div className="flex items-center space-x-2.5">
          <ShieldCheck className={`w-5 h-5 ${isDark ? 'text-emerald-400' : 'text-emerald-600'}`} />
          <span className="text-xs font-black uppercase tracking-widest font-mono">ROADWATCH AUDIT SYSTEM</span>
        </div>
        
        {/* Toggle Controls Right Header */}
        <div className="flex items-center space-x-4">
          {/* Connection Status Badge */}
          <div className="hidden sm:flex items-center text-xs font-mono">
            {isOffline ? (
              <span className={`flex items-center gap-1.5 px-2.5 py-0.5 rounded border ${
                isDark ? 'text-amber-500 bg-amber-500/10 border-amber-500/20' : 'text-amber-700 bg-amber-50 border-amber-200'
              }`}>
                <WifiOff className="w-3.5 h-3.5" />
                SRAM OFFLINE
              </span>
            ) : (
              <span className={`flex items-center gap-1.5 px-2.5 py-0.5 rounded border ${
                isDark ? 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20' : 'text-emerald-650 bg-emerald-50 border-emerald-200'
              }`}>
                <Wifi className="w-3.5 h-3.5 animate-pulse" />
                ACTIVE
              </span>
            )}
          </div>

          {/* ── EXIT SECURE PORTAL (LOGOUT) BUTTON ──────────────────────────────── */}
          <button
            id="logout-btn"
            onClick={handleLogoutWorkflow}
            className="flex items-center gap-2 bg-[#1a202c] hover:bg-[#2d3748] border border-[#2d3748] text-xs font-semibold text-rose-400 hover:text-rose-300 rounded-lg px-3 py-1.5 transition-all duration-200 ease-in-out shadow-sm"
            aria-label="Exit Secure Portal"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-3.5 h-3.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15M12 9l-3 3m0 0l3 3m-3-3h12.75" />
            </svg>
            Exit Secure Portal
          </button>
          {/* ────────────────────────────────────────────────────────────────────── */}
          {/* SUN/MOON THEME TOGGLE BUTTON */}
          <label className="switch" aria-label="Toggle light/dark theme mode">
            <input 
              id="input" 
              type="checkbox" 
              checked={isDark} 
              onChange={() => setTheme(prev => prev === 'light' ? 'dark' : 'light')} 
            />
            <div className="slider round">
              <div className="sun-moon">
                <svg id="moon-dot-1" className="moon-dot" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="50"></circle>
                </svg>
                <svg id="moon-dot-2" className="moon-dot" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="50"></circle>
                </svg>
                <svg id="moon-dot-3" className="moon-dot" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="50"></circle>
                </svg>
                <svg id="light-ray-1" className="light-ray" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="50"></circle>
                </svg>
                <svg id="light-ray-2" className="light-ray" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="50"></circle>
                </svg>
                <svg id="light-ray-3" className="light-ray" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="50"></circle>
                </svg>

                <svg className="cloud-light" id="cloud-1" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="50"></circle>
                </svg>
                <svg className="cloud-dark" id="cloud-2" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="50"></circle>
                </svg>
                <svg className="cloud-light" id="cloud-3" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="50"></circle>
                </svg>
                <svg className="cloud-dark" id="cloud-4" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="50"></circle>
                </svg>
                <svg className="cloud-light" id="cloud-5" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="50"></circle>
                </svg>
                <svg className="cloud-dark" id="cloud-6" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="50"></circle>
                </svg>
              </div>
              <div className="stars">
                <svg id="star-1" className="star" viewBox="0 0 20 20">
                  <path d="M 0 10 C 10 10,10 10 ,0 10 C 10 10 , 10 10 , 10 20 C 10 10 , 10 10 , 20 10 C 10 10 , 10 10 , 10 0 C 10 10,10 10 ,0 10 Z"></path>
                </svg>
                <svg id="star-2" className="star" viewBox="0 0 20 20">
                  <path d="M 0 10 C 10 10,10 10 ,0 10 C 10 10 , 10 10 , 10 20 C 10 10 , 10 10 , 20 10 C 10 10 , 10 10 , 10 0 C 10 10,10 10 ,0 10 Z"></path>
                </svg>
                <svg id="star-3" className="star" viewBox="0 0 20 20">
                  <path d="M 0 10 C 10 10,10 10 ,0 10 C 10 10 , 10 10 , 10 20 C 10 10 , 10 10 , 20 10 C 10 10 , 10 10 , 10 0 C 10 10,10 10 ,0 10 Z"></path>
                </svg>
                <svg id="star-4" className="star" viewBox="0 0 20 20">
                  <path d="M 0 10 C 10 10,10 10 ,0 10 C 10 10 , 10 10 , 10 20 C 10 10 , 10 10 , 20 10 C 10 10 , 10 10 , 10 0 C 10 10,10 10 ,0 10 Z"></path>
                </svg>
              </div>
            </div>
          </label>
        </div>
      </header>

      {/* OFFLINE DOWNSLIDE WARNING BAR */}
      <AnimatePresence>
        {isOffline && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className={`w-full border-b px-6 py-2.5 z-30 flex items-center justify-center text-center text-xs font-black select-none ${warningBarBg}`}
          >
            <AlertTriangle className="w-4 h-4 mr-2 shrink-0 animate-pulse" />
            <span>▲ Offline Mode Enabled (Local Edge-AI Cache Sync Active)</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* TRANSACTION SUCCESS ALERT RECEIPT BANNER */}
      <AnimatePresence>
        {successReceipt && (
          <motion.div
            initial={{ y: -80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -80, opacity: 0 }}
            className={`fixed top-20 left-4 right-4 md:left-1/2 md:-translate-x-1/2 md:w-[600px] z-50 border p-5 shadow-2xl flex items-start space-x-3 rounded-3xl ${receiptBg}`}
          >
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 select-none ${
              isDark ? 'bg-emerald-500/10 text-emerald-400' : 'bg-emerald-50 text-emerald-600 border border-emerald-100'
            }`}>
              <ShieldCheck className="w-6 h-6 animate-pulse" />
            </div>
            <div className="flex-1 min-w-0">
              <p className={`text-xs font-black uppercase tracking-wide ${isDark ? 'text-emerald-400' : 'text-emerald-700'}`}>
                Petition Dispatched Successfully
              </p>
              <p className={`text-[11px] leading-normal mt-0.5 ${isDark ? 'text-slate-300' : 'text-slate-650'}`}>
                Petition cryptographically signed and securely routed via API to <span className={`font-bold ${isDark ? 'text-slate-100' : 'text-slate-900'}`}>{successReceipt.email}</span>.
              </p>
              <div className={`rounded-xl p-2.5 mt-2.5 flex items-center justify-between gap-3 select-all border ${
                isDark ? 'bg-slate-950 border-slate-900 text-slate-500' : 'bg-slate-50 border-slate-150 text-slate-550'
              }`}>
                <span className="text-[10px] font-mono uppercase tracking-wider font-extrabold">Receipt Hash</span>
                <span className={`text-[10px] font-mono font-bold truncate ${isDark ? 'text-emerald-400' : 'text-emerald-700'}`}>{successReceipt.txHash}</span>
              </div>
            </div>
            <button
              onClick={() => setSuccessReceipt(null)}
              className={`text-xs font-bold ${isDark ? 'text-slate-400 hover:text-slate-200' : 'text-slate-500 hover:text-slate-800'}`}
            >
              Dismiss
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* MAIN CONTAINER LAYOUT */}
      <main className="flex-1 max-w-4xl w-full mx-auto px-6 py-8 flex flex-col space-y-6 z-10">
        
        {/* BRANDING CONTROL SECTION */}
        <div className={`border rounded-3xl p-6 shadow-xl flex flex-col md:flex-row items-center justify-between gap-6 transition-all duration-300 ${controlPanelBg}`}>
          <div className="flex items-center space-x-3">
            <div className="relative select-none">
              <div className="w-11 h-11 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-500 p-[1px]">
                <div className={`w-full h-full rounded-xl flex items-center justify-center ${isDark ? 'bg-slate-950 text-emerald-400' : 'bg-white text-emerald-600'}`}>
                  <Layers className="w-5 h-5" />
                </div>
              </div>
              <span className={`absolute -top-0.5 -right-0.5 w-3 h-3 rounded-full border-2 animate-ping ${
                isDark ? 'bg-emerald-400 border-slate-900' : 'bg-emerald-600 border-white'
              }`} />
            </div>
            <div>
              <h1 className={`text-lg font-black flex items-center gap-1.5 m-0 ${isDark ? 'text-slate-100' : 'text-slate-900'}`}>
                RoadWatch
              </h1>
              <p className={`text-[11px] ${textSecondary}`}>Public Infrastructure Asset Geofence Compliance</p>
            </div>
          </div>

          {/* DUAL-TAB SELECTION MECHANISM */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 w-full md:w-auto">
            
            {/* Simulation Tabs */}
            <div className={`p-1 rounded-xl flex gap-1 items-center select-none border ${pillContainerBg}`}>
              <button
                onClick={triggerAutoGpsLock}
                disabled={isScanning}
                className={`text-[10px] font-bold py-2 px-3 rounded-lg flex items-center gap-1 transition ${
                  locationMode === 'gps'
                    ? (isDark ? 'bg-slate-900 border border-slate-800 text-emerald-400 shadow-md' : 'bg-white border border-slate-250 text-emerald-650 shadow-sm')
                    : (isDark ? 'text-slate-400 hover:text-slate-200' : 'text-slate-500 hover:text-slate-800')
                }`}
              >
                🛰️ {isScanning ? "Scanning..." : "Auto-GPS Tab"}
              </button>
              <button
                onClick={() => setLocationMode('manual')}
                className={`text-[10px] font-bold py-2 px-3 rounded-lg transition ${
                  locationMode === 'manual'
                    ? (isDark ? 'bg-slate-900 border border-slate-800 text-emerald-400 shadow-md' : 'bg-white border border-slate-250 text-emerald-650 shadow-sm')
                    : (isDark ? 'text-slate-400 hover:text-slate-200' : 'text-slate-500 hover:text-slate-800')
                }`}
              >
                🔍 Manual Selector
              </button>
            </div>

            {/* Simulated GPS Loader Indicator */}
            {isScanning && (
              <div className="flex items-center space-x-2 text-[10px] text-emerald-500 animate-pulse font-mono font-bold select-none">
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                <span>Locking satellite coordinates...</span>
              </div>
            )}

            {/* Dropdowns for manual selection — dynamically populated from sys.roads */}
            {locationMode === 'manual' && (
              <div className="relative">
                <select
                  id="road-selector"
                  value={activeRoadId}
                  onChange={(e) => handleRoadSelectionChange(e.target.value)}
                  className={`border text-xs font-bold py-2.5 px-4 pr-9 rounded-xl focus:outline-none appearance-none min-w-[210px] ${selectStyle}`}
                >
                  {sys.roads.map((road) => (
                    <option key={road.id} value={road.id}>
                      📍 {road.name}
                    </option>
                  ))}
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2.5 text-slate-455">
                  <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                    <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/>
                  </svg>
                </div>
              </div>
            )}

            {/* Network switch */}
            <div className={`p-1.5 rounded-xl flex items-center gap-2 border ${switchBoxBg}`}>
              <button
                onClick={toggleOfflineMode}
                className={`w-9 h-5 rounded-full p-0.5 transition duration-300 relative focus:outline-none ${isOffline ? 'bg-amber-600' : 'bg-emerald-600'}`}
                aria-label="Toggle network mode"
              >
                <span className={`w-4 h-4 rounded-full bg-slate-100 block transition duration-300 ${isOffline ? 'translate-x-4' : 'translate-x-0'}`} />
              </button>
              <span className={`text-[9px] font-bold font-mono ${isOffline ? 'text-amber-500 animate-pulse' : (isDark ? 'text-emerald-400' : 'text-emerald-650')}`}>
                {isOffline ? "OFFLINE" : "ONLINE"}
              </span>
            </div>

          </div>
        </div>

        {/* METRIC ANALYSIS MATRIX */}
        <section className="relative z-10 flex-1">
          <AccountabilityMatrix
            road={activeRoad}
            onGenerateGrievance={() => setIsGrievanceOpen(true)}
            theme={theme}
            sys={sys}
            activeRoadName={activeRoadName}
            activeRoadType={activeRoadType}
            activeRoadEntry={activeRoadEntry}
          />
        </section>

      </main>

      {/* FLOATING CHAT DRAWER */}
      <ChatSheetDrawer
        road={activeRoad}
        isOffline={isOffline}
        onGenerateGrievance={() => setIsGrievanceOpen(true)}
        theme={theme}
        sys={sys}
        activeRoadName={activeRoadName}
        activeRoadType={activeRoadType}
      />

      {/* DISPATCH modal */}
      <GrievanceModal
        road={activeRoad}
        isOpen={isGrievanceOpen}
        onClose={() => setIsGrievanceOpen(false)}
        onDispatchSuccess={handleDispatchSuccess}
        theme={theme}
        sys={sys}
        activeRoadName={activeRoadName}
        activeRoadType={activeRoadType}
        activeRoadEntry={activeRoadEntry}
      />

      {/* SYSTEM FOOTER */}
      <footer className={`border-t pt-6 pb-12 text-center text-xs font-mono flex flex-col sm:flex-row items-center justify-between px-8 gap-4 select-none relative z-10 transition-colors duration-300 ${footerBg}`}>
        <div className="flex items-center gap-1.5 justify-center">
        </div>
        <div>
          <span>RoadWatch Geofencing Auditor © {new Date().getFullYear()}</span>
        </div>
      </footer>

      {/* LIVE ACTIVITY LEDGER BANNER */}
      <div className="fixed bottom-0 left-0 w-full z-50 bg-slate-900/40 backdrop-blur-md py-1.5 px-4 overflow-hidden pointer-events-none select-none">
        <AnimatePresence mode="wait">
          <motion.div
            key={tickerIndex}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.5 }}
            className="flex items-center justify-center w-full"
          >
            <span className="text-[10px] font-mono tracking-wide text-slate-400">
              <div>
                {globalRegion === 'APAC' && "🟢 [LOG] Connected to Telangana PWD Tender Circular Ledger. Monitoring Clause 14 compliance."}
                {globalRegion === 'AMER' && "🟢 [LOG] Connected to DOT Section 404 Infrastructure Gateway. Tracking federal compliance profiles."}
                {globalRegion === 'EMEA' && "🟢 [LOG] Connected to EU Infra Directive Data Hub. Auditing Department for Transport (DfT) Sch7 frameworks."}
                {globalRegion === 'GLOBAL' && "🟢 [LOG] Connected to World Bank Framework 2.1 Ledger. Tracking UN-Habitat International Corridor data feeds."}
              </div>
            </span>
          </motion.div>
        </AnimatePresence>
      </div>
    </AuroraBackground>
  );
}

export default App;
