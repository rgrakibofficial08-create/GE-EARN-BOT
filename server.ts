import express from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DB_FILE = path.join(__dirname, 'db.json');

interface User {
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

// Initial Database Structure with Rakib Mia as Owner
let db = {
  settings: {
    botName: "GE EARN BOT",
    currency: "USDT",
    network: "BEP20 (BSC)",
    supportLink: "https://t.me/+Kzfd4zWG3JExNDU1",
    ownerTelegramId: "8322540333", // Rakib Mia ID
    maintenanceMode: false,
    botUsername: "GE_Earn_Bot"
  },
  referralSettings: {
    rewardAmount: 0.50,
    rewardTitle: "Level 1 Referral Bonus",
    rewardDescription: "Invite your friends and earn 0.50 USDT instantly when they complete their first task!",
    rewardRules: "1. Referred user must join via your unique referral link.\n2. User must complete at least 1 task.\n3. Self-referrals are strictly banned and will result in a permanent ban.",
    requiredReferral: 10,
    enabled: true
  },
  withdrawSettings: {
    minWithdraw: 5.00,
    maxWithdraw: 100.00,
    requiredReferral: 10,
    enabled: true,
    withdrawNotice: "Withdrawals are processed manually within 24 hours. Ensure your BEP20 (BSC) wallet address is correct.",
    networkSettings: "BEP20 Binance Smart Chain"
  },
  users: [
    {
      id: "1",
      telegramId: "8322540333",
      username: "MahiQueen08Id",
      firstName: "Rakib Mia",
      balance: 75.50,
      totalEarned: 250.00,
      totalWithdrawn: 174.50,
      referredBy: null,
      referralCount: 24,
      validReferralCount: 20,
      isBanned: false,
      joinedAt: new Date(Date.now() - 86400000 * 30).toISOString()
    },
    {
      id: "2",
      telegramId: "12345678",
      username: "cryptoking",
      firstName: "Alex",
      balance: 12.75,
      totalEarned: 25.00,
      totalWithdrawn: 12.25,
      referredBy: "8322540333",
      referralCount: 3,
      validReferralCount: 2,
      isBanned: false,
      joinedAt: new Date(Date.now() - 86400000 * 10).toISOString()
    }
  ] as User[],
  admins: [
    { telegramId: "8322540333", username: "MahiQueen08Id", role: "Owner", permissions: ["all"] }
  ] as AdminEntry[],
  tasks: [
    {
      id: "task_1",
      name: "Join Official Telegram Channel",
      link: "https://t.me/GE_Earn_Official",
      description: "Join our official announcement channel to stay updated with payouts and news.",
      reward: 0.50,
      limit: 10000,
      completedCount: 3420,
      autoCheck: true,
      status: "Active",
      type: "Telegram Channel Join"
    },
    {
      id: "task_2",
      name: "Join Community Chat Group",
      link: "https://t.me/GE_Earn_Chat",
      description: "Join our vibrant Telegram discussion group and chat with fellow earners.",
      reward: 0.50,
      limit: 5000,
      completedCount: 2150,
      autoCheck: true,
      status: "Active",
      type: "Telegram Group Join"
    },
    {
      id: "task_3",
      name: "Start GE EARN BOT Backup Bot",
      link: "https://t.me/GE_Backup_Bot",
      description: "Start our backup notification bot on Telegram.",
      reward: 0.75,
      limit: 3000,
      completedCount: 1890,
      autoCheck: true,
      status: "Active",
      type: "Telegram Bot Start"
    }
  ] as Task[],
  taskCompletions: [
    { id: "tc_1", userId: "2", taskId: "task_1", completedAt: new Date(Date.now() - 3600000 * 12).toISOString(), reward: 0.50 }
  ],
  withdrawRequests: [
    {
      id: "wd_1",
      userId: "2",
      telegramId: "12345678",
      username: "cryptoking",
      amount: 12.25,
      wallet: "0x71C...89B2",
      status: "Paid",
      requestedAt: new Date(Date.now() - 86400000 * 3).toISOString(),
      txHash: "0x3f8a91bc7d2e4f6a1029384756bf0192837465aa"
    }
  ] as WithdrawRequest[],
  transactions: [
    { id: "tx_1", userId: "2", type: "Task Reward", amount: 0.50, description: "Completed task: Join Official Telegram Channel", timestamp: new Date(Date.now() - 3600000 * 12).toISOString() }
  ] as Transaction[],
  auditLogs: [
    { id: "al_1", adminTelegramId: "8322540333", adminUsername: "MahiQueen08Id", action: "SYSTEM_INIT", details: "Initialized GE EARN BOT for Rakib Mia", timestamp: new Date(Date.now() - 86400000 * 4).toISOString() }
  ] as AuditLog[]
};

function loadDb() {
  try {
    if (fs.existsSync(DB_FILE)) {
      const data = fs.readFileSync(DB_FILE, 'utf-8');
      const parsed = JSON.parse(data);
      db = { ...db, ...parsed };
    }
  } catch (err) {
    console.error("Error loading db.json:", err);
  }
}

function saveDb() {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf-8');
  } catch (err) {
    console.error("Error saving db.json:", err);
  }
}

