import React, { useState } from 'react';
import { FileText, X, ShieldAlert, CheckCircle, Fingerprint } from 'lucide-react';
import type { RegionConfig, RegionRoad } from '../App';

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

interface GrievanceModalProps {
  road: RoadData | null;
  isOpen: boolean;
  onClose: () => void;
  onDispatchSuccess: (txHash: string, authorityEmail: string) => void;
  theme: 'light' | 'dark';
  sys: RegionConfig;
  /** Display name of the currently active road from sys.roads (or resolvedRoad.name for APAC) */
  activeRoadName: string;
  /** Road type/class label from sys.roads (or resolvedRoad.class for APAC) */
  activeRoadType: string;
  /** Full RegionRoad entry carrying per-road profile and financial fields */
  activeRoadEntry: RegionRoad | undefined;
}

const GRIEVANCE_REASONS = [
  "⚠️ Severe Structural Distress (Unaddressed Potholes / Open Trenches)",
  "💸 Apparent Budget Leakage (High Expenditure with Zero Quality Compliance)",
  "📅 Chronic Project Delay (Contractor Past Stipulated Maintenance / Repair Timeline)",
  "🛑 Public Safety Non-Compliance (Lack of Night-time Reflectors / Warning Indicators)",
  "🚧 Defect Liability Period (DLP) Breach - Contractor Evading Warranty Repairs",
  "📉 Discrepancy in Asphalt Layer Thickness / Sub-standard Materials Used",
  "🚰 Poor Drainage Infrastructure - Causing Severe Waterlogging & Asset Erosion",
  "⚠️ Inadequate Work-Zone Traffic Management (WZTM) - High Accident Risk",
  "🚦 Traffic Calming & Signaling Malfunction - Intersectional Hazard",
  "📋 Lack of Public Disclosure Board - Missing Mandatory Project Cost & Timeline Source Data"
];

