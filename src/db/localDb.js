import Dexie from 'dexie';

export const db = new Dexie('SafeFamilySOSDb');

// Define database schema
db.version(1).stores({
  emergencyContacts: '++id, name, phone, relationship, synced',
  emergencyHistory: '++id, timestamp, latitude, longitude, address, status, synced, voiceAnnounced',
  medicalCard: 'id, fullName, bloodType, allergies, medications, notes',
  pendingSync: '++id, action, collection, data, timestamp'
});

// Helper functions for Contacts
export const localContacts = {
  getAll: () => db.emergencyContacts.toArray(),
  add: (contact) => db.emergencyContacts.add({ ...contact, synced: 0 }),
  update: (id, contact) => db.emergencyContacts.update(id, { ...contact, synced: 0 }),
  delete: (id) => db.emergencyContacts.delete(id),
  bulkAdd: (contacts) => db.emergencyContacts.bulkPut(contacts)
};

// Helper functions for History
export const localHistory = {
  getAll: () => db.emergencyHistory.orderBy('timestamp').reverse().toArray(),
  add: (event) => db.emergencyHistory.add({ ...event, timestamp: event.timestamp || Date.now(), synced: 0 }),
  clear: () => db.emergencyHistory.clear()
};

// Helper functions for Medical Card
export const localMedicalCard = {
  get: async () => {
    const card = await db.medicalCard.get('user');
    return card || {
      id: 'user',
      fullName: '',
      bloodType: '',
      allergies: '',
      medications: '',
      notes: ''
    };
  },
  save: (cardData) => db.medicalCard.put({ ...cardData, id: 'user' })
};

// Helper functions for Sync Queue
export const syncQueue = {
  add: (action, collection, data) => db.pendingSync.add({
    action,
    collection,
    data,
    timestamp: Date.now()
  }),
  getAll: () => db.pendingSync.toArray(),
  remove: (id) => db.pendingSync.delete(id),
  clear: () => db.pendingSync.clear()
};
