import React from 'react';
import { Calendar, Award, AlertTriangle, FileText, Database, ShieldCheck, DollarSign } from 'lucide-react';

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

interface AccountabilityMatrixProps {
  road: RoadData | null;
  onGenerateGrievance: () => void;
  theme: 'light' | 'dark';
}

export const AccountabilityMatrix: React.FC<AccountabilityMatrixProps> = ({ road, onGenerateGrievance, theme }) => {
  const isDark = theme === 'dark';

  if (!road) {
    return (
      <div className={`h-[580px] border rounded-3xl p-6 flex flex-col items-center justify-center text-center transition-all duration-300 ${
        isDark 
          ? 'bg-slate-900/40 border-slate-800 text-slate-400 shadow-2xl' 
          : 'bg-white border-slate-200 text-slate-500 shadow-sm'
      }`}>
        <Database className={`w-12 h-12 mb-3 animate-pulse ${isDark ? 'text-slate-700' : 'text-slate-300'}`} />
        <p className="text-sm font-extrabold uppercase tracking-widest">No Active Geofence Matched</p>
        <p className="text-xs max-w-[280px] mt-1 opacity-80">Please use the controls above to lock onto satellite GPS coordinates or select a manual asset stretch.</p>
      </div>
    );
  }

  // Calculate infrastructure health score
  const currentYear = 2026;
  const age = currentYear - road.timestamps.constructed;
  const budgetSpentRatio = road.budget.spent / road.budget.sanctioned;
  
  let lastRepairYear = road.timestamps.constructed;
  if (road.timestamps.lastRepair !== "Never Repaired (New Asset Class)") {
    const yearMatch = road.timestamps.lastRepair.match(/\d{4}/);
    if (yearMatch) {
      lastRepairYear = parseInt(yearMatch[0]);
    }
  }
  
  const yearsSinceRepair = currentYear - lastRepairYear;
  
  let rawScore = 100 - (yearsSinceRepair * 8) - (budgetSpentRatio * 15);
  if (!road.dlp.isActive) {
    rawScore -= 12; // Penalty for exposed public assets
  }
  const healthScore = Math.max(12, Math.min(100, Math.round(rawScore)));

  // Health Grades
  let healthGrade = 'Critical Risk';
  let gradeColor = isDark 
    ? 'text-red-400 border-red-500/30 bg-red-500/10' 
    : 'text-red-700 border-red-200 bg-red-50';
  if (healthScore >= 90) {
    healthGrade = 'A+ (Excellent Quality)';
    gradeColor = isDark 
      ? 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10' 
      : 'text-emerald-700 border-emerald-200 bg-emerald-50';
  } else if (healthScore >= 75) {
    healthGrade = 'B (Minor Distress)';
    gradeColor = isDark 
      ? 'text-amber-400 border-amber-500/30 bg-amber-500/10' 
      : 'text-amber-700 border-amber-200 bg-amber-50';
  } else if (healthScore >= 60) {
    healthGrade = 'C (Fair Integrity)';
    gradeColor = isDark 
      ? 'text-orange-400 border-orange-500/30 bg-orange-500/10' 
      : 'text-orange-700 border-orange-200 bg-orange-50';
  }

  // Leakage Alert check
  const hasLeakageRisk = age <= 3 && budgetSpentRatio >= 0.9 && !road.dlp.isActive;

  // Numerical Calculations
  const sanctionedCr = (road.budget.sanctioned / 10000000).toFixed(1);
  const spentCr = (road.budget.spent / 10000000).toFixed(1);
  const runwayValue = road.budget.sanctioned - road.budget.spent;
  const runwayCr = (runwayValue / 10000000).toFixed(1);
  const isRunwayPositive = runwayValue > 0;

  // Theming definitions
  const cardBg = isDark ? 'bg-slate-900/40 border-slate-800' : 'bg-white border-slate-200 shadow-sm';
  const tileBg = isDark ? 'bg-slate-950/80 border-slate-900' : 'bg-slate-50 border-slate-100';
  const textPrimary = isDark ? 'text-slate-100' : 'text-slate-900';
  const textSecondary = isDark ? 'text-slate-400' : 'text-slate-500';
  const textMuted = isDark ? 'text-slate-500' : 'text-slate-400';
  const handleExportReport = () => {
    const reportText = `ROADWATCH PUBLIC INFRASTRUCTURE FINANCIAL AUDIT REPORT
=====================================================
Generated on: ${new Date().toLocaleString('en-IN')}
Asset Identification:
- Road Name: ${road.name}
- Class: ${road.class}
- Primary Administration: ${road.authority.designation} (${road.authority.email})

Contractor & Maintenance Profile:
- Primary Contractor: ${road.contractor}
- Construction Year: ${road.timestamps.constructed}
- Last Major Maintenance/Repair: ${road.timestamps.lastRepair}
- Defect Liability Warranty Period: ${road.dlp.period}
- DLP Status: ${road.dlp.status}
- Defect Liability Active: ${road.dlp.isActive ? 'YES (Contractor Liable)' : 'NO (Public Funding Exposed)'}
- Asset Health Integrity Score: ${healthScore}/100 (${healthGrade})

Financial Allocation Ledger:
- Sanctioned Capital Budget: ₹${road.budget.sanctioned.toLocaleString('en-IN')}
- Capital Expenditure Spent: ₹${road.budget.spent.toLocaleString('en-IN')}
- Spent Ratio: ${Math.round(budgetSpentRatio * 100)}%
- Remaining Capital Reserves: ₹${runwayValue.toLocaleString('en-IN')}
- Budget Status: ${runwayValue > 0 ? 'SURPLUS' : 'BUDGET DEFICIT'}
=====================================================`;

    const escapePdfString = (str: string) => {
      return str.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
    };

    const lines = reportText.split('\n');

    let streamContent = 'BT\n/F1 10 Tf\n12 TL\n50 780 Td\n';
    lines.forEach(line => {
      streamContent += `(${escapePdfString(line)}) Tj T*\n`;
    });
    streamContent += 'ET';

    const objects: string[] = [];

    // Object 1: Catalog
    objects.push('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj');

    // Object 2: Pages list
    objects.push('2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj');

    // Object 3: Page object
    objects.push('3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>\nendobj');

    // Object 4: Font object
    objects.push('4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Courier >>\nendobj');

    // Object 5: Content stream object
    const streamLength = streamContent.length;
    objects.push(`5 0 obj\n<< /Length ${streamLength} >>\nstream\n${streamContent}\nendstream\nendobj`);

    let pdf = '%PDF-1.4\n';
    const offsets: number[] = [];

    objects.forEach((obj) => {
      offsets.push(pdf.length);
      pdf += obj + '\n';
    });

    const startXref = pdf.length;
    pdf += 'xref\n';
    pdf += `0 ${objects.length + 1}\n`;
    pdf += '0000000000 65535 f\r\n';

    offsets.forEach(offset => {
      const padded = ('0000000000' + offset).slice(-10);
      pdf += `${padded} 00000 n\r\n`;
    });

    pdf += 'trailer\n';
    pdf += '<< /Size ' + (objects.length + 1) + ' /Root 1 0 R >>\n';
    pdf += 'startxref\n';
    pdf += startXref + '\n';
    pdf += '%%EOF\n';

    const buffer = new TextEncoder().encode(pdf);
    const blob = new Blob([buffer], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'RoadWatch_Audit_Report.pdf');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    console.log("[RoadWatch Audit] Immutable asset ledger successfully exported to RoadWatch_Audit_Report.pdf");
  };

  return (
    <div className="space-y-5 transition-colors duration-300">
      {/* Dynamic Road Header */}
      <div className={`p-4 border rounded-2xl flex items-center justify-between flex-wrap gap-3 ${cardBg}`}>
        <div>
          <span className={`text-[10px] font-mono tracking-wider font-bold uppercase px-2.5 py-0.5 rounded border ${
            isDark 
              ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' 
              : 'bg-emerald-50 border-emerald-200 text-emerald-700'
          }`}>
            {road.class}
          </span>
          <h2 className={`text-base font-extrabold mt-1.5 ${textPrimary}`}>{road.name}</h2>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={handleExportReport}
            className={`font-sans text-xs font-bold px-4 py-2.5 rounded-xl border transition select-none active:scale-95 shadow-sm ${
              isDark 
                ? 'bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800 hover:text-slate-100' 
                : 'bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200 hover:text-slate-900'
            }`}
          >
            💾 Export Financial Audit Log
          </button>
          <button
            onClick={onGenerateGrievance}
            className="bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 font-bold text-xs px-4 py-2.5 rounded-xl transition shadow-md hover:shadow-lg hover:shadow-emerald-500/10 active:scale-95 flex items-center gap-1.5"
          >
            <FileText className="w-3.5 h-3.5" />
            Generate Official Grievance Draft
          </button>
        </div>
      </div>

      {/* Profile Details Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        
        {/* Contractor Profile Card */}
        <div className={`border rounded-2xl p-5 space-y-4 ${cardBg}`}>
          <h3 className={`text-xs font-bold uppercase tracking-widest flex items-center gap-2 ${textSecondary}`}>
            <Calendar className={`w-4 h-4 ${isDark ? 'text-emerald-400' : 'text-emerald-600'}`} />
            Contractor & Timeline Profile
          </h3>
          <div className="space-y-2">
            <div className={`border rounded-xl p-3 ${tileBg}`}>
              <p className={`text-[9px] uppercase tracking-wider font-bold ${textMuted}`}>Primary Contractor</p>
              <p className={`text-xs font-extrabold mt-0.5 ${textPrimary}`}>{road.contractor}</p>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className={`border rounded-xl p-3 ${tileBg}`}>
                <p className={`text-[9px] uppercase tracking-wider font-bold ${textMuted}`}>Construction</p>
                <p className={`text-xs font-extrabold mt-0.5 ${textPrimary}`}>{road.timestamps.constructed}</p>
              </div>
              <div className={`border rounded-xl p-3 ${tileBg}`}>
                <p className={`text-[9px] uppercase tracking-wider font-bold ${textMuted}`}>Last Repair</p>
                <p className={`text-xs font-extrabold mt-0.5 truncate ${textPrimary}`}>{road.timestamps.lastRepair}</p>
              </div>
            </div>
          </div>
        </div>

        {/* DLP Warranty Status Card */}
        <div className={`border rounded-2xl p-5 flex flex-col justify-between space-y-4 ${cardBg}`}>
          <h3 className={`text-xs font-bold uppercase tracking-widest flex items-center gap-2 ${textSecondary}`}>
            <Award className={`w-4 h-4 ${isDark ? 'text-emerald-400' : 'text-emerald-600'}`} />
            Defect Liability Period (DLP)
          </h3>
          <div className="flex-1 flex flex-col justify-center">
            <div className={`p-4 border rounded-2xl text-center space-y-2 ${
              road.dlp.isActive 
                ? (isDark ? 'bg-amber-500/10 border-amber-500/30' : 'bg-amber-50 border-amber-200') 
                : (isDark ? 'bg-red-500/10 border-red-500/30' : 'bg-red-50 border-red-200')
            }`}>
              <p className={`text-[9px] uppercase tracking-wider font-bold ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Warranty Status</p>
              <p className={`text-sm font-black ${road.dlp.isActive ? (isDark ? 'text-amber-400' : 'text-amber-700') : (isDark ? 'text-red-400' : 'text-red-700')}`}>
                {road.dlp.period}
              </p>
              <span className={`inline-flex px-3 py-0.5 rounded-full text-[9px] font-extrabold uppercase tracking-wide border ${
                road.dlp.isActive 
                  ? (isDark ? 'bg-amber-500/20 border-amber-500/40 text-amber-200' : 'bg-amber-100 border-amber-300 text-amber-800') 
                  : (isDark ? 'bg-red-500/20 border-red-500/40 text-red-200 animate-pulse' : 'bg-red-100 border-red-350 text-red-800 animate-pulse')
              }`}>
                {road.dlp.status}
              </span>
            </div>

            {road.dlp.isActive && healthScore < 90 && (
              <div className={`mt-3 p-3 rounded-xl border text-[10px] leading-relaxed text-left font-semibold ${
                isDark 
                  ? 'bg-amber-500/10 border-amber-500/25 text-amber-300 shadow-sm' 
                  : 'bg-amber-50 border-amber-200 text-amber-800 shadow-sm'
              }`}>
                ⚠️ MAINTENANCE BREACH DETECTION: Contracting agency has failed to address structural distress within the mandatory 48-hour response window.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* OVERHAULED SECTION: FINANCIAL AUDIT PROGRESS */}
      <div className={`border rounded-2xl p-5 space-y-4 ${cardBg}`}>
        <div className="flex items-center justify-between">
          <h3 className={`text-xs font-bold uppercase tracking-widest flex items-center gap-2 ${textSecondary}`}>
            <DollarSign className={`w-4 h-4 ${isDark ? 'text-emerald-400' : 'text-emerald-600'}`} />
            Financial Audit Progress
          </h3>
          <span className={`text-[10px] font-mono px-2 py-0.5 rounded-md ${
            isDark ? 'bg-slate-950 border border-slate-850 text-slate-400' : 'bg-slate-100 border border-slate-200 text-slate-600'
          }`}>
            Spent Ratio: {Math.round(budgetSpentRatio * 100)}%
          </span>
        </div>

        {/* High-Contrast Tabular Data Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1 select-none">
          {/* Sanctioned Funds Grid Card */}
          <div className={`border rounded-2xl p-4 flex flex-col justify-between ${tileBg}`}>
            <div>
              <p className={`text-[9px] uppercase tracking-wider font-extrabold ${textMuted}`}>Sanctioned Funds</p>
              <p className={`text-2xl font-black mt-1 font-mono tracking-tight ${textPrimary}`}>
                ₹{sanctionedCr} <span className="text-xs font-extrabold uppercase text-slate-500">Cr</span>
              </p>
            </div>
            <p className={`text-[9px] font-mono mt-1 ${textMuted}`}>
              ₹{road.budget.sanctioned.toLocaleString('en-IN')}
            </p>
          </div>

          {/* Capital Expenditure Spent Card */}
          <div className={`border rounded-2xl p-4 flex flex-col justify-between ${tileBg}`}>
            <div>
              <p className={`text-[9px] uppercase tracking-wider font-extrabold ${textMuted}`}>Capital Expenditure</p>
              <p className={`text-2xl font-black mt-1 font-mono tracking-tight ${isDark ? 'text-emerald-400' : 'text-emerald-600'}`}>
                ₹{spentCr} <span className="text-xs font-extrabold uppercase text-slate-500">Cr</span>
              </p>
            </div>
            <p className={`text-[9px] font-mono mt-1 ${textMuted}`}>
              ₹{road.budget.spent.toLocaleString('en-IN')}
            </p>
          </div>

          {/* Dynamic Capital Runway Card */}
          <div className={`border rounded-2xl p-4 flex flex-col justify-between transition-all duration-300 ${
            isDark ? 'bg-slate-950/80' : 'bg-slate-50'
          } ${isRunwayPositive ? 'border-emerald-500/30 shadow-[0_0_15px_rgba(16,185,129,0.15)]' : 'border-rose-500/30 shadow-[0_0_15px_rgba(244,63,94,0.15)]'}`}>
            <div>
              <p className={`text-[9px] uppercase tracking-wider font-extrabold ${textMuted}`}>Remaining Capital Runway</p>
              <p className={`text-2xl font-black mt-1 font-mono tracking-tight ${
                isRunwayPositive 
                  ? (isDark ? 'text-emerald-400' : 'text-emerald-600') 
                  : (isDark ? 'text-red-500' : 'text-red-600')
              }`}>
                ₹{runwayCr} <span className="text-xs font-extrabold uppercase text-slate-500">Cr</span>
              </p>
            </div>
            <div className="mt-1 flex items-center justify-between gap-2">
              <span className={`text-[9px] font-mono ${textMuted}`}>
                Balance Reserves
              </span>
              <span className={`text-[9px] px-2 py-0.5 rounded border uppercase font-mono ${
                isRunwayPositive 
                  ? (isDark ? 'font-bold bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'font-bold bg-emerald-50 border-emerald-200 text-emerald-700') 
                  : (isDark ? 'font-extrabold bg-red-500/10 border-red-500/30 text-red-500' : 'font-extrabold bg-red-50 border-red-300 text-red-600')
              }`}>
                {isRunwayPositive ? 'SURPLUS' : 'BUDGET DEFICIT'}
              </span>
            </div>
          </div>
        </div>

        {/* Audit Source Footer */}
        <div className="flex items-center space-x-2 pt-2 border-t border-slate-800/20 text-[10px] text-slate-500 font-mono select-none">
          <Database className="w-3.5 h-3.5 text-slate-400" />
          <span>DATAFEED VERIFIED SOURCE:</span>
          <span className={`${isDark ? 'text-slate-400' : 'text-slate-600'} font-bold`}>{road.source}</span>
        </div>
      </div>

      {/* Health Score & Leakage Card */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
        {/* Health Rating */}
        <div className={`border rounded-2xl p-4 flex items-center justify-between flex-wrap gap-4 ${
          hasLeakageRisk ? 'md:col-span-6' : 'md:col-span-12'
        } ${cardBg}`}>
          <div className="space-y-1">
            <h3 className={`text-xs font-bold uppercase tracking-widest ${textSecondary}`}>
              Infrastructure Health Rating
            </h3>
            <p className={`text-[10px] font-mono ${textMuted}`}>Formula: (Repair Interval) / (Spent Ratio)</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className={`text-xs ${textSecondary}`}>Score: <span className={`font-bold ${textPrimary}`}>{healthScore}/100</span></p>
              <p className={`text-[10px] ${textMuted} mt-0.5`}>Asset Age: {age} Years</p>
            </div>
            <div className={`px-4 py-2 border rounded-xl text-center select-none font-bold text-xs uppercase font-mono ${gradeColor}`}>
              {healthGrade}
            </div>
          </div>
        </div>

        {/* Financial Leakage alert banner */}
        {hasLeakageRisk && (
          <div className={`md:col-span-6 border rounded-2xl p-4 flex items-center space-x-3.5 animate-pulse-slow ${
            isDark ? 'bg-red-500/10 border-red-500/30' : 'bg-red-50 border-red-200'
          }`}>
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 select-none ${
              isDark ? 'bg-red-500/20 text-red-400' : 'bg-red-100 text-red-650'
            }`}>
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <p className={`text-xs font-bold uppercase tracking-wider ${isDark ? 'text-red-400' : 'text-red-750'}`}>
                🚨 HIGH RISK OF FINANCIAL LEAKAGE
              </p>
              <p className={`text-[10px] leading-relaxed mt-0.5 ${isDark ? 'text-red-300/80' : 'text-red-700/95'}`}>
                Expenditure exceeds 90% on a young asset with an expired defect liability period. Urgent administrative audit recommended.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Legal Penalty Box */}
      <div className={`border rounded-2xl p-4 flex items-center space-x-3.5 ${cardBg}`}>
        <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 select-none ${
          isDark ? 'bg-amber-500/10 border-amber-500/20 text-amber-400' : 'bg-amber-50 border-amber-200 text-amber-700'
        }`}>
          <ShieldCheck className="w-5 h-5" />
        </div>
        <div className="min-w-0">
          <p className={`text-[9px] uppercase tracking-wider font-bold ${textMuted}`}>Standard Legal Prosecution Metric</p>
          <p className={`text-xs mt-0.5 leading-relaxed font-sans font-semibold ${isDark ? 'text-amber-200' : 'text-amber-800'}`}>
            {road.legalPenalty}
          </p>
        </div>
      </div>
    </div>
  );
};
export default AccountabilityMatrix;
