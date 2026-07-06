'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Bot,
  MessageSquare,
  Sparkles,
  Compass,
  MapPin,
  Ruler,
  Inbox,
  AlertTriangle,
  CheckCircle2,
  X,
  Send,
  Volume2,
} from 'lucide-react';
import { LocationNode } from '@/lib/globalLocations';

interface AeroBotProps {
  selectedLocation: LocationNode | null;
  weatherInfo?: any;
  mapMetrics?: {
    lat: number;
    lon: number;
    zoom: number;
    bearing: number;
    distanceScaleKm: number;
    bboxWidthKm: number;
    bboxHeightKm: number;
  };
}

export default function AeroBot({
  selectedLocation,
  weatherInfo,
  mapMetrics = {
    lat: 25.2731,
    lon: 51.6081,
    zoom: 4,
    bearing: 45,
    distanceScaleKm: 500,
    bboxWidthKm: 2400,
    bboxHeightKm: 1800,
  },
}: AeroBotProps) {
  const [isOpen, setIsOpen] = useState(true);
  const [showInbox, setShowInbox] = useState(false);
  const [chatMessage, setChatMessage] = useState<string>('');
  const [userQuery, setUserQuery] = useState('');
  const [chatHistory, setChatHistory] = useState<{ sender: 'bot' | 'user'; text: string; time: string }[]>([]);

  // Update bot message automatically when location or weather changes
  useEffect(() => {
    let msg = `Hello Flight Controller! I'm AeroBot 🤖✈️. I'm currently tracking global airspace.`;
    if (selectedLocation) {
      msg = `Pointing out ${selectedLocation.name} (${selectedLocation.type.toUpperCase()})! Lat: ${selectedLocation.lat.toFixed(2)}°, Lon: ${selectedLocation.lon.toFixed(2)}°. Timezone: ${selectedLocation.timezoneOffset}.`;
      if (weatherInfo) {
        msg += ` Weather condition: "${weatherInfo.condition}" (${weatherInfo.temp_c}°C, Wind ${weatherInfo.wind_speed_kts}kt). Status: ${weatherInfo.safety_evaluation}`;
      }
    }
    setChatMessage(msg);
    setChatHistory((prev) => [
      ...prev,
      { sender: 'bot', text: msg, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) },
    ]);
  }, [selectedLocation, weatherInfo]);

  const handleSendQuery = (e: React.FormEvent) => {
    e.preventDefault();
    if (!userQuery.trim()) return;

    const q = userQuery.trim();
    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    
    setChatHistory((prev) => [...prev, { sender: 'user', text: q, time: nowTime }]);
    setUserQuery('');

    // Generate smart AeroBot response
    setTimeout(() => {
      let botResp = `AeroBot Radar Analysis: Airspace around ${selectedLocation?.name || 'current coordinates'} is operational. Radar telemetry shows nominal flight vectors.`;
      const qLower = q.toLowerCase();
      if (qLower.includes('weather') || qLower.includes('good') || qLower.includes('flight')) {
        botResp = weatherInfo
          ? `Weather for ${weatherInfo.city || selectedLocation?.name}: ${weatherInfo.safety_evaluation}. Temp: ${weatherInfo.temp_c}°C, Wind: ${weatherInfo.wind_speed_kts}kts, Vis: ${weatherInfo.visibility_km}km.`
          : `Weather conditions are optimal (Visibility > 10km, Winds < 15kts). Good for flight takeoff and landing!`;
      } else if (qLower.includes('kolkata') || qLower.includes('india') || qLower.includes('asia')) {
        botResp = `Pointed out Kolkata / India (Asia Sector)! Netaji Subhash Chandra Bose Intl (CCU). Timezone UTC+5:30. Flight corridors to DOH & DXB are clear.`;
      } else if (qLower.includes('measure') || qLower.includes('scale') || qLower.includes('height')) {
        botResp = `Geospatial Measurement: Map Viewport Bounding Box = ${mapMetrics.bboxWidthKm}km x ${mapMetrics.bboxHeightKm}km. Distance scale = ${mapMetrics.distanceScaleKm}km. Bearing Angle = ${mapMetrics.bearing}°.`;
      }

      setChatHistory((prev) => [...prev, { sender: 'bot', text: botResp, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }]);
    }, 600);
  };

  return (
    <>
      {/* Floating Cute AeroBot Button */}
      <div className="fixed bottom-6 right-6 z-40 flex flex-col items-end gap-2">
        {/* Inbox Button Badge */}
        <button
          onClick={() => setShowInbox(!showInbox)}
          className="px-3 py-1.5 rounded-full glass border border-gold/40 bg-black/80 text-gold text-xs font-bold flex items-center gap-1.5 hover:scale-105 transition-all shadow-lg"
        >
          <Inbox className="w-3.5 h-3.5 text-gold animate-bounce" />
          <span>Alert Inbox (3)</span>
        </button>

        {/* Bot Icon */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="group relative w-14 h-14 rounded-2xl bg-gradient-to-br from-burgundy via-burgundy-light to-gold p-0.5 shadow-[0_0_25px_rgba(197,168,113,0.4)] hover:scale-110 transition-transform duration-300"
          title="Talk to AeroBot AI Assistant"
        >
          <div className="w-full h-full rounded-[14px] bg-midnight flex items-center justify-center relative overflow-hidden">
            <span className="text-2xl animate-float">🤖</span>
            <div className="absolute top-1 right-1 w-2.5 h-2.5 rounded-full bg-success ring-2 ring-black animate-pulse" />
          </div>
        </button>
      </div>

      {/* Main AeroBot Chatroom & Geospatial Measurements Dialog */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.95 }}
            className="fixed bottom-24 right-6 z-40 w-96 max-w-[calc(100vw-3rem)] glass rounded-2xl border border-gold/30 bg-black/90 shadow-2xl overflow-hidden flex flex-col h-[480px]"
          >
            {/* Bot Header */}
            <div className="p-3.5 border-b border-white/10 bg-gradient-to-r from-burgundy/60 to-midnight flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-gold/20 border border-gold/40 flex items-center justify-center text-xl">
                  🤖
                </div>
                <div>
                  <h3 className="text-xs font-heading font-extrabold text-white flex items-center gap-1">
                    AeroBot AI <Sparkles className="w-3 h-3 text-gold" />
                  </h3>
                  <span className="text-[9px] text-gold font-mono">Geospatial Flight Assistant</span>
                </div>
              </div>

              <button
                onClick={() => setIsOpen(false)}
                className="text-white/60 hover:text-white p-1 rounded-lg hover:bg-white/10 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Geographical Signs & Map Measurements Bar */}
            <div className="p-2.5 bg-white/5 border-b border-white/5 grid grid-cols-2 gap-1.5 text-[9px] font-mono text-slate-300">
              <div className="flex items-center gap-1 bg-black/40 px-2 py-1 rounded border border-white/5">
                <MapPin className="w-3 h-3 text-gold shrink-0" />
                <span className="truncate">
                  {mapMetrics.lat.toFixed(2)}°, {mapMetrics.lon.toFixed(2)}°
                </span>
              </div>
              <div className="flex items-center gap-1 bg-black/40 px-2 py-1 rounded border border-white/5">
                <Compass className="w-3 h-3 text-emerald-400 shrink-0" />
                <span>Bearing: {mapMetrics.bearing}°</span>
              </div>
              <div className="flex items-center gap-1 bg-black/40 px-2 py-1 rounded border border-white/5">
                <Ruler className="w-3 h-3 text-blue-400 shrink-0" />
                <span>Scale: {mapMetrics.distanceScaleKm}km</span>
              </div>
              <div className="flex items-center gap-1 bg-black/40 px-2 py-1 rounded border border-white/5">
                <span className="text-gold">📐 BBox:</span>
                <span>{mapMetrics.bboxWidthKm}x{mapMetrics.bboxHeightKm}km</span>
              </div>
            </div>

            {/* Chat History Messages Stream */}
            <div className="flex-1 p-3 overflow-y-auto space-y-3 text-xs">
              {chatHistory.map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-xl p-2.5 space-y-1 ${
                      msg.sender === 'user'
                        ? 'bg-burgundy text-white rounded-br-none'
                        : 'bg-white/10 border border-white/10 text-slate-200 rounded-bl-none'
                    }`}
                  >
                    {msg.sender === 'bot' && (
                      <div className="flex items-center gap-1 text-[9px] font-bold text-gold uppercase tracking-wider mb-0.5">
                        🤖 AeroBot • {msg.time}
                      </div>
                    )}
                    <p className="leading-relaxed font-sans">{msg.text}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* User Input Bar */}
            <form onSubmit={handleSendQuery} className="p-2.5 border-t border-white/10 bg-black/60 flex gap-2">
              <input
                type="text"
                placeholder="Ask AeroBot (e.g., Is Kolkata good for flight?)..."
                value={userQuery}
                onChange={(e) => setUserQuery(e.target.value)}
                className="flex-1 bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-gold"
              />
              <button
                type="submit"
                className="px-3 py-2 rounded-xl bg-gold text-midnight font-bold text-xs hover:bg-gold-light transition-all flex items-center justify-center"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Operational Alert Inbox Modal */}
      <AnimatePresence>
        {showInbox && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
          >
            <div className="w-full max-w-lg glass rounded-2xl border border-gold/30 bg-midnight p-6 space-y-4 shadow-2xl">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div className="flex items-center gap-2">
                  <Inbox className="w-5 h-5 text-gold" />
                  <h3 className="font-heading font-extrabold text-white text-base">AeroBot Operational Alert Inbox</h3>
                </div>
                <button onClick={() => setShowInbox(false)} className="text-slate-400 hover:text-white">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-3 max-h-80 overflow-y-auto text-xs">
                <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300">
                  <div className="flex items-center justify-between font-bold mb-1">
                    <span className="flex items-center gap-1">
                      <AlertTriangle className="w-3.5 h-3.5" /> SIGMET Weather Notice
                    </span>
                    <span>10 mins ago</span>
                  </div>
                  <p className="text-slate-300">Monsoon turbulence reported over Bay of Bengal (CCU sector). Alternate FL350 assigned.</p>
                </div>

                <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300">
                  <div className="flex items-center justify-between font-bold mb-1">
                    <span className="flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Runway Hold Cleared
                    </span>
                    <span>28 mins ago</span>
                  </div>
                  <p className="text-slate-300">Hamad Intl (DOH) Stand B4 deboarding complete. Turnaround buffer +10 mins.</p>
                </div>

                <div className="p-3 rounded-xl bg-blue-500/10 border border-blue-500/30 text-blue-300">
                  <div className="flex items-center justify-between font-bold mb-1">
                    <span>ADS-B Satellite Sync</span>
                    <span>45 mins ago</span>
                  </div>
                  <p className="text-slate-300">Global constellation updated 42 flight vectors across Asia-Pacific corridors.</p>
                </div>
              </div>

              <div className="pt-2 text-right">
                <button
                  onClick={() => setShowInbox(false)}
                  className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs"
                >
                  Close Inbox
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
