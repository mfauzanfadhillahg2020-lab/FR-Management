import React, { useMemo } from 'react';
import { Transaction, FinanceSummary } from '../types';
import { formatCurrency } from '../lib/utils';
import { Wallet, TrendingUp, TrendingDown, Landmark, PieChart } from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Legend
} from 'recharts';

interface Props {
  transactions: Transaction[];
}

export default function Dashboard({ transactions }: Props) {
  const summary = useMemo<FinanceSummary>(() => {
    return transactions.reduce(
      (acc, txn) => ({
        totalFauzanPendapatan: acc.totalFauzanPendapatan + txn.fauzanPendapatan,
        totalFauzanPengeluaran: acc.totalFauzanPengeluaran + txn.fauzanPengeluaran,
        totalRiskaPendapatan: acc.totalRiskaPendapatan + txn.riskaPendapatan,
        totalRiskaPengeluaran: acc.totalRiskaPengeluaran + txn.riskaPengeluaran,
        totalAset: acc.totalAset + txn.aset,
        saldoKas: acc.saldoKas + (txn.fauzanPendapatan + txn.riskaPendapatan - txn.fauzanPengeluaran - txn.riskaPengeluaran)
      }),
      {
        totalFauzanPendapatan: 0,
        totalFauzanPengeluaran: 0,
        totalRiskaPendapatan: 0,
        totalRiskaPengeluaran: 0,
        totalAset: 0,
        saldoKas: 0
      }
    );
  }, [transactions]);

  const chartData = useMemo(() => {
    let runningSaldo = 0;
    let runningAset = 0;
    return transactions.map((txn) => {
      runningSaldo += (txn.fauzanPendapatan + txn.riskaPendapatan - txn.fauzanPengeluaran - txn.riskaPengeluaran);
      runningAset += txn.aset;
      return {
        name: txn.description,
        totalAset: runningSaldo + runningAset,
        saldoKas: runningSaldo,
      };
    });
  }, [transactions]);

  const comparisonData = [
    {
      name: 'Fauzan',
      Income: summary.totalFauzanPendapatan,
      Expense: summary.totalFauzanPengeluaran,
    },
    {
      name: 'Riska',
      Income: summary.totalRiskaPendapatan,
      Expense: summary.totalRiskaPengeluaran,
    },
  ];

  const cards = [
    {
      label: 'Saldo Kas Kasir',
      value: summary.saldoKas,
      icon: Wallet,
      color: 'bg-indigo-600',
      borderColor: 'border-indigo-100',
      progress: 65,
    },
    {
      label: 'Financial Assets',
      value: summary.totalAset,
      icon: Landmark,
      color: 'bg-blue-600',
      borderColor: 'border-blue-100',
      progress: 40,
    },
    {
      label: 'Net Worth Estimates',
      value: summary.saldoKas + summary.totalAset,
      icon: PieChart,
      color: 'bg-slate-900',
      borderColor: 'border-slate-200',
      progress: 85,
    },
    {
      label: 'Total Pendapatan',
      value: summary.totalFauzanPendapatan + summary.totalRiskaPendapatan,
      icon: TrendingUp,
      color: 'bg-emerald-600',
      borderColor: 'border-emerald-100',
      progress: 90,
    },
    {
      label: 'Total Pengeluaran',
      value: summary.totalFauzanPengeluaran + summary.totalRiskaPengeluaran,
      icon: TrendingDown,
      color: 'bg-rose-600',
      borderColor: 'border-rose-100',
      progress: 30,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
        {cards.map((card) => (
          <div key={card.label} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-all group">
            <div className="flex items-center justify-between mb-4">
              <div className={`${card.color} p-2 rounded shadow-sm text-white transition-transform group-hover:scale-110`}>
                <card.icon className="w-4 h-4" />
              </div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{card.label}</span>
            </div>
            <div className="text-lg font-bold text-slate-900 mb-4">{formatCurrency(card.value)}</div>
            
            <div className="space-y-1.5">
              <div className="flex justify-between text-[8px] font-bold uppercase tracking-tighter text-slate-400">
                <span>Utilization</span>
                <span>{card.progress}%</span>
              </div>
              <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${card.progress}%` }}
                  className={`h-full ${card.color}`} 
                />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-8 rounded-xl border border-slate-200 shadow-sm relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 transition-opacity group-hover:opacity-20">
             <TrendingUp className="w-24 h-24 text-blue-600 rotate-12" />
          </div>
          <h3 className="font-bold text-slate-800 mb-8 uppercase text-xs tracking-widest flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-blue-600"></div>
            Net Worth Trajectory
          </h3>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563eb" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" hide />
                <YAxis hide />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', fontSize: '12px' }}
                  formatter={(value: number) => formatCurrency(value)}
                />
                <Area type="monotone" dataKey="totalAset" stroke="#2563eb" fillOpacity={1} fill="url(#colorTotal)" strokeWidth={3} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-8 rounded-xl border border-slate-200 shadow-sm">
          <h3 className="font-bold text-slate-800 mb-8 uppercase text-xs tracking-widest flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-600"></div>
            Comparative Analytics
          </h3>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={comparisonData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" tick={{ fontSize: 12, fontWeight: 600, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis hide />
                <Tooltip 
                   contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', fontSize: '12px' }}
                   formatter={(value: number) => formatCurrency(value)}
                />
                <Legend iconType="circle" />
                <Bar dataKey="Income" fill="#10b981" radius={[4, 4, 0, 0]} barSize={24} />
                <Bar dataKey="Expense" fill="#f43f5e" radius={[4, 4, 0, 0]} barSize={24} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
