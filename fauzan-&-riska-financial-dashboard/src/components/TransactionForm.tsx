import React, { useState } from 'react';
import { db, auth, handleFirestoreError, OperationType } from '../lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { Plus, Loader2 } from 'lucide-react';

export default function TransactionForm() {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    description: '',
    fauzanPendapatan: 0,
    fauzanPengeluaran: 0,
    riskaPendapatan: 0,
    riskaPengeluaran: 0,
    aset: 0,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth.currentUser) return;

    setLoading(true);
    try {
      await addDoc(collection(db, 'transactions'), {
        ...formData,
        fauzanPendapatan: Number(formData.fauzanPendapatan),
        fauzanPengeluaran: Number(formData.fauzanPengeluaran),
        riskaPendapatan: Number(formData.riskaPendapatan),
        riskaPengeluaran: Number(formData.riskaPengeluaran),
        aset: Number(formData.aset),
        createdAt: serverTimestamp(),
        createdBy: auth.currentUser.uid,
      });
      setFormData({
        description: '',
        fauzanPendapatan: 0,
        fauzanPengeluaran: 0,
        riskaPendapatan: 0,
        riskaPengeluaran: 0,
        aset: 0,
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'transactions');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-4">
        <div>
          <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5">Uraian / Deskripsi</label>
          <input
            required
            type="text"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-sm placeholder:text-slate-400"
            placeholder="Misal: Gaji Bulan Mei"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-4 p-4 bg-slate-50/50 rounded-xl border border-slate-100">
             <div className="flex items-center gap-2 mb-2">
                <div className="w-1.5 h-1.5 rounded-full bg-blue-500"></div>
                <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Fauzan</h4>
             </div>
             <div>
              <label className="block text-[9px] font-bold text-slate-400 uppercase mb-1">Pendapatan</label>
              <input
                type="number"
                value={formData.fauzanPendapatan}
                onChange={(e) => setFormData({ ...formData, fauzanPendapatan: Number(e.target.value) })}
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500/10 outline-none"
              />
            </div>
            <div>
              <label className="block text-[9px] font-bold text-slate-400 uppercase mb-1">Pengeluaran</label>
              <input
                type="number"
                value={formData.fauzanPengeluaran}
                onChange={(e) => setFormData({ ...formData, fauzanPengeluaran: Number(e.target.value) })}
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-rose-500/10 outline-none"
              />
            </div>
          </div>

          <div className="space-y-4 p-4 bg-slate-50/50 rounded-xl border border-slate-100">
             <div className="flex items-center gap-2 mb-2">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Riska</h4>
             </div>
            <div>
              <label className="block text-[9px] font-bold text-slate-400 uppercase mb-1">Pendapatan</label>
              <input
                type="number"
                value={formData.riskaPendapatan}
                onChange={(e) => setFormData({ ...formData, riskaPendapatan: Number(e.target.value) })}
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500/10 outline-none"
              />
            </div>
            <div>
              <label className="block text-[9px] font-bold text-slate-400 uppercase mb-1">Pengeluaran</label>
              <input
                type="number"
                value={formData.riskaPengeluaran}
                onChange={(e) => setFormData({ ...formData, riskaPengeluaran: Number(e.target.value) })}
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-rose-500/10 outline-none"
              />
            </div>
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5">Penyesuaian Aset</label>
          <input
            type="number"
            value={formData.aset}
            onChange={(e) => setFormData({ ...formData, aset: Number(e.target.value) })}
            className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm"
            placeholder="0"
          />
        </div>
      </div>

      <div className="pt-2 flex gap-3">
        <button
          type="button"
          onClick={() => setFormData({ description: '', fauzanPendapatan: 0, fauzanPengeluaran: 0, riskaPendapatan: 0, riskaPengeluaran: 0, aset: 0 })}
          className="flex-1 px-4 py-2.5 border border-slate-200 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-50 transition-colors"
        >
          Reset
        </button>
        <button
          disabled={loading}
          type="submit"
          className="flex-[2] bg-blue-600 text-white py-2.5 rounded-xl font-bold text-sm shadow-lg shadow-blue-500/20 hover:bg-blue-700 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
        >
          {loading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <>
              <Plus className="w-4 h-4" />
              Simpan Data
            </>
          )}
        </button>
      </div>
    </form>
  );
}
