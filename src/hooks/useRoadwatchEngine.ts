import { useState, useCallback } from 'react';
import mockRoadData from '../data/mockRoads.json';

export interface Contractor {
  name: string;
  lastRelayingDate: string;
  defectLiabilityPeriod: string;
  isActiveDLP: boolean;
  warrantyEnd: string;
}

export interface Budget {
  sanctioned: number;
  spent: number;
}

export interface Authority {
  name: string;
  designation: string;
  email: string;
  phone: string;
  office?: string;
}

export interface Coordinates {
  lat: number;
  lng: number;
}

export interface RoadSegment {
  id: string;
  name: string;
  type: string;
  coordinates: Coordinates;
  radius: number;
  contractor: Contractor;
  budget: Budget;
  authority: Authority;
  issues: string[];
}

export interface Message {
  id: string;
  sender: 'user' | 'agent';
  text: string;
  timestamp: string;
  showGrievanceButton?: boolean;
  isEdgeResponse?: boolean;
}

export function generateOfficialGrievance(road: RoadSegment): string {
  const dateStr = new Date().toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
  
  const sanctionedCr = (road.budget.sanctioned / 10000000).toFixed(2);
  const spentCr = (road.budget.spent / 10000000).toFixed(2);
  const utilization = ((road.budget.spent / road.budget.sanctioned) * 100).toFixed(1);

  return `To,
The ${road.authority.designation} (${road.authority.name}),
${road.authority.office || 'Government Public Works Department'},
Email: ${road.authority.email} | Phone: ${road.authority.phone}

Date: ${dateStr}

SUBJECT: MANDATORY INFRASTRUCTURE REPAIR & AUDIT DIRECTIVE - SEGMENT: ${road.name.toUpperCase()}

Respected Sir/Madam,

This is a formal citizen accountability grievance filed via RoadWatch Geofencing Systems regarding critical safety lapses and asset quality compromises identified on the segment "${road.name}" (${road.type}).

Our public contract audits show the following contract parameters for this segment:
- PRIMARY CONTRACTOR: ${road.contractor.name}
- WORK COMPLETED/RELAYED: ${road.contractor.lastRelayingDate}
- DEFECT LIABILITY PERIOD (DLP): ${road.contractor.defectLiabilityPeriod}
- CURRENT DLP STATUS: ${road.contractor.isActiveDLP ? 'UNDER ACTIVE COMPLIANCE WARRANTY' : 'WARRANTY EXPIRED (PENALTY AUDIT COMMENCED)'}

FINANCIAL PUBLIC DISCLOSURE MATRIX:
- SANCTIONED BUDGET: INR ${sanctionedCr} Crores (₹${road.budget.sanctioned.toLocaleString('en-IN')})
- ACTUAL CAPITAL SPENT: INR ${spentCr} Crores (₹${road.budget.spent.toLocaleString('en-IN')})
- BUDGET DRAIN RATIO: ${utilization}%

Under current specifications, severe compromises in pavement quality and public safety assets have been logged:
${road.issues.map((issue, idx) => `  [FATAL ISSUE ${idx + 1}] ${issue}`).join('\n')}

Based on the above findings, we petition your department to immediately initiate:
1. An on-site engineering audit to measure asphalt binder ratios and layer compaction indices.
2. ${road.contractor.isActiveDLP 
  ? `Enforcement of immediate contractor liability repairs under standard DLP parameters at zero cost to the state prior to warranty expiry.` 
  : `Liquidated damages recovery from ${road.contractor.name} for premature road failure and public hazard creation.`}
3. Emergency safety signaling installations on the segment.

Please acknowledge receipt of this electronic audit report and reply within 14 statutory business days.

Sincerely,
RoadWatch Safety Auditor & Citizen Representative
[Digitally Verified - Geofence Tracker]
[IIT Madras Road Safety Hackathon 2026]`;
}

