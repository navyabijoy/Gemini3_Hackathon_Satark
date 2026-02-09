import React, { useEffect, useRef, useState } from 'react';
import { ThreatLevel } from '../types';

interface VideoInterfaceProps {
  threatLevel: ThreatLevel;
  isScanning: boolean;
}

const VideoInterface: React.FC<VideoInterfaceProps> = ({ threatLevel, isScanning }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [permissionGranted, setPermissionGranted] = useState(false);

  useEffect(() => {
    const startWebcam = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
        setPermissionGranted(true);
      } catch (err) {
        console.error("Webcam permission denied", err);
      }
    };
    startWebcam();
  }, []);

  const getBorderColor = () => {
    switch (threatLevel) {
      case ThreatLevel.CRITICAL: return 'border-red-600 shadow-[0_0_50px_rgba(220,38,38,0.8)]';
      case ThreatLevel.WARNING: return 'border-orange-500 shadow-[0_0_30px_rgba(249,115,22,0.6)]';
      default: return 'border-slate-800';
    }
  };

  return (
    <div className={`relative w-full h-full bg-black overflow-hidden transition-all duration-500 ${getBorderColor()} border-4`}>
      {/* Main Scammer Feed */}
      <img 
        src="https://placehold.co/400x600/222/FFF?text=Caller:+CBI+Officer" 
        alt="Scammer"
        className="w-full h-full object-cover opacity-90"
      />
      
      {/* Scanning Overlay Effect */}
      {isScanning && <div className="scan-line z-10"></div>}

      {/* User PiP */}
      <div className="absolute top-4 right-4 w-24 h-32 md:w-32 md:h-48 bg-slate-900 rounded-lg overflow-hidden border-2 border-slate-600 shadow-xl z-20">
        {permissionGranted ? (
          <video 
            ref={videoRef} 
            autoPlay 
            muted 
            playsInline 
            className="w-full h-full object-cover transform scale-x-[-1]" 
          />
        ) : (
          <div className="flex items-center justify-center h-full text-xs text-slate-500">No Cam</div>
        )}
      </div>

      {/* Threat Level Overlay Tint */}
      {threatLevel === ThreatLevel.CRITICAL && (
        <div className="absolute inset-0 bg-red-900/30 animate-flash-red pointer-events-none z-10"></div>
      )}
    </div>
  );
};

export default VideoInterface;