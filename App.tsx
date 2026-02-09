import React, { useState, useEffect, useCallback } from 'react';
import VideoInterface from './components/VideoInterface';
import HUD from './components/HUD';
import ControlPanel from './components/ControlPanel';
import ScamOverlay from './components/ScamOverlay';
import { ThreatLevel, LogEntry, AppMode } from './types';
import { audioService } from './services/audioService';
import { verifyScamWithSearch, analyzeEvidence, GeminiLiveConnection } from './services/geminiService';

const App: React.FC = () => {
  const [threatLevel, setThreatLevel] = useState<ThreatLevel>(ThreatLevel.SAFE);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [isSimulating, setIsSimulating] = useState(false);
  const [showCriticalOverlay, setShowCriticalOverlay] = useState(false);
  const [mode, setMode] = useState<AppMode>(AppMode.SIMULATION);
  const [liveConnection, setLiveConnection] = useState<GeminiLiveConnection | null>(null);

  // --- Helper to add logs ---
  const addLog = useCallback((sender: LogEntry['sender'], text: string) => {
    setLogs(prev => [...prev, { id: Date.now().toString(), sender, text, timestamp: Date.now() }]);
  }, []);

  // --- Simulation Logic ---
  const runSimulation = () => {
    setIsSimulating(true);
    setThreatLevel(ThreatLevel.SAFE);
    setLogs([]); // Clear logs
    setShowCriticalOverlay(false);

    // Step 1: Intro
    setTimeout(() => {
      addLog('caller', 'Hello, this is CBI Headquarters calling.');
    }, 1000);

    // Step 2: Accusation (Warning)
    setTimeout(() => {
      addLog('caller', 'Your Aadhaar is linked to money laundering activity.');
      setThreatLevel(ThreatLevel.WARNING);
      audioService.playBeep();
      addLog('system', 'Suspicious Keywords: "CBI", "Money Laundering"');
    }, 4000);

    // Step 3: Threat (Escalation)
    setTimeout(() => {
      addLog('caller', 'We have issued a warrant.');
      addLog('caller', 'You are under Digital Arrest. Do not disconnect.');
    }, 7000);

    // Step 4: Critical (Action)
    setTimeout(() => {
      setThreatLevel(ThreatLevel.CRITICAL);
      setShowCriticalOverlay(true);
      audioService.playAlarm();
      addLog('system', 'CRITICAL THREAT: "Digital Arrest" detected.');
      setIsSimulating(false);
    }, 8500);
  };

  // --- Live Mode Logic ---
  useEffect(() => {
    if (mode === AppMode.LIVE) {
      addLog('system', 'Connecting to Satark Live Shield...');
      const connection = new GeminiLiveConnection(
        (text, isUser) => {
          // Handle incoming live transcription
          addLog(isUser ? 'user' : 'system', text);
          
          // Simple keyword matching for the live demo on the client side
          // In a real app, the model (System Instruction) would flag this, 
          // but we also scan the text here for UI updates.
          const lower = text.toLowerCase();
          if (lower.includes('arrest') || lower.includes('police') || lower.includes('cbi')) {
             if (threatLevel !== ThreatLevel.CRITICAL) {
                 setThreatLevel(ThreatLevel.WARNING);
                 audioService.playBeep();
             }
          }
          if (lower.includes('digital arrest') || lower.includes('transfer money')) {
             setThreatLevel(ThreatLevel.CRITICAL);
             setShowCriticalOverlay(true);
             audioService.playAlarm();
          }
        },
        (error) => {
          addLog('system', `Error: ${error}`);
          setMode(AppMode.SIMULATION);
        }
      );
      
      connection.connect();
      setLiveConnection(connection);

      return () => {
        connection.disconnect();
        setLiveConnection(null);
      };
    } else {
        // Cleanup if switching back to simulation
        if (liveConnection) {
            liveConnection.disconnect();
            setLiveConnection(null);
        }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode]);

  // --- Actions ---
  const handleVerify = async () => {
    addLog('user', 'Verifying "Digital Arrest" via Google Search...');
    const result = await verifyScamWithSearch("Is 'Digital Arrest' a real police procedure in India? Is it a scam?");
    addLog('system', result);
  };

  const handleAnalyze = async () => {
    addLog('user', 'Capturing and analyzing screen...');
    // We mock the screenshot by sending a static base64 of the "scammer" placeholder for this demo
    // In production, we'd use a canvas to capture the video element.
    const mockImage = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=="; // 1x1 pixel placeholder
    const result = await analyzeEvidence(mockImage);
    addLog('system', result);
  };

  const handleBlock = () => {
    audioService.stopAlarm();
    setShowCriticalOverlay(false);
    setThreatLevel(ThreatLevel.SAFE);
    addLog('system', 'Caller BLOCKED. Report submitted to CyberCrime.');
    // Reset
    setTimeout(() => {
        setLogs([]);
    }, 3000);
  };

  const handleIgnore = () => {
    audioService.stopAlarm();
    setShowCriticalOverlay(false);
  };

  return (
    <div className="relative w-full h-screen bg-slate-900 flex justify-center overflow-hidden">
      {/* Mobile Frame Container */}
      <div className="w-full h-full md:max-w-[400px] md:h-[850px] md:my-auto md:rounded-[3rem] md:border-8 md:border-slate-800 bg-black relative overflow-hidden shadow-2xl">
        
        <VideoInterface threatLevel={threatLevel} isScanning={true} />
        
        <HUD threatLevel={threatLevel} logs={logs} />
        
        {showCriticalOverlay && (
          <ScamOverlay onBlock={handleBlock} onIgnore={handleIgnore} />
        )}

        <ControlPanel 
          onSimulate={runSimulation}
          onEndCall={handleBlock}
          isSimulating={isSimulating}
          onVerify={handleVerify}
          onAnalyze={handleAnalyze}
          mode={mode}
          setMode={setMode}
        />

      </div>
    </div>
  );
};

export default App;