import { initializeApp, getApps, getApp } from 'firebase/app';
import { 
  getAuth, 
  signInWithEmailAndPassword as fbSignIn, 
  createUserWithEmailAndPassword as fbCreateUser, 
  signOut as fbSignOut, 
  onAuthStateChanged as fbOnAuthStateChanged,
  updateProfile as fbUpdateProfile
} from 'firebase/auth';
import { 
  getFirestore, 
  doc as fbDoc, 
  setDoc as fbSetDoc, 
  getDoc as fbGetDoc, 
  updateDoc as fbUpdateDoc,
  collection as fbCollection,
  addDoc as fbAddDoc,
  onSnapshot as fbOnSnapshot,
  query as fbQuery,
  where as fbWhere,
  deleteDoc as fbDeleteDoc,
  getDocs as fbGetDocs
} from 'firebase/firestore';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID
};

// Check if Firebase configuration is complete
const isConfigValid = 
  firebaseConfig.apiKey && 
  firebaseConfig.apiKey !== 'YOUR_FIREBASE_API_KEY' &&
  firebaseConfig.projectId;

let app;
let auth;
let db;
let isDemoMode = false;

if (isConfigValid) {
  try {
    app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
    auth = getAuth(app);
    db = getFirestore(app);
  } catch (error) {
    console.error("Firebase initialization failed, falling back to Demo Mode:", error);
    isDemoMode = true;
  }
} else {
  console.log("Firebase credentials not configured. Launching in Demo Mode.");
  isDemoMode = true;
}

// --- MOCK IMPLEMENTATION FOR DEMO MODE ---
const mockAuth = {
  currentUser: null,
  listeners: [],
  onAuthStateChanged(callback) {
    this.listeners.push(callback);
    // Trigger initial auth state check
    setTimeout(() => {
      const savedUser = localStorage.getItem('demo_user');
      this.currentUser = savedUser ? JSON.parse(savedUser) : null;
      callback(this.currentUser);
    }, 100);
    return () => {
      this.listeners = this.listeners.filter(l => l !== callback);
    };
  },
  async signInWithEmailAndPassword(email, password) {
    // Simple mock signin
    const mockUser = {
      uid: 'demo_user_123',
      email,
      displayName: email.split('@')[0],
      emailVerified: true
    };
    this.currentUser = mockUser;
    localStorage.setItem('demo_user', JSON.stringify(mockUser));
    this.listeners.forEach(callback => callback(mockUser));
    return { user: mockUser };
  },
  async createUserWithEmailAndPassword(email, password) {
    // Simple mock signup
    const mockUser = {
      uid: 'demo_user_123',
      email,
      displayName: email.split('@')[0],
      emailVerified: true
    };
    this.currentUser = mockUser;
    localStorage.setItem('demo_user', JSON.stringify(mockUser));
    this.listeners.forEach(callback => callback(mockUser));
    return { user: mockUser };
  },
  async updateProfile(user, { displayName }) {
    if (this.currentUser) {
      this.currentUser.displayName = displayName;
      localStorage.setItem('demo_user', JSON.stringify(this.currentUser));
      this.listeners.forEach(callback => callback(this.currentUser));
    }
  },
  async signOut() {
    this.currentUser = null;
    localStorage.removeItem('demo_user');
    this.listeners.forEach(callback => callback(null));
  }
};

// Local storage mocks for Firestore data
const getMockStorage = (key) => JSON.parse(localStorage.getItem(key) || '{}');
const setMockStorage = (key, val) => localStorage.setItem(key, JSON.stringify(val));

const mockDb = {
  // Simple subscription mock
  subscriptions: {},
  
  subscribe(channel, callback) {
    if (!this.subscriptions[channel]) {
      this.subscriptions[channel] = [];
    }
    this.subscriptions[channel].push(callback);
    return () => {
      this.subscriptions[channel] = this.subscriptions[channel].filter(c => c !== callback);
    };
  },
  
  publish(channel, data) {
    if (this.subscriptions[channel]) {
      this.subscriptions[channel].forEach(callback => callback(data));
    }
  }
};

// Export active wrappers
export { isDemoMode };

