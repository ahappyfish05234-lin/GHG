import React, { useEffect, useState } from 'react';
import { auth, signIn, db } from './firebase';
import { onAuthStateChanged, User } from 'firebase/auth';
import { collection, query, where, onSnapshot, orderBy } from 'firebase/firestore';
import { BillRecord } from './types';
import { BillUpload } from './components/BillUpload';
import { BillList } from './components/BillList';
import { BillChart } from './components/BillChart';
import { LayoutDashboard, LogIn, LogOut, Droplets, Zap, TrendingUp } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [bills, setBills] = useState<BillRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'upload'>('dashboard');

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (!user) {
      setBills([]);
      return;
    }

    const q = query(
      collection(db, 'bills'),
      where('uid', '==', user.uid),
      orderBy('uploadedAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as BillRecord[];
      setBills(data);
    });

    return unsubscribe;
  }, [user]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-[#F8F9FB] flex flex-col items-center justify-center p-4">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md bg-white rounded-[32px] p-10 shadow-xl shadow-blue-900/5 text-center space-y-8"
        >
          <div className="flex justify-center gap-4">
            <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600">
              <Droplets className="w-8 h-8" />
            </div>
            <div className="w-16 h-16 bg-yellow-50 rounded-2xl flex items-center justify-center text-yellow-600">
              <Zap className="w-8 h-8" />
            </div>
          </div>
          
          <div className="space-y-2">
            <h1 className="text-3xl font-bold text-gray-900">水電費管家</h1>
            <p className="text-gray-500">上傳 PDF 帳單，自動辨識並追蹤您的開支趨勢</p>
          </div>

          <button
            onClick={signIn}
            className="w-full py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl font-semibold flex items-center justify-center gap-2 transition-all active:scale-[0.98]"
          >
            <LogIn className="w-5 h-5" />
            使用 Google 帳號登入
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F9FB] text-gray-900">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white">
              <TrendingUp className="w-6 h-6" />
            </div>
            <span className="text-xl font-bold tracking-tight">水電費管家</span>
          </div>

          <div className="flex items-center gap-6">
            <div className="hidden md:flex bg-gray-100 p-1 rounded-xl">
              <button
                onClick={() => setActiveTab('dashboard')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${activeTab === 'dashboard' ? 'bg-white shadow-sm text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
              >
                數據儀表板
              </button>
              <button
                onClick={() => setActiveTab('upload')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${activeTab === 'upload' ? 'bg-white shadow-sm text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
              >
                上傳帳單
              </button>
            </div>
            
            <div className="flex items-center gap-3 pl-6 border-l border-gray-100">
              <img src={user.photoURL || ''} className="w-8 h-8 rounded-full border border-gray-200" alt="" />
              <button onClick={() => auth.signOut()} className="text-gray-400 hover:text-red-500 transition-colors">
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-6xl mx-auto px-6 py-10 space-y-10">
        <AnimatePresence mode="wait">
          {activeTab === 'dashboard' ? (
            <motion.div
              key="dashboard"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="space-y-10"
            >
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2">
                  <BillChart bills={bills} />
                </div>
                <div className="bg-blue-600 rounded-2xl p-8 text-white flex flex-col justify-between overflow-hidden relative">
                  <div className="relative z-10">
                    <p className="text-blue-100 text-sm font-medium mb-1">本月預估總支出</p>
                    <h3 className="text-4xl font-bold">
                      ${bills.filter(b => b.month === new Date().getMonth() + 1 && b.year === new Date().getFullYear()).reduce((sum, b) => sum + b.amount, 0).toLocaleString()}
                    </h3>
                  </div>
                  <div className="relative z-10 mt-8">
                    <button 
                      onClick={() => setActiveTab('upload')}
                      className="bg-white/20 hover:bg-white/30 backdrop-blur-md px-6 py-3 rounded-xl text-sm font-semibold transition-all"
                    >
                      立即新增帳單
                    </button>
                  </div>
                  <TrendingUp className="absolute -bottom-10 -right-10 w-48 h-48 text-white/10" />
                </div>
              </div>

              <BillList bills={bills} />
            </motion.div>
          ) : (
            <motion.div
              key="upload"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="max-w-2xl mx-auto"
            >
              <div className="text-center mb-10">
                <h2 className="text-3xl font-bold text-gray-900">上傳您的帳單</h2>
                <p className="text-gray-500 mt-2">支援台電、台水 PDF 格式，Gemini AI 將自動為您解析數據</p>
              </div>
              <BillUpload />
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
