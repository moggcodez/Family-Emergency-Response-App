import React, { useState, useEffect } from 'react';
import { useEmergency } from '../context/EmergencyContext';
import { Heart, Activity, FileText, QrCode, Edit2, Check, Download, Share2 } from 'lucide-react';
import QRCode from 'qrcode';

export default function QRMedicalCard() {
  const { medicalCard, saveMedicalCard } = useEmergency();
  const [isEditing, setIsEditing] = useState(false);
  const [qrCodeUrl, setQrCodeUrl] = useState('');
  
  // Local form state
  const [formData, setFormData] = useState({
    fullName: '',
    bloodType: '',
    allergies: '',
    medications: '',
    notes: ''
  });

  // Sync form state when database loads
  useEffect(() => {
    if (medicalCard) {
      setFormData({
        fullName: medicalCard.fullName || '',
        bloodType: medicalCard.bloodType || '',
        allergies: medicalCard.allergies || '',
        medications: medicalCard.medications || '',
        notes: medicalCard.notes || ''
      });
    }
  }, [medicalCard]);

  // Generate QR Code on data change
  useEffect(() => {
    if (medicalCard && (medicalCard.fullName || medicalCard.bloodType)) {
      // Compress keys to keep QR code density low (better scanning offline)
      const qrData = JSON.stringify({
        n: medicalCard.fullName,
        b: medicalCard.bloodType,
        a: medicalCard.allergies,
        m: medicalCard.medications,
        o: medicalCard.notes
      });

      QRCode.toDataURL(qrData, {
        width: 250,
        margin: 2,
        color: {
          dark: '#1e293b', // slate-800
          light: '#ffffff' // white
        }
      })
      .then(url => setQrCodeUrl(url))
      .catch(err => console.error("Error generating QR code:", err));
    } else {
      setQrCodeUrl('');
    }
  }, [medicalCard]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    await saveMedicalCard(formData);
    setIsEditing(false);
  };

  const hasData = medicalCard && (medicalCard.fullName || medicalCard.bloodType);

  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-100 dark:border-slate-800 shadow-md">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-black text-slate-800 dark:text-slate-100 flex items-center gap-2">
          <Heart className="h-6 w-6 text-rose-500 fill-rose-500" /> QR Medical ID
        </h2>
        {!isEditing && (
          <button
            onClick={() => setIsEditing(true)}
            className="flex items-center gap-1 text-xs font-bold bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-350 px-3 py-1.5 rounded-xl transition"
          >
            <Edit2 className="h-3.5 w-3.5" /> Edit Card
          </button>
        )}
      </div>

      {isEditing ? (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1">
              Full Name
            </label>
            <input
              type="text"
              value={formData.fullName}
              onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-750 bg-slate-50 dark:bg-slate-850 text-slate-850 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
              placeholder="e.g. John Doe"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1">
                Blood Type
              </label>
              <select
                value={formData.bloodType}
                onChange={(e) => setFormData({ ...formData, bloodType: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-750 bg-slate-50 dark:bg-slate-850 text-slate-850 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
              >
                <option value="">Select</option>
                <option value="A+">A+</option>
                <option value="A-">A-</option>
                <option value="B+">B+</option>
                <option value="B-">B-</option>
                <option value="AB+">AB+</option>
                <option value="AB-">AB-</option>
                <option value="O+">O+</option>
                <option value="O-">O-</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1">
                Allergies
              </label>
              <input
                type="text"
                value={formData.allergies}
                onChange={(e) => setFormData({ ...formData, allergies: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-750 bg-slate-50 dark:bg-slate-850 text-slate-850 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
                placeholder="e.g. Peanuts, Penicillin"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1">
              Active Medications
            </label>
            <input
              type="text"
              value={formData.medications}
              onChange={(e) => setFormData({ ...formData, medications: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-750 bg-slate-50 dark:bg-slate-850 text-slate-850 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
              placeholder="e.g. Insulin 10ml"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1">
              Emergency Instructions / Notes
            </label>
            <textarea
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-750 bg-slate-50 dark:bg-slate-850 text-slate-850 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500 h-20 resize-none"
              placeholder="e.g. Diabetic, wears pacemaker"
            />
          </div>

          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              className="flex-1 py-2.5 bg-slate-100 dark:bg-slate-800 text-slate-650 dark:text-slate-350 rounded-xl font-bold hover:bg-slate-200 dark:hover:bg-slate-700 text-sm transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-bold flex items-center justify-center gap-1 shadow-md shadow-rose-600/10 text-sm transition"
            >
              <Check className="h-4 w-4" /> Save Details
            </button>
          </div>
        </form>
      ) : hasData ? (
        <div className="flex flex-col md:flex-row gap-6 items-center">
          {/* Card Details */}
          <div className="flex-1 space-y-4 w-full">
            <div className="p-4 bg-slate-50 dark:bg-slate-850 rounded-2xl border border-slate-100/50 dark:border-slate-800/40">
              <p className="text-[10px] uppercase tracking-wider font-extrabold text-slate-400 dark:text-slate-500 mb-0.5">
                Full Name
              </p>
              <p className="font-bold text-slate-800 dark:text-slate-100 text-base">
                {medicalCard.fullName}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="p-4 bg-slate-50 dark:bg-slate-850 rounded-2xl border border-slate-100/50 dark:border-slate-800/40 flex items-center gap-3">
                <Heart className="h-5 w-5 text-red-500 fill-red-500/20 shrink-0" />
                <div>
                  <p className="text-[9px] uppercase tracking-wider font-extrabold text-slate-400 dark:text-slate-500">
                    Blood Type
                  </p>
                  <p className="font-black text-slate-800 dark:text-slate-100 text-sm">
                    {medicalCard.bloodType || 'N/A'}
                  </p>
                </div>
              </div>

              <div className="p-4 bg-slate-50 dark:bg-slate-850 rounded-2xl border border-slate-100/50 dark:border-slate-800/40 flex items-center gap-3">
                <Activity className="h-5 w-5 text-amber-500 shrink-0" />
                <div className="min-w-0">
                  <p className="text-[9px] uppercase tracking-wider font-extrabold text-slate-400 dark:text-slate-500">
                    Allergies
                  </p>
                  <p className="font-bold text-slate-800 dark:text-slate-100 text-sm truncate" title={medicalCard.allergies}>
                    {medicalCard.allergies || 'None'}
                  </p>
                </div>
              </div>
            </div>

            {medicalCard.medications && (
              <div className="p-4 bg-slate-50 dark:bg-slate-850 rounded-2xl border border-slate-100/50 dark:border-slate-800/40">
                <p className="text-[10px] uppercase tracking-wider font-extrabold text-slate-400 dark:text-slate-500 mb-0.5">
                  Medications
                </p>
                <p className="text-sm font-semibold text-slate-700 dark:text-slate-350">
                  {medicalCard.medications}
                </p>
              </div>
            )}

            {medicalCard.notes && (
              <div className="p-4 bg-slate-50 dark:bg-slate-850 rounded-2xl border border-slate-100/50 dark:border-slate-800/40 flex gap-2">
                <FileText className="h-5 w-5 text-slate-400 shrink-0 mt-0.5" />
                <div>
                  <p className="text-[10px] uppercase tracking-wider font-extrabold text-slate-400 dark:text-slate-500 mb-0.5">
                    Important Notes
                  </p>
                  <p className="text-xs text-slate-650 dark:text-slate-400 leading-relaxed">
                    {medicalCard.notes}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* QR Code Scannable */}
          <div className="w-full max-w-[220px] flex flex-col items-center p-4 bg-slate-50 dark:bg-slate-850 rounded-3xl border border-slate-150/40 dark:border-slate-800/60 shadow-inner">
            {qrCodeUrl ? (
              <>
                <img
                  src={qrCodeUrl}
                  alt="Emergency Medical QR Code"
                  className="w-full h-auto bg-white rounded-2xl border border-slate-100 dark:border-slate-700 p-1.5 shadow-sm"
                />
                <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 text-center mt-3 flex items-center gap-1 justify-center">
                  <QrCode className="h-3.5 w-3.5" /> Scan Offline
                </p>
              </>
            ) : (
              <div className="h-40 w-40 flex items-center justify-center text-slate-300 dark:text-slate-700">
                Generating QR...
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-10 border-2 border-dashed border-slate-150 dark:border-slate-800 rounded-3xl text-center px-4">
          <Heart className="h-12 w-12 text-slate-300 dark:text-slate-700 mb-3" />
          <h3 className="font-bold text-slate-700 dark:text-slate-300 text-sm mb-1">No Medical Info Saved</h3>
          <p className="text-xs text-slate-400 dark:text-slate-550 max-w-[240px] mb-4 leading-relaxed">
            Create an offline medical profile. First responders can access this data instantly by scanning your QR.
          </p>
          <button
            onClick={() => setIsEditing(true)}
            className="px-5 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-bold text-xs shadow-md shadow-rose-600/10 transition"
          >
            Create Medical ID
          </button>
        </div>
      )}
    </div>
  );
}
