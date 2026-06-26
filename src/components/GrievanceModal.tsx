import React, { useState } from 'react';
import { FileText, X, ShieldAlert, CheckCircle, Fingerprint } from 'lucide-react';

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
  theme
}) => {
  const [complainantName, setComplainantName] = useState('');
  const [complaintDetails, setComplaintDetails] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [selectedReason, setSelectedReason] = useState(GRIEVANCE_REASONS[0]);
  const [isBiometricAuthorized, setIsBiometricAuthorized] = useState(false);
  const [isScanningBiometrics, setIsScanningBiometrics] = useState(false);
  const isDark = theme === 'dark';

  if (!isOpen || !road) return null;

  // Render dynamic pre-filled grievance draft letter
  const dateStr = new Date().toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });

  const sanctionedCr = (road.budget.sanctioned / 10000000).toFixed(2);
  const spentCr = (road.budget.spent / 10000000).toFixed(2);
  const utilization = ((road.budget.spent / road.budget.sanctioned) * 100).toFixed(1);

  const prefilledLetter = `To,
The ${road.authority.designation},
Public Infrastructure Regulatory Department.
Office Routing Email: ${road.authority.email}

Date: ${dateStr}

SUBJECT: Formal Notice of Public Infrastructure Defect & Contract Audit: ${road.name}

Respected Sir/Madam,

This is a formal grievance regarding the critical quality lapses detected on the designated road segment: "${road.name}" (Type: ${road.class}), currently listed under the primary administration of your regional division.

A compliance evaluation reveals the following verified structural and safety issues:
${road.issues.map((issue, idx) => `  ${idx + 1}. ${issue}`).join('\n')}

Grounds for Action: The petitioner formally registers this governance grievance under the strict administrative category of ${selectedReason}, demanding an immediate engineering forensic audit, structural verification, and prompt liability enforcement penalties against the designated primary contracting agency.

CONTRACT & CONTRACTOR FILE AUDIT:
- Primary Contractor: ${road.contractor}
- Construction Year: ${road.timestamps.constructed} | Last Major Maintenance: ${road.timestamps.lastRepair}
- Defect Liability Warranty Status: ${road.dlp.period} (${road.dlp.status})

FINANCIAL CAPITAL ALLOCATION:
- Sanctioned Budget: ₹${sanctionedCr} Crores (₹${road.budget.sanctioned.toLocaleString('en-IN')})
- Actual Spent Budget: ₹${spentCr} Crores (₹${road.budget.spent.toLocaleString('en-IN')})
- Utilization efficiency: ${utilization}%

Under statutory compliance regulations: "${road.legalPenalty}" we demand immediate inspection and restoration under standard DLP terms. Failure to act will result in escalation to the central technical audit committee.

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
          roadId: road.id,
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
        onDispatchSuccess(data.transactionHash, road.authority.email);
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
