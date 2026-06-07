import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useEmergency } from '../context/EmergencyContext';
import { Users, Copy, Plus, LogIn, LogOut, CheckCircle, Shield, ArrowRight, UserPlus } from 'lucide-react';

export default function FamilyCircle() {
  const { user, signIn, signUp, signOut, isDemo } = useAuth();
  const { circleId, circleMembers, createCircle, joinCircle, leaveCircle } = useEmergency();
  
  // Auth Form State
  const [isSignUpMode, setIsSignUpMode] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  // Circle Form State
  const [inputCircleId, setInputCircleId] = useState('');
  const [circleError, setCircleError] = useState('');
  const [circleLoading, setCircleLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  // Handle Auth Submit
  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    try {
      if (isSignUpMode) {
        await signUp(email, password, name);
      } else {
        await signIn(email, password);
      }
      // Reset form
      setEmail('');
      setPassword('');
      setName('');
    } catch (err) {
      setAuthError(err.message || 'Authentication failed');
    } finally {
      setAuthLoading(false);
    }
  };

  // Handle Create Circle
  const handleCreateCircle = async () => {
    setCircleError('');
    setCircleLoading(true);
    try {
      await createCircle();
    } catch (err) {
      setCircleError(err.message || 'Failed to create circle');
    } finally {
      setCircleLoading(false);
    }
  };

  // Handle Join Circle
  const handleJoinCircle = async (e) => {
    e.preventDefault();
    if (!inputCircleId.trim()) return;
    setCircleError('');
    setCircleLoading(true);
    try {
      await joinCircle(inputCircleId);
      setInputCircleId('');
    } catch (err) {
      setCircleError(err.message || 'Failed to join circle');
    } finally {
      setCircleLoading(false);
    }
  };

  const copyToClipboard = () => {
    if (!circleId) return;
    navigator.clipboard.writeText(circleId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // 1. UNAUTHENTICATED STATE: Show login/signup form
  if (!user) {
    return (
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-100 dark:border-slate-800 shadow-md">
        <div className="flex flex-col items-center justify-center text-center mb-6">
          <div className="p-3 bg-rose-50 dark:bg-rose-950/20 text-rose-550 rounded-2xl mb-3">
            <Users className="h-7 w-7" />
          </div>
          <h2 className="text-xl font-black text-slate-800 dark:text-slate-100">
            Trusted Family Circle
          </h2>
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-1 max-w-xs leading-relaxed">
            Create or join a family circle to track locations in real-time on the live map. Sign in to sync.
          </p>
        </div>

        {isDemo && (
          <div className="mb-5 py-2 px-3 bg-amber-500/5 rounded-xl border border-amber-550/15 text-amber-600 dark:text-amber-500/90 text-[10px] font-bold text-center">
            🔒 Sandbox Demo Mode: You can sign in using any mock credentials!
          </div>
        )}

        <form onSubmit={handleAuthSubmit} className="space-y-4">
          {isSignUpMode && (
            <div>
              <label className="block text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1">
                Display Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-750 bg-slate-50 dark:bg-slate-850 text-slate-850 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
                placeholder="e.g. Papa, Mama, Sister"
                required={isSignUpMode}
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1">
              Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-750 bg-slate-50 dark:bg-slate-850 text-slate-850 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
              placeholder="family@example.com"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-750 bg-slate-50 dark:bg-slate-850 text-slate-850 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
              placeholder="••••••••"
              required
            />
          </div>

          {authError && (
            <p className="text-xs text-red-500 font-medium text-center">{authError}</p>
          )}

          <button
            type="submit"
            disabled={authLoading}
            className="w-full py-3 bg-rose-600 hover:bg-rose-700 disabled:bg-rose-500/70 text-white rounded-xl font-bold flex items-center justify-center gap-1.5 shadow-md shadow-rose-600/10 text-sm transition"
          >
            {authLoading ? 'Authenticating...' : isSignUpMode ? 'Create Family Account' : 'Sign In'}
            {!authLoading && <ArrowRight className="h-4 w-4" />}
          </button>
        </form>

        <div className="mt-5 text-center">
          <button
            onClick={() => {
              setIsSignUpMode(!isSignUpMode);
              setAuthError('');
            }}
            className="text-xs font-bold text-slate-400 hover:text-slate-550 dark:text-slate-550 dark:hover:text-slate-400 underline transition"
          >
            {isSignUpMode ? 'Already have an account? Sign In' : 'New to SafeFamily? Create Account'}
          </button>
        </div>
      </div>
    );
  }

  // 2. AUTHENTICATED STATE: Manage Family Circle
  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-100 dark:border-slate-800 shadow-md">
      {/* Header Info */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-xl font-black text-slate-800 dark:text-slate-100 flex items-center gap-2">
            <Users className="h-6 w-6 text-indigo-500" /> Family Circle
          </h2>
          <p className="text-[10px] text-slate-400 dark:text-slate-550 font-bold mt-0.5 uppercase tracking-wider">
            Logged in: {user.displayName || user.email}
          </p>
        </div>
        <button
          onClick={signOut}
          className="p-2 rounded-xl text-slate-450 hover:text-rose-500 hover:bg-rose-500/5 dark:hover:bg-rose-500/10 transition"
          title="Sign Out"
        >
          <LogOut className="h-5 w-5" />
        </button>
      </div>

      {circleId ? (
        // ACTIVE CIRCLE DASHBOARD
        <div className="space-y-6">
          {/* Circle Sharing Info */}
          <div className="p-4 bg-indigo-50/50 dark:bg-indigo-950/10 border border-indigo-100 dark:border-indigo-900/40 rounded-2xl">
            <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1.5">
              Share Circle Invite Code
            </label>
            <div className="flex items-center gap-2">
              <span className="flex-1 px-4 py-2 font-mono text-base font-black tracking-widest bg-white dark:bg-slate-850 text-indigo-600 dark:text-indigo-400 rounded-xl border border-slate-150 dark:border-slate-800 select-all">
                {circleId}
              </span>
              <button
                onClick={copyToClipboard}
                className="p-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl transition shadow-md shadow-indigo-600/10 flex items-center justify-center shrink-0"
              >
                {copied ? <CheckCircle className="h-5 w-5" /> : <Copy className="h-5 w-5" />}
              </button>
            </div>
            <p className="text-[10px] font-semibold text-slate-450 dark:text-slate-500 mt-2">
              Let other circle members join using this key code.
            </p>
          </div>

          {/* Members List */}
          <div>
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-3 flex items-center gap-1.5">
              Active Circle Members ({Object.keys(circleMembers).length})
            </h3>
            
            <div className="space-y-2.5 max-h-[220px] overflow-y-auto pr-1">
              {Object.entries(circleMembers).map(([uid, member]) => {
                const isMe = uid === user.uid;
                const isOnline = member.location && (Date.now() - (member.lastActive || Date.now()) < 60000 * 5); // 5 mins
                
                return (
                  <div
                    key={uid}
                    className="p-3 bg-slate-50 dark:bg-slate-850/60 hover:bg-slate-100/50 dark:hover:bg-slate-850 border border-slate-100/50 dark:border-slate-800/40 rounded-xl flex items-center justify-between"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="relative">
                        <div className="h-8 w-8 rounded-full bg-indigo-100 dark:bg-indigo-900/50 text-indigo-650 dark:text-indigo-400 font-bold text-xs flex items-center justify-center shrink-0 uppercase">
                          {member.name ? member.name.charAt(0) : '?'}
                        </div>
                        <span className={`absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-white dark:border-slate-850 ${isOnline ? 'bg-emerald-500 animate-pulse' : 'bg-slate-300'}`} />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-800 dark:text-slate-100 truncate flex items-center gap-1">
                          {member.name} {isMe && <span className="text-[9px] font-normal text-slate-450 dark:text-slate-550 border border-slate-200 dark:border-slate-700 px-1 rounded">(You)</span>}
                        </p>
                        <p className="text-[9px] font-semibold text-slate-400 dark:text-slate-550 truncate">
                          {member.location 
                            ? `Lat: ${member.location.latitude.toFixed(4)}, Lon: ${member.location.longitude.toFixed(4)}`
                            : 'No coordinates synced'}
                        </p>
                      </div>
                    </div>
                    
                    <span className="text-[9px] font-extrabold text-slate-450 dark:text-slate-500 uppercase whitespace-nowrap shrink-0">
                      {isMe ? 'Tracking Live' : isOnline ? 'Online' : 'Offline'}
                    </span>
                  </div>
                );
              })}

              {Object.keys(circleMembers).length === 0 && (
                <p className="text-center text-xs text-slate-405 dark:text-slate-550 py-4 font-semibold">
                  Loading member locations...
                </p>
              )}
            </div>
          </div>

          {/* Action buttons */}
          <button
            onClick={leaveCircle}
            className="w-full py-2.5 border border-rose-200 dark:border-rose-900/30 text-rose-600 dark:text-rose-450 font-bold hover:bg-rose-50/50 dark:hover:bg-rose-950/10 rounded-xl transition text-xs flex items-center justify-center gap-1.5"
          >
            <LogOut className="h-4 w-4" /> Leave Family Circle
          </button>
        </div>
      ) : (
        // CREATE OR JOIN CIRCLE CHOOSER
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={handleCreateCircle}
              disabled={circleLoading}
              className="py-4 px-4 bg-slate-550 hover:bg-indigo-600 dark:bg-slate-800 dark:hover:bg-indigo-950 text-slate-800 dark:text-slate-200 hover:text-white dark:hover:text-white rounded-2xl transition border border-slate-200 dark:border-slate-750 flex flex-col items-center justify-center gap-2 shadow-sm"
            >
              <Plus className="h-6 w-6 text-rose-500" />
              <span className="text-xs font-black tracking-wide">Create New Circle</span>
            </button>
            <div className="p-4 bg-slate-50 dark:bg-slate-850/40 rounded-2xl border border-slate-100 dark:border-slate-800/60 flex flex-col items-center justify-center gap-1.5 text-center">
              <Shield className="h-5 w-5 text-indigo-550" />
              <p className="text-[10px] font-bold text-slate-500 dark:text-slate-400 leading-tight">
                Secure & encrypted coordinates transmission.
              </p>
            </div>
          </div>

          <div className="relative flex py-2 items-center">
            <div className="flex-grow border-t border-slate-150 dark:border-slate-800"></div>
            <span className="flex-shrink mx-4 text-[10px] font-extrabold text-slate-350 dark:text-slate-500 uppercase tracking-widest">Or Join Existing</span>
            <div className="flex-grow border-t border-slate-150 dark:border-slate-800"></div>
          </div>

          <form onSubmit={handleJoinCircle} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1">
                Enter Circle Key Code
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={inputCircleId}
                  onChange={(e) => setInputCircleId(e.target.value)}
                  className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-750 bg-slate-50 dark:bg-slate-850 text-slate-850 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 uppercase font-mono tracking-widest"
                  placeholder="e.g. ABC123X"
                  required
                />
                <button
                  type="submit"
                  disabled={circleLoading}
                  className="py-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-500 text-white rounded-xl font-bold flex items-center justify-center shrink-0 transition shadow-md shadow-indigo-650/10 text-sm"
                >
                  <UserPlus className="h-4 w-4 mr-1" /> Join
                </button>
              </div>
              {circleError && (
                <p className="text-xs text-red-500 font-medium mt-1">{circleError}</p>
              )}
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
