import React, { useState } from 'react';
import { useEmergency } from '../context/EmergencyContext';
import { Clock, Trash2, MapPin, ExternalLink, Calendar, Compass } from 'lucide-react';

export default function EmergencyHistory() {
  const { history, clearHistory } = useEmergency();
  const [showClearConfirm, setShowClearConfirm] = useState(false);

  const handleClearAll = async () => {
    await clearHistory();
    setShowClearConfirm(false);
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-100 dark:border-slate-800 shadow-md">
      <div className="flex justify-between items-center mb-5">
        <h2 className="text-xl font-black text-slate-800 dark:text-slate-100 flex items-center gap-2">
          <Clock className="h-6 w-6 text-indigo-500" /> Incident History
        </h2>
        {history.length > 0 && (
          <button
            onClick={() => setShowClearConfirm(true)}
            className="p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-500/5 dark:hover:bg-rose-500/10 rounded-xl transition flex items-center justify-center"
            title="Clear Logs"
          >
            <Trash2 className="h-5 w-5" />
          </button>
        )}
      </div>

      <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
        {history.map((event) => {
          const date = new Date(event.timestamp);
          const mapLink = `https://www.openstreetmap.org/?mlat=${event.latitude}&mlon=${event.longitude}#map=17/${event.latitude}/${event.longitude}`;
          
          return (
            <div
              key={event.id}
              className="p-4 bg-slate-50 dark:bg-slate-850/60 rounded-2xl border border-slate-100/50 dark:border-slate-800/40 hover:bg-slate-100/50 dark:hover:bg-slate-850 transition"
            >
              <div className="flex justify-between items-start mb-2">
                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-500 dark:text-slate-400">
                  <Calendar className="h-4 w-4 text-indigo-500" />
                  {date.toLocaleDateString()} &bull; {date.toLocaleTimeString()}
                </div>
                <span className="px-2 py-0.5 rounded-full text-[9px] font-extrabold bg-red-100 text-red-650 dark:bg-red-950/20 dark:text-red-400 uppercase tracking-wide">
                  SOS Sent
                </span>
              </div>

              <div className="space-y-1 mt-3">
                <p className="text-xs text-slate-700 dark:text-slate-300 font-semibold flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-slate-400" />
                  Lat: {event.latitude.toFixed(5)}, Lon: {event.longitude.toFixed(5)}
                </p>
                <p className="text-[10px] text-slate-400 dark:text-slate-500 truncate leading-relaxed">
                  {event.address}
                </p>
              </div>

              <div className="mt-3.5 flex justify-end">
                <a
                  href={mapLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[10px] font-bold text-indigo-550 dark:text-indigo-400 hover:underline"
                >
                  View OpenStreetMap <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </div>
          );
        })}

        {history.length === 0 && (
          <div className="flex flex-col items-center justify-center py-10 border-2 border-dashed border-slate-150 dark:border-slate-800 rounded-3xl text-center px-4">
            <Compass className="h-10 w-10 text-slate-350 dark:text-slate-700 mb-2" />
            <p className="text-xs font-bold text-slate-500 dark:text-slate-400">No emergency logs</p>
            <p className="text-[10px] text-slate-400 max-w-[200px] mt-1">
              Your triggered SOS events and locations will be logged locally here.
            </p>
          </div>
        )}
      </div>

      {/* Clear Confirmation Dialog */}
      {showClearConfirm && (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 w-full max-w-sm border border-slate-100 dark:border-slate-800 shadow-2xl animate-in fade-in zoom-in duration-200">
            <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 mb-2">
              Clear Incident History?
            </h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-5 leading-relaxed">
              Are you sure you want to permanently delete all local emergency logs? This action cannot be undone.
            </p>

            <div className="flex gap-2">
              <button
                onClick={() => setShowClearConfirm(false)}
                className="flex-1 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-650 dark:text-slate-350 hover:bg-slate-50 dark:hover:bg-slate-800 font-bold transition text-sm"
              >
                Cancel
              </button>
              <button
                onClick={handleClearAll}
                className="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold transition text-sm flex items-center justify-center gap-1 shadow-md shadow-rose-600/10"
              >
                Clear History
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