export function useRoadwatchEngine() {
  const roads = mockRoadData as RoadSegment[];

  // 1. simulatedLocation: String state (NH-44 Hyderabad Bypass is default)
  const [simulatedLocation, setSimulatedLocation] = useState<string>("NH-44 Hyderabad Bypass");
  
  // 2. isOffline: Boolean state
  const [isOffline, setIsOffline] = useState<boolean>(false);
  
  // 3. activeRoadData: Derived synchronously to avoid calling setState in an effect
  const activeRoadData = roads.find(r => r.name === simulatedLocation) || null;
  
  // 4. chatMessages: Array state initialized with welcome message to avoid setState in effect
  const [chatMessages, setChatMessages] = useState<Message[]>(() => {
    const defaultLocation = "NH-44 Hyderabad Bypass";
    const matched = roads.find(r => r.name === defaultLocation) || null;
    const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    return [
      {
        id: 'welcome-agent',
        sender: 'agent',
        text: `🛡️ **Welcome to RoadWatch Geofenced Infrastructure Auditor v2026** for the IIT Madras Road Safety Hackathon. 

This platform uses active geofencing boundaries to audit public contractor liability, budget utilization, and defect liability terms dynamically. 

📍 **Simulation locked on:** \`NH-44 Hyderabad Bypass\`
📊 **Contractor under review:** \`${matched?.contractor.name || 'MegaCorp Infra'}\`
💡 *Try typing "report pothole", "show budget details", or "check contractor liability" in the compliance chat on the right.*`,
        timestamp
      }
    ];
  });

  // Grievance Modal utility state
  const [grievanceModalOpen, setGrievanceModalOpen] = useState<boolean>(false);

  // Handle location update and insert automatic Geofence sync chat message
  const triggerLocationChange = useCallback((locationName: string) => {
    setSimulatedLocation(locationName);
    const matched = roads.find(r => r.name === locationName);
    
    if (matched) {
      const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      
      const newMessages: Message[] = [
        {
          id: `sys-user-${Date.now()}`,
          sender: 'user',
          text: `Simulating GPS transition. Telemetry coordinates locked onto geofence: [${matched.name}]`,
          timestamp
        },
        {
          id: `sys-agent-${Date.now() + 1}`,
          sender: 'agent',
          isEdgeResponse: isOffline,
          text: isOffline
            ? `⚡ [EDGE-AI SYNC] Geofence matched locally! Located segment: **${matched.name}**. Pulled administrative profile from offline memory cache. Contractor is **${matched.contractor.name}**. Pothole reporting pipeline is ARMED.`
            : `🛰️ [CLOUD SYNC] Geofencing locks confirmed. Core servers updated. Target Segment: **${matched.name}** [${matched.type}]. Live telemetry analysis complete: Pavement defects verified, DLP status updated to **${matched.contractor.defectLiabilityPeriod}**. Ready for compliance auditing.`,
          timestamp
        }
      ];

      setChatMessages(prev => [...prev, ...newMessages]);
    }
  }, [isOffline, roads]);

  // 5. generateGrievanceDraft(): Takes activeRoadData and returns formal pre-filled letter string
  const generateGrievanceDraft = useCallback(() => {
    if (!activeRoadData) return "No active road segment selected in Geofence coordinates.";
    return generateOfficialGrievance(activeRoadData);
  }, [activeRoadData]);

  // Handle manual/offline state switch with notification messages
  const toggleOffline = useCallback(() => {
    setIsOffline(prev => {
      const nextState = !prev;
      const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      
      const syncMsg: Message = {
        id: `toggle-msg-${Date.now()}`,
        sender: 'agent',
        isEdgeResponse: nextState,
        text: nextState
          ? `⚡ [EDGE-AI SYNC] NETWORK DROPPED. Switching to high-speed local WebAssembly engine. Encrypted offline cache loaded. Core accountability matrices remain fully functional. Chat borders glowing amber for offline alert.`
          : `🛰️ [CLOUD SYNC] CONNECTION RESTORED. Synced local buffer with national grievance registries. Database sockets running live on NHAI/PWD centralized servers.`,
        timestamp
      };

      setChatMessages(msgs => [...msgs, syncMsg]);
      return nextState;
    });
  }, []);

  // Handle user compliance queries and return smart responses
  const handleUserQuery = useCallback((text: string) => {
    if (!text.trim()) return;

    const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const userMsg: Message = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text,
      timestamp
    };

    setChatMessages(prev => [...prev, userMsg]);

    // Analyze query context
    setTimeout(() => {
      const query = text.toLowerCase();
      let reply: string;
      let showGrievanceButton = false;

      if (!activeRoadData) {
        reply = isOffline
          ? "⚡ [EDGE-AI SYNC] Error: Geofence coordinates empty in local storage. Please select a valid simulated segment in the header dropdown to enable auditing."
          : "🛰️ [CLOUD SYNC] Error: Out-of-bounds telemetry received. Central registry has no active contract records for your current coordinate set. Select a road preset in the controls above.";
      } else {
        const roadName = activeRoadData.name;
        const contractorName = activeRoadData.contractor.name;
        const dlpStatus = activeRoadData.contractor.defectLiabilityPeriod;
        const authName = activeRoadData.authority.name;
        const authRole = activeRoadData.authority.designation;

        const isBudgetQuery = query.includes('budget') || query.includes('spend') || query.includes('cost') || query.includes('money') || query.includes('financial') || query.includes('crore') || query.includes('cr');
        const isContractorQuery = query.includes('contractor') || query.includes('vendor') || query.includes('builder') || query.includes('liability') || query.includes('dlp') || query.includes('warranty');
        const isPotholeQuery = query.includes('pothole') || query.includes('defect') || query.includes('issue') || query.includes('crack') || query.includes('report') || query.includes('grievance') || query.includes('file');

        if (isPotholeQuery) {
          showGrievanceButton = true;
          if (isOffline) {
            reply = `⚡ [EDGE-AI SYNC] Local telemetry matching positive for safety lapses on **${roadName}**. Heavy distress indicators logged into cache block. 
            
Pothole defect successfully routed on the local ledger to **${authRole} (${authName})**. 

🔒 *We have generated a formal grievance draft inside your secure sandboxed offline memory.* Click the button below to view, verify, and copy the completed legal complaint letter.`;
          } else {
            reply = `🛰️ [CLOUD SYNC] GPS coordinate match: Pavement integrity failures confirmed on **${roadName}**. 
            
Your telemetry report has been validated and queued for dispatch to **${authRole} (${authName})** via secure governmental mail gates. 

Click below to review, digitally sign, and download the official grievance directive for public record:`;
          }
        } else if (isContractorQuery) {
          const dlpColorText = activeRoadData.contractor.isActiveDLP 
            ? "ACTIVE (Fully responsible for immediate repairs)" 
            : "EXPIRED (Contractor warranty has lapsed. Public penalties and new government bids required)";

          if (isOffline) {
            reply = `⚡ [EDGE-AI SYNC] Queried local SQLite database:
• **Contractor Name:** ${contractorName}
• **Relaying date:** ${activeRoadData.contractor.lastRelayingDate}
• **Liability Warranty:** ${dlpStatus} (${dlpColorText}).`;
          } else {
            reply = `🛰️ [CLOUD SYNC] Fetched compliance data registry from server:
• **Primary Contractor:** ${contractorName}
• **Relaying Date:** ${activeRoadData.contractor.lastRelayingDate}
• **Defect Liability Period (DLP):** ${dlpStatus}
• **Status:** ${dlpColorText}
• **Asset Integrity Index:** ${activeRoadData.contractor.isActiveDLP ? '65% (Deteriorating)' : '32% (Critical Failure State)'}.`;
          }
        } else if (isBudgetQuery) {
          const sanctioned = (activeRoadData.budget.sanctioned / 10000000).toFixed(2);
          const spent = (activeRoadData.budget.spent / 10000000).toFixed(2);
          const utilization = ((activeRoadData.budget.spent / activeRoadData.budget.sanctioned) * 100).toFixed(1);
          const overspentWarning = Number(utilization) >= 95 
            ? `⚠️ **WARNING: Capital utilization at ${utilization}% exceeds safety thresholds! Over 95% of public funds spent but severe defects remain active on segment.**`
            : `📊 Financial utilization is healthy at ${utilization}%.`;

          if (isOffline) {
            reply = `⚡ [EDGE-AI SYNC] Decrypted budget ledger in RAM:
• **Sanctioned Budget:** ₹${sanctioned} Crores
• **Spent Budget:** ₹${spent} Crores
• **Capital Drain Ratio:** ${utilization}%
${overspentWarning}`;
          } else {
            reply = `🛰️ [CLOUD SYNC] Retrieved treasury accounting sheet:
• **Sanctioned Public Budget:** ₹${sanctioned} Crores (₹${activeRoadData.budget.sanctioned.toLocaleString('en-IN')})
• **Actual Spent Capital:** ₹${spent} Crores (₹${activeRoadData.budget.spent.toLocaleString('en-IN')})
• **Financial Utilization:** ${utilization}%
${overspentWarning}`;
          }
        } else if (query.includes('clear') || query.includes('reset')) {
          setChatMessages([
            {
              id: 'welcome-agent',
              sender: 'agent',
              text: `🧹 **Chat feed cleared.** Ready to receive geofenced infrastructure queries for **${roadName}**. Ask about defects, contractor terms, or budget utilization.`,
              timestamp
            }
          ]);
          return;
        } else {
          if (isOffline) {
            reply = `⚡ [EDGE-AI SYNC] offline AI Assistant here. I can query contract metrics for **${roadName}** instantly.
            
*Suggested Queries:*
• "Report road defect / pothole" -> Generate grievance draft.
• "Check contractor details" -> View contractor & DLP.
• "Audit budget utilization" -> Show financial charts.`;
          } else {
            reply = `🛰️ [CLOUD SYNC] Active Geofence Session established on **${roadName}**.
            
What would you like me to audit?
• Type **"report pothole"** to generate the official grievance letter addressed to **${authRole}**.
• Type **"contractor"** to check vendor liability and active warrant period.
• Type **"budget"** to audit public expenditure against actual pavement conditions.`;
          }
        }
      }

      const agentMsg: Message = {
        id: `agent-${Date.now()}`,
        sender: 'agent',
        text: reply,
        timestamp,
        showGrievanceButton,
        isEdgeResponse: isOffline
      };

      setChatMessages(prev => [...prev, agentMsg]);
    }, 400);
  }, [activeRoadData, isOffline]);

  return {
    simulatedLocation,
    isOffline,
    activeRoadData,
    chatMessages,
    generateGrievanceDraft,
    triggerLocationChange,
    toggleOffline,
    handleUserQuery,
    grievanceModalOpen,
    setGrievanceModalOpen
  };
}
