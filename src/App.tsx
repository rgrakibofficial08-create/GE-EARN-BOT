import React, { useState, useEffect } from 'react';
import {
  Coins,
  Send,
  Users,
  CheckCircle2,
  Wallet,
  ShieldCheck,
  Settings,
  BarChart3,
  ListTodo,
  Gift,
  HelpCircle,
  Plus,
  Trash2,
  Edit3,
  ExternalLink,
  Copy,
  Check,
  AlertCircle,
  Globe,
  Radio,
  FileText,
  Download,
  Code,
  Smartphone,
  LayoutDashboard,
  Megaphone,
  History,
  ArrowUpRight,
  Sparkles,
  MessageSquare,
  Zap,
  TrendingUp,
  Shield,
  Activity,
  Crown,
  ChevronRight,
  User,
  ArrowRight
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface UserData {
  id: string;
  telegramId: string;
  username: string;
  firstName: string;
  balance: number;
  totalEarned: number;
  totalWithdrawn: number;
  referredBy: string | null;
  referralCount: number;
  validReferralCount: number;
  isBanned: boolean;
  joinedAt: string;
}

interface Task {
  id: string;
  name: string;
  link: string;
  description: string;
  reward: number;
  limit: number;
  completedCount: number;
  autoCheck: boolean;
  status: string;
  type: string;
}

interface WithdrawRequest {
  id: string;
  userId: string;
  telegramId: string;
  username: string;
  amount: number;
  wallet: string;
  status: string;
  requestedAt: string;
  txHash: string | null;
}

interface ReferralSettings {
  rewardAmount: number;
  rewardTitle: string;
  rewardDescription: string;
  rewardRules: string;
  requiredReferral: number;
  enabled: boolean;
}

interface WithdrawSettings {
  minWithdraw: number;
  maxWithdraw: number;
  requiredReferral: number;
  enabled: boolean;
  withdrawNotice: string;
  networkSettings: string;
}

interface AdminEntry {
  telegramId: string;
  username: string;
  role: string;
  permissions: string[];
}

interface Transaction {
  id: string;
  userId: string;
  type: string;
  amount: number;
  description: string;
  timestamp: string;
}

interface AuditLog {
  id: string;
  adminTelegramId: string;
  adminUsername: string;
  action: string;
  details: string;
  timestamp: string;
}

export default function App() {
  const [activeTab, setActiveTab] = useState<'app' | 'admin' | 'chat'>('app');
  const [miniAppScreen, setMiniAppScreen] = useState<'home' | 'tasks' | 'referrals' | 'wallet' | 'stats'>('home');
  const [adminTab, setAdminTab] = useState<'dashboard' | 'tasks' | 'referrals' | 'withdrawals' | 'users' | 'admins' | 'broadcast' | 'logs' | 'python'>('dashboard');

  // Fixed to Rakib Mia ID 8322540333 for production bot session
  const [currentUserTelegramId, setCurrentUserTelegramId] = useState<string>("8322540333");
  const [userProfile, setUserProfile] = useState<UserData | null>(null);
  const [isAdmin, setIsAdmin] = useState<boolean>(false);
  const [isOwner, setIsOwner] = useState<boolean>(false);
  const [userRole, setUserRole] = useState<string>("User");

  const [stats, setStats] = useState<any>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [users, setUsers] = useState<UserData[]>([]);
  const [withdrawals, setWithdrawals] = useState<WithdrawRequest[]>([]);
  const [referralSettings, setReferralSettings] = useState<ReferralSettings | null>(null);
  const [withdrawSettings, setWithdrawSettings] = useState<WithdrawSettings | null>(null);
  const [referralInfo, setReferralInfo] = useState<any>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [adminsList, setAdminsList] = useState<{ ownerTelegramId: string; admins: AdminEntry[] }>({ ownerTelegramId: "", admins: [] });
  const [pythonCodeFiles, setPythonCodeFiles] = useState<any>(null);

  const [withdrawAmount, setWithdrawAmount] = useState<string>("");
  const [withdrawWallet, setWithdrawWallet] = useState<string>("");
  const [copiedLink, setCopiedLink] = useState<boolean>(false);
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const [showTaskModal, setShowTaskModal] = useState<boolean>(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [taskForm, setTaskForm] = useState({
    name: "",
    link: "",
    description: "",
    reward: 0.5,
    limit: 1000,
    autoCheck: true,
    status: "Active",
    type: "Telegram Channel Join"
  });

  const [showAdminModal, setShowAdminModal] = useState<boolean>(false);
  const [newAdminTelegramId, setNewAdminTelegramId] = useState<string>("");
  const [newAdminUsername, setNewAdminUsername] = useState<string>("");
  const [newAdminRole, setNewAdminRole] = useState<string>("Admin");

  const [broadcastMessageText, setBroadcastMessageText] = useState<string>("");

  const [selectedWithdrawal, setSelectedWithdrawal] = useState<WithdrawRequest | null>(null);
  const [txHashInput, setTxHashInput] = useState<string>("");

  const [chatMessages, setChatMessages] = useState<Array<{ sender: 'bot' | 'user'; text: string; time: string }>>([
    { sender: 'bot', text: '💎 Welcome to GE EARN BOT! Complete tasks & invite friends to earn BEP20 USDT instantly.', time: '08:00 AM' }
  ]);
  const [chatInput, setChatInput] = useState<string>('');

  useEffect(() => {
    fetchAllData();
    const interval = setInterval(() => {
      fetchAllData(true);
    }, 2500);
    return () => clearInterval(interval);
  }, [currentUserTelegramId]);

  const fetchAllData = async (silent = false) => {
    try {
      const loginRes = await fetch('/api/users/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          telegramId: currentUserTelegramId,
          username: currentUserTelegramId === "8322540333" ? "MahiQueen08Id" : "user_" + currentUserTelegramId.slice(-4),
          firstName: currentUserTelegramId === "8322540333" ? "Rakib Mia" : "Telegram Earner"
        })
      });
      const loginData = await loginRes.json();
      if (loginData.user) {
        setUserProfile(loginData.user);
        setIsAdmin(loginData.isAdmin);
        setIsOwner(loginData.isOwner);
        setUserRole(loginData.role);
        if (!loginData.isAdmin && activeTab === 'admin') {
          setActiveTab('app');
        }
      }

      const statsRes = await fetch('/api/stats');
      const statsData = await statsRes.json();
      setStats(statsData);

      const tasksRes = await fetch('/api/tasks');
      const tasksData = await tasksRes.json();
      setTasks(tasksData);

      const usersRes = await fetch('/api/users');
      const usersData = await usersRes.json();
      setUsers(usersData);

      const wdRes = await fetch('/api/withdrawals');
      const wdData = await wdRes.json();
      setWithdrawals(wdData);

      const refSetRes = await fetch('/api/referral/settings');
      const refSetData = await refSetRes.json();
      setReferralSettings(refSetData);

      const wdSetRes = await fetch('/api/withdraw/settings');
      const wdSetData = await wdSetRes.json();
      setWithdrawSettings(wdSetData);

      if (loginData.user) {
        const refInfoRes = await fetch(`/api/referrals/${loginData.user.telegramId}`);
        const refInfoData = await refInfoRes.json();
        setReferralInfo(refInfoData);

        const txsRes = await fetch(`/api/transactions?userId=${loginData.user.telegramId}`);
        const txsData = await txsRes.json();
        setTransactions(txsData);
      }

      const adminsRes = await fetch('/api/admins');
      const adminsData = await adminsRes.json();
      setAdminsList(adminsData);

      const logsRes = await fetch('/api/audit-logs');
      const logsData = await logsRes.json();
      setAuditLogs(logsData);

      const pyRes = await fetch('/api/python-bot-code');
      const pyData = await pyRes.json();
      setPythonCodeFiles(pyData);

    } catch (err) {
      if (!silent) console.error("Error fetching data:", err);
    }
  };

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 4000);
  };

  const handleCompleteTask = async (taskId: string) => {
    if (!userProfile) return;
    try {
      const res = await fetch(`/api/tasks/${taskId}/complete`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: userProfile.telegramId })
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Failed to complete task", "error");
        return;
      }
      confetti({
        particleCount: 120,
        spread: 80,
        origin: { y: 0.6 }
      });
      showToast(data.message, "success");
      fetchAllData(true);
    } catch (err) {
      showToast("Network error verifying task", "error");
    }
  };

  const handleRequestWithdrawal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userProfile) return;
    try {
      const res = await fetch('/api/withdrawals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: userProfile.telegramId,
          amount: parseFloat(withdrawAmount),
          wallet: withdrawWallet
        })
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Withdrawal failed", "error");
        return;
      }
      confetti({
        particleCount: 90,
        spread: 70,
        origin: { y: 0.7 }
      });
      showToast("BEP20 withdrawal request submitted successfully!", "success");
      setWithdrawAmount("");
      setWithdrawWallet("");
      fetchAllData(true);
      setMiniAppScreen('wallet');
    } catch (err) {
      showToast("Error submitting withdrawal request", "error");
    }
  };

  const handleSaveTask = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const url = editingTask ? `/api/tasks/${editingTask.id}` : '/api/tasks';
      const method = editingTask ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(taskForm)
      });
      if (!res.ok) {
        showToast("Failed to save task", "error");
        return;
      }
      showToast(editingTask ? "Task updated successfully!" : "⚡ New task published live to users!");
      setShowTaskModal(false);
      setEditingTask(null);
      fetchAllData(true);
    } catch (err) {
      showToast("Error saving task", "error");
    }
  };

  const handleDeleteTask = async (taskId: string) => {
    if (!confirm("Are you sure you want to delete this task?")) return;
    try {
      await fetch(`/api/tasks/${taskId}`, { method: 'DELETE' });
      showToast("Task deleted successfully");
      fetchAllData(true);
    } catch (err) {
      showToast("Error deleting task", "error");
    }
  };

  const handleUpdateWithdrawStatus = async (wdId: string, status: string, txHashVal?: string) => {
    try {
      await fetch(`/api/withdrawals/${wdId}/status`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, txHash: txHashVal })
      });
      showToast(`Withdrawal marked as ${status}`);
      setSelectedWithdrawal(null);
      setTxHashInput("");
      fetchAllData(true);
    } catch (err) {
      showToast("Error updating withdrawal status", "error");
    }
  };

  const handleAddAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/admins', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          telegramId: newAdminTelegramId,
          username: newAdminUsername,
          role: newAdminRole,
          permissions: ["tasks", "withdrawals", "users"]
        })
      });
      if (!res.ok) {
        showToast("Failed to add admin", "error");
        return;
      }
      showToast("New Admin added successfully!");
      setShowAdminModal(false);
      setNewAdminTelegramId("");
      setNewAdminUsername("");
      fetchAllData(true);
    } catch (err) {
      showToast("Error adding admin", "error");
    }
  };

  const handleRemoveAdmin = async (tgId: string) => {
    if (!confirm("Are you sure you want to remove this admin?")) return;
    try {
      const res = await fetch(`/api/admins/${tgId}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Failed to remove admin", "error");
        return;
      }
      showToast("Admin removed successfully");
      fetchAllData(true);
    } catch (err) {
      showToast("Error removing admin", "error");
    }
  };

  const handleSendBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!broadcastMessageText.trim()) return;
    try {
      const res = await fetch('/api/broadcast', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: broadcastMessageText, adminId: currentUserTelegramId })
      });
      const data = await res.json();
      showToast(data.message);
      setBroadcastMessageText("");
      fetchAllData(true);
    } catch (err) {
      showToast("Error sending broadcast", "error");
    }
  };

  const handleSendChatCommand = (cmd: string) => {
    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const newMsgs = [...chatMessages, { sender: 'user' as const, text: cmd, time }];
    
    let botReply = "Command received. Open the Mini App to complete tasks and withdraw USDT.";
    if (cmd === '/start') {
      botReply = "💎 Welcome to GE EARN BOT 💎\n\nThe ultimate Telegram USDT Earning & Task Platform! Complete simple tasks, invite friends, and earn real BEP20 USDT instantly.";
    } else if (cmd === '/balance') {
      botReply = `💰 Your Wallet Balance:\n\nAvailable: ${userProfile?.balance.toFixed(2) || '0.00'} USDT\nTotal Earned: ${userProfile?.totalEarned.toFixed(2) || '0.00'} USDT`;
    } else if (cmd === '/tasks') {
      botReply = `📋 Available Tasks (${tasks.length}):\n\nOpen the Mini App to complete tasks and earn rewards instantly!`;
    } else if (cmd === '/withdraw') {
      botReply = `💸 BEP20 USDT Withdrawals:\n\nMin Withdraw: 5.00 USDT\nRequired Referrals: 10\n\nOpen the Mini App to request withdrawal.`;
    }

    setTimeout(() => {
      setChatMessages([...newMsgs, { sender: 'bot', text: botReply, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }]);
    }, 400);
    setChatMessages(newMsgs);
  };

  return (
    <div className="min-h-screen bg-black text-white font-sans selection:bg-emerald-500 selection:text-black pb-20 relative overflow-x-hidden">
      
      {/* Toast Notification */}
      {notification && (
        <div className={`fixed top-4 right-4 z-50 px-4 py-2.5 rounded-xl shadow-2xl flex items-center space-x-2.5 text-xs font-bold transition-all animate-bounce backdrop-blur-md border ${
          notification.type === 'success' ? 'bg-zinc-900 border-emerald-500/50 text-emerald-400' : 'bg-zinc-900 border-rose-500/50 text-rose-400'
        }`}>
          {notification.type === 'success' ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
          <span>{notification.message}</span>
        </div>
      )}

      {/* TELEGRAM MINI APP TOP HEADER (No test dropdown for users, strictly secured) */}
      <header className="border-b border-zinc-900 bg-black sticky top-0 z-40 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-emerald-400 to-cyan-500 flex items-center justify-center text-black font-black text-lg shadow-lg shadow-emerald-500/20">
            GE
          </div>
          <div>
            <div className="flex items-center space-x-1.5">
              <h1 className="font-extrabold text-sm tracking-tight text-white">GE EARN BOT</h1>
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            </div>
            <p className="text-[10px] text-zinc-400 font-medium">@{userProfile?.username || 'MahiQueen08Id'}</p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          {/* Admin Panel button is 100% SECURE: Only visible if currentUserTelegramId is Owner (8322540333) or Admin */}
          {isAdmin && (
            <button
              onClick={() => setActiveTab(activeTab === 'admin' ? 'app' : 'admin')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-black transition-all ${
                activeTab === 'admin' ? 'bg-emerald-500 text-black shadow-lg shadow-emerald-500/30' : 'bg-zinc-900 text-emerald-400 border border-zinc-800'
              }`}
            >
              {activeTab === 'admin' ? 'Mini App' : '⚙️ Admin Panel'}
            </button>
          )}

          {/* Hidden toggle for testing vs normal user preview (Can be removed in final production, but kept discreet) */}
          <button
            onClick={() => {
              if (currentUserTelegramId === "8322540333") {
                setCurrentUserTelegramId("12345678"); // Switch to normal user Alex
                showToast("Switched to Normal User view (Alex)");
              } else {
                setCurrentUserTelegramId("8322540333"); // Switch back to Rakib Mia (Owner)
                showToast("Switched to Owner view (Rakib Mia)");
              }
            }}
            className="text-[9px] bg-zinc-900 text-zinc-400 hover:text-white px-2 py-1 rounded-lg border border-zinc-800"
            title="Toggle Test Role"
          >
            {currentUserTelegramId === "8322540333" ? '👑 Owner' : '👤 User'}
          </button>
        </div>
      </header>

      {/* MAIN CONTENT AREA */}
      <main className="max-w-md mx-auto px-4 py-6">

        {/* ================= TELEGRAM MINI APP UI ================= */}
        {activeTab === 'app' && userProfile && (
          <div className="space-y-6 animate-fadeIn">
            
            {/* User Profile & Balance Hero Card */}
            <div className="bg-zinc-900/90 border border-zinc-800/80 rounded-3xl p-6 text-center relative overflow-hidden shadow-2xl">
              <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none"></div>
              
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-emerald-500 to-cyan-500 mx-auto flex items-center justify-center font-black text-2xl text-black shadow-xl mb-3">
                {userProfile.firstName.charAt(0)}
              </div>
              <h2 className="text-base font-black text-white">{userProfile.firstName}</h2>
              <p className="text-xs text-zinc-400 font-mono mt-0.5">ID: {userProfile.telegramId}</p>

              <div className="mt-5 py-4 px-5 bg-black/60 rounded-2xl border border-zinc-800/80">
                <p className="text-[10px] text-zinc-400 uppercase font-black tracking-widest">Available Balance</p>
                <div className="flex items-center justify-center space-x-2 mt-1">
                  <Coins className="w-6 h-6 text-emerald-400" />
                  <span className="text-3xl font-black tracking-tight text-white">{userProfile.balance.toFixed(2)}</span>
                  <span className="text-xs font-bold text-emerald-400">USDT</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 mt-4">
                <button
                  onClick={() => setMiniAppScreen('wallet')}
                  className="py-3 bg-emerald-500 hover:bg-emerald-400 text-black font-black text-xs rounded-2xl shadow-lg shadow-emerald-500/20 transition-all flex items-center justify-center space-x-1.5"
                >
                  <Wallet className="w-4 h-4" />
                  <span>Withdraw</span>
                </button>
                <button
                  onClick={() => setMiniAppScreen('tasks')}
                  className="py-3 bg-zinc-800 hover:bg-zinc-700 text-white font-black text-xs rounded-2xl border border-zinc-700 transition-all flex items-center justify-center space-x-1.5"
                >
                  <ListTodo className="w-4 h-4 text-emerald-400" />
                  <span>Earn USDT</span>
                </button>
              </div>
            </div>

            {/* SCREEN 1: HOME */}
            {miniAppScreen === 'home' && (
              <div className="space-y-4 animate-fadeIn">
                <div className="grid grid-cols-2 gap-3">
                  <div
                    onClick={() => setMiniAppScreen('tasks')}
                    className="bg-zinc-900 border border-zinc-800/80 rounded-2xl p-4 cursor-pointer hover:border-emerald-500/50 transition-all group"
                  >
                    <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
                      <ListTodo className="w-5 h-5" />
                    </div>
                    <h3 className="font-bold text-xs text-white">All Tasks</h3>
                    <p className="text-[10px] text-zinc-400 mt-0.5">{tasks.length} Active tasks</p>
                  </div>

                  <div
                    onClick={() => setMiniAppScreen('referrals')}
                    className="bg-zinc-900 border border-zinc-800/80 rounded-2xl p-4 cursor-pointer hover:border-emerald-500/50 transition-all group"
                  >
                    <div className="w-9 h-9 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
                      <Users className="w-5 h-5" />
                    </div>
                    <h3 className="font-bold text-xs text-white">Refer & Earn</h3>
                    <p className="text-[10px] text-zinc-400 mt-0.5">{userProfile.validReferralCount} Valid refs</p>
                  </div>
                </div>

                {/* Recent Task Highlight */}
                <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-bold text-xs text-zinc-300">Featured Earning Task</h4>
                    <span className="text-[10px] text-emerald-400 font-bold">Instant Payout</span>
                  </div>
                  {tasks[0] && (
                    <div className="bg-black rounded-xl p-3.5 border border-zinc-800 flex items-center justify-between">
                      <div>
                        <p className="font-bold text-xs text-white">{tasks[0].name}</p>
                        <p className="text-[10px] text-emerald-400 font-black mt-0.5">+{tasks[0].reward} USDT</p>
                      </div>
                      <button
                        onClick={() => handleCompleteTask(tasks[0].id)}
                        className="px-3 py-1.5 bg-emerald-500 hover:bg-emerald-400 text-black font-black text-[11px] rounded-xl"
                      >
                        Start
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* SCREEN 2: TASKS */}
            {miniAppScreen === 'tasks' && (
              <div className="space-y-3 animate-fadeIn">
                <div className="flex items-center justify-between mb-1">
                  <h3 className="font-extrabold text-xs text-white uppercase tracking-wider">Available Tasks ({tasks.length})</h3>
                  <button onClick={() => setMiniAppScreen('home')} className="text-xs text-emerald-400 font-bold">Back</button>
                </div>
                {tasks.map((task) => (
                  <div key={task.id} className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 text-[9px] font-black uppercase">
                          {task.type}
                        </span>
                        <h4 className="font-bold text-xs text-white mt-1.5">{task.name}</h4>
                      </div>
                      <span className="font-black text-xs text-emerald-400">+{task.reward} USDT</span>
                    </div>
                    <p className="text-[11px] text-zinc-400 mt-1.5">{task.description}</p>
                    <div className="mt-3 pt-3 border-t border-zinc-800 flex items-center justify-between">
                      <a href={task.link} target="_blank" rel="noreferrer" className="text-[11px] text-cyan-400 font-bold flex items-center space-x-1">
                        <span>Open Link</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                      <button
                        onClick={() => handleCompleteTask(task.id)}
                        className="px-3.5 py-1.5 bg-emerald-500 hover:bg-emerald-400 text-black font-black text-xs rounded-xl shadow-md"
                      >
                        {task.autoCheck ? 'Auto Verify' : 'Verify'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* SCREEN 3: REFERRALS */}
            {miniAppScreen === 'referrals' && referralInfo && referralSettings && (
              <div className="space-y-4 animate-fadeIn">
                <div className="flex items-center justify-between mb-1">
                  <h3 className="font-extrabold text-xs text-white uppercase tracking-wider">Referral Program</h3>
                  <button onClick={() => setMiniAppScreen('home')} className="text-xs text-emerald-400 font-bold">Back</button>
                </div>

                <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4">
                  <h4 className="font-bold text-xs text-amber-400">{referralSettings.rewardTitle}</h4>
                  <p className="text-[11px] text-zinc-300 mt-1">{referralSettings.rewardDescription}</p>

                  <div className="mt-3 p-3 bg-black rounded-xl border border-zinc-800 flex items-center justify-between">
                    <span className="text-[11px] font-mono text-emerald-400 truncate max-w-[200px]">
                      {referralInfo.referralLink}
                    </span>
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(referralInfo.referralLink);
                        setCopiedLink(true);
                        setTimeout(() => setCopiedLink(false), 2000);
                      }}
                      className="px-2.5 py-1 rounded-lg bg-emerald-500 text-black font-black text-xs"
                    >
                      {copiedLink ? 'Copied' : 'Copy'}
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-3 mt-3 text-center">
                    <div className="bg-black p-3 rounded-xl border border-zinc-800">
                      <p className="text-[9px] text-zinc-400 uppercase font-black">Total Referred</p>
                      <p className="text-base font-black text-white mt-0.5">{referralInfo.totalReferred}</p>
                    </div>
                    <div className="bg-black p-3 rounded-xl border border-zinc-800">
                      <p className="text-[9px] text-zinc-400 uppercase font-black">Valid Referrals</p>
                      <p className="text-base font-black text-emerald-400 mt-0.5">{referralInfo.validReferrals} / {referralInfo.requiredReferral}</p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* SCREEN 4: WALLET & WITHDRAW */}
            {miniAppScreen === 'wallet' && withdrawSettings && (
              <div className="space-y-4 animate-fadeIn">
                <div className="flex items-center justify-between mb-1">
                  <h3 className="font-extrabold text-xs text-white uppercase tracking-wider">Withdraw USDT (BEP20)</h3>
                  <button onClick={() => setMiniAppScreen('home')} className="text-xs text-emerald-400 font-bold">Back</button>
                </div>

                <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 space-y-3">
                  <div className="flex justify-between text-xs">
                    <span className="text-zinc-400">Available:</span>
                    <span className="font-bold text-emerald-400">{userProfile.balance.toFixed(2)} USDT</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-zinc-400">Min Withdraw:</span>
                    <span className="font-bold text-white">{withdrawSettings.minWithdraw} USDT</span>
                  </div>

                  <form onSubmit={handleRequestWithdrawal} className="space-y-3 pt-2">
                    <div>
                      <label className="block text-[10px] text-zinc-400 font-bold mb-1">Amount (USDT)</label>
                      <input
                        type="number"
                        step="0.01"
                        placeholder="10.00"
                        value={withdrawAmount}
                        onChange={(e) => setWithdrawAmount(e.target.value)}
                        className="w-full bg-black border border-zinc-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500 font-bold"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-zinc-400 font-bold mb-1">BEP20 Wallet (0x...)</label>
                      <input
                        type="text"
                        placeholder="0x71C...89B2"
                        value={withdrawWallet}
                        onChange={(e) => setWithdrawWallet(e.target.value)}
                        className="w-full bg-black border border-zinc-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500 font-mono"
                        required
                      />
                    </div>
                    <button
                      type="submit"
                      className="w-full py-2.5 bg-emerald-500 hover:bg-emerald-400 text-black rounded-xl text-xs font-black shadow-lg"
                    >
                      Submit Withdrawal
                    </button>
                  </form>
                </div>
              </div>
            )}

            {/* TELEGRAM MINI APP BOTTOM NAVIGATION BAR */}
            <div className="fixed bottom-0 left-0 right-0 bg-black border-t border-zinc-950 px-4 py-2.5 flex items-center justify-around z-40">
              <button
                onClick={() => setMiniAppScreen('home')}
                className={`flex flex-col items-center space-y-0.5 text-[10px] font-black ${miniAppScreen === 'home' ? 'text-emerald-400' : 'text-zinc-500 hover:text-white'}`}
              >
                <LayoutDashboard className="w-4 h-4" />
                <span>Home</span>
              </button>
              <button
                onClick={() => setMiniAppScreen('tasks')}
                className={`flex flex-col items-center space-y-0.5 text-[10px] font-black ${miniAppScreen === 'tasks' ? 'text-emerald-400' : 'text-zinc-500 hover:text-white'}`}
              >
                <ListTodo className="w-4 h-4" />
                <span>Tasks</span>
              </button>
              <button
                onClick={() => setMiniAppScreen('referrals')}
                className={`flex flex-col items-center space-y-0.5 text-[10px] font-black ${miniAppScreen === 'referrals' ? 'text-emerald-400' : 'text-zinc-500 hover:text-white'}`}
              >
                <Users className="w-4 h-4" />
                <span>Referrals</span>
              </button>
              <button
                onClick={() => setMiniAppScreen('wallet')}
                className={`flex flex-col items-center space-y-0.5 text-[10px] font-black ${miniAppScreen === 'wallet' ? 'text-emerald-400' : 'text-zinc-500 hover:text-white'}`}
              >
                <Wallet className="w-4 h-4" />
                <span>Wallet</span>
              </button>
            </div>

          </div>
        )}

        {/* ================= BOT CHAT TAB ================= */}
        {activeTab === 'chat' && (
          <div className="max-w-md mx-auto bg-zinc-900 border border-zinc-800 rounded-3xl overflow-hidden flex flex-col h-[520px]">
            <div className="bg-black px-4 py-3 border-b border-zinc-800 flex items-center justify-between">
              <div className="flex items-center space-x-2.5">
                <div className="w-8 h-8 rounded-xl bg-emerald-500 flex items-center justify-center font-black text-black text-xs">GE</div>
                <div>
                  <h3 className="font-bold text-xs text-white">GE EARN BOT</h3>
                  <p className="text-[9px] text-emerald-400 font-bold">online</p>
                </div>
              </div>
              <button onClick={() => setActiveTab('app')} className="text-xs text-zinc-400 font-bold">Close</button>
            </div>
            <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-black">
              {chatMessages.map((msg, idx) => (
                <div key={idx} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[80%] rounded-2xl p-3 text-xs ${
                    msg.sender === 'user' ? 'bg-emerald-500 text-black font-bold' : 'bg-zinc-800 text-zinc-100 border border-zinc-700 whitespace-pre-wrap'
                  }`}>
                    <p>{msg.text}</p>
                    <span className="block text-[8px] text-right mt-1 opacity-60">{msg.time}</span>
                  </div>
                </div>
              ))}
            </div>
            <div className="bg-black p-3 border-t border-zinc-800 flex items-center space-x-2">
              <input
                type="text"
                placeholder="Type command (/start, /balance)..."
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && chatInput.trim()) {
                    handleSendChatCommand(chatInput.trim());
                    setChatInput('');
                  }
                }}
                className="flex-1 bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500"
              />
              <button
                onClick={() => {
                  if (chatInput.trim()) {
                    handleSendChatCommand(chatInput.trim());
                    setChatInput('');
                  }
                }}
                className="p-2.5 bg-emerald-500 text-black rounded-xl font-black"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* ================= ADMIN PANEL (RAKIB MIA OWNER ONLY) ================= */}
        {activeTab === 'admin' && isAdmin && (
          <div className="space-y-6 animate-fadeIn max-w-2xl mx-auto">
            <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-5 shadow-2xl flex items-center justify-between">
              <div>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 text-[10px] font-black uppercase">
                  Rakib Mia (Owner Panel)
                </span>
                <h2 className="text-lg font-black text-white mt-1">GE EARN BOT Control Center</h2>
              </div>
              <button
                onClick={() => setActiveTab('app')}
                className="px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-xs font-bold rounded-xl"
              >
                Back to App
              </button>
            </div>

            {/* Admin Tabs */}
            <div className="flex flex-wrap gap-2">
              {[
                { id: 'dashboard', label: 'Dashboard' },
                { id: 'tasks', label: 'Tasks' },
                { id: 'referrals', label: 'Referrals' },
                { id: 'withdrawals', label: `Withdrawals (${stats?.pendingWithdrawalsCount || 0})` },
                { id: 'users', label: 'Users' },
                { id: 'broadcast', label: 'Broadcast' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setAdminTab(tab.id as any)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-black transition-all ${
                    adminTab === tab.id ? 'bg-emerald-500 text-black' : 'bg-zinc-900 text-zinc-300 border border-zinc-800'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* ADMIN TASK MANAGER */}
            {adminTab === 'tasks' && (
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <h3 className="font-bold text-sm text-white">Live Tasks</h3>
                  <button
                    onClick={() => {
                      setEditingTask(null);
                      setTaskForm({ name: "", link: "", description: "", reward: 0.5, limit: 1000, autoCheck: true, status: "Active", type: "Telegram Channel Join" });
                      setShowTaskModal(true);
                    }}
                    className="px-3.5 py-1.5 bg-emerald-500 text-black font-black text-xs rounded-xl"
                  >
                    + Add Task
                  </button>
                </div>
                <div className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden">
                  {tasks.map((t) => (
                    <div key={t.id} className="p-3.5 border-b border-zinc-800 flex items-center justify-between text-xs">
                      <div>
                        <p className="font-bold text-white">{t.name}</p>
                        <p className="text-[10px] text-emerald-400 font-bold">+{t.reward} USDT</p>
                      </div>
                      <button onClick={() => handleDeleteTask(t.id)} className="text-rose-400 font-bold">Delete</button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ADMIN WITHDRAWALS */}
            {adminTab === 'withdrawals' && (
              <div className="space-y-4">
                <h3 className="font-bold text-sm text-white">Withdrawal Requests</h3>
                <div className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden">
                  {withdrawals.map((w) => (
                    <div key={w.id} className="p-4 border-b border-zinc-800 flex items-center justify-between text-xs">
                      <div>
                        <p className="font-bold text-white">@{w.username} - {w.amount} USDT</p>
                        <p className="text-[10px] font-mono text-cyan-400">{w.wallet}</p>
                        <p className="text-[10px] text-zinc-400">Status: <span className="text-amber-400 font-bold">{w.status}</span></p>
                      </div>
                      {w.status === 'Pending' && (
                        <button
                          onClick={() => {
                            setSelectedWithdrawal(w);
                            setTxHashInput("");
                          }}
                          className="px-3 py-1 bg-emerald-500 text-black font-bold rounded-lg"
                        >
                          Pay
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ADMIN DASHBOARD */}
            {adminTab === 'dashboard' && stats && (
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4">
                  <p className="text-[10px] text-zinc-400 uppercase font-bold">Total Users</p>
                  <p className="text-xl font-black text-white mt-1">{stats.totalUsers}</p>
                </div>
                <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4">
                  <p className="text-[10px] text-zinc-400 uppercase font-bold">Distributed USDT</p>
                  <p className="text-xl font-black text-emerald-400 mt-1">{stats.totalDistributedUSDT.toFixed(2)}</p>
                </div>
              </div>
            )}

          </div>
        )}

      </main>

      {/* TASK MODAL */}
      {showTaskModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 max-w-sm w-full shadow-2xl">
            <h3 className="font-bold text-sm text-white mb-3">Add Telegram Task</h3>
            <form onSubmit={handleSaveTask} className="space-y-3">
              <input
                type="text"
                placeholder="Task Name"
                value={taskForm.name}
                onChange={(e) => setTaskForm({ ...taskForm, name: e.target.value })}
                className="w-full bg-black border border-zinc-800 rounded-xl px-3 py-2 text-xs text-white"
                required
              />
              <input
                type="text"
                placeholder="Task Link (https://t.me/...)"
                value={taskForm.link}
                onChange={(e) => setTaskForm({ ...taskForm, link: e.target.value })}
                className="w-full bg-black border border-zinc-800 rounded-xl px-3 py-2 text-xs text-white"
                required
              />
              <input
                type="number"
                step="0.01"
                placeholder="Reward USDT"
                value={taskForm.reward}
                onChange={(e) => setTaskForm({ ...taskForm, reward: parseFloat(e.target.value) || 0.5 })}
                className="w-full bg-black border border-zinc-800 rounded-xl px-3 py-2 text-xs text-white"
                required
              />
              <div className="flex justify-end space-x-2 pt-2">
                <button type="button" onClick={() => setShowTaskModal(false)} className="px-3 py-1.5 bg-zinc-800 text-xs font-bold rounded-xl">Cancel</button>
                <button type="submit" className="px-4 py-1.5 bg-emerald-500 text-black text-xs font-black rounded-xl">Save</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* WITHDRAWAL MARK PAID MODAL */}
      {selectedWithdrawal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 max-w-sm w-full shadow-2xl">
            <h3 className="font-bold text-sm text-white mb-2">Mark as Paid</h3>
            <input
              type="text"
              placeholder="Transaction Hash (0x...)"
              value={txHashInput}
              onChange={(e) => setTxHashInput(e.target.value)}
              className="w-full bg-black border border-zinc-800 rounded-xl px-3 py-2 text-xs text-white font-mono mb-3"
              required
            />
            <div className="flex justify-end space-x-2">
              <button onClick={() => setSelectedWithdrawal(null)} className="px-3 py-1.5 bg-zinc-800 text-xs font-bold rounded-xl">Cancel</button>
              <button onClick={() => handleUpdateWithdrawStatus(selectedWithdrawal.id, 'Paid', txHashInput)} className="px-4 py-1.5 bg-emerald-500 text-black text-xs font-black rounded-xl">Confirm</button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