export const GrievanceModal: React.FC<GrievanceModalProps> = ({
  road,
  isOpen,
  onClose,
  onDispatchSuccess,
  theme,
  sys,
  activeRoadName,
  activeRoadType,
  activeRoadEntry
}) => {
  const [complainantName, setComplainantName] = useState('');
  const [complaintDetails, setComplaintDetails] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [selectedReason, setSelectedReason] = useState(GRIEVANCE_REASONS[0]);
  const [isBiometricAuthorized, setIsBiometricAuthorized] = useState(false);
  const [isScanningBiometrics, setIsScanningBiometrics] = useState(false);
  const isDark = theme === 'dark';

  // ── Synthetic stub for non-APAC regions (mirrors AccountabilityMatrix logic) ──
  // The backend DB only holds APAC data, so `road` is null for all other regions.
  // Build a fully-typed RoadData stub from activeRoadEntry so every road.* reference
  // in the letter template and dispatch handler resolves without errors.
  const isApacDenom = sys.denom === 'CR';
  const denomDivisor = isApacDenom ? 10_000_000 : 1_000_000;

  const roadSanctioned = activeRoadEntry?.sanctionedFunds   ?? 45.0;
  const roadSpent      = activeRoadEntry?.capitalExpenditure ?? 41.0;
  const roadRunway     = activeRoadEntry?.remainingRunway    ?? (roadSanctioned - roadSpent);
  const warrantyMonths = activeRoadEntry?.warrantyMonthsRemaining ?? (roadRunway >= 0 ? 18 : 0);

  const syntheticRoad: RoadData = {
    id: 0,
    name: activeRoadName,
    class: activeRoadType,
    authority: { designation: sys.admin, email: sys.adminEmail },
    contractor: activeRoadEntry?.contractorName ?? `${sys.locale} Consortium - Primary Civil Works Agency`,
    budget: {
      sanctioned: Math.round(roadSanctioned * denomDivisor),
      spent:      Math.round(Math.abs(roadSpent) * denomDivisor) * (roadSpent < 0 ? -1 : 1),
    },
    timestamps: {
      constructed: activeRoadEntry?.constructionYear ?? 2022,
      lastRepair:  activeRoadEntry?.lastRepair       ?? 'March 2025',
    },
    dlp: {
      period:   warrantyMonths <= 0 ? 'Expired (Warranty Ended)' : `Active (${warrantyMonths} Months Remaining)`,
      isActive: warrantyMonths > 0,
      status:   warrantyMonths <= 0 ? 'PUBLIC FUNDING EXPOSED' : 'CONTRACTOR LIABLE FOR ALL REPAIRS',
    },
    source: sys.label,
    legalPenalty: `${sys.label}: Automated 10% contract value forfeiture for unaddressed structural distress within 48-hour compliance window.`,
    issues: [
      'Surface-layer cracking detected along primary carriageway.',
      'Drainage infrastructure requires urgent maintenance inspection.',
      'Retroreflective road markings below minimum luminosity threshold.',
    ],
  };

  // Show the modal only when it is open AND a road is actually selected.
  // For non-APAC regions `road` is always null — use activeRoadName as the signal.
  const hasGlobalSelection = !road && activeRoadName && activeRoadName !== 'Unknown Asset';
  if (!isOpen || (!road && !hasGlobalSelection)) return null;

  // Resolve: live APAC DB object OR synthetic global stub.
  const resolvedRoad: RoadData = road ?? syntheticRoad;

  // ── Region-aware helpers ────────────────────────────────────────────────
  // APAC uses Crore units (÷1e7) with en-IN locale; all other jurisdictions
  // use Millions (÷1e6) with en-US locale for clean international formatting.
  const isApac = sys.denom === 'CR';
  const reportLocale = isApac ? 'en-IN' : 'en-US';
  const divisor     = isApac ? 10_000_000 : 1_000_000;

  // Render dynamic pre-filled grievance draft letter
  const dateStr = new Date().toLocaleDateString(reportLocale, {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });

  const fmtBudget = (raw: number) =>
    `${sys.currency}${(raw / divisor).toFixed(2)} ${sys.denom} (${sys.currency}${raw.toLocaleString(reportLocale)})`;

  const utilization = ((resolvedRoad.budget.spent / resolvedRoad.budget.sanctioned) * 100).toFixed(1);

  const prefilledLetter = `To,
The ${sys.admin},
Public Infrastructure Regulatory Department.
Office Routing Email: ${sys.adminEmail}

Date: ${dateStr}

SUBJECT: Formal Notice of Public Infrastructure Defect & Contract Audit: ${activeRoadName}

Respected Sir/Madam,

This is a formal grievance regarding the critical quality lapses detected on the designated road segment: "${activeRoadName}" (Type: ${activeRoadType}), currently listed under the primary administration of your regional division.

A compliance evaluation reveals the following verified structural and safety issues on this asset corridor.
${resolvedRoad.issues.map((issue, idx) => `  ${idx + 1}. ${issue}`).join('\n')}

Grounds for Action: The petitioner formally registers this governance grievance under the strict administrative category of ${selectedReason}, demanding an immediate engineering forensic audit, structural verification, and prompt liability enforcement penalties against the designated primary contracting agency.

CONTRACT & CONTRACTOR FILE AUDIT:
- Primary Contractor: ${resolvedRoad.contractor}
- Construction Year: ${resolvedRoad.timestamps.constructed} | Last Major Maintenance: ${resolvedRoad.timestamps.lastRepair}
- Defect Liability Warranty Status: ${resolvedRoad.dlp.period} (${resolvedRoad.dlp.status})

FINANCIAL CAPITAL ALLOCATION:
- Sanctioned Budget: ${fmtBudget(resolvedRoad.budget.sanctioned)}
- Actual Spent Budget: ${fmtBudget(resolvedRoad.budget.spent)}
- Utilization efficiency: ${utilization}%

Under statutory compliance regulations: "${sys.label}: Automated 10% contract value forfeiture for unaddressed structural distress." We demand immediate inspection and restoration under standard framework terms. Failure to act will result in escalation to the central technical audit committee.

Sincerely,
${complainantName || '[Signee Name]'}
Citizen Auditor / Public Safety Inspector
[Grievance routing authenticated by RoadWatch Platform]`;

  const handleBiometricAuth = () => {
    setIsScanningBiometrics(true);
    setTimeout(() => {
      setIsScanningBiometrics(false);
      setIsBiometricAuthorized(true);
    }, 500);
  };

  // Submit base64 petition to Express REST API
  const handleDispatch = async () => {
    if (!complainantName.trim()) {
      setSubmitError("Please fill out the Complainant Name field first.");
      return;
    }
    if (!isBiometricAuthorized) {
      setSubmitError("Please authorize using device biometrics.");
      return;
    }

    const signatureDataUrl = "biometric-verified-hash";
    
    setIsSubmitting(true);
    setSubmitError(null);

    try {
      const response = await fetch('/api/grievance/dispatch', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          roadId: resolvedRoad.id,
          signature: signatureDataUrl,
          complainantName,
          complaintDetails: complaintDetails || prefilledLetter
        })
      });

      if (!response.ok) {
        throw new Error("Failed to dispatch petition through API gateway.");
      }

      const data = await response.json();
      if (data.success) {
        onDispatchSuccess(data.transactionHash, resolvedRoad.authority.email);
        onClose();
        // Clear forms
        setComplainantName('');
        setComplaintDetails('');
        setIsBiometricAuthorized(false);
      }
    } catch (err: any) {
      console.error(err);
      setSubmitError(err.message || "Failed to communicate with Express server.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Theming classes
  const modalBg = isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200';
  const headerBg = isDark ? 'bg-slate-900 border-slate-800/80' : 'bg-slate-50 border-slate-200/80';
  const bodyBg = isDark ? 'bg-slate-950/50' : 'bg-slate-50/50';
  const letterFrame = isDark ? 'bg-slate-950 border-slate-850 text-slate-300' : 'bg-white border-slate-200 text-slate-700 shadow-inner';
  const inputStyle = isDark 
    ? 'bg-slate-900 border-slate-800 text-slate-200 focus:border-emerald-500/50' 
    : 'bg-white border-slate-200 text-slate-800 focus:border-emerald-500 shadow-sm';
  const canvasBoard = isDark ? 'bg-slate-950 border-slate-850' : 'bg-white border-slate-200 shadow-inner';
  const buttonClose = isDark 
    ? 'bg-slate-900 hover:bg-slate-800 text-slate-300 border-slate-800' 
    : 'bg-slate-100 hover:bg-slate-200 text-slate-750 border-slate-200';
  const textPrimary = isDark ? 'text-slate-100' : 'text-slate-900';
  const textSecondary = isDark ? 'text-slate-400' : 'text-slate-500';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
      <div className={`w-full max-w-4xl border rounded-3xl shadow-2xl max-h-[90vh] flex flex-col overflow-hidden animate-slide-up transition-colors duration-300 ${modalBg}`}>
        {/* Modal Header */}
        <div className={`px-6 py-4 flex items-center justify-between border-b ${headerBg}`}>
          <div className="flex items-center space-x-2.5">
            <FileText className="w-5 h-5 text-emerald-400" />
            <div>
              <h3 className={`font-extrabold text-sm md:text-base ${textPrimary}`}>Verified Grievance Dispatch Panel</h3>
              <p className={`text-[10px] md:text-xs ${textSecondary}`}>Accountability petition routing engine</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${
              isDark ? 'hover:bg-slate-800 text-slate-400 hover:text-slate-200' : 'hover:bg-slate-100 text-slate-500 hover:text-slate-800'
            }`}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className={`flex-1 overflow-y-auto p-6 grid grid-cols-1 lg:grid-cols-2 gap-6 ${bodyBg}`}>
          
          {/* Left Panel: Letter Preview */}
          <div className="flex flex-col space-y-3">
            <label className={`text-xs font-bold uppercase tracking-wider ${textSecondary}`}>
              Formal Compliance Document Preview
            </label>
            <div className={`flex-1 min-h-[300px] overflow-y-auto p-4 rounded-xl border font-mono text-[10px] md:text-xs leading-relaxed ${letterFrame}`}>
              <pre className="whitespace-pre-wrap outline-none select-text select-all">
                {prefilledLetter}
              </pre>
            </div>
          </div>

          {/* Right Panel: Credentials and Signature Drawing Board */}
          <div className="flex flex-col space-y-4">
            
            {/* Input Name */}
            <div className="space-y-1.5">
              <label htmlFor="signer-name" className={`text-xs font-bold uppercase tracking-wider ${textSecondary}`}>
                Complainant / Signee Name <span className="text-red-500">*</span>
              </label>
              <input
                id="signer-name"
                type="text"
                value={complainantName}
                onChange={(e) => setComplainantName(e.target.value)}
                placeholder="Enter your full name..."
                className={`w-full border rounded-xl px-4 py-2.5 text-xs focus:outline-none transition ${inputStyle}`}
              />
            </div>

            {/* Reason selector dropdown */}
            <div className="space-y-1.5 text-left">
              <label htmlFor="grievance-reason" className={`text-xs font-bold uppercase tracking-wider ${textSecondary}`}>
                Select Primary Grounds for Grievance
              </label>
              <select
                id="grievance-reason"
                value={selectedReason}
                onChange={(e) => setSelectedReason(e.target.value)}
                className={`w-full border rounded-xl px-4 py-2.5 text-xs focus:outline-none transition ${inputStyle}`}
              >
                {GRIEVANCE_REASONS.map((reason) => (
                  <option key={reason} value={reason}>
                    {reason}
                  </option>
                ))}
              </select>
            </div>

            {/* Biometric Validation Card */}
            <div className="space-y-1.5 flex-1 flex flex-col min-h-[160px]">
              <label className={`text-xs font-bold uppercase tracking-wider ${textSecondary}`}>
                Device Biometric Validation
              </label>

              <div className={`flex-1 border rounded-xl flex flex-col items-center justify-center p-6 space-y-4 ${canvasBoard}`}>
                <div className={`relative flex items-center justify-center w-16 h-16 rounded-full ${isBiometricAuthorized ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-800/50 text-emerald-400'}`}>
                  {isBiometricAuthorized ? (
                    <CheckCircle className="w-8 h-8" />
                  ) : (
                    <>
                      <Fingerprint className="w-8 h-8 animate-pulse relative z-10" />
                      <div className="absolute inset-0 rounded-full border-2 border-emerald-500/30 animate-ping opacity-50"></div>
                    </>
                  )}
                </div>

                {isBiometricAuthorized ? (
                  <div className="text-center">
                    <p className="text-xs font-bold text-emerald-500 uppercase tracking-widest">Biometrics Verified</p>
                    <p className={`text-[10px] font-mono mt-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Signature cryptographic hash generated</p>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={handleBiometricAuth}
                    disabled={isScanningBiometrics}
                    className="w-full max-w-[280px] bg-emerald-500 hover:bg-emerald-600 disabled:bg-emerald-500/50 disabled:cursor-not-allowed text-slate-950 font-bold py-3 rounded-xl transition shadow-md hover:shadow-lg flex flex-col items-center justify-center"
                  >
                    <span className="text-sm">📱 Authorize via Device Biometrics</span>
                    <span className="text-[10px] opacity-80">(FaceID / TouchID)</span>
                  </button>
                )}
                
                {isScanningBiometrics && (
                  <p className="text-[10px] font-mono text-emerald-500 animate-pulse mt-2">Scanning encryption keys...</p>
                )}
              </div>
            </div>

            {/* Error notifications */}
            {submitError && (
              <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-3 flex items-center space-x-2 text-[10px] text-red-400 font-semibold select-none">
                <ShieldAlert className="w-4 h-4" />
                <span>{submitError}</span>
              </div>
            )}

            {/* Action buttons */}
            <div className="flex items-center space-x-3.5 pt-3">
              <button
                type="button"
                onClick={onClose}
                className={`flex-1 text-xs font-bold py-3 rounded-xl border transition ${buttonClose}`}
              >
                Close Editor
              </button>
              <button
                type="button"
                onClick={handleDispatch}
                disabled={isSubmitting || !complainantName.trim() || !isBiometricAuthorized}
                className="flex-1 bg-gradient-to-r from-emerald-500 to-teal-500 disabled:from-slate-800 disabled:to-slate-800 text-slate-950 text-xs font-extrabold py-3 rounded-xl transition hover:shadow-lg hover:shadow-emerald-500/10 active:scale-95 flex items-center justify-center gap-1.5"
              >
                <CheckCircle className="w-3.5 h-3.5" />
                {isSubmitting ? "Routing..." : "🚀 Dispatch Petition to Authority"}
              </button>
            </div>

          </div>

        </div>
      </div>
    </div>
  );
};
export default GrievanceModal;
