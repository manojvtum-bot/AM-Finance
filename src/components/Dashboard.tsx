import { useState, useEffect } from 'react';
import { db } from '../lib/firebase';
import { collection, query, where, orderBy, limit, onSnapshot, addDoc, serverTimestamp, writeBatch, doc } from 'firebase/firestore';
import { motion, AnimatePresence } from 'motion/react';
import { 
  TrendingUp, 
  TrendingDown, 
  Wallet, 
  CreditCard, 
  ArrowUpRight, 
  ArrowDownRight,
  Zap,
  Shield,
  Award,
  RefreshCw,
  Info,
  CheckCircle2,
  Loader2
} from 'lucide-react';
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
  Cell
} from 'recharts';
import { cn, formatCurrency } from '../lib/utils';
import { categorizeTransactions } from '../services/gemini';

const data = [
  { name: 'Jan', income: 4000, expenses: 2400 },
  { name: 'Feb', income: 3000, expenses: 1398 },
  { name: 'Mar', income: 2000, expenses: 9800 },
  { name: 'Apr', income: 2780, expenses: 3908 },
  { name: 'May', income: 1890, expenses: 4800 },
  { name: 'Jun', income: 2390, expenses: 3800 },
  { name: 'Jul', income: 3490, expenses: 4300 },
];

