import React from 'react';
import { AppMode } from '../types';

interface ControlPanelProps {
  onSimulate: () => void;
  onEndCall: () => void;
  isSimulating: boolean;
  onVerify: () => void;
  onAnalyze: () => void;
  mode: AppMode;
  setMode: (mode: AppMode) => void;
}

const ControlPanel: React.FC<ControlPanelProps> = ({ 
  onSimulate, 
  onEndCall, 
  isSimulating, 
  onVerify, 
  onAnalyze,
  mode,
  setMode
}) => {
  return (
    <div className="absolute bottom-0 w-full bg-slate-900/95 border-t border-slate-700 p-4 pb-6 z-40">
      <div className="flex flex-col gap-4 max-w-md mx-auto">
        
        {/* Helper Tools */}
        <div className="flex justify-center gap-4">
           <button 
            onClick={onVerify}
            className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-800 text-xs text-cyan-400 border border-cyan-800 hover:bg-slate-700"
          >
            <i className="fa-brands fa-google"></i> Verify "CBI"
          </button>
          <button 
            onClick={onAnalyze}
            className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-800 text-xs text-purple-400 border border-purple-800 hover:bg-slate-700"
          >
            <i className="fa-solid fa-eye"></i> Analyze Visuals
          </button>
        </div>

        {/* Main Controls */}
        <div className="flex justify-around items-center">
          <button className="p-4 rounded-full bg-slate-800 text-slate-400 hover:bg-slate-700">
            <i className="fa-solid fa-microphone-slash text-xl"></i>
          </button>
          
          <button 
            onClick={onEndCall}
            className="p-5 rounded-full bg-red-600 text-white hover:bg-red-700 shadow-lg shadow-red-900/50 transform hover:scale-105 transition-all"
          >
            <i className="fa-solid fa-phone-slash text-2xl"></i>
          </button>

          {mode === AppMode.SIMULATION ? (
             <button 
             onClick={onSimulate}
             disabled={isSimulating}
             className={`p-4 rounded-full ${isSimulating ? 'bg-green-900 text-green-500' : 'bg-green-600 text-white'} hover:bg-green-700 relative`}
           >
             <i className="fa-solid fa-play text-xl"></i>
             {!isSimulating && <span className="absolute -top-2 -right-2 bg-white text-green-800 text-[10px] font-bold px-1.5 py-0.5 rounded-full">DEMO</span>}
           </button>
          ) : (
            <div className="flex flex-col items-center">
                 <div className="w-12 h-12 flex items-center justify-center rounded-full bg-cyan-900/50 animate-pulse border border-cyan-500">
                    <i className="fa-solid fa-wave-square text-cyan-400"></i>
                 </div>
                 <span className="text-[10px] text-cyan-500 mt-1">LISTENING</span>
            </div>
          )}
        </div>

        {/* Mode Toggle */}
        <div className="flex justify-center mt-2">
            <div className="bg-slate-800 p-1 rounded-lg flex text-xs font-medium">
                <button 
                    onClick={() => setMode(AppMode.SIMULATION)}
                    className={`px-3 py-1 rounded-md transition-colors ${mode === AppMode.SIMULATION ? 'bg-slate-600 text-white' : 'text-slate-400'}`}
                >
                    Simulation
                </button>
                <button 
                    onClick={() => setMode(AppMode.LIVE)}
                    className={`px-3 py-1 rounded-md transition-colors ${mode === AppMode.LIVE ? 'bg-cyan-700 text-white' : 'text-slate-400'}`}
                >
                    Live Protection
                </button>
            </div>
        </div>
      </div>
    </div>
  );
};

export default ControlPanel;