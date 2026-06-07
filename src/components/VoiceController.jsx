import React from 'react';
import { useEmergency } from '../context/EmergencyContext';
import { Mic, MicOff, Volume2, Info, CheckCircle } from 'lucide-react';

export default function VoiceController() {
  const { voiceTriggerActive, toggleVoiceTrigger, sosActive } = useEmergency();

  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-100 dark:border-slate-800 shadow-md">
      <h2 className="text-xl font-black text-slate-800 dark:text-slate-100 flex items-center gap-2 mb-3">
        <Mic className="h-6 w-6 text-indigo-500" /> Voice Alert System
      </h2>
      <p className="text-xs text-slate-400 dark:text-slate-500 mb-6 leading-relaxed">
        Enable continuous voice monitoring. Say <strong className="text-rose-500 font-bold">"Help Help"</strong> or <strong className="text-rose-500 font-bold">"Activate SOS"</strong> to trigger an emergency alert completely hands-free.
      </p>

      <div className="flex flex-col gap-4">
        {/* Toggle Button */}
        <button
          onClick={toggleVoiceTrigger}
          id="voice-toggle-btn"
          className={`w-full py-4 px-6 rounded-2xl font-bold transition flex items-center justify-between border ${
            voiceTriggerActive
              ? 'bg-indigo-50/70 border-indigo-200 dark:bg-indigo-950/20 dark:border-indigo-900/60 text-indigo-650 dark:text-indigo-400'
              : 'bg-slate-50 border-slate-200 dark:bg-slate-850 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <div className="flex items-center gap-3">
            {voiceTriggerActive ? (
              <div className="relative flex items-center justify-center">
                <span className="absolute inline-flex h-6 w-6 rounded-full bg-indigo-400 opacity-75 animate-ping"></span>
                <Mic className="h-5 w-5 text-indigo-600 dark:text-indigo-450 relative" />
              </div>
            ) : (
              <MicOff className="h-5 w-5" />
            )}
            <div className="text-left">
              <p className="text-sm font-black">
                {voiceTriggerActive ? 'Voice Trigger Active' : 'Voice Trigger Disabled'}
              </p>
              <p className="text-[10px] font-semibold opacity-80 mt-0.5">
                {voiceTriggerActive ? 'Listening for activation phrases...' : 'Tap to start continuous monitoring'}
              </p>
            </div>
          </div>
          <div className={`w-11 h-6 rounded-full p-1 transition-colors duration-200 ${voiceTriggerActive ? 'bg-indigo-600' : 'bg-slate-300 dark:bg-slate-700'}`}>
            <div className={`bg-white w-4 h-4 rounded-full shadow-md transform duration-200 ${voiceTriggerActive ? 'translate-x-5' : 'translate-x-0'}`} />
          </div>
        </button>

        {/* Live Audio / SOS Status Info */}
        {voiceTriggerActive && (
          <div className="p-4 bg-slate-50 dark:bg-slate-850 rounded-2xl border border-slate-100 dark:border-slate-800 flex gap-3 items-start">
            <Volume2 className="h-5 w-5 text-emerald-500 shrink-0 mt-0.5 animate-pulse" />
            <div>
              <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                Microphone Active <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-ping" />
              </h4>
              <p className="text-[11px] text-slate-400 leading-relaxed mt-1">
                Your browser is listening in the background. Voice triggers work best in low-noise environments. Speech signals are processed locally and never uploaded.
              </p>
            </div>
          </div>
        )}

        {sosActive && (
          <div className="p-4 bg-red-50 dark:bg-red-950/20 rounded-2xl border border-red-100 dark:border-red-900/40 flex gap-3 items-start animate-pulse">
            <Volume2 className="h-5 w-5 text-red-500 shrink-0 mt-0.5" />
            <div>
              <h4 className="text-xs font-bold text-red-650 dark:text-red-400">
                Acoustic Siren Broadcasting
              </h4>
              <p className="text-[11px] text-red-500 dark:text-red-400 leading-relaxed mt-1">
                An voice alert synthesis text is currently looping. Volume depends on your hardware output.
              </p>
            </div>
          </div>
        )}
      </div>

      <div className="mt-5 flex gap-2 p-3 bg-amber-500/5 rounded-2xl border border-amber-500/10 text-amber-600 dark:text-amber-500/90 text-[10px] font-semibold items-start leading-relaxed">
        <Info className="h-4 w-4 shrink-0 mt-0.5" />
        <p>
          Speech Recognition permissions must be granted to use this. If triggers stop firing, toggle off and back on to reinitialize.
        </p>
      </div>
    </div>
  );
}
