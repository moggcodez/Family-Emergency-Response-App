import React, { useState, useEffect, useRef } from 'react';
import { useEmergency } from '../context/EmergencyContext';
import { AlertOctagon, X, ShieldAlert, Check } from 'lucide-react';

export default function SOSButton() {
  const { sosActive, triggerSOS, cancelSOS, pinCode } = useEmergency();
  const [isHolding, setIsHolding] = useState(false);
  const [holdProgress, setHoldProgress] = useState(0);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [enteredPin, setEnteredPin] = useState('');
  const [pinError, setPinError] = useState('');
  
  const holdIntervalRef = useRef(null);
  const duration = 2000; // Hold duration in milliseconds

  // Handle holding triggers
  const startHold = (e) => {
    e.preventDefault();
    if (sosActive) return;
    setIsHolding(true);
    setHoldProgress(0);
    
    const startTime = Date.now();
    holdIntervalRef.current = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min((elapsed / duration) * 100, 100);
      setHoldProgress(progress);
      
      if (progress >= 100) {
        clearInterval(holdIntervalRef.current);
        setIsHolding(false);
        setHoldProgress(0);
        triggerSOS();
      }
    }, 50);
  };

  const endHold = () => {
    if (holdIntervalRef.current) {
      clearInterval(holdIntervalRef.current);
    }
    setIsHolding(false);
    setHoldProgress(0);
  };

  // Safe release if mouse leaves button
  useEffect(() => {
    return () => {
      if (holdIntervalRef.current) clearInterval(holdIntervalRef.current);
    };
  }, []);

  const handleCancelSubmit = (e) => {
    e.preventDefault();
    try {
      cancelSOS(enteredPin);
      setShowCancelModal(false);
      setEnteredPin('');
      setPinError('');
    } catch (err) {
      setPinError(err.message || 'Incorrect PIN code');
    }
  };

  // Custom progress stroke circumference
  const radius = 90;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (holdProgress / 100) * circumference;

  return (
    <div className="flex flex-col items-center justify-center p-4">
      {/* Active SOS State Banner */}
      {sosActive && (
        <div className="w-full max-w-md mb-6 animate-bounce bg-red-500/10 dark:bg-red-500/20 border border-red-500 text-red-600 dark:text-red-400 p-4 rounded-2xl flex items-center gap-3 shadow-lg shadow-red-500/10">
          <ShieldAlert className="h-6 w-6 animate-pulse shrink-0" />
          <div>
            <p className="font-bold">SOS ACTIVE EMERGENCY</p>
            <p className="text-xs opacity-90">Broadcasting live coordinates & announcing audio alert...</p>
          </div>
        </div>
      )}

      {/* Main SOS Trigger Circle */}
      <div className="relative flex items-center justify-center">
        {/* Pulsating Radar Waves (Visible when active or holding) */}
        {(sosActive || isHolding) && (
          <>
            <div className="absolute w-64 h-64 rounded-full bg-red-500/20 animate-ping" />
            <div className="absolute w-80 h-80 rounded-full bg-red-500/10 animate-pulse" />
          </>
        )}

        {/* Circular SVG hold-progress border */}
        <svg className="absolute w-60 h-60 -rotate-90 pointer-events-none" viewBox="0 0 200 200">
          <circle
            cx="100"
            cy="100"
            r={radius}
            className="stroke-slate-200 dark:stroke-slate-800"
            strokeWidth="8"
            fill="transparent"
          />
          <circle
            cx="100"
            cy="100"
            r={radius}
            className="stroke-rose-600 dark:stroke-rose-500 transition-all duration-75"
            strokeWidth="8"
            fill="transparent"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
          />
        </svg>

        {/* Interactive Button */}
        <button
          onMouseDown={startHold}
          onMouseUp={endHold}
          onMouseLeave={endHold}
          onTouchStart={startHold}
          onTouchEnd={endHold}
          onClick={(e) => {
            e.preventDefault();
            if (sosActive) {
              setShowCancelModal(true);
            }
          }}
          id="main-sos-btn"
          className={`w-48 h-48 rounded-full flex flex-col items-center justify-center transition-all duration-300 shadow-2xl relative border-4 select-none ${
            sosActive
              ? 'bg-gradient-to-tr from-red-600 to-rose-500 hover:from-red-700 hover:to-rose-600 border-red-400 text-white animate-pulse'
              : isHolding
              ? 'bg-gradient-to-tr from-rose-500 to-red-400 border-rose-300 text-white scale-95'
              : 'bg-gradient-to-tr from-red-500 via-rose-500 to-pink-500 hover:from-red-600 hover:to-pink-600 border-white dark:border-slate-800 text-white'
          }`}
        >
          {sosActive ? (
            <>
              <X className="h-14 w-14 animate-spin-slow mb-1" />
              <span className="font-black tracking-widest text-lg">CANCEL</span>
            </>
          ) : (
            <>
              <AlertOctagon className="h-16 w-16 mb-2" />
              <span className="font-black tracking-widest text-2xl">SOS</span>
              <span className="text-[10px] opacity-80 mt-1 uppercase font-bold tracking-wider">
                {isHolding ? 'Release to Cancel' : 'Hold 2s to Trigger'}
              </span>
            </>
          )}
        </button>
      </div>

      {/* Instruction text helper */}
      {!sosActive && (
        <p className="text-slate-400 dark:text-slate-500 text-xs font-semibold text-center mt-6">
          {isHolding ? 'Holding...' : 'Press and hold to broadcast instant emergency alert.'}
        </p>
      )}

      {/* Cancellation Security PIN Modal */}
      {showCancelModal && (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 w-full max-w-sm border border-slate-100 dark:border-slate-800 shadow-2xl animate-in fade-in zoom-in duration-200">
            <div className="flex items-center gap-3 text-red-500 mb-4">
              <ShieldAlert className="h-6 w-6" />
              <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100">Cancel Emergency</h3>
            </div>
            
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">
              Enter your 4-digit security PIN to confirm you are safe and cancel the active broadcast.
            </p>

            <form onSubmit={handleCancelSubmit} className="space-y-4">
              <div>
                <input
                  type="password"
                  pattern="[0-9]*"
                  inputMode="numeric"
                  maxLength="6"
                  value={enteredPin}
                  onChange={(e) => setEnteredPin(e.target.value)}
                  placeholder="Enter Security PIN"
                  className="w-full px-4 py-3 text-center text-xl font-bold tracking-widest border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-850 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-rose-500"
                  autoFocus
                  required
                />
                {pinError && (
                  <p className="text-xs text-red-500 font-medium mt-1 text-center">{pinError}</p>
                )}
                <p className="text-[10px] text-slate-400 mt-1 text-center">Default Demo PIN: {pinCode}</p>
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowCancelModal(false);
                    setEnteredPin('');
                    setPinError('');
                  }}
                  className="flex-1 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-650 dark:text-slate-350 hover:bg-slate-50 dark:hover:bg-slate-800 font-bold transition text-sm"
                >
                  Go Back
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold transition text-sm flex items-center justify-center gap-1 shadow-md shadow-rose-600/10"
                >
                  <Check className="h-4 w-4" /> Verify & Stop
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
