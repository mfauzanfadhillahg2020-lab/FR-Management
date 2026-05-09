/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from './lib/firebase';
import { Transaction } from './types';
import Auth from './components/Auth';
import TransactionForm from './components/TransactionForm';
import TransactionTable from './components/TransactionTable';
import Dashboard from './components/Dashboard';
import { LayoutDashboard, ReceiptText, PlusCircle, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'entries'>('dashboard');

  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setLoading(false);
    });
    return () => unsubAuth();
  }, []);

  useEffect(() => {
    if (!user) {
      setTransactions([]);
      return;
    }

    const q = query(collection(db, 'transactions'), orderBy('createdAt', 'asc'));
    const unsubSnap = onSnapshot(q, (snapshot) => {
      const txns: Transaction[] = [];
      snapshot.forEach((doc) => {
        txns.push({ id: doc.id, ...doc.data() } as Transaction);
      });
      setTransactions(txns);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'transactions');
    });

    return () => unsubSnap();
  }, [user]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <Loader2 className="w-10 h-10 text-slate-400 animate-spin" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <Auth />
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-slate-50 font-sans text-slate-800 overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 flex flex-col border-r border-slate-800">
        <div className="p-6 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center shadow-lg shadow-blue-500/20">
              <ReceiptText className="w-5 h-5 text-white" />
            </div>
            <span className="text-white font-semibold text-lg tracking-tight italic">F&R Wealth</span>
          </div>
        </div>
        
        <nav className="flex-1 p-4 space-y-1">
          <div className="text-slate-500 text-[10px] font-bold uppercase tracking-widest px-3 mb-4 mt-2">Menu Utama</div>
          
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all ${
              activeTab === 'dashboard' 
                ? 'bg-blue-600/10 text-blue-400 border border-blue-500/20' 
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <LayoutDashboard className="w-5 h-5" />
            <span className="font-medium">Dashboard</span>
          </button>

          <button
            onClick={() => setActiveTab('entries')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all ${
              activeTab === 'entries' 
                ? 'bg-blue-600/10 text-blue-400 border border-blue-500/20' 
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <ReceiptText className="w-5 h-5" />
            <span className="font-medium">Laporan Transaksi</span>
          </button>
        </nav>

        <div className="p-4 border-t border-slate-800">
          <Auth isSidebar />
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col h-full overflow-hidden">
        {/* Header */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8 shrink-0">
          <div>
            <h1 className="text-lg font-semibold text-slate-900">
              {activeTab === 'dashboard' ? 'Overview Finansial' : 'Riwayat Ledger Lengkap'}
            </h1>
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">
              Dashboard / {activeTab === 'dashboard' ? 'Utama' : 'Transaksi'}
            </p>
          </div>
          <div className="flex items-center gap-4">
            <button className="px-4 py-2 border border-slate-200 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-50 transition-colors">
              Unduh Laporan
            </button>
            <div className="h-6 w-px bg-slate-200"></div>
            <button 
              onClick={() => setActiveTab('entries')}
              className="px-4 py-2 bg-slate-900 text-white rounded-lg text-xs font-semibold hover:bg-slate-800 transition-colors shadow-sm"
            >
              Log Baru
            </button>
          </div>
        </header>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-8 bg-slate-50/50">
          <div className="max-w-7xl mx-auto">
            <AnimatePresence mode="wait">
              {activeTab === 'dashboard' ? (
                <motion.div
                  key="dashboard"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  className="space-y-8"
                >
                  <Dashboard transactions={transactions} />
                  
                  <div className="grid grid-cols-12 gap-8 items-start pt-4">
                    <div className="col-span-12 lg:col-span-4 space-y-6">
                      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                        <div className="p-4 border-b border-slate-100 bg-slate-50/50">
                          <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Input Data Baru</h3>
                        </div>
                        <div className="p-6">
                          <TransactionForm />
                        </div>
                      </div>
                    </div>

                    <div className="col-span-12 lg:col-span-8">
                      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                        <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
                          <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-2">Aktivitas Terkini</h3>
                          <span className="text-[10px] font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full uppercase tracking-tighter">
                            {transactions.length} Entri
                          </span>
                        </div>
                        <TransactionTable transactions={transactions.slice(-5).reverse()} />
                        {transactions.length > 5 && (
                          <div className="p-4 bg-slate-50 border-t border-slate-100 text-center">
                            <button 
                              onClick={() => setActiveTab('entries')}
                              className="text-xs font-bold text-slate-400 hover:text-blue-600 transition-colors uppercase tracking-widest"
                            >
                              Lihat Semua Ledger &rarr;
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="entries"
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  className="space-y-6"
                >
                  <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                    <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                      <h2 className="font-bold text-slate-800 text-lg uppercase tracking-tight">Ledger Finansial Konsolidasi</h2>
                    </div>
                    <TransactionTable transactions={transactions} />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </main>
    </div>
  );
}
