import React, { useState } from 'react';
import { useEmergency } from '../context/EmergencyContext';
import { Phone, MessageSquare, Plus, Trash2, Edit2, ShieldAlert, User, Check, X, Mail } from 'lucide-react';

export default function EmergencyContacts() {
  const { contacts, addContact, deleteContact, updateContact } = useEmergency();
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  
  // Form State
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [gmail, setGmail] = useState('');
  const [relationship, setRelationship] = useState('');
  const [formError, setFormError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!name.trim() || !phone.trim() || !relationship.trim() || !gmail.trim()) {
      setFormError('Please fill in all fields.');
      return;
    }

    // Gmail syntax check
    if (!/\S+@\S+\.\S+/.test(gmail)) {
      setFormError('Please enter a valid Gmail address.');
      return;
    }

    const contactData = { name, phone, relationship, gmail };

    try {
      if (editingId) {
        await updateContact(editingId, contactData);
      } else {
        await addContact(contactData);
      }
      resetForm();
    } catch (err) {
      setFormError(err.message || 'Failed to save contact.');
    }
  };

  const handleEdit = (contact) => {
    setEditingId(contact.id);
    setName(contact.name);
    setPhone(contact.phone);
    setRelationship(contact.relationship);
    setGmail(contact.gmail || '');
    setShowAddModal(true);
  };

  const resetForm = () => {
    setEditingId(null);
    setName('');
    setPhone('');
    setRelationship('');
    setGmail('');
    setShowAddModal(false);
    setFormError('');
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-100 dark:border-slate-800 shadow-md">
      <div className="flex justify-between items-center mb-5">
        <div>
          <h2 className="text-xl font-black text-slate-800 dark:text-slate-100 flex items-center gap-2">
            <ShieldAlert className="h-6 w-6 text-rose-500" /> Emergency Contacts
          </h2>
          <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mt-0.5">
            Max limit: 4 Members
          </p>
        </div>
        <button
          onClick={() => {
            if (contacts.length >= 4) return;
            resetForm();
            setShowAddModal(true);
          }}
          disabled={contacts.length >= 4}
          className={`p-2 rounded-xl transition flex items-center justify-center ${
            contacts.length >= 4 
              ? 'bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-600 cursor-not-allowed' 
              : 'bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/20 dark:hover:bg-rose-900/30 text-rose-600 dark:text-rose-455'
          }`}
          title={contacts.length >= 4 ? "Maximum limit reached" : "Add Contact"}
        >
          <Plus className="h-5 w-5" />
        </button>
      </div>

      {contacts.length >= 4 && (
        <div className="mb-4 py-2.5 px-3 bg-indigo-50/70 dark:bg-indigo-950/20 rounded-2xl border border-indigo-200 dark:border-indigo-900/50 text-indigo-650 dark:text-indigo-400 text-xs font-bold text-center animate-pulse">
          🔒 Maximum limit of 4 emergency contact Gmails reached.
        </div>
      )}

      <div className="space-y-3 max-h-[350px] overflow-y-auto pr-1">
        {contacts.map((contact) => (
          <div
            key={contact.id}
            className="p-4 bg-slate-50 dark:bg-slate-850/60 rounded-2xl border border-slate-100/55 dark:border-slate-800/40 flex items-center justify-between gap-3 hover:bg-slate-100/50 dark:hover:bg-slate-850 transition-all duration-200"
          >
            {/* Contact Information */}
            <div className="flex items-center gap-3 min-w-0">
              <div className="h-10 w-10 bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold rounded-full flex items-center justify-center shrink-0 uppercase">
                {contact.name.charAt(0)}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold text-slate-800 dark:text-slate-100 truncate">
                  {contact.name}
                </p>
                <p className="text-[10px] text-slate-400 dark:text-slate-550 font-bold uppercase tracking-wider truncate">
                  {contact.relationship} &bull; {contact.phone}
                </p>
                <p className="text-[10px] text-indigo-550 dark:text-indigo-400 font-semibold truncate flex items-center gap-1 mt-0.5">
                  <Mail className="h-3 w-3 shrink-0" /> {contact.gmail}
                </p>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="flex items-center gap-1 shrink-0">
              <a
                href={`tel:${contact.phone}`}
                className="p-2 text-slate-500 hover:text-emerald-500 hover:bg-emerald-500/5 dark:hover:bg-emerald-500/10 rounded-xl transition"
                title="Call Contact"
              >
                <Phone className="h-4.5 w-4.5" />
              </a>
              <a
                href={`sms:${contact.phone}?body=SafeFamily%20SOS%20Emergency!%20I%20need%25assistance.`}
                className="p-2 text-slate-500 hover:text-indigo-500 hover:bg-indigo-500/5 dark:hover:bg-indigo-500/10 rounded-xl transition"
                title="Send SMS"
              >
                <MessageSquare className="h-4.5 w-4.5" />
              </a>
              <button
                onClick={() => handleEdit(contact)}
                className="p-2 text-slate-450 hover:text-blue-500 hover:bg-blue-500/5 dark:hover:bg-blue-500/10 rounded-xl transition"
                title="Edit Contact"
              >
                <Edit2 className="h-4 w-4" />
              </button>
              <button
                onClick={() => deleteContact(contact.id)}
                className="p-2 text-slate-455 hover:text-rose-500 hover:bg-rose-500/5 dark:hover:bg-rose-500/10 rounded-xl transition"
                title="Delete Contact"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}

        {contacts.length === 0 && (
          <div className="flex flex-col items-center justify-center py-8 border-2 border-dashed border-slate-150 dark:border-slate-800 rounded-3xl text-center px-4">
            <User className="h-10 w-10 text-slate-350 dark:text-slate-700 mb-2" />
            <p className="text-xs font-bold text-slate-500 dark:text-slate-400">No emergency contacts</p>
            <p className="text-[10px] text-slate-400 max-w-[200px] mt-1">
              Add up to 4 family members who should receive SMS alerts when you activate SOS.
            </p>
          </div>
        )}
      </div>

      {/* Add / Edit Contact Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 w-full max-w-sm border border-slate-100 dark:border-slate-800 shadow-2xl animate-in fade-in zoom-in duration-200">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100">
                {editingId ? 'Edit Emergency Contact' : 'Add Emergency Contact'}
              </h3>
              <button
                onClick={resetForm}
                className="p-1 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 transition"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1">
                  Contact Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Papa, Mom, Wife"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-750 bg-slate-50 dark:bg-slate-850 text-slate-850 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1">
                  Gmail Address
                </label>
                <input
                  type="email"
                  value={gmail}
                  onChange={(e) => setGmail(e.target.value)}
                  placeholder="e.g. member@gmail.com"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-750 bg-slate-50 dark:bg-slate-850 text-slate-850 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1">
                  Phone Number
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="e.g. +1234567890"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-750 bg-slate-50 dark:bg-slate-850 text-slate-850 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1">
                  Relationship
                </label>
                <select
                  value={relationship}
                  onChange={(e) => setRelationship(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-750 bg-slate-50 dark:bg-slate-850 text-slate-850 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
                  required
                >
                  <option value="">Select Relationship</option>
                  <option value="Father">Father</option>
                  <option value="Mother">Mother</option>
                  <option value="Spouse">Spouse</option>
                  <option value="Sibling">Sibling</option>
                  <option value="Child">Child</option>
                  <option value="Guardian">Guardian</option>
                  <option value="Friend">Friend</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              {formError && (
                <p className="text-xs text-red-500 font-medium text-center">{formError}</p>
              )}

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={resetForm}
                  className="flex-1 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-650 dark:text-slate-350 hover:bg-slate-50 dark:hover:bg-slate-800 font-bold transition text-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold transition text-sm flex items-center justify-center gap-1 shadow-md shadow-rose-600/10"
                >
                  <Check className="h-4 w-4" /> Save Contact
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