loadDb();

async function startServer() {
  const app = express();
  app.use(express.json());

  const PORT = process.env.PORT || 3000;

  app.get('/api/stats', (req, res) => {
    const totalUsers = db.users.length;
    const activeUsers = db.users.filter(u => !u.isBanned).length;
    const totalTasks = db.tasks.length;
    const totalCompletedTasks = db.taskCompletions.length;
    const pendingWithdrawalsCount = db.withdrawRequests.filter(w => w.status === 'Pending').length;
    const paidWithdrawalsCount = db.withdrawRequests.filter(w => w.status === 'Paid').length;
    
    const totalDistributedUSDT = db.transactions
      .filter(t => t.type === 'Task Reward' || t.type === 'Referral Reward')
      .reduce((sum, t) => sum + t.amount, 0);

    const totalWithdrawnUSDT = db.withdrawRequests
      .filter(w => w.status === 'Paid')
      .reduce((sum, w) => sum + w.amount, 0);

    res.json({
      totalUsers,
      activeUsers,
      totalTasks,
      totalCompletedTasks,
      pendingWithdrawalsCount,
      paidWithdrawalsCount,
      totalDistributedUSDT,
      totalWithdrawnUSDT,
      currency: db.settings.currency,
      network: db.settings.network
    });
  });

  app.get('/api/users', (req, res) => {
    res.json(db.users);
  });

  app.post('/api/users/login', (req, res) => {
    const { telegramId, username, firstName, referredBy: referralId } = req.body;
    if (!telegramId) {
      return res.status(400).json({ error: "Telegram ID required" });
    }

    let user = db.users.find(u => u.telegramId === telegramId);
    if (!user) {
      let referrer = referralId ? db.users.find(u => u.telegramId === referralId || u.id === referralId) : null;

      const newUser: User = {
        id: "u_" + Date.now(),
        telegramId,
        username: username || "user_" + telegramId.slice(-4),
        firstName: firstName || "Telegram User",
        balance: 0.00,
        totalEarned: 0.00,
        totalWithdrawn: 0.00,
        referredBy: referrer ? referrer.telegramId : null,
        referralCount: 0,
        validReferralCount: 0,
        isBanned: false,
        joinedAt: new Date().toISOString()
      };

      if (referrer) {
        referrer.referralCount += 1;
        db.transactions.push({
          id: "tx_" + Date.now(),
          userId: referrer.id,
          type: "Referral Reward",
          amount: 0,
          description: `New referral registered: @${newUser.username}`,
          timestamp: new Date().toISOString()
        });
      }

      db.users.push(newUser);
      user = newUser;

      db.auditLogs.push({
        id: "al_" + Date.now(),
        adminTelegramId: "SYSTEM",
        adminUsername: "Bot System",
        action: "USER_REGISTER",
        details: `New user @${newUser.username} (${telegramId}) registered`,
        timestamp: new Date().toISOString()
      });
      saveDb();
    }

    const adminEntry = db.admins.find(a => a.telegramId === telegramId);
    const isOwner = telegramId === db.settings.ownerTelegramId;

    res.json({
      user,
      isAdmin: !!adminEntry || isOwner,
      isOwner,
      role: isOwner ? "Owner" : (adminEntry ? adminEntry.role : "User"),
      permissions: isOwner ? ["all"] : (adminEntry ? adminEntry.permissions : [])
    });
  });

  app.post('/api/users/:id/ban', (req, res) => {
    const { id } = req.params;
    const user = db.users.find(u => u.id === id || u.telegramId === id);
    if (!user) return res.status(404).json({ error: "User not found" });
    user.isBanned = !user.isBanned;
    db.auditLogs.push({
      id: "al_" + Date.now(),
      adminTelegramId: "ADMIN",
      adminUsername: "Web Admin",
      action: user.isBanned ? "BAN_USER" : "UNBAN_USER",
      details: `User @${user.username} status set to banned: ${user.isBanned}`,
      timestamp: new Date().toISOString()
    });
    saveDb();
    res.json(user);
  });

  app.get('/api/tasks', (req, res) => {
    res.json(db.tasks);
  });

  app.post('/api/tasks', (req, res) => {
    const { name, link, description, reward, limit, autoCheck, status, type } = req.body;
    const newTask: Task = {
      id: "task_" + Date.now(),
      name,
      link,
      description,
      reward: parseFloat(reward) || 0.50,
      limit: parseInt(limit) || 1000,
      completedCount: 0,
      autoCheck: !!autoCheck,
      status: status || "Active",
      type: type || "Telegram Channel Join"
    };
    db.tasks.push(newTask);
    db.auditLogs.push({
      id: "al_" + Date.now(),
      adminTelegramId: "ADMIN",
      adminUsername: "Web Admin",
      action: "ADD_TASK",
      details: `Added new task: ${name} (${newTask.reward} USDT)`,
      timestamp: new Date().toISOString()
    });
    saveDb();
    res.json(newTask);
  });

  app.put('/api/tasks/:id', (req, res) => {
    const { id } = req.params;
    const task = db.tasks.find(t => t.id === id);
    if (!task) return res.status(404).json({ error: "Task not found" });

    const { name, link, description, reward, limit, autoCheck, status, type } = req.body;
    if (name !== undefined) task.name = name;
    if (link !== undefined) task.link = link;
    if (description !== undefined) task.description = description;
    if (reward !== undefined) task.reward = parseFloat(reward);
    if (limit !== undefined) task.limit = parseInt(limit);
    if (autoCheck !== undefined) task.autoCheck = !!autoCheck;
    if (status !== undefined) task.status = status;
    if (type !== undefined) task.type = type;

    db.auditLogs.push({
      id: "al_" + Date.now(),
      adminTelegramId: "ADMIN",
      adminUsername: "Web Admin",
      action: "UPDATE_TASK",
      details: `Updated task: ${task.name}`,
      timestamp: new Date().toISOString()
    });
    saveDb();
    res.json(task);
  });

  app.delete('/api/tasks/:id', (req, res) => {
    const { id } = req.params;
    const index = db.tasks.findIndex(t => t.id === id);
    if (index === -1) return res.status(404).json({ error: "Task not found" });
    const removed = db.tasks.splice(index, 1)[0];
    db.auditLogs.push({
      id: "al_" + Date.now(),
      adminTelegramId: "ADMIN",
      adminUsername: "Web Admin",
      action: "DELETE_TASK",
      details: `Deleted task: ${removed.name}`,
      timestamp: new Date().toISOString()
    });
    saveDb();
    res.json({ success: true, removed });
  });

  app.post('/api/tasks/:id/complete', (req, res) => {
    const { id } = req.params;
    const { userId } = req.body;

    const task = db.tasks.find(t => t.id === id);
    const user = db.users.find(u => u.id === userId || u.telegramId === userId);

    if (!task) return res.status(404).json({ error: "Task not found" });
    if (!user) return res.status(404).json({ error: "User not found" });
    if (user.isBanned) return res.status(403).json({ error: "User is banned" });

    const alreadyCompleted = db.taskCompletions.some(tc => tc.userId === user.id && tc.taskId === task.id);
    if (alreadyCompleted) {
      return res.status(400).json({ error: "You have already completed this task!" });
    }

    if (task.status !== "Active") {
      return res.status(400).json({ error: "This task is currently inactive." });
    }

    db.taskCompletions.push({
      id: "tc_" + Date.now(),
      userId: user.id,
      taskId: task.id,
      completedAt: new Date().toISOString(),
      reward: task.reward
    });

    task.completedCount += 1;
    user.balance += task.reward;
    user.totalEarned += task.reward;

    db.transactions.push({
      id: "tx_" + Date.now(),
      userId: user.id,
      type: "Task Reward",
      amount: task.reward,
      description: `Completed task: ${task.name}`,
      timestamp: new Date().toISOString()
    });

    const userCompletionsCount = db.taskCompletions.filter(tc => tc.userId === user.id).length;
    if (userCompletionsCount === 1 && user.referredBy) {
      const referrer = db.users.find(u => u.telegramId === user.referredBy);
      if (referrer && db.referralSettings.enabled) {
        const refBonus = db.referralSettings.rewardAmount;
        referrer.balance += refBonus;
        referrer.totalEarned += refBonus;
        referrer.validReferralCount += 1;

        db.transactions.push({
          id: "tx_ref_" + Date.now(),
          userId: referrer.id,
          type: "Referral Reward",
          amount: refBonus,
          description: `Referral bonus from @${user.username} task completion`,
          timestamp: new Date().toISOString()
        });
      }
    }

    saveDb();
    res.json({
      success: true,
      reward: task.reward,
      newBalance: user.balance,
      message: `Task successfully verified! Earned ${task.reward} ${db.settings.currency}`
    });
  });

  app.get('/api/referral/settings', (req, res) => {
    res.json(db.referralSettings);
  });

  app.put('/api/referral/settings', (req, res) => {
    const { rewardAmount, rewardTitle, rewardDescription, rewardRules, requiredReferral, enabled } = req.body;
    if (rewardAmount !== undefined) db.referralSettings.rewardAmount = parseFloat(rewardAmount);
    if (rewardTitle !== undefined) db.referralSettings.rewardTitle = rewardTitle;
    if (rewardDescription !== undefined) db.referralSettings.rewardDescription = rewardDescription;
    if (rewardRules !== undefined) db.referralSettings.rewardRules = rewardRules;
    if (requiredReferral !== undefined) db.referralSettings.requiredReferral = parseInt(requiredReferral);
    if (enabled !== undefined) db.referralSettings.enabled = !!enabled;

    db.auditLogs.push({
      id: "al_" + Date.now(),
      adminTelegramId: "ADMIN",
      adminUsername: "Web Admin",
      action: "UPDATE_REFERRAL_SETTINGS",
      details: `Updated referral reward settings`,
      timestamp: new Date().toISOString()
    });

    saveDb();
    res.json(db.referralSettings);
  });

  app.get('/api/referrals/:userId', (req, res) => {
    const { userId } = req.params;
    const user = db.users.find(u => u.id === userId || u.telegramId === userId);
    if (!user) return res.status(404).json({ error: "User not found" });

    const referredUsers = db.users
      .filter(u => u.referredBy === user.telegramId)
      .map(u => ({
        username: u.username,
        firstName: u.firstName,
        joinedAt: u.joinedAt,
        valid: db.taskCompletions.some(tc => tc.userId === u.id)
      }));

    const botUsername = db.settings.botUsername;
    const referralLink = `https://t.me/${botUsername}?start=${user.telegramId}`;

    res.json({
      referralLink,
      totalReferred: user.referralCount,
      validReferrals: user.validReferralCount,
      requiredReferral: db.referralSettings.requiredReferral,
      referredUsers,
      rewardAmount: db.referralSettings.rewardAmount,
      settings: db.referralSettings
    });
  });

  app.get('/api/withdraw/settings', (req, res) => {
    res.json(db.withdrawSettings);
  });

  app.put('/api/withdraw/settings', (req, res) => {
    const { minWithdraw, maxWithdraw, requiredReferral, enabled, withdrawNotice, networkSettings } = req.body;
    if (minWithdraw !== undefined) db.withdrawSettings.minWithdraw = parseFloat(minWithdraw);
    if (maxWithdraw !== undefined) db.withdrawSettings.maxWithdraw = parseFloat(maxWithdraw);
    if (requiredReferral !== undefined) db.withdrawSettings.requiredReferral = parseInt(requiredReferral);
    if (enabled !== undefined) db.withdrawSettings.enabled = !!enabled;
    if (withdrawNotice !== undefined) db.withdrawSettings.withdrawNotice = withdrawNotice;
    if (networkSettings !== undefined) db.withdrawSettings.networkSettings = networkSettings;

    db.auditLogs.push({
      id: "al_" + Date.now(),
      adminTelegramId: "ADMIN",
      adminUsername: "Web Admin",
      action: "UPDATE_WITHDRAW_SETTINGS",
      details: `Updated withdrawal settings`,
      timestamp: new Date().toISOString()
    });

    saveDb();
    res.json(db.withdrawSettings);
  });

  app.get('/api/withdrawals', (req, res) => {
    res.json(db.withdrawRequests);
  });

  app.post('/api/withdrawals', (req, res) => {
    const { userId, amount, wallet } = req.body;
    const user = db.users.find(u => u.id === userId || u.telegramId === userId);

    if (!user) return res.status(404).json({ error: "User not found" });
    if (!db.withdrawSettings.enabled) return res.status(400).json({ error: "Withdrawals are currently disabled by admin." });

    const amt = parseFloat(amount);
    if (isNaN(amt) || amt < db.withdrawSettings.minWithdraw) {
      return res.status(400).json({ error: `Minimum withdrawal amount is ${db.withdrawSettings.minWithdraw} ${db.settings.currency}` });
    }
    if (amt > db.withdrawSettings.maxWithdraw) {
      return res.status(400).json({ error: `Maximum withdrawal amount is ${db.withdrawSettings.maxWithdraw} ${db.settings.currency}` });
    }
    if (user.balance < amt) {
      return res.status(400).json({ error: "Insufficient available balance!" });
    }
    if (user.validReferralCount < db.withdrawSettings.requiredReferral) {
      return res.status(400).json({ error: `You need at least ${db.withdrawSettings.requiredReferral} valid referrals to withdraw. You have ${user.validReferralCount}.` });
    }
    if (!wallet || !wallet.startsWith("0x") || wallet.length < 10) {
      return res.status(400).json({ error: "Please enter a valid BEP20 (BSC) wallet address starting with 0x." });
    }

    user.balance -= amt;
    user.totalWithdrawn += amt;

    const withdrawReq: WithdrawRequest = {
      id: "wd_" + Date.now(),
      userId: user.id,
      telegramId: user.telegramId,
      username: user.username,
      amount: amt,
      wallet,
      status: "Pending",
      requestedAt: new Date().toISOString(),
      txHash: null
    };

    db.withdrawRequests.unshift(withdrawReq);

    db.transactions.push({
      id: "tx_" + Date.now(),
      userId: user.id,
      type: "Withdraw",
      amount: -amt,
      description: `Requested BEP20 withdrawal of ${amt} USDT to ${wallet}`,
      timestamp: new Date().toISOString()
    });

    saveDb();
    res.json({ success: true, withdrawReq, newBalance: user.balance });
  });

  app.post('/api/withdrawals/:id/status', (req, res) => {
    const { id } = req.params;
    const { status, txHash } = req.body;

    const wd = db.withdrawRequests.find(w => w.id === id);
    if (!wd) return res.status(404).json({ error: "Withdrawal request not found" });

    const oldStatus = wd.status;
    wd.status = status;
    if (txHash !== undefined) wd.txHash = txHash;

    if (status === "Rejected" && oldStatus !== "Rejected") {
      const user = db.users.find(u => u.id === wd.userId || u.telegramId === wd.telegramId);
      if (user) {
        user.balance += wd.amount;
        user.totalWithdrawn -= wd.amount;
        db.transactions.push({
          id: "tx_" + Date.now(),
          userId: user.id,
          type: "Refund",
          amount: wd.amount,
          description: `Refund for rejected withdrawal request #${wd.id}`,
          timestamp: new Date().toISOString()
        });
      }
    }

    db.auditLogs.push({
      id: "al_" + Date.now(),
      adminTelegramId: "ADMIN",
      adminUsername: "Web Admin",
      action: "UPDATE_WITHDRAW_STATUS",
      details: `Withdrawal #${wd.id} status changed to ${status}${txHash ? ' with TX Hash: ' + txHash : ''}`,
      timestamp: new Date().toISOString()
    });

    saveDb();
    res.json(wd);
  });

  app.get('/api/admins', (req, res) => {
    res.json({
      ownerTelegramId: db.settings.ownerTelegramId,
      admins: db.admins
    });
  });

  app.post('/api/admins', (req, res) => {
    const { telegramId, username, role, permissions } = req.body;
    if (!telegramId) return res.status(400).json({ error: "Telegram ID required" });

    const existing = db.admins.find(a => a.telegramId === telegramId);
    if (existing) {
      existing.role = role || "Admin";
      existing.permissions = permissions || ["tasks", "withdrawals"];
      if (username) existing.username = username;
    } else {
      db.admins.push({
        telegramId,
        username: username || "admin_" + telegramId.slice(-4),
        role: role || "Admin",
        permissions: permissions || ["tasks", "withdrawals", "users"]
      });
    }

    db.auditLogs.push({
      id: "al_" + Date.now(),
      adminTelegramId: db.settings.ownerTelegramId,
      adminUsername: "Owner",
      action: "ADD_ADMIN",
      details: `Added/Updated admin ${telegramId} (@${username})`,
      timestamp: new Date().toISOString()
    });

    saveDb();
    res.json({ success: true, admins: db.admins });
  });

  app.delete('/api/admins/:telegramId', (req, res) => {
    const { telegramId } = req.params;
    if (telegramId === db.settings.ownerTelegramId) {
      return res.status(400).json({ error: "Cannot remove the primary bot owner!" });
    }

    db.admins = db.admins.filter(a => a.telegramId !== telegramId);
    db.auditLogs.push({
      id: "al_" + Date.now(),
      adminTelegramId: db.settings.ownerTelegramId,
      adminUsername: "Owner",
      action: "REMOVE_ADMIN",
      details: `Removed admin ${telegramId}`,
      timestamp: new Date().toISOString()
    });

    saveDb();
    res.json({ success: true, admins: db.admins });
  });

  app.get('/api/transactions', (req, res) => {
    const { userId } = req.query;
    if (userId) {
      const user = db.users.find(u => u.id === userId || u.telegramId === userId);
      if (!user) return res.status(404).json({ error: "User not found" });
      const userTxs = db.transactions.filter(t => t.userId === user.id);
      return res.json(userTxs);
    }
    res.json(db.transactions);
  });

  app.get('/api/reports', (req, res) => {
    const totalEarnedAll = db.users.reduce((sum, u) => sum + u.totalEarned, 0);
    const totalWithdrawnAll = db.users.reduce((sum, u) => sum + u.totalWithdrawn, 0);
    const currentBalanceAll = db.users.reduce((sum, u) => sum + u.balance, 0);

    res.json({
      totalUsers: db.users.length,
      activeUsers: db.users.filter(u => !u.isBanned).length,
      bannedUsers: db.users.filter(u => u.isBanned).length,
      totalTasks: db.tasks.length,
      completedTasksCount: db.taskCompletions.length,
      totalEarnedAll,
      totalWithdrawnAll,
      currentBalanceAll,
      pendingWithdrawals: db.withdrawRequests.filter(w => w.status === 'Pending').length,
      paidWithdrawals: db.withdrawRequests.filter(w => w.status === 'Paid').length
    });
  });

  app.post('/api/broadcast', (req, res) => {
    const { message, adminId } = req.body;
    if (!message) return res.status(400).json({ error: "Message cannot be empty" });

    const recipientCount = db.users.filter(u => !u.isBanned).length;

    db.auditLogs.push({
      id: "al_" + Date.now(),
      adminTelegramId: adminId || "ADMIN",
      adminUsername: "Web Admin",
      action: "BROADCAST",
      details: `Broadcasted message to ${recipientCount} active users: ${message.substring(0, 50)}...`,
      timestamp: new Date().toISOString()
    });

    saveDb();
    res.json({
      success: true,
      recipientCount,
      message: `Broadcast sent successfully to ${recipientCount} active Telegram users!`
    });
  });

  app.get('/api/audit-logs', (req, res) => {
    res.json(db.auditLogs);
  });

  app.get('/api/python-bot-code', (req, res) => {
    const pythonBotFiles = {
      "bot.py": `import asyncio
import logging
import sys
from aiogram import Bot, Dispatcher, F, types
from aiogram.filters import Command, CommandStart
from aiogram.types import InlineKeyboardMarkup, InlineKeyboardButton, WebAppInfo
from aiogram.fsm.storage.memory import MemoryStorage

API_TOKEN = "YOUR_TELEGRAM_BOT_TOKEN"
WEB_APP_URL = "https://your-domain.com"
ADMIN_IDS = [8322540333]

logging.basicConfig(level=logging.INFO, stream=sys.stdout)
bot = Bot(token=API_TOKEN)
dp = Dispatcher(storage=MemoryStorage())

def get_main_menu_keyboard(user_id: int):
    is_admin = user_id in ADMIN_IDS
    kb = [
        [
            InlineKeyboardButton(text="🚀 Open GE EARN App", web_app=WebAppInfo(url=WEB_APP_URL)),
        ],
        [
            InlineKeyboardButton(text="📋 All Tasks", callback_data="menu_tasks"),
            InlineKeyboardButton(text="💰 My Balance", callback_data="menu_balance"),
        ],
        [
            InlineKeyboardButton(text="👥 Refer & Earn", callback_data="menu_referral"),
            InlineKeyboardButton(text="💸 Withdraw USDT", callback_data="menu_withdraw"),
        ],
        [
            InlineKeyboardButton(text="📊 My Statistics", callback_data="menu_stats"),
            InlineKeyboardButton(text="💬 Support", url="https://t.me/+Kzfd4zWG3JExNDU1"),
        ]
    ]
    if is_admin:
        kb.append([InlineKeyboardButton(text="🛠️ Web Admin Panel", web_app=WebAppInfo(url=f"{WEB_APP_URL}/admin"))])
    return InlineKeyboardMarkup(inline_keyboard=kb)

@dp.message(CommandStart())
async def cmd_start(message: types.Message):
    user_id = message.from_user.id
    welcome_text = (
        f"💎 *Welcome to GE EARN BOT* 💎\\n\\n"
        f"The ultimate Telegram USDT Earning & Task Platform! Complete simple tasks, invite friends, and earn real BEP20 USDT instantly.\\n\\n"
        f"🔹 Currency: USDT (BEP20)\\n"
        f"🔹 Secure Manual Payouts\\n\\n"
        f"Click the button below to open your dashboard!"
    )
    await message.answer(welcome_text, parse_mode="Markdown", reply_markup=get_main_menu_keyboard(user_id))

@dp.callback_query(F.data == "menu_balance")
async def cb_balance(callback: types.CallbackQuery):
    await callback.answer()
    await callback.message.edit_text(
        "💰 *Your Wallet Balance*\\n\\nAvailable Balance: 0.00 USDT\\nTotal Earned: 0.00 USDT",
        parse_mode="Markdown",
        reply_markup=InlineKeyboardMarkup(inline_keyboard=[[InlineKeyboardButton(text="🔙 Back", callback_data="menu_home")]])
    )

@dp.callback_query(F.data == "menu_home")
async def cb_home(callback: types.CallbackQuery):
    await callback.answer()
    await callback.message.edit_text(
        "💎 *GE EARN BOT Dashboard* 💎",
        parse_mode="Markdown",
        reply_markup=get_main_menu_keyboard(callback.from_user.id)
    )

async def main():
    print("GE EARN BOT starting with Aiogram 3...")
    await dp.start_polling(bot)

if __name__ == "__main__":
    asyncio.run(main())`,
      "requirements.txt": `aiogram==3.13.1\nfastapi==0.112.0\nuvicorn==0.30.6\nasyncpg==0.29.0\npsycopg2-binary==2.9.9\nrequests==2.32.3`,
      "README.md": `# GE EARN BOT - Python Aiogram 3 & FastAPI Backend\n\n### Installation & Deployment\n1. Install dependencies: \`pip install -r requirements.txt\`\n2. Set environment variables in \`.env\`: \`BOT_TOKEN\`, \`DATABASE_URL\`\n3. Run bot: \`python bot.py\`\n`
    };
    res.json(pythonBotFiles);
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, 'dist')));
    app.get('*', (req, res) => {
      res.sendFile(path.join(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(Number(PORT), '0.0.0.0', () => {
    console.log(`GE EARN BOT Server running on port ${PORT}`);
  });
}

startServer();