export const firebaseAuth = {
  getCurrentUser: () => isDemoMode ? mockAuth.currentUser : auth.currentUser,
  
  onAuthStateChanged: (callback) => {
    if (isDemoMode) {
      return mockAuth.onAuthStateChanged(callback);
    } else {
      return fbOnAuthStateChanged(auth, callback);
    }
  },
  
  signIn: async (email, password) => {
    if (isDemoMode) {
      return mockAuth.signInWithEmailAndPassword(email, password);
    } else {
      return fbSignIn(auth, email, password);
    }
  },
  
  signUp: async (email, password) => {
    if (isDemoMode) {
      return mockAuth.createUserWithEmailAndPassword(email, password);
    } else {
      return fbCreateUser(auth, email, password);
    }
  },

  updateProfileName: async (name) => {
    if (isDemoMode) {
      return mockAuth.updateProfile(null, { displayName: name });
    } else {
      if (auth.currentUser) {
        return fbUpdateProfile(auth.currentUser, { displayName: name });
      }
    }
  },
  
  signOut: async () => {
    if (isDemoMode) {
      return mockAuth.signOut();
    } else {
      return fbSignOut(auth);
    }
  }
};

export const firestoreService = {
  // Save or update user location
  updateUserLocation: async (userId, locationData) => {
    if (isDemoMode) {
      const locations = getMockStorage('mock_locations');
      locations[userId] = { ...locationData, timestamp: Date.now() };
      setMockStorage('mock_locations', locations);
      // Publish update to active subscriptions
      mockDb.publish(`location_${userId}`, locations[userId]);
      
      // Also update circles
      const userCircleId = localStorage.getItem('mock_circle_id');
      if (userCircleId) {
        mockDb.publish(`circle_${userCircleId}`, locations);
      }
      return;
    }
    
    const userRef = fbDoc(db, 'users', userId);
    await fbSetDoc(userRef, { location: locationData, lastActive: Date.now() }, { merge: true });
  },

  // Subscribe to user location
  subscribeToUserLocation: (userId, callback) => {
    if (isDemoMode) {
      const locations = getMockStorage('mock_locations');
      setTimeout(() => callback(locations[userId] || null), 50);
      return mockDb.subscribe(`location_${userId}`, callback);
    }
    
    return fbOnSnapshot(fbDoc(db, 'users', userId), (doc) => {
      if (doc.exists()) {
        callback(doc.data().location || null);
      } else {
        callback(null);
      }
    });
  },

  // Manage Circle
  createCircle: async (userId, userName) => {
    const circleId = Math.random().toString(36).substring(2, 9).toUpperCase();
    if (isDemoMode) {
      localStorage.setItem('mock_circle_id', circleId);
      const circles = getMockStorage('mock_circles');
      circles[circleId] = {
        id: circleId,
        createdBy: userId,
        members: { [userId]: userName }
      };
      setMockStorage('mock_circles', circles);
      return circleId;
    }

    const circleRef = fbDoc(db, 'circles', circleId);
    await fbSetDoc(circleRef, {
      id: circleId,
      createdBy: userId,
      members: { [userId]: userName },
      createdAt: Date.now()
    });
    return circleId;
  },

  joinCircle: async (userId, userName, circleId) => {
    const cleanId = circleId.trim().toUpperCase();
    if (isDemoMode) {
      const circles = getMockStorage('mock_circles');
      if (!circles[cleanId]) throw new Error('Circle not found');
      circles[cleanId].members[userId] = userName;
      setMockStorage('mock_circles', circles);
      localStorage.setItem('mock_circle_id', cleanId);
      return circles[cleanId];
    }

    const circleRef = fbDoc(db, 'circles', cleanId);
    const docSnap = await fbGetDoc(circleRef);
    if (!docSnap.exists()) {
      throw new Error('Circle not found');
    }
    const data = docSnap.data();
    const updatedMembers = { ...data.members, [userId]: userName };
    await fbUpdateDoc(circleRef, { members: updatedMembers });
    return data;
  },

  subscribeToCircle: (circleId, callback) => {
    const cleanId = circleId.trim().toUpperCase();
    if (isDemoMode) {
      // Mock circle returns all member locations
      const getMembersLocations = () => {
        const circles = getMockStorage('mock_circles');
        const locations = getMockStorage('mock_locations');
        const circle = circles[cleanId];
        if (!circle) return null;
        
        const circleLocations = {};
        Object.keys(circle.members).forEach(uid => {
          circleLocations[uid] = {
            name: circle.members[uid],
            location: locations[uid] || null
          };
        });
        return circleLocations;
      };
      
      setTimeout(() => callback(getMembersLocations()), 50);
      return mockDb.subscribe(`circle_${cleanId}`, () => {
        callback(getMembersLocations());
      });
    }

    // Connect to Firestore circle snapshot
    return fbOnSnapshot(fbDoc(db, 'circles', cleanId), async (docSnapshot) => {
      if (!docSnapshot.exists()) {
        callback(null);
        return;
      }
      
      const circleData = docSnapshot.data();
      const members = circleData.members; // {uid: name}
      
      // Let's listen to all member locations
      // Since firestore doesn't support joins, we will run a query on users
      const memberUids = Object.keys(members);
      if (memberUids.length === 0) {
        callback({});
        return;
      }
      
      // We query users collection where the document ID is in memberUids
      // Note: in onSnapshot, we listen to users collection
      const q = fbQuery(fbCollection(db, 'users'), fbWhere('__name__', 'in', memberUids.slice(0, 10)));
      fbOnSnapshot(q, (querySnapshot) => {
        const circleLocations = {};
        querySnapshot.forEach((userDoc) => {
          const userData = userDoc.data();
          circleLocations[userDoc.id] = {
            name: members[userDoc.id],
            location: userData.location || null,
            lastActive: userData.lastActive || null
          };
        });
        callback(circleLocations);
      });
    });
  },

  // Save emergency history to cloud
  saveEmergencyToCloud: async (userId, emergencyData) => {
    if (isDemoMode) {
      const cloudHistory = getMockStorage('mock_cloud_history');
      if (!cloudHistory[userId]) cloudHistory[userId] = [];
      cloudHistory[userId].push({ ...emergencyData, id: Math.random().toString(), timestamp: Date.now() });
      setMockStorage('mock_cloud_history', cloudHistory);
      return;
    }

    const historyRef = fbCollection(db, 'users', userId, 'history');
    await fbAddDoc(historyRef, {
      ...emergencyData,
      timestamp: Date.now()
    });
  },

  saveContactToCloud: async (userId, contactId, contactData) => {
    if (isDemoMode) {
      const cloudContacts = getMockStorage('mock_cloud_contacts');
      if (!cloudContacts[userId]) cloudContacts[userId] = {};
      cloudContacts[userId][contactId] = contactData;
      setMockStorage('mock_cloud_contacts', cloudContacts);
      return;
    }
    const docRef = fbDoc(db, 'users', userId, 'contacts', String(contactId));
    await fbSetDoc(docRef, contactData, { merge: true });
  },

  deleteContactFromCloud: async (userId, contactId) => {
    if (isDemoMode) {
      const cloudContacts = getMockStorage('mock_cloud_contacts');
      if (cloudContacts[userId]) {
        delete cloudContacts[userId][contactId];
        setMockStorage('mock_cloud_contacts', cloudContacts);
      }
      return;
    }
    const docRef = fbDoc(db, 'users', userId, 'contacts', String(contactId));
    await fbDeleteDoc(docRef);
  },

  fetchContactsFromCloud: async (userId) => {
    if (isDemoMode) {
      const cloudContacts = getMockStorage('mock_cloud_contacts');
      return Object.entries(cloudContacts[userId] || {}).map(([id, data]) => ({
        ...data,
        id: isNaN(id) ? id : Number(id)
      }));
    }
    const contactsColl = fbCollection(db, 'users', userId, 'contacts');
    const snapshot = await fbGetDocs(contactsColl);
    const cloudList = [];
    snapshot.forEach(doc => {
      const data = doc.data();
      cloudList.push({
        ...data,
        id: isNaN(doc.id) ? doc.id : Number(doc.id)
      });
    });
    return cloudList;
  }
};