export default function Dashboard({ userProfile, onSimulate }: { userProfile: any, onSimulate: () => void }) {
  const [loans, setLoans] = useState<any[]>([]);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [syncing, setSyncing] = useState(false);
  const [showAiLogic, setShowAiLogic] = useState<string | null>(null);

  useEffect(() => {
    if (userProfile?.uid) {
      const loansQuery = query(
        collection(db, 'loans'),
        where('userId', '==', userProfile.uid),
        orderBy('createdAt', 'desc'),
        limit(5)
      );
      const unsubscribeLoans = onSnapshot(loansQuery, (snapshot) => {
        setLoans(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      });

      const transactionsQuery = query(
        collection(db, 'transactions'),
        where('userId', '==', userProfile.uid),
        orderBy('date', 'desc'),
        limit(5)
      );
      const unsubscribeTransactions = onSnapshot(transactionsQuery, (snapshot) => {
        setTransactions(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      });

      return () => {
        unsubscribeLoans();
        unsubscribeTransactions();
      };
    }
  }, [userProfile]);

  const handleSyncTransactions = async () => {
    if (!userProfile?.uid || syncing) return;
    setSyncing(true);
    try {
      // Sample transactions dataset
      const sampleData = [
        { description: 'Starbucks Coffee', amount: -450, date: new Date(Date.now() - 86400000 * 1) },
        { description: 'Amazon.in Order', amount: -2499, date: new Date(Date.now() - 86400000 * 2) },
        { description: 'Reliance Fresh', amount: -1200, date: new Date(Date.now() - 86400000 * 3) },
        { description: 'Netflix Subscription', amount: -649, date: new Date(Date.now() - 86400000 * 4) },
        { description: 'Salary Credit', amount: 85000, date: new Date(Date.now() - 86400000 * 5) },
        { description: 'Zomato Order', amount: -850, date: new Date(Date.now() - 86400000 * 1.5) },
        { description: 'Shell Petrol Pump', amount: -3500, date: new Date(Date.now() - 86400000 * 0.5) },
      ];

      // Categorize using AI
      const categorized = await categorizeTransactions(sampleData);
      
      const batch = writeBatch(db);
      sampleData.forEach((tx, index) => {
        const catInfo = categorized[index] || { category: 'Others', confidence: 0.5, reasoning: 'Default categorization' };
        const docRef = doc(collection(db, 'transactions'));
        batch.set(docRef, {
          userId: userProfile.uid,
          description: tx.description,
          amount: tx.amount,
          date: tx.date,
          category: catInfo.category,
          aiCategory: catInfo.category,
          aiConfidence: catInfo.confidence,
          aiReasoning: catInfo.reasoning,
          createdAt: serverTimestamp()
        });
      });
      
      await batch.commit();
    } catch (error) {
      console.error('Sync error:', error);
    } finally {
      setSyncing(false);
    }
  };

  const stats = [
    { label: 'Total Balance', value: formatCurrency(124500), icon: Wallet, color: 'blue', trend: '+12.5%' },
    { label: 'Credit Score', value: userProfile?.creditScore || 750, icon: Shield, color: 'indigo', trend: '+5 pts' },
    { label: 'Monthly Income', value: formatCurrency(userProfile?.income || 50000), icon: TrendingUp, color: 'emerald', trend: '+2.4%' },
    { label: 'Reward Points', value: userProfile?.points || 100, icon: Award, color: 'amber', trend: '+15' },
  ];

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Welcome back, {userProfile?.displayName?.split(' ')[0] || 'User'}!</h1>
          <p className="text-slate-500 mt-1">Here's what's happening with your finances today.</p>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={handleSyncTransactions}
            disabled={syncing}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 rounded-xl transition-all flex items-center gap-2"
          >
            {syncing ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
            Sync Bank
          </button>
          <button 
            onClick={onSimulate}
            className="px-4 py-2 bg-indigo-600/10 hover:bg-indigo-600/20 text-indigo-500 border border-indigo-500/20 rounded-xl transition-all flex items-center gap-2"
          >
            <TrendingUp className="w-4 h-4" />
            Simulate Future
          </button>
          <button className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl transition-all shadow-lg shadow-blue-600/20 flex items-center gap-2">
            <Zap className="w-4 h-4" />
            Quick Action
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ 
              delay: i * 0.1,
              type: "spring",
              stiffness: 100,
              damping: 15
            }}
            whileHover={{ 
              y: -5,
              scale: 1.02,
              boxShadow: "0 20px 40px rgba(0,0,0,0.4)"
            }}
            className="p-6 rounded-3xl bg-slate-900/50 border border-slate-800 backdrop-blur-xl group hover:border-blue-500/50 transition-all cursor-default"
          >
            <div className="flex items-center justify-between mb-4">
              <motion.div 
                whileHover={{ rotate: 15, scale: 1.1 }}
                className={cn(
                  "p-3 rounded-2xl",
                  stat.color === 'blue' && "bg-blue-500/10 text-blue-500",
                  stat.color === 'indigo' && "bg-indigo-500/10 text-indigo-500",
                  stat.color === 'emerald' && "bg-emerald-500/10 text-emerald-500",
                  stat.color === 'amber' && "bg-amber-500/10 text-amber-500"
                )}
              >
                <stat.icon className="w-6 h-6" />
              </motion.div>
              <span className="text-xs font-medium text-emerald-500 bg-emerald-500/10 px-2 py-1 rounded-full">
                {stat.trend}
              </span>
            </div>
            <p className="text-slate-500 text-sm font-medium">{stat.label}</p>
            <h3 className="text-2xl font-bold mt-1">{stat.value}</h3>
          </motion.div>
        ))}
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4 }}
          whileHover={{ boxShadow: "0 20px 40px rgba(0,0,0,0.3)" }}
          className="lg:col-span-2 p-8 rounded-3xl bg-slate-900/50 border border-slate-800 backdrop-blur-xl"
        >
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-xl font-bold">Financial Overview</h3>
            <select className="bg-slate-800 border-none rounded-lg text-sm px-3 py-1.5 focus:ring-2 focus:ring-blue-500 outline-none">
              <option>Last 6 Months</option>
              <option>Last Year</option>
            </select>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data}>
                <defs>
                  <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis dataKey="name" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `₹${value}`} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '12px' }}
                  itemStyle={{ color: '#f1f5f9' }}
                />
                <Area type="monotone" dataKey="income" stroke="#3b82f6" fillOpacity={1} fill="url(#colorIncome)" strokeWidth={3} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.5 }}
          whileHover={{ boxShadow: "0 20px 40px rgba(0,0,0,0.3)" }}
          className="p-8 rounded-3xl bg-slate-900/50 border border-slate-800 backdrop-blur-xl"
        >
          <h3 className="text-xl font-bold mb-8">Credit Behavior</h3>
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-500/10 text-blue-500 rounded-xl flex items-center justify-center">
                  <CreditCard className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-medium">Utilization</p>
                  <p className="text-xs text-slate-500">Healthy</p>
                </div>
              </div>
              <span className="text-sm font-bold">24%</span>
            </div>
            <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: '24%' }}
                transition={{ duration: 1, delay: 0.8 }}
                className="bg-blue-500 h-full"
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-emerald-500/10 text-emerald-500 rounded-xl flex items-center justify-center">
                  <TrendingUp className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-medium">Payment History</p>
                  <p className="text-xs text-slate-500">Excellent</p>
                </div>
              </div>
              <span className="text-sm font-bold">98%</span>
            </div>
            <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: '98%' }}
                transition={{ duration: 1, delay: 1 }}
                className="bg-emerald-500 h-full"
              />
            </div>
          </div>

          <motion.div 
            whileHover={{ scale: 1.05, rotate: -1 }}
            className="mt-12 p-6 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-2xl text-white relative overflow-hidden group cursor-pointer shadow-xl shadow-blue-600/20"
          >
            <div className="relative z-10">
              <h4 className="font-bold mb-2 flex items-center gap-2">
                <Zap className="w-4 h-4 fill-white" />
                Smart Offer
              </h4>
              <p className="text-xs text-blue-100 mb-4">You're eligible for a pre-approved personal loan up to ₹5,00,000.</p>
              <button className="w-full py-2 bg-white text-blue-600 rounded-xl text-sm font-bold hover:bg-blue-50 transition-colors">
                View Offer
              </button>
            </div>
            <div className="absolute top-0 right-0 -mr-4 -mt-4 w-24 h-24 bg-white/10 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-500" />
          </motion.div>
        </motion.div>
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="p-8 rounded-3xl bg-slate-900/50 border border-slate-800 backdrop-blur-xl"
        >
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold">Recent Transactions</h3>
            <button className="text-sm text-blue-500 hover:underline">View All</button>
          </div>
          <div className="space-y-4">
            {transactions.length > 0 ? transactions.map((tx) => (
              <div key={tx.id} className="group relative">
                <div className="flex items-center justify-between p-4 rounded-2xl hover:bg-slate-800/50 transition-colors cursor-pointer"
                     onClick={() => setShowAiLogic(showAiLogic === tx.id ? null : tx.id)}>
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-slate-800 rounded-xl flex items-center justify-center relative">
                      {tx.amount > 0 ? <ArrowUpRight className="text-emerald-500" /> : <ArrowDownRight className="text-red-500" />}
                      {tx.aiCategory && (
                        <div className="absolute -top-1 -right-1 w-4 h-4 bg-blue-500 rounded-full flex items-center justify-center border-2 border-slate-900">
                          <Zap className="w-2 h-2 text-white fill-white" />
                        </div>
                      )}
                    </div>
                    <div>
                      <p className="font-medium">{tx.description || tx.category}</p>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 bg-slate-800 px-1.5 py-0.5 rounded">
                          {tx.category}
                        </span>
                        <p className="text-xs text-slate-500">{new Date(tx.date?.toDate()).toLocaleDateString()}</p>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={cn("font-bold", tx.amount > 0 ? "text-emerald-500" : "text-white")}>
                      {tx.amount > 0 ? '+' : ''}{formatCurrency(tx.amount)}
                    </p>
                    {tx.aiConfidence && (
                      <p className="text-[10px] text-blue-400 font-medium">AI: {(tx.aiConfidence * 100).toFixed(0)}% match</p>
                    )}
                  </div>
                </div>

                <AnimatePresence>
                  {showAiLogic === tx.id && tx.aiReasoning && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="mx-4 mb-4 p-4 bg-blue-500/5 border border-blue-500/20 rounded-xl">
                        <div className="flex items-center gap-2 mb-2">
                          <Info className="w-3 h-3 text-blue-400" />
                          <p className="text-[10px] font-bold text-blue-400 uppercase tracking-widest">AI Categorization Logic</p>
                        </div>
                        <p className="text-xs text-blue-100/80 leading-relaxed italic">
                          "{tx.aiReasoning}"
                        </p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )) : (
              <div className="text-center py-12">
                <p className="text-slate-500 mb-4">No transactions found.</p>
                <button 
                  onClick={handleSyncTransactions}
                  className="text-sm text-blue-500 hover:underline flex items-center gap-2 mx-auto"
                >
                  <RefreshCw className="w-3 h-3" />
                  Sync sample bank data
                </button>
              </div>
            )}
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="p-8 rounded-3xl bg-slate-900/50 border border-slate-800 backdrop-blur-xl"
        >
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold">Loan Status</h3>
            <button className="text-sm text-blue-500 hover:underline">Track All</button>
          </div>
          <div className="space-y-4">
            {loans.length > 0 ? loans.map((loan) => (
              <div key={loan.id} className="p-4 rounded-2xl bg-slate-800/30 border border-slate-800">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-blue-500/10 text-blue-500 rounded-xl flex items-center justify-center">
                      <FileText className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="font-medium">{loan.type} Loan</p>
                      <p className="text-xs text-slate-500">{formatCurrency(loan.amount)}</p>
                    </div>
                  </div>
                  <span className={cn(
                    "px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider",
                    loan.status === 'approved' && "bg-emerald-500/10 text-emerald-500",
                    loan.status === 'pending' && "bg-amber-500/10 text-amber-500",
                    loan.status === 'rejected' && "bg-red-500/10 text-red-500"
                  )}>
                    {loan.status}
                  </span>
                </div>
                <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: loan.status === 'approved' ? '100%' : '45%' }}
                    className={cn(
                      "h-full",
                      loan.status === 'approved' ? "bg-emerald-500" : "bg-amber-500"
                    )}
                  />
                </div>
              </div>
            )) : (
              <p className="text-slate-500 text-center py-8">No active loan applications.</p>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}

function FileText(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1="16" y1="13" x2="8" y2="13" />
      <line x1="16" y1="17" x2="8" y2="17" />
      <line x1="10" y1="9" x2="8" y2="9" />
    </svg>
  );
}
