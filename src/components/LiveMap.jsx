import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { useEmergency } from '../context/EmergencyContext';
import { useAuth } from '../context/AuthContext';
import { MapPin, Navigation, Compass } from 'lucide-react';
import 'leaflet/dist/leaflet.css';

// Component to dynamically recenter the map on coordinate updates
function RecenterMap({ center }) {
  const map = useMap();
  useEffect(() => {
    if (center) {
      map.setView(center, map.getZoom());
    }
  }, [center, map]);
  return null;
}

export default function LiveMap() {
  const { currentLocation, circleMembers, sosActive, locationError } = useEmergency();
  const { user } = useAuth();

  // Create custom marker icons using Leaflet divIcon for styling flexibility
  const userIcon = L.divIcon({
    className: 'custom-leaflet-marker',
    html: `
      <div class="relative flex items-center justify-center">
        <span class="absolute inline-flex h-8 w-8 rounded-full ${sosActive ? 'bg-red-500' : 'bg-rose-500'} opacity-75 animate-ping"></span>
        <div class="relative h-4 w-4 rounded-full border-2 border-white ${sosActive ? 'bg-red-650' : 'bg-rose-650'} shadow-md"></div>
      </div>
    `,
    iconSize: [32, 32],
    iconAnchor: [16, 16]
  });

  const memberIcon = (name) => L.divIcon({
    className: 'custom-leaflet-marker-member',
    html: `
      <div class="relative flex flex-col items-center">
        <div class="px-2 py-0.5 bg-slate-900/90 text-white dark:bg-white dark:text-slate-900 rounded-md text-[10px] font-bold shadow-sm whitespace-nowrap mb-1 border border-slate-700/20">
          ${name}
        </div>
        <div class="relative h-3 w-3 rounded-full border border-white bg-indigo-600 shadow-md"></div>
      </div>
    `,
    iconSize: [60, 40],
    iconAnchor: [30, 35]
  });

  const getMapCenter = () => {
    if (currentLocation) {
      return [currentLocation.latitude, currentLocation.longitude];
    }
    // Default to coordinates (e.g. New York) if location unavailable
    return [40.7128, -74.0060];
  };

  const center = getMapCenter();

  return (
    <div className="relative w-full h-[350px] md:h-[450px] rounded-3xl overflow-hidden shadow-xl border border-slate-100 dark:border-slate-800 bg-slate-100 dark:bg-slate-950">
      {/* Floating location error warning banner */}
      {locationError && (
        <div className="absolute top-4 left-4 right-14 z-10 px-4 py-2 bg-amber-500 text-white dark:bg-amber-600 backdrop-blur-sm rounded-xl text-[10px] font-extrabold uppercase tracking-wider shadow-lg flex items-center gap-2 border border-white/10 animate-pulse">
          <Compass className="h-4 w-4 shrink-0 text-amber-105" />
          <span className="flex-1">
            {locationError === 'PERMISSION_DENIED'
              ? 'GPS Permission Blocked. Fallback Active.'
              : 'GPS Signal Lost. Fallback Active.'}
          </span>
        </div>
      )}

      {/* Map loading overlay */}
      {!currentLocation && (
        <div className="absolute inset-0 bg-slate-50/80 dark:bg-slate-900/85 z-10 flex flex-col items-center justify-center gap-3">
          <div className="relative flex items-center justify-center">
            <Compass className="h-10 w-10 text-rose-500 animate-spin" />
          </div>
          <p className="text-sm font-semibold text-slate-600 dark:text-slate-350">
            Waiting for GPS signal...
          </p>
          <p className="text-xs text-slate-400 text-center max-w-xs px-4">
            Please make sure location services are enabled on your device.
          </p>
        </div>
      )}

      {/* Actual Map Container */}
      <MapContainer
        center={center}
        zoom={14}
        scrollWheelZoom={true}
        className="w-full h-full z-0"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          className="dark:opacity-85 dark:contrast-125"
        />

        {currentLocation && (
          <>
            {/* Recenter triggers when center coordinates change */}
            <RecenterMap center={center} />
            
            {/* Current User Marker */}
            <Marker position={center} icon={userIcon}>
              <Popup className="custom-popup">
                <div className="p-1.5 text-center">
                  <p className="font-bold text-slate-850 dark:text-slate-100 text-sm">
                    {user?.displayName || 'You (Me)'}
                  </p>
                  <p className="text-[10px] text-slate-500 mt-0.5">
                    Accuracy: &plusmn;{currentLocation.accuracy.toFixed(0)}m
                  </p>
                  {sosActive && (
                    <span className="inline-block mt-1.5 px-2 py-0.5 bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400 rounded-full text-[9px] font-extrabold tracking-wider uppercase animate-pulse">
                      SOS Active
                    </span>
                  )}
                </div>
              </Popup>
            </Marker>
          </>
        )}

        {/* Family Circle Member Markers */}
        {Object.entries(circleMembers).map(([uid, data]) => {
          if (uid === user?.uid || !data.location) return null;
          const { latitude, longitude } = data.location;
          
          return (
            <Marker
              key={uid}
              position={[latitude, longitude]}
              icon={memberIcon(data.name)}
            >
              <Popup>
                <div className="p-1 text-center">
                  <p className="font-bold text-slate-850 dark:text-slate-100">{data.name}</p>
                  <p className="text-[10px] text-slate-500">
                    Last active: {data.lastActive ? new Date(data.lastActive).toLocaleTimeString() : 'Unknown'}
                  </p>
                  <a
                    href={`https://www.openstreetmap.org/?mlat=${latitude}&mlon=${longitude}#map=17/${latitude}/${longitude}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 text-[10px] text-indigo-500 dark:text-indigo-400 font-semibold flex items-center justify-center gap-0.5 hover:underline"
                  >
                    <MapPin className="h-3 w-3" /> View on Web Map
                  </a>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>

      {/* Floating map button controller */}
      {currentLocation && (
        <button
          onClick={() => {
            // Force centering behavior
            const event = new CustomEvent('recenter-map');
            window.dispatchEvent(event);
          }}
          className="absolute bottom-4 right-4 z-10 p-2.5 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl shadow-lg border border-slate-200 dark:border-slate-800 text-slate-650 dark:text-slate-350 transition-all active:scale-95"
          title="Center on me"
        >
          <Navigation className="h-5 w-5 fill-rose-500 stroke-rose-500 rotate-45" />
        </button>
      )}
    </div>
  );
}
