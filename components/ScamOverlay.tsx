import React from 'react';

interface ScamOverlayProps {
  onBlock: () => void;
  onIgnore: () => void;
}

const ScamOverlay: React.FC<ScamOverlayProps> = ({ onBlock, onIgnore }) => {
  return (
    <div className="absolute inset-0 z-50 bg-slate-900/95 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center animate-in fade-in zoom-in duration-300">
      <div className="w-24 h-24 rounded-full bg-red-600 flex items-center justify-center mb-6 animate-bounce shadow-[0_0_50px_rgba(220,38,38,0.6)]">
        <i className="fa-solid fa-hand bg-transparent text-5xl text-white"></i>
      </div>
      
      <h1 className="text-3xl font-black text-white mb-2 tracking-tighter">SCAM DETECTED</h1>
      <p className="text-red-400 font-semibold mb-8 text-lg">"DIGITAL ARREST" IS NOT REAL</p>
      
      <div className="bg-slate-800 p-4 rounded-lg border-l-4 border-red-500 text-left mb-8 max-w-sm">
        <p className="text-sm text-slate-300">
          <strong className="text-white block mb-1">AI Analysis:</strong>
          The caller used coercion tactics and keywords associated with known financial frauds. Indian Police do not conduct arrests via video call.
        </p>
      </div>

      <button 
        onClick={onBlock}
        className="w-full max-w-xs py-4 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl text-lg shadow-xl mb-4 transition-transform active:scale-95"
      >
        BLOCK CALLER
      </button>
      
      <button 
        onClick={onIgnore}
        className="text-slate-500 text-sm hover:text-slate-300 underline"
      >
        Dismiss Warning (Unsafe)
      </button>
    </div>
  );
};

export default ScamOverlay;