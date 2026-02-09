import React from 'react';
import { ThreatLevel, LogEntry } from '../types';

interface HUDProps {
  threatLevel: ThreatLevel;
  logs: LogEntry[];
}

const HUD: React.FC<HUDProps> = ({ threatLevel, logs }) => {
  const getStatusConfig = () => {
    switch (threatLevel) {
      case ThreatLevel.CRITICAL:
        return {
          color: 'bg-red-600',
          text: 'DIGITAL ARREST SCAM DETECTED',
          icon: 'fa-triangle-exclamation',
          pulse: 'animate-pulse'
        };
      case ThreatLevel.WARNING:
        return {
          color: 'bg-orange-500',
          text: 'SUSPICIOUS KEYWORDS',
          icon: 'fa-shield-halved',
          pulse: 'animate-pulse'
        };
      default:
        return {
          color: 'bg-emerald-500',
          text: 'SHIELD ACTIVE',
          icon: 'fa-shield-heart',
          pulse: ''
        };
    }
  };

  const config = getStatusConfig();
  const recentLogs = logs.slice(-3); // Show last 3 lines

  return (
    <div className="absolute inset-0 pointer-events-none flex flex-col justify-between z-30">
      {/* Top Status Bar */}
      <div className={`w-full p-4 flex items-center justify-center gap-3 ${config.color} text-white font-bold shadow-lg transition-colors duration-500`}>
        <i className={`fa-solid ${config.icon} ${config.pulse}`}></i>
        <span className="tracking-wider text-sm md:text-base">{config.text}</span>
      </div>

      {/* Bottom Transcription Area */}
      <div className="w-full bg-gradient-to-t from-black/90 to-transparent pt-12 pb-24 px-4">
        <div className="max-w-md mx-auto space-y-2">
          {recentLogs.map((log) => (
            <div 
              key={log.id} 
              className={`text-sm md:text-base p-2 rounded-lg backdrop-blur-sm 
                ${log.sender === 'caller' ? 'bg-slate-800/80 text-white' : 
                  log.sender === 'system' ? 'bg-cyan-900/80 text-cyan-200 border border-cyan-500/30' : 
                  'bg-indigo-900/80 text-indigo-200 ml-auto'}`}
            >
              <span className="font-xs opacity-50 block uppercase text-[10px] mb-1">
                {log.sender === 'caller' ? 'Unknown Caller' : log.sender === 'system' ? 'Satark AI' : 'You'}
              </span>
              {log.text}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default HUD;