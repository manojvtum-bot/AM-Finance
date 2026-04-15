import { useState, useEffect } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';
import { auth, db } from './lib/firebase';
import { doc, getDoc, setDoc, serverTimestamp, getDocFromServer } from 'firebase/firestore';
import { motion, AnimatePresence } from 'motion/react';
import { 
  LayoutDashboard, 
  FileText, 
  History, 
  MessageSquare, 
  Bell, 
  User, 
  LogOut, 
  Sun, 
  Moon,
  ShieldCheck,
  TrendingUp,
  CreditCard,
  Menu
} from 'lucide-react';
import { cn } from './lib/utils';

// Components
import Dashboard from './components/Dashboard';
import LoanApplication from './components/LoanApplication';
import LoanHistory from './components/LoanHistory';
import Chatbot from './components/Chatbot';
import AdminPanel from './components/AdminPanel';
import FinancialSimulator from './components/FinancialSimulator';
import Auth from './components/Auth';

export default function App() {
  const [user, loading] = useAuthState(auth);
  const [userProfile, setUserProfile] = useState<any>(null);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [darkMode, setDarkMode] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  useEffect(() => {
    const testConnection = async () => {
      try {
        await getDocFromServer(doc(db, 'test', 'connection'));
      } catch (error) {
        if (error instanceof Error && error.message.includes('the client is offline')) {
          console.error("Please check your Firebase configuration. The client is offline.");
        }
      }
    };
    testConnection();
  }, []);

  useEffect(() => {
    if (user) {
      const fetchProfile = async () => {
        const docRef = doc(db, 'users', user.uid);
        const docSnap = await getDoc(docRef);
        
        if (docSnap.exists()) {
          setUserProfile(docSnap.data());
        } else {
          const newProfile = {
            uid: user.uid,
            email: user.email,
            displayName: user.displayName,
            role: 'user',
            creditScore: 750,
            income: 50000,
            points: 100,
            createdAt: serverTimestamp(),
          };
          await setDoc(docRef, newProfile);
          setUserProfile(newProfile);
        }
      };
      fetchProfile();
    } else {
      setUserProfile(null);
    }
  }, [user]);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-slate-950">
        <motion.div 
          animate={{ scale: [1, 1.2, 1], rotate: [0, 180, 360] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full"
        />
      </div>
    );
  }

  if (!user) {
    return <Auth />;
  }

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'simulator', label: 'AI Simulator', icon: TrendingUp },
    { id: 'apply', label: 'Apply for Loan', icon: FileText },
    { id: 'history', label: 'Loan History', icon: History },
    { id: 'chat', label: 'AM Assistant', icon: MessageSquare },
    ...(userProfile?.role === 'admin' ? [{ id: 'admin', label: 'Admin Panel', icon: ShieldCheck }] : []),
  ];

  return (
    <div className={cn(
      "min-h-screen transition-colors duration-300 relative overflow-hidden",
      darkMode ? "bg-slate-950 text-slate-100" : "bg-slate-50 text-slate-900"
    )}>
      {/* Background Animated Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none -z-10">
        <motion.div 
          animate={{ 
            y: [0, -20, 0],
            opacity: [0.05, 0.1, 0.05]
          }}
          transition={{ duration: 10, repeat: Infinity }}
          className="absolute top-[10%] left-[20%] w-[30%] h-[30%] bg-blue-500/10 blur-[100px] rounded-full"
        />
        <motion.div 
          animate={{ 
            y: [0, 20, 0],
            opacity: [0.05, 0.1, 0.05]
          }}
          transition={{ duration: 12, repeat: Infinity }}
          className="absolute bottom-[10%] right-[20%] w-[30%] h-[30%] bg-indigo-500/10 blur-[100px] rounded-full"
        />
      </div>

      {/* Sidebar */}
      <aside className={cn(
        "fixed left-0 top-0 h-full z-50 transition-all duration-500 border-r",
        darkMode ? "bg-slate-900/40 border-slate-800 backdrop-blur-3xl" : "bg-white/40 border-slate-200 backdrop-blur-3xl",
        sidebarOpen ? "w-64" : "w-20"
      )}>
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="p-6 flex items-center gap-3">
            <motion.div 
              whileHover={{ rotate: 360, scale: 1.1 }}
              transition={{ duration: 0.8 }}
              className="w-10 h-10 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/20 cursor-pointer"
            >
              <TrendingUp className="text-white w-6 h-6" />
            </motion.div>
            {sidebarOpen && (
              <motion.span 
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className="font-bold text-xl tracking-tight"
              >
                AM <span className="text-blue-500">Finance</span>
              </motion.span>
            )}
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-4 space-y-2 mt-4">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={cn(
                  "w-full flex items-center gap-3 p-3 rounded-xl transition-all group relative overflow-hidden",
                  activeTab === item.id 
                    ? (darkMode ? "text-white" : "text-white")
                    : (darkMode ? "hover:bg-white/5 text-slate-400" : "hover:bg-black/5 text-slate-600")
                )}
              >
                <item.icon className={cn(
                  "w-5 h-5 relative z-10 transition-transform duration-300",
                  activeTab === item.id ? "scale-110" : "group-hover:scale-110"
                )} />
                {sidebarOpen && <span className="relative z-10 font-medium">{item.label}</span>}
                
                {activeTab === item.id && (
                  <motion.div 
                    layoutId="activeNav"
                    className="absolute inset-0 bg-gradient-to-r from-blue-600 to-indigo-600 shadow-lg shadow-blue-600/30"
                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                  />
                )}
                
                {/* Hover Glow */}
                <div className="absolute inset-0 bg-white/5 opacity-0 group-hover:opacity-100 transition-opacity" />
              </button>
            ))}
          </nav>

          {/* User Profile & Settings */}
          <div className="p-4 border-t border-slate-800 space-y-2">
            <button 
              onClick={() => setDarkMode(!darkMode)}
              className={cn(
                "w-full flex items-center gap-3 p-3 rounded-xl transition-all",
                darkMode ? "hover:bg-slate-800 text-slate-400" : "hover:bg-slate-100 text-slate-600"
              )}
            >
              {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
              {sidebarOpen && <span>{darkMode ? 'Light Mode' : 'Dark Mode'}</span>}
            </button>
            <button 
              onClick={() => auth.signOut()}
              className={cn(
                "w-full flex items-center gap-3 p-3 rounded-xl transition-all text-red-500 hover:bg-red-500/10"
              )}
            >
              <LogOut className="w-5 h-5" />
              {sidebarOpen && <span>Logout</span>}
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className={cn(
        "transition-all duration-300 min-h-screen",
        sidebarOpen ? "pl-64" : "pl-20"
      )}>
        {/* Topbar */}
        <header className={cn(
          "sticky top-0 z-40 h-16 border-b flex items-center justify-between px-8 backdrop-blur-md",
          darkMode ? "bg-slate-950/50 border-slate-800" : "bg-white/50 border-slate-200"
        )}>
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 hover:bg-slate-800 rounded-lg transition-colors"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h2 className="text-lg font-semibold capitalize">{activeTab.replace('-', ' ')}</h2>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 px-3 py-1.5 bg-blue-500/10 text-blue-500 rounded-full border border-blue-500/20">
              <CreditCard className="w-4 h-4" />
              <span className="text-sm font-medium">{userProfile?.points || 0} Points</span>
            </div>
            <div className="flex items-center gap-3 pl-4 border-l border-slate-800">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-medium">{userProfile?.displayName || 'User'}</p>
                <p className="text-xs text-slate-500">{userProfile?.role}</p>
              </div>
              <div className="w-10 h-10 bg-slate-800 rounded-full flex items-center justify-center border border-slate-700">
                <User className="w-6 h-6 text-slate-400" />
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div className="p-8 max-w-7xl mx-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.2 }}
            >
              {activeTab === 'dashboard' && <Dashboard userProfile={userProfile} onSimulate={() => setActiveTab('simulator')} />}
              {activeTab === 'simulator' && <FinancialSimulator userProfile={userProfile} />}
              {activeTab === 'apply' && <LoanApplication userProfile={userProfile} onNegotiate={() => setActiveTab('chat')} />}
              {activeTab === 'history' && <LoanHistory userProfile={userProfile} />}
              {activeTab === 'chat' && <Chatbot userProfile={userProfile} />}
              {activeTab === 'admin' && userProfile?.role === 'admin' && <AdminPanel />}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
