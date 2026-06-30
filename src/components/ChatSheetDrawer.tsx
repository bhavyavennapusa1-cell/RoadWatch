import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, X, AlertTriangle, FileText, Cpu } from 'lucide-react';
import { AIInput } from './ui/ai-input';
import type { RegionConfig } from '../App';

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

interface ChatMessage {
  id: string;
  sender: 'user' | 'agent';
  text: string;
  timestamp: string;
}

interface ChatSheetDrawerProps {
  road: RoadData | null;
  isOffline: boolean;
  onGenerateGrievance: () => void;
  theme: 'light' | 'dark';
  sys: RegionConfig;
  /** Display name of the currently active road from sys.roads (or road.name for APAC) */
  activeRoadName: string;
  /** Road type/class label from sys.roads (or road.class for APAC) */
  activeRoadType: string;
}

const ACTION_CHIPS = [
  "Who built this road?",
  "Show financial tracking",
  "Check repair history",
  "View Legal Liability Rules"
];

export const ChatSheetDrawer: React.FC<ChatSheetDrawerProps> = ({ road, isOffline, onGenerateGrievance, theme, sys, activeRoadName, activeRoadType }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const feedEndRef = useRef<HTMLDivElement>(null);
  const isDark = theme === 'dark';

  // Auto scroll chat
  useEffect(() => {
    feedEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Welcome message when road segment, region, or active road name changes.
  // Dependency array includes activeRoadName, activeRoadType, and sys.label so
  // the bubble re-fires for non-APAC regions where `road` is always null and
  // would otherwise never trigger a re-render on dropdown / region switches.
  useEffect(() => {
    // Fire the "radar locked" branch whenever a meaningful road name is resolved —
    // covers both the live APAC DB object and the synthetic global stub path.
    const hasActiveSegment = road !== null || (activeRoadName && activeRoadName !== 'Unknown Asset');
    if (hasActiveSegment) {
      setMessages([
        {
          id: 'welcome',
          sender: 'agent',
          text: `Radar Locked! Matched active segment: **${activeRoadName}** (${activeRoadType}). Auditing contractor files under ${sys.label} directives. Ask me anything!`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } else {
      setMessages([
        {
          id: 'welcome',
          sender: 'agent',
          text: "System initialized. Waiting for satellite coordinates lock-on. Please select a simulated asset segment above.",
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    }
  }, [road, activeRoadName, activeRoadType, sys.label]); // eslint-disable-line react-hooks/exhaustive-deps

  const pushMessage = (sender: 'user' | 'agent', rawText: string) => {
    let text = rawText;
    if (sender === 'agent' && isOffline) {
      text = `⚡ [EDGE-AI LOCAL COGNITION] ${rawText}`;
    }

    const newMsg: ChatMessage = {
      id: `msg-${Date.now()}-${sender}`,
      sender,
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setMessages((prev) => [...prev, newMsg]);
  };

  const handleQuery = (query: string) => {
    // Add user message
    pushMessage('user', query);

    // Simulate AI response delay
    setTimeout(() => {
      if (!road) {
        pushMessage('agent', "Offline cache has no active geofence segments loaded. Please lock GPS coordinate tracks first.");
        return;
      }

      const q = query.toLowerCase();
      let reply = "";

      if (q.includes('who built') || q.includes('contractor')) {
        reply = `This stretch was contracted to **${road.contractor}**, with construction completed in **${road.timestamps.constructed}**. Defect Liability terms: **${road.dlp.period}**.`;
      } else if (q.includes('financial') || q.includes('budget') || q.includes('spent') || q.includes('cost')) {
        const sanctionedCr = (road.budget.sanctioned / 10000000).toFixed(2);
        const spentCr = (road.budget.spent / 10000000).toFixed(2);
        const utilization = Math.round((road.budget.spent / road.budget.sanctioned) * 100);
        reply = `Capital utilization audit shows **₹${spentCr} Crores** spent against a sanctioned budget of **₹${sanctionedCr} Crores** (${utilization}% utilized). Data sourced from the **${road.source}**.`;
      } else if (q.includes('repair') || q.includes('history')) {
        reply = `Historical registers indicate last major repair operations took place in **${road.timestamps.lastRepair}**. DLP liability state: **${road.dlp.status}**.`;
      } else if (q.includes('legal') || q.includes('rules') || q.includes('penalty') || q.includes('liability')) {
        reply = `Legal Audit Compliance Check: **${road.legalPenalty}**`;
      } else {
        reply = `Diagnostic analysis for **${road.name}**: Identified defects include ${road.issues.join("; ")}. Authority in charge: **${road.authority.designation}**.`;
      }

      pushMessage('agent', reply);
    }, 550);
  };

  const handleAIInputSubmit = (text: string, images: string[]) => {
    pushMessage('user', text);
    if (images.length > 0) {
      pushMessage('user', `[Uploaded ${images.length} field defect photo attachments]`);
    }

    setTimeout(() => {
      let reply = "Defect photographs indexed successfully. ";
      if (road) {
        reply += `Running visual inspection analysis against **${road.name}** standard contract terms. The contractor **${road.contractor}** is ${road.dlp.isActive ? 'currently liable' : 'no longer liable'} under standard DLP guidelines. Legal penalty action matches: **${road.legalPenalty}**.`;
      } else {
        reply += "No road segment active inside geofence boundaries to audit attachments against.";
      }
      pushMessage('agent', reply);
    }, 600);
  };

  // Theming classes
  const drawerBg = isDark ? 'bg-slate-900 border-slate-800' : 'bg-slate-50 border-slate-200';
  const textPrimary = isDark ? 'text-slate-100' : 'text-slate-900';
  const textSecondary = isDark ? 'text-slate-400' : 'text-slate-500';
  const bubbleUser = isDark 
    ? 'bg-slate-800 border-slate-700/60 text-slate-100' 
    : 'bg-emerald-500/10 border-emerald-500/20 text-slate-800';
  const bubbleAgent = isDark 
    ? 'bg-slate-950 border-slate-850 text-slate-200' 
    : 'bg-white border-slate-200 text-slate-700 shadow-sm';
  const quickChipStyle = isDark 
    ? 'bg-slate-950 border-slate-800 hover:border-emerald-500/30 text-slate-300 hover:text-emerald-300' 
    : 'bg-white border-slate-200 hover:border-emerald-500/30 text-slate-600 hover:text-emerald-700 shadow-sm';

  return (
    <>
      {/* FLOATING ACTION TRIGGER BUTTON */}
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 z-40 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-black px-5 py-4 rounded-full shadow-2xl flex items-center gap-2 group transition duration-300 active:scale-95 animate-bounce-slow"
      >
        <Sparkles className="w-5 h-5 text-slate-950 group-hover:rotate-12 transition-transform" />
        <span>Consult RoadWatch AI</span>
      </button>

      {/* DRAWER LAYOUT OVERLAY */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop Blur Overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-xs"
            />

            {/* Sliding Drawer Container */}
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 190 }}
              className={`fixed top-0 right-0 bottom-0 z-50 w-full sm:w-[460px] border-l shadow-2xl flex flex-col overflow-hidden transition-colors duration-300 ${drawerBg}`}
            >
              {/* Drawer Header */}
              <div className={`px-5 py-4 flex items-center justify-between border-b ${
                isDark ? 'bg-slate-900/90 border-slate-800' : 'bg-white/90 border-slate-200 shadow-sm'
              }`}>
                <div className="flex items-center space-x-2.5">
                  <div className={`w-9 h-9 rounded-lg border flex items-center justify-center select-none ${
                    isDark ? 'bg-emerald-500/15 border-emerald-500/25 text-emerald-400' : 'bg-emerald-50 border-emerald-200 text-emerald-600'
                  }`}>
                    <Cpu className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className={`font-extrabold text-sm ${textPrimary}`}>RoadWatch Edge Intelligence</h3>
                    <p className={`text-[10px] ${textSecondary}`}>Public Infrastructure Audit Companion</p>
                  </div>
                </div>
                <button
                  onClick={() => setIsOpen(false)}
                  className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${
                    isDark ? 'hover:bg-slate-800 text-slate-400 hover:text-slate-200' : 'hover:bg-slate-100 text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Edge/Offline Sync Status */}
              {isOffline && (
                <div className={`px-5 py-2 flex items-center space-x-2 text-[10px] font-bold border-b select-none ${
                  isDark ? 'bg-amber-500/10 border-amber-500/20 text-amber-400' : 'bg-amber-50 border-amber-200 text-amber-800'
                }`}>
                  <AlertTriangle className="w-3.5 h-3.5 animate-pulse" />
                  <span>Offline Edge Sync Active: Computing queries locally inside SRAM Cache</span>
                </div>
              )}

              {/* Chat Feed Messages */}
              <div className="flex-1 overflow-y-auto p-5 space-y-4">
                {messages.map((msg) => {
                  const isUser = msg.sender === 'user';
                  return (
                    <div key={msg.id} className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-[85%] rounded-2xl px-4 py-3 text-xs md:text-sm leading-relaxed border shadow-md ${
                        isUser ? bubbleUser : bubbleAgent
                      }`}>
                        <p className="whitespace-pre-line font-sans font-medium">{msg.text}</p>
                        <span className="text-[9px] text-slate-500 mt-1 block text-right font-mono">
                          {msg.timestamp}
                        </span>
                      </div>
                    </div>
                  );
                })}
                <div ref={feedEndRef} />
              </div>

              {/* Quick Action Chips Feed */}
              {road && (
                <div className={`px-5 py-2 flex flex-wrap gap-1.5 overflow-x-auto select-none border-t ${
                  isDark ? 'bg-slate-900 border-slate-800' : 'bg-slate-100 border-slate-200/60'
                }`}>
                  {ACTION_CHIPS.map((chip, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleQuery(chip)}
                      className={`text-[10px] font-extrabold rounded-lg px-2.5 py-1.5 transition active:scale-95 shrink-0 border ${quickChipStyle}`}
                    >
                      {chip}
                    </button>
                  ))}
                </div>
              )}

              {/* Grievance Action Card */}
              {road && (
                <div className={`px-5 py-3.5 flex items-center justify-between gap-3 shrink-0 border-t ${
                  isDark ? 'bg-slate-950 border-slate-800/80' : 'bg-slate-100 border-slate-200'
                }`}>
                  <div className="min-w-0">
                    <p className={`text-[10px] font-bold uppercase truncate ${textPrimary}`}>{activeRoadName.toUpperCase()}</p>
                    <p className={`text-[9px] uppercase tracking-wider font-mono font-bold ${
                      isDark ? 'text-emerald-400' : 'text-emerald-600'
                    }`}>{sys.label.toUpperCase()} COMPLIANCE ACTIVE</p>
                  </div>
                  <button
                    onClick={onGenerateGrievance}
                    className={`text-[10px] font-extrabold py-2.5 px-3 rounded-lg flex items-center gap-1 shrink-0 border transition ${
                      isDark 
                        ? 'bg-slate-900 border-slate-800 hover:border-emerald-500/30 hover:text-emerald-400 text-slate-200' 
                        : 'bg-white border-slate-200 hover:border-emerald-500/30 hover:text-emerald-650 text-slate-700 shadow-sm'
                    }`}
                  >
                    <FileText className="w-3.5 h-3.5" />
                    📄 Draft Grievance
                  </button>
                </div>
              )}

              {/* Custom AI Input */}
              <div className={`p-4 border-t shrink-0 ${
                isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
              }`}>
                <AIInput onSubmit={handleAIInputSubmit} disabled={isOffline && !road} />
              </div>

            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};
export default ChatSheetDrawer;
