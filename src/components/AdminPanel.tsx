import { useState, useEffect } from 'react';
import { db } from '../lib/firebase';
import { collection, query, orderBy, onSnapshot, doc, updateDoc, getDoc } from 'firebase/firestore';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ShieldCheck, 
  Users, 
  FileText, 
  CheckCircle2, 
  XCircle, 
  Eye, 
  Search,
  TrendingUp,
  AlertTriangle,
  ArrowUpRight,
  Loader2
} from 'lucide-react';
import { cn, formatCurrency } from '../lib/utils';

export default function AdminPanel() {
  const [loans, setLoans] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [selectedLoan, setSelectedLoan] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const loansQuery = query(collection(db, 'loans'), orderBy('createdAt', 'desc'));
    const unsubscribeLoans = onSnapshot(loansQuery, (snapshot) => {
      setLoans(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    const usersQuery = query(collection(db, 'users'), orderBy('createdAt', 'desc'));
    const unsubscribeUsers = onSnapshot(usersQuery, (snapshot) => {
      setUsers(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    return () => {
      unsubscribeLoans();
      unsubscribeUsers();
    };
  }, []);

  const handleAction = async (loanId: string, status: 'approved' | 'rejected') => {
    setLoading(true);
    try {
      await updateDoc(doc(db, 'loans', loanId), { status });
      setSelectedLoan(null);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const stats = [
    { label: 'Total Applications', value: loans.length, icon: FileText, color: 'blue' },
    { label: 'Pending Review', value: loans.filter(l => l.status === 'pending').length, icon: AlertTriangle, color: 'amber' },
    { label: 'Total Users', value: users.length, icon: Users, color: 'indigo' },
    { label: 'Approval Rate', value: loans.length ? `${((loans.filter(l => l.status === 'approved').length / loans.length) * 100).toFixed(0)}%` : '0%', icon: TrendingUp, color: 'emerald' },
  ];

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Admin Control Center</h1>
          <p className="text-slate-500 mt-1">Manage loan applications and monitor platform activity.</p>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="p-6 rounded-3xl bg-slate-900/50 border border-slate-800 backdrop-blur-xl"
          >
            <div className={cn(
              "p-3 rounded-2xl w-fit mb-4",
              stat.color === 'blue' && "bg-blue-500/10 text-blue-500",
              stat.color === 'amber' && "bg-amber-500/10 text-amber-500",
              stat.color === 'indigo' && "bg-indigo-500/10 text-indigo-500",
              stat.color === 'emerald' && "bg-emerald-500/10 text-emerald-500"
            )}>
              <stat.icon className="w-6 h-6" />
            </div>
            <p className="text-slate-500 text-sm font-medium">{stat.label}</p>
            <h3 className="text-2xl font-bold mt-1">{stat.value}</h3>
          </motion.div>
        ))}
      </div>

      {/* Loan Applications Table */}
      <div className="bg-slate-900/50 border border-slate-800 rounded-3xl overflow-hidden backdrop-blur-xl">
        <div className="p-6 border-b border-slate-800 flex items-center justify-between">
          <h3 className="text-xl font-bold">Recent Applications</h3>
          <div className="relative w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input 
              type="text"
              placeholder="Search applications..."
              className="w-full bg-slate-800 border-none rounded-xl py-2 pl-10 pr-4 text-sm text-white focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-800/30">
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">Applicant</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">Type</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">Amount</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">AI Score</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">Status</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {loans.map((loan) => (
                <tr key={loan.id} className="hover:bg-slate-800/30 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-slate-800 rounded-full flex items-center justify-center text-xs font-bold">
                        {loan.userId.substring(0, 2).toUpperCase()}
                      </div>
                      <span className="text-sm font-medium">{loan.userId.substring(0, 8)}...</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm">{loan.type}</td>
                  <td className="px-6 py-4 text-sm font-bold">{formatCurrency(loan.amount)}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <div className="flex-1 bg-slate-800 h-1.5 rounded-full w-16 overflow-hidden">
                        <div 
                          className={cn(
                            "h-full",
                            (loan.approvalProbability || 0) > 0.7 ? "bg-emerald-500" : 
                            (loan.approvalProbability || 0) > 0.4 ? "bg-amber-500" : "bg-red-500"
                          )}
                          style={{ width: `${(loan.approvalProbability || 0) * 100}%` }}
                        />
                      </div>
                      <span className="text-xs font-bold">{((loan.approvalProbability || 0) * 100).toFixed(0)}%</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <span className={cn(
                        "px-2 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider",
                        loan.status === 'approved' && "bg-emerald-500/10 text-emerald-500",
                        loan.status === 'pending' && "bg-amber-500/10 text-amber-500",
                        loan.status === 'rejected' && "bg-red-500/10 text-red-500"
                      )}>
                        {loan.status}
                      </span>
                      {loan.fraudStatus && loan.fraudStatus !== 'Safe' && (
                        <div className="flex items-center justify-center w-5 h-5 bg-red-500 rounded-full animate-pulse shadow-lg shadow-red-500/50">
                          <AlertTriangle className="w-3 h-3 text-white" />
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <button 
                      onClick={() => setSelectedLoan(loan)}
                      className="p-2 hover:bg-slate-700 rounded-lg transition-colors text-slate-400 hover:text-white"
                    >
                      <Eye className="w-5 h-5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Loan Review Modal */}
      <AnimatePresence>
        {selectedLoan && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedLoan(null)}
              className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl overflow-hidden"
            >
              <div className="p-8 border-b border-slate-800 flex items-center justify-between bg-slate-900/50">
                <h3 className="text-2xl font-bold">Review Application</h3>
                <button onClick={() => setSelectedLoan(null)} className="p-2 hover:bg-slate-800 rounded-xl">
                  <XCircle className="w-6 h-6 text-slate-500" />
                </button>
              </div>
              
              <div className="p-8 space-y-6">
                <div className="grid grid-cols-2 gap-8">
                  <div>
                    <p className="text-xs font-bold text-slate-500 uppercase mb-1">Applicant ID</p>
                    <p className="text-lg font-medium">{selectedLoan.userId}</p>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-500 uppercase mb-1">Loan Type</p>
                    <p className="text-lg font-medium">{selectedLoan.type}</p>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-500 uppercase mb-1">Amount Requested</p>
                    <p className="text-2xl font-bold text-blue-500">{formatCurrency(selectedLoan.amount)}</p>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-500 uppercase mb-1">Tenure</p>
                    <p className="text-lg font-medium">{selectedLoan.tenure} Months</p>
                  </div>
                </div>

                <div className="p-6 bg-blue-600/10 border border-blue-500/20 rounded-2xl">
                  <div className="flex items-center gap-2 mb-3">
                    <ShieldCheck className="w-5 h-5 text-blue-500" />
                    <h4 className="font-bold text-blue-500">AI Intelligence Report</h4>
                  </div>
                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div>
                      <p className="text-[10px] font-bold text-blue-400 uppercase">Approval Probability</p>
                      <p className="text-xl font-bold text-white">{((selectedLoan.approvalProbability || 0) * 100).toFixed(0)}%</p>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-blue-400 uppercase">Risk Assessment</p>
                      <p className="text-xl font-bold text-white">{selectedLoan.riskLevel}</p>
                    </div>
                  </div>
                  <p className="text-sm text-blue-100 leading-relaxed italic">
                    "{selectedLoan.aiExplanation}"
                  </p>
                </div>

                {/* Fraud Detection Module */}
                <div className={cn(
                  "p-6 rounded-2xl border",
                  selectedLoan.fraudStatus === 'Safe' ? "bg-emerald-500/10 border-emerald-500/20" :
                  selectedLoan.fraudStatus === 'Suspicious' ? "bg-amber-500/10 border-amber-500/20" :
                  "bg-red-500/10 border-red-500/20"
                )}>
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <AlertTriangle className={cn(
                        "w-5 h-5",
                        selectedLoan.fraudStatus === 'Safe' ? "text-emerald-500" :
                        selectedLoan.fraudStatus === 'Suspicious' ? "text-amber-500" :
                        "text-red-500"
                      )} />
                      <h4 className={cn(
                        "font-bold",
                        selectedLoan.fraudStatus === 'Safe' ? "text-emerald-500" :
                        selectedLoan.fraudStatus === 'Suspicious' ? "text-amber-500" :
                        "text-red-500"
                      )}>Fraud Detection Module</h4>
                    </div>
                    <span className={cn(
                      "px-2 py-1 rounded-full text-[10px] font-bold uppercase",
                      selectedLoan.fraudStatus === 'Safe' ? "bg-emerald-500 text-white" :
                      selectedLoan.fraudStatus === 'Suspicious' ? "bg-amber-500 text-white" :
                      "bg-red-500 text-white"
                    )}>
                      {selectedLoan.fraudStatus}
                    </span>
                  </div>
                  <div className="mb-4">
                    <p className="text-[10px] font-bold text-slate-500 uppercase mb-1">Fraud Probability Score</p>
                    <div className="flex items-center gap-3">
                      <div className="flex-1 h-2 bg-slate-800 rounded-full overflow-hidden">
                        <div 
                          className={cn(
                            "h-full transition-all duration-1000",
                            (selectedLoan.fraudScore || 0) < 0.3 ? "bg-emerald-500" :
                            (selectedLoan.fraudScore || 0) < 0.7 ? "bg-amber-500" : "bg-red-500"
                          )}
                          style={{ width: `${(selectedLoan.fraudScore || 0) * 100}%` }}
                        />
                      </div>
                      <span className="text-sm font-bold">{((selectedLoan.fraudScore || 0) * 100).toFixed(0)}%</span>
                    </div>
                  </div>
                  <div className="p-4 bg-black/20 rounded-xl border border-white/5">
                    <p className="text-xs text-slate-300 leading-relaxed">
                      {selectedLoan.fraudReport || "No detailed fraud report available."}
                    </p>
                  </div>
                </div>

                <div className="flex gap-4 pt-4">
                  <button
                    onClick={() => handleAction(selectedLoan.id, 'rejected')}
                    disabled={loading}
                    className="flex-1 py-4 bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white font-bold rounded-2xl transition-all border border-red-500/20 flex items-center justify-center gap-2"
                  >
                    {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <XCircle className="w-5 h-5" />}
                    Reject Application
                  </button>
                  <button
                    onClick={() => handleAction(selectedLoan.id, 'approved')}
                    disabled={loading}
                    className="flex-1 py-4 bg-emerald-500/10 hover:bg-emerald-500 text-emerald-500 hover:text-white font-bold rounded-2xl transition-all border border-emerald-500/20 flex items-center justify-center gap-2"
                  >
                    {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <CheckCircle2 className="w-5 h-5" />}
                    Approve Application
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
