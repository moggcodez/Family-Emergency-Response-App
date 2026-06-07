import React from 'react';
import { useEmergency } from './context/EmergencyContext';
import SOSButton from './components/SOSButton';
import LiveMap from './components/LiveMap';
import QRMedicalCard from './components/QRMedicalCard';
import VoiceController from './components/VoiceController';
import FamilyCircle from './components/FamilyCircle';
import EmergencyContacts from './components/EmergencyContacts';
import EmergencyHistory from './components/EmergencyHistory';
import ThemeToggle from './components/ThemeToggle';
import { 
  ShieldAlert, 
  WifiOff, 
  Compass, 
  Activity, 
  Settings
} from 'lucide-react';

export default function App() {
  const { offlineMode, sosActive, locationError, currentLocation } = useEmergency();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 dark:bg-slate-950 dark:text-slate-100 transition-colors duration-300 font-sans selection:bg-rose-500/20">
      
      {/* 1. Glassmorphic HUD Header */}
      <header className="sticky top-0 z-40 bg-white/80 dark:bg-slate-900/80 backdrop-blur-lg border-b border-slate-200/60 dark:border-slate-800/60 px-6 py-4 flex items-center justify-between shadow-sm dark:shadow-xl">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 bg-gradient-to-tr from-rose-600 to-red-500 rounded-xl flex items-center justify-center shadow-lg shadow-rose-900/20 dark:shadow-rose-900/30">
            <ShieldAlert className="h-5.5 w-5.5 text-white animate-pulse" />
          </div>
          <div>
            <h1 className="text-lg font-black tracking-tight text-slate-850 dark:text-white flex items-center gap-2">
              SafeFamily <span className="text-rose-650 px-2 py-0.5 bg-rose-500/10 rounded-lg text-xs font-extrabold uppercase border border-rose-550/20 tracking-wider">SOS</span>
            </h1>
            <p className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest leading-none mt-1">
              Command Center HUD
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Geolocation Status Badge */}
          {currentLocation && (
            <div className="hidden sm:flex items-center gap-1.5 py-1 px-3 bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/50 rounded-xl text-slate-600 dark:text-slate-350 text-[10px] font-bold">
              <Compass className={`h-3.5 w-3.5 ${locationError ? 'text-amber-500' : 'text-emerald-550 animate-spin-slow'}`} />
              <span>
                {currentLocation.latitude.toFixed(4)}, {currentLocation.longitude.toFixed(4)}
              </span>
            </div>
          )}

          {/* Network Status Badge */}
          {offlineMode ? (
            <div className="flex items-center gap-1 py-1.5 px-3 bg-amber-500/10 border border-amber-550/20 rounded-xl text-amber-600 dark:text-amber-400 text-[10px] font-extrabold tracking-wider uppercase animate-pulse">
              <WifiOff className="h-3.5 w-3.5" /> Offline Mode
            </div>
          ) : (
            <div className="hidden sm:flex items-center gap-1 py-1 px-3 bg-emerald-500/10 border border-emerald-550/20 rounded-xl text-emerald-600 dark:text-emerald-400 text-[9px] font-extrabold tracking-wider uppercase">
              <Activity className="h-3 w-3 animate-pulse" /> System Synced
            </div>
          )}

          <ThemeToggle />
        </div>
      </header>

      {/* 2. Tactical Dashboard Console */}
      <main className="max-w-[1400px] mx-auto p-4 md:p-6 space-y-6">
        
        {/* Core HUD Grid System */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* COLUMN 1 (Left): Family Operations */}
          <div className="lg:col-span-4 space-y-6">
            <FamilyCircle />
            <EmergencyContacts />
          </div>

          {/* COLUMN 2 (Center): Tactical SOS Controls */}
          <div className="lg:col-span-4 flex flex-col gap-6">
            
            {/* The Main SOS Ring Trigger */}
            <div className="bg-white dark:bg-gradient-to-b dark:from-slate-850 dark:to-slate-900/90 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-md dark:shadow-xl flex flex-col items-center justify-center min-h-[300px] relative overflow-hidden transition-all duration-300">
              <div className="absolute top-4 left-4 flex items-center gap-1 text-[9px] font-extrabold uppercase text-slate-400 dark:text-slate-500 tracking-wider">
                <Settings className="h-3.5 w-3.5 text-rose-500" /> SOS Trigger Core
              </div>
              <SOSButton />
            </div>

            <VoiceController />
            <QRMedicalCard />
          </div>

          {/* COLUMN 3 (Right): Maps & Tactical Logs */}
          <div className="lg:col-span-4 space-y-6">
            
            {/* Full-Feature Live OpenStreetMap */}
            <div className="bg-white dark:bg-slate-850 rounded-3xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-md dark:shadow-xl transition-all duration-300">
              <div className="px-5 py-3 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <h3 className="text-xs font-black uppercase tracking-widest text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                  <Compass className="h-4 w-4 text-rose-500" /> Tactical Geolocation Map
                </h3>
                {currentLocation?.isFallback && (
                  <span className="text-[9px] bg-amber-500/10 text-amber-500 dark:text-amber-400 font-bold px-2 py-0.5 rounded border border-amber-500/20">
                    Fallback Active
                  </span>
                )}
              </div>
              <LiveMap />
            </div>

            <EmergencyHistory />
          </div>

        </div>

      </main>

      {/* Decorative shelf footer */}
      <footer className="text-center py-8 text-[10px] font-bold text-slate-450 dark:text-slate-500 uppercase tracking-widest border-t border-slate-200 dark:border-slate-850 bg-white/40 dark:bg-slate-950/40">
        SafeFamily SOS &copy; {new Date().getFullYear()} &bull; Tactical Command Console
      </footer>

    </div>
  );
}
