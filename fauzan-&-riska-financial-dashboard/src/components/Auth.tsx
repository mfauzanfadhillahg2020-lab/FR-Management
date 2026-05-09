import React from 'react';
import { auth, googleProvider } from '../lib/firebase';
import { signInWithPopup, signOut } from 'firebase/auth';
import { LogIn, LogOut, User as UserIcon } from 'lucide-react';

interface AuthProps {
  isSidebar?: boolean;
}

export default function Auth({ isSidebar }: AuthProps) {
  const user = auth.currentUser;

  const login = () => {
    signInWithPopup(auth, googleProvider).catch(console.error);
  };

  const logout = () => {
    signOut(auth).catch(console.error);
  };

  if (!user) {
    if (isSidebar) return null; // Wait for full screen auth
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4 bg-white rounded-3xl border border-slate-200 shadow-2xl p-12 max-w-md mx-auto">
        <div className="w-20 h-20 bg-blue-600 rounded-2xl flex items-center justify-center mb-8 shadow-xl shadow-blue-500/30 rotate-3">
          <Landmark className="w-10 h-10 text-white" />
        </div>
        <h1 className="text-3xl font-black text-slate-900 mb-3 tracking-tighter">F&R Wealth Panel</h1>
        <p className="text-slate-500 mb-10 leading-relaxed font-medium">Platform konsolidasi finansial untuk Fauzan & Riska.<br/>Silakan autentikasi untuk melanjutkan.</p>
        <button
          onClick={login}
          className="w-full flex items-center justify-center gap-4 bg-slate-900 text-white px-8 py-4 rounded-2xl font-bold hover:bg-slate-800 transition-all shadow-lg hover:shadow-2xl hover:-translate-y-1 active:translate-y-0"
        >
          <LogIn className="w-5 h-5" />
          Mulai Sesi Google
        </button>
      </div>
    );
  }

  if (isSidebar) {
    return (
      <div className="flex items-center gap-3 px-3 py-2 bg-slate-800/50 rounded-xl border border-slate-700/50">
        {user.photoURL ? (
          <img src={user.photoURL} alt="User" className="w-9 h-9 rounded-lg border border-slate-700 shadow-inner" referrerPolicy="no-referrer" />
        ) : (
          <div className="w-9 h-9 rounded-lg bg-slate-700 flex items-center justify-center border border-slate-600">
            <UserIcon className="w-5 h-5 text-slate-400" />
          </div>
        )}
        <div className="flex flex-col flex-1 overflow-hidden">
          <span className="text-xs font-bold text-white leading-tight truncate">{user.displayName}</span>
          <span className="text-[9px] text-slate-500 font-bold uppercase tracking-widest truncate">{user.email?.split('@')[0]}</span>
        </div>
        <button
          onClick={logout}
          className="p-2 text-slate-500 hover:text-white hover:bg-slate-700 rounded-lg transition-all"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3">
       <button
        onClick={logout}
        className="flex items-center gap-2 px-4 py-2 bg-slate-100 text-slate-600 rounded-lg text-xs font-bold hover:bg-rose-50 hover:text-rose-600 transition-all border border-slate-200"
      >
        <LogOut className="w-4 h-4" />
        LOG OUT
      </button>
    </div>
  );
}

import { Landmark } from 'lucide-react';
