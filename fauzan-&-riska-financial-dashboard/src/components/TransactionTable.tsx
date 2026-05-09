import React from 'react';
import { Transaction } from '../types';
import { formatCurrency, cn } from '../lib/utils';
import { motion } from 'motion/react';
import { Trash2 } from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { deleteDoc, doc } from 'firebase/firestore';

interface Props {
  transactions: Transaction[];
}

export default function TransactionTable({ transactions }: Props) {
  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this entry?')) return;
    try {
      await deleteDoc(doc(db, 'transactions', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `transactions/${id}`);
    }
  };

  let runningSaldo = 0;
  let runningAset = 0;

  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-[13px]">
        <thead>
          <tr className="bg-slate-50/80 border-b border-slate-200">
            <th rowSpan={2} className="p-4 text-left font-bold text-slate-500 uppercase tracking-widest border-r border-slate-100">No</th>
            <th rowSpan={2} className="p-4 text-left font-bold text-slate-500 uppercase tracking-widest border-r border-slate-100">Uraian Transaksi</th>
            <th colSpan={2} className="p-3 text-center font-bold text-slate-500 uppercase tracking-widest border-r border-slate-100 border-b border-slate-200 bg-slate-50/30">Fauzan</th>
            <th colSpan={2} className="p-3 text-center font-bold text-slate-500 uppercase tracking-widest border-r border-slate-100 border-b border-slate-200 bg-slate-50/30">Riska</th>
            <th rowSpan={2} className="p-4 text-right font-bold text-slate-500 uppercase tracking-widest border-r border-slate-100 italic">Adjust Aset</th>
            <th rowSpan={2} className="p-4 text-right font-bold text-blue-600 uppercase tracking-widest border-r border-slate-100 whitespace-nowrap">Saldo Kas</th>
            <th rowSpan={2} className="p-4 text-right font-bold text-slate-900 uppercase tracking-widest bg-slate-100/50">Net Worth</th>
            <th rowSpan={2} className="p-4 text-center font-bold text-slate-400 uppercase tracking-widest">Op</th>
          </tr>
          <tr className="bg-slate-50/50 border-b border-slate-200">
            <th className="p-2.5 text-right font-bold text-[10px] text-emerald-600 uppercase tracking-tighter border-r border-slate-100">Income</th>
            <th className="p-2.5 text-right font-bold text-[10px] text-rose-500 uppercase tracking-tighter border-r border-slate-100">Expense</th>
            <th className="p-2.5 text-right font-bold text-[10px] text-emerald-600 uppercase tracking-tighter border-r border-slate-100">Income</th>
            <th className="p-2.5 text-right font-bold text-[10px] text-rose-500 uppercase tracking-tighter border-r border-slate-100">Expense</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {transactions.map((txn, index) => {
            const currentSaldoChange = (txn.fauzanPendapatan + txn.riskaPendapatan) - (txn.fauzanPengeluaran + txn.riskaPengeluaran);
            runningSaldo += currentSaldoChange;
            runningAset += txn.aset;
            const totalAsetAtStep = runningSaldo + runningAset;

            return (
              <motion.tr
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                key={txn.id}
                className="hover:bg-slate-50/80 transition-all group"
              >
                <td className="p-4 text-slate-400 font-mono text-[10px] border-r border-slate-50">{String(index + 1).padStart(2, '0')}</td>
                <td className="p-4 font-semibold text-slate-700 border-r border-slate-50 max-w-md truncate">{txn.description}</td>
                <td className="p-4 text-right text-emerald-600 border-r border-slate-50 font-medium">{txn.fauzanPendapatan > 0 ? formatCurrency(txn.fauzanPendapatan) : '—'}</td>
                <td className="p-4 text-right text-rose-500 border-r border-slate-50 font-medium">{txn.fauzanPengeluaran > 0 ? formatCurrency(txn.fauzanPengeluaran) : '—'}</td>
                <td className="p-4 text-right text-emerald-600 border-r border-slate-50 font-medium">{txn.riskaPendapatan > 0 ? formatCurrency(txn.riskaPendapatan) : '—'}</td>
                <td className="p-4 text-right text-rose-500 border-r border-slate-50 font-medium">{txn.riskaPengeluaran > 0 ? formatCurrency(txn.riskaPengeluaran) : '—'}</td>
                <td className="p-4 text-right font-bold text-slate-600 border-r border-slate-50 bg-slate-50/20">{txn.aset !== 0 ? (txn.aset > 0 ? `+${formatCurrency(txn.aset)}` : formatCurrency(txn.aset)) : '—'}</td>
                <td className="p-4 text-right font-bold text-blue-700 border-r border-slate-50">{formatCurrency(runningSaldo)}</td>
                <td className="p-4 text-right font-black text-slate-900 bg-slate-100/30 whitespace-nowrap">{formatCurrency(totalAsetAtStep)}</td>
                <td className="p-4 text-center">
                  <button
                    onClick={() => handleDelete(txn.id)}
                    className="p-1.5 text-slate-300 hover:text-white hover:bg-rose-500 rounded transition-all transform scale-90 hover:scale-100"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </td>
              </motion.tr>
            );
          })}
          {transactions.length === 0 && (
            <tr>
              <td colSpan={10} className="p-16 text-center text-slate-400 font-bold uppercase tracking-widest text-[10px]">Basis data kosong · Menunggu entri pertama</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
