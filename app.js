/* Sanchay DPS — app.js
   Demo mode: data lives in localStorage (key: sanchayDPS_v1).
   Firebase: only used if window.FIREBASE_ENABLED is true AND a real
   config is present in firebase-config.js AND the Firebase SDK is loaded.
   Otherwise everything works locally and never breaks.
*/
(function () {
  'use strict';
  var STORAGE_KEY = 'sanchayDPS_v1';
  var DEMO_USER_ID = 'user-demo-1';
  function $(id) { return document.getElementById(id); }
  function fmt(n) { return '৳' + Math.round(n).toLocaleString('en-US'); }
  function today() { return new Date().toISOString().slice(0, 10); }
  function uid(prefix) { return prefix + '-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function toast(msg) { var t = $('toast'); if (!t) return; t.textContent = msg; t.classList.add('show'); setTimeout(function () { t.classList.remove('show'); }, 3200); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function calculateMaturity(monthly, months, annualRate) {
    monthly = Number(monthly) || 0; months = Number(months) || 0; annualRate = Number(annualRate) || 0;
    if (monthly <= 0 || months <= 0) return { deposit: 0, profit: 0, maturity: 0 };
    var deposit = monthly * months;
    if (annualRate <= 0) return { deposit: deposit, profit: 0, maturity: deposit };
    var r = annualRate / 100 / 12;
    var maturity = monthly * ((Math.pow(1 + r, months) - 1) / r) * (1 + r);
    return { deposit: deposit, profit: maturity - deposit, maturity: maturity };
  }
  window.SanchayCalc = { calculateMaturity: calculateMaturity };
  function firebaseReady() { return !!(window.FIREBASE_ENABLED && window.FIREBASE_CONFIG && window.FIREBASE_CONFIG.apiKey && window.FIREBASE_CONFIG.apiKey !== 'YOUR_API_KEY_HERE' && typeof firebase !== 'undefined' && firebase.firestore); }
  function initFirebase() { if (!firebaseReady()) return null; try { if (!firebase.apps || !firebase.apps.length) firebase.initializeApp(window.FIREBASE_CONFIG); return firebase.firestore(); } catch (e) { console.warn('Firebase init failed, staying in localStorage mode:', e); return null; } }
  var db = initFirebase();
  function seedState() {
    return {
      plans: [
        { id: 'plan-shuru', name: 'শুরু', rate: 6.5, min: 500, max: 5000, desc: 'প্রথম সঞ্চয়কারীদের জন্য — অল্প কিস্তিতে শুরু করুন।', years: '১–৫ বছর' },
        { id: 'plan-poribar', name: 'পরিবার', rate: 7.0, min: 1000, max: 10000, desc: 'পরিবারের ভবিষ্যতের জন্য — মাঝারি কিস্তি, ভালো রিটার্ন।', years: '২–১০ বছর' },
        { id: 'plan-shikkha', name: 'শিক্ষা', rate: 7.5, min: 1000, max: 20000, desc: 'সন্তানের শিক্ষার খরচের জন্য সেরা পরিকল্পনা।', years: '৩–১০ বছর' },
        { id: 'plan-shopno', name: 'স্বপ্ন', rate: 8.0, min: 2000, max: 50000, desc: 'বড় লক্ষ্য — বাড়ি, ব্যবসা বা হজের জন্য দীর্ঘমেয়াদি সঞ্চয়।', years: '৫–১০ বছর' }
      ],
      users: [
        { id: DEMO_USER_ID, name: 'রহিম উদ্দিন', phone: '০১৭১২-৩৪৫৬৭৮', email: 'demo@example.com', balance: 12500, joined: '2026-12-01' },
        { id: 'user-2', name: 'ফাতেমা বেগম', phone: '০১৮১২-৯৮৭৬৫৪', email: 'fatema@example.com', balance: 8200, joined: '2026-12-03' },
        { id: 'user-3', name: 'করিম মিয়া', phone: '০১৯১২-১১২২৩৩', email: 'karim@example.com', balance: 0, joined: '2026-12-06' }
      ],
      dpsAccounts: [
        { id: 'dps-1', userId: DEMO_USER_ID, planId: 'plan-shikkha', planName: 'শিক্ষা', monthly: 2000, years: 5, rate: 7.5, paidMonths: 6, status: 'চালু' },
        { id: 'dps-2', userId: DEMO_USER_ID, planId: 'plan-shuru', planName: 'শুরু', monthly: 500, years: 2, rate: 6.5, paidMonths: 12, status: 'চালু' },
        { id: 'dps-3', userId: 'user-2', planId: 'plan-poribar', planName: 'পরিবার', monthly: 1000, years: 3, rate: 7.0, paidMonths: 4, status: 'চালু' }
      ],
      transactions: [
        { id: 'txn-1', userId: DEMO_USER_ID, type: 'deposit', amount: 2000, method: 'bKash', planName: 'শিক্ষা', status: 'approved', date: '2026-12-01', trx: 'BK12345678' },
        { id: 'txn-2', userId: DEMO_USER_ID, type: 'deposit', amount: 2000, method: 'Nagad', planName: 'শিক্ষা', status: 'approved', date: '2026-11-01', trx: 'NG87654321' },
        { id: 'txn-3', userId: DEMO_USER_ID, type: 'deposit', amount: 2000, method: 'bKash', planName: 'শিক্ষা', status: 'pending', date: '2026-12-06', trx: 'BK11223344' },
        { id: 'txn-4', userId: DEMO_USER_ID, type: 'withdrawal', amount: 5000, method: 'bKash', planName: '—', status: 'pending', date: '2026-12-06', trx: '' }
      ],
      notices: [
        { id: 'n-1', title: 'ডিসেম্বরের কিস্তি জমার শেষ তারিখ ২০ ডিসেম্বর', body: 'সবাইকে অনুরোধ করা হচ্ছে নির্ধারিত তারিখের মধ্যে কিস্তি জমা দিতে।', date: '2026-12-06' },
        { id: 'n-2', title: 'নতুন প্ল্যান: স্বপ্ন — ৮% বার্ষিক হার', body: 'দীর্ঘমেয়াদি সঞ্চয়ের জন্য নতুন স্বপ্ন প্ল্যান চালু হয়েছে।', date: '2026-12-05' }
      ]
    };
  }
  function loadState() { try { var raw = localStorage.getItem(STORAGE_KEY); if (raw) { var s = JSON.parse(raw); if (s && s.plans && s.users) return s; } } catch (e) { console.warn('localStorage read failed:', e); } var seed = seedState(); saveState(seed); return seed; }
  function saveState(state) { state = state || window.__sanchayState; window.__sanchayState = state; try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) { console.warn('localStorage save failed:', e); } if (db) { try { db.collection('meta').doc('state').set({ updatedAt: new Date().toISOString() }, { merge: true }); } catch (e) {} } }
  var state = loadState(); window.__sanchayState = state;
  function currentUser() { return state.users.find(function (u) { return u.id === DEMO_USER_ID; }) || state.users[0]; }
  function planById(id) { return state.plans.find(function (p) { return p.id === id; }); }
  function pendingTxns() { return state.transactions.filter(function (t) { return t.status === 'pending'; }); }
  function renderPlans() { var grid = $('planGrid'); if (!grid) return; grid.innerHTML = state.plans.map(function (p, i) { return '<article class="plan-card' + (i === 2 ? ' featured' : '') + '">' + '<h3>' + esc(p.name) + ' প্ল্যান</h3>' + '<p class="rate">' + p.rate + '% <span class="small muted">বার্ষিক</span></p>' + '<p class="muted small">' + esc(p.desc || '') + '</p>' + '<ul><li>মাসিক কিস্তি: ' + fmt(p.min) + ' – ' + fmt(p.max) + '</li>' + '<li>মেয়াদ: ' + esc(p.years || '১–১০ বছর') + '</li></ul>' + '<button class="btn btn-primary btn-sm" type="button" data-open-plan="' + p.id + '">এই প্ল্যানে DPS খুলুন</button>' + '</article>'; }).join(''); grid.querySelectorAll('[data-open-plan]').forEach(function (b) { b.addEventListener('click', function () { showUserPanel('newDps'); var sel = $('newDpsPlan'); if (sel) sel.value = b.getAttribute('data-open-plan'); updateNewDpsPreview(); }); }); }
  function renderCalcOptions() { var sel = $('calcPlan'); if (!sel) return; sel.innerHTML = state.plans.map(function (p) { return '<option value="' + p.id + '">' + esc(p.name) + ' — ' + p.rate + '%</option>'; }).join(''); sel.value = 'plan-shikkha'; var nsel = $('newDpsPlan'); if (nsel) nsel.innerHTML = sel.innerHTML; }
  function runCalculator() { var plan = planById($('calcPlan').value) || state.plans[0]; var monthly = Number($('calcMonthly').value) || 0; var years = Number($('calcYears').value) || 0; $('calcRate').textContent = plan.rate + '%'; var r = calculateMaturity(monthly, years * 12, plan.rate); $('resDeposit').textContent = fmt(r.deposit); $('resProfit').textContent = fmt(r.profit); $('resMaturity').textContent = fmt(r.maturity); var hero = $('heroMaturity'); if (hero) hero.textContent = fmt(r.maturity); }
  function renderNotices() { var el = $('noticeList'); if (!el) return; el.innerHTML = state.notices.map(function (n) { return '<div class="notice"><strong>' + esc(n.title) + '</strong><p class="muted small" style="margin:4px 0">' + esc(n.body) + ' • ' + esc(n.date) + '</p></div>'; }).join('') || '<p class="muted">কোনো নোটিস নেই।</p>'; }
  function renderUser() {
    var u = currentUser(); if (!u) return;
    $('userName').textContent = u.name; $('userPhone').textContent = u.phone;
    var myDps = state.dpsAccounts.filter(function (d) { return d.userId === u.id; });
    var myTxns = state.transactions.filter(function (t) { return t.userId === u.id; });
    var totalPaid = myDps.reduce(function (s, d) { return s + d.monthly * d.paidMonths; }, 0);
    $('userStats').innerHTML = '<div class="stat"><b>' + fmt(u.balance) + '</b><span>বর্তমান ব্যালেন্স</span></div>' + '<div class="stat"><b>' + myDps.length + '</b><span>চালু DPS</span></div>' + '<div class="stat"><b>' + fmt(totalPaid) + '</b><span>মোট জমা (DPS)</span></div>' + '<div class="stat"><b>' + myTxns.filter(function (t) { return t.status === 'pending'; }).length + '</b><span>অপেক্ষমাণ অনুরোধ</span></div>';
    $('withdrawBalance').textContent = fmt(u.balance);
    var dpsHtml = myDps.map(function (d) { var totalMonths = d.years * 12; var pct = Math.min(100, Math.round(d.paidMonths / totalMonths * 100)); var mat = calculateMaturity(d.monthly, totalMonths, d.rate); return '<div class="card" style="margin:10px 0"><h3 style="margin-top:0">' + esc(d.planName) + ' DPS</h3>' + '<p class="muted small">মাসিক ' + fmt(d.monthly) + ' • ' + d.rate + '% • ' + d.years + ' বছর • ' + esc(d.status) + '</p>' + '<div class="progress"><i style="width:' + pct + '%"></i></div>' + '<p class="small">' + d.paidMonths + ' / ' + totalMonths + ' কিস্তি জমা হয়েছে (' + pct + '%)</p>' + '<p class="small">আনুমানিক ম্যাচিউরিটি: <strong>' + fmt(mat.maturity) + '</strong></p></div>'; }).join('') || '<p class="muted">এখনো কোনো DPS নেই — নতুন DPS খুলুন।</p>';
    $('userDpsList').innerHTML = dpsHtml; $('userDpsDetail').innerHTML = dpsHtml;
    var acc = $('depositAccount'); acc.innerHTML = myDps.map(function (d) { return '<option value="' + d.id + '">' + esc(d.planName) + ' — ' + fmt(d.monthly) + '/মাস</option>'; }).join(''); if (!myDps.length) acc.innerHTML = '<option value="">কোনো DPS নেই</option>';
    $('txnHistory').innerHTML = myTxns.length ? '<table><thead><tr><th>তারিখ</th><th>ধরন</th><th>পরিমাণ</th><th>মাধ্যম</th><th>অবস্থা</th></tr></thead><tbody>' + myTxns.slice().reverse().map(function (t) { return '<tr><td>' + esc(t.date) + '</td><td>' + (t.type === 'deposit' ? 'জমা' : 'উত্তোলন') + ' (' + esc(t.planName || '—') + ')</td><td>' + fmt(t.amount) + '</td><td>' + esc(t.method) + '</td><td><span class="status ' + t.status + '">' + (t.status === 'approved' ? 'অনুমোদিত' : t.status === 'pending' ? 'অপেক্ষমাণ' : 'বাতিল') + '</span></td></tr>'; }).join('') + '</tbody></table>' : '<p class="muted">কোনো লেনদেন নেই।</p>';
  }
  function renderAdmin() {
    var totalBalance = state.users.reduce(function (s, u) { return s + u.balance; }, 0);
    $('adminStats').innerHTML = '<div class="stat"><b>' + state.users.length + '</b><span>মোট ইউজার</span></div>' + '<div class="stat"><b>' + state.dpsAccounts.length + '</b><span>চালু DPS</span></div>' + '<div class="stat"><b>' + fmt(totalBalance) + '</b><span>মোট ব্যালেন্স</span></div>' + '<div class="stat"><b>' + pendingTxns().length + '</b><span>অপেক্ষমাণ</span></div>';
    $('pendingCount').textContent = String(pendingTxns().length);
    var pend = pendingTxns();
    $('pendingList').innerHTML = pend.length ? pend.map(function (t) { var u = state.users.find(function (x) { return x.id === t.userId; }); return '<div class="card" style="margin:10px 0"><strong>' + (t.type === 'deposit' ? 'জমা' : 'উত্তোলন') + ' — ' + fmt(t.amount) + '</strong>' + '<p class="muted small">' + esc(u ? u.name : '') + ' • ' + esc(t.method) + ' • ' + esc(t.planName || '—') + ' • ' + esc(t.date) + (t.trx ? ' • Trx: ' + esc(t.trx) : '') + '</p>' + '<button class="btn btn-primary btn-sm" type="button" data-approve="' + t.id + '">অনুমোদন</button> ' + '<button class="btn btn-outline btn-sm" type="button" data-reject="' + t.id + '">বাতিল</button></div>'; }).join('') : '<p class="muted">কোনো অপেক্ষমাণ অনুরোধ নেই।</p>';
    $('pendingList').querySelectorAll('[data-approve]').forEach(function (b) { b.addEventListener('click', function () { decideTxn(b.getAttribute('data-approve'), 'approved'); }); });
    $('pendingList').querySelectorAll('[data-reject]').forEach(function (b) { b.addEventListener('click', function () { decideTxn(b.getAttribute('data-reject'), 'rejected'); }); });
    $('adminUserList').innerHTML = '<table><thead><tr><th>নাম</th><th>ফোন</th><th>ব্যালেন্স</th><th>DPS</th></tr></thead><tbody>' + state.users.map(function (u) { var n = state.dpsAccounts.filter(function (d) { return d.userId === u.id; }).length; return '<tr><td>' + esc(u.name) + '</td><td>' + esc(u.phone) + '</td><td>' + fmt(u.balance) + '</td><td>' + n + '</td></tr>'; }).join('') + '</tbody></table>';
    $('adminRecent').innerHTML = state.transactions.slice().reverse().slice(0, 6).map(function (t) { var u = state.users.find(function (x) { return x.id === t.userId; }); return '<div class="kv"><span>' + esc(u ? u.name : '') + ' — ' + (t.type === 'deposit' ? 'জমা' : 'উত্তোলন') + ' • ' + esc(t.date) + '</span><strong>' + fmt(t.amount) + ' • ' + (t.status === 'approved' ? 'অনুমোদিত' : t.status === 'pending' ? 'অপেক্ষমাণ' : 'বাতিল') + '</strong></div>'; }).join('');
  }
  function decideTxn(id, decision) {
    var t = state.transactions.find(function (x) { return x.id === id; }); if (!t || t.status !== 'pending') return;
    var u = state.users.find(function (x) { return x.id === t.userId; });
    if (decision === 'approved' && u) {
      if (t.type === 'deposit') { u.balance += t.amount; var acc = state.dpsAccounts.find(function (d) { return d.userId === u.id && d.planName === t.planName; }); if (acc) acc.paidMonths += 1; }
      else if (t.type === 'withdrawal') { if (u.balance < t.amount) { toast('ব্যালেন্স পর্যাপ্ত নয় — অনুমোদন করা যায়নি।'); return; } u.balance -= t.amount; }
      t.status = 'approved'; toast('অনুমোদিত হয়েছে — ইউজারের ব্যালেন্স আপডেট হয়েছে।');
    } else { t.status = 'rejected'; toast('অনুরোধটি বাতিল করা হয়েছে।'); }
    saveState(state); renderAll();
  }
  function showUserPanel(tab) { $('userPanel').hidden = false; $('adminPanel').hidden = true; $('userPanel').scrollIntoView({ behavior: 'smooth' }); if (tab) switchTab('user', tab); renderUser(); }
  function showAdminPanel(tab) { $('adminPanel').hidden = false; $('userPanel').hidden = true; $('adminPanel').scrollIntoView({ behavior: 'smooth' }); if (tab) switchTab('admin', tab); renderAdmin(); }
  function switchTab(kind, name) { var prefix = kind === 'user' ? 'userTab-' : 'adminTab-'; var attr = kind === 'user' ? 'data-user-tab' : 'data-admin-tab'; document.querySelectorAll('[' + attr + ']').forEach(function (b) { b.classList.toggle('active', b.getAttribute(attr) === name); }); document.querySelectorAll('[id^="' + prefix + '"]').forEach(function (p) { p.hidden = (p.id !== prefix + name); }); }
  function updateNewDpsPreview() { var plan = planById($('newDpsPlan').value) || state.plans[0]; var monthly = Number($('newDpsMonthly').value) || 0; var years = Number($('newDpsYears').value) || 0; var r = calculateMaturity(monthly, years * 12, plan.rate); $('newDpsPreview').textContent = 'আনুমানিক ম্যাচিউরিটি: ' + fmt(r.maturity) + ' (মোট জমা ' + fmt(r.deposit) + ', লাভ ' + fmt(r.profit) + ') — ' + plan.name + ' ' + plan.rate + '%'; }
  function renderAll() { renderPlans(); renderCalcOptions(); runCalculator(); renderNotices(); renderUser(); renderAdmin(); }
  document.addEventListener('DOMContentLoaded', function () {
    renderAll();
    $('menuBtn').addEventListener('click', function () { $('mainNav').classList.toggle('open'); });
    $('navUserBtn').addEventListener('click', function () { showUserPanel('dashboard'); });
    $('navAdminBtn').addEventListener('click', function () { showAdminPanel('overview'); });
    $('heroUserBtn').addEventListener('click', function () { showUserPanel('dashboard'); });
    $('heroAdminBtn').addEventListener('click', function () { showAdminPanel('overview'); });
    $('logoutUserBtn').addEventListener('click', function () { $('userPanel').hidden = true; toast('ইউজার প্যানেল থেকে লগআউট হয়েছে।'); });
    $('logoutAdminBtn').addEventListener('click', function () { $('adminPanel').hidden = true; toast('অ্যাডমিন প্যানেল থেকে লগআউট হয়েছে।'); });
    document.querySelectorAll('[data-user-tab]').forEach(function (b) { b.addEventListener('click', function () { switchTab('user', b.getAttribute('data-user-tab')); }); });
    document.querySelectorAll('[data-admin-tab]').forEach(function (b) { b.addEventListener('click', function () { switchTab('admin', b.getAttribute('data-admin-tab')); }); });
    $('calcBtn').addEventListener('click', runCalculator);
    $('calcPlan').addEventListener('change', runCalculator);
    $('calcMonthly').addEventListener('input', runCalculator);
    $('calcYears').addEventListener('input', runCalculator);
    $('newDpsPlan').addEventListener('change', updateNewDpsPreview);
    $('newDpsMonthly').addEventListener('input', updateNewDpsPreview);
    $('newDpsYears').addEventListener('input', updateNewDpsPreview);
    updateNewDpsPreview();
    $('depositForm').addEventListener('submit', function (e) { e.preventDefault(); var acc = state.dpsAccounts.find(function (d) { return d.id === $('depositAccount').value; }); if (!acc) { toast('প্রথমে একটি DPS খুলুন।'); return; } state.transactions.push({ id: uid('txn'), userId: DEMO_USER_ID, type: 'deposit', amount: Number($('depositAmount').value) || 0, method: $('depositMethod').value, planName: acc.planName, status: 'pending', date: today(), trx: $('depositTrx').value.trim() }); saveState(state); renderAll(); showUserPanel('history'); toast('জমার অনুরোধ পাঠানো হয়েছে — অ্যাডমিন অনুমোদনের অপেক্ষায়।'); });
    $('newDpsForm').addEventListener('submit', function (e) { e.preventDefault(); var plan = planById($('newDpsPlan').value) || state.plans[0]; state.dpsAccounts.push({ id: uid('dps'), userId: DEMO_USER_ID, planId: plan.id, planName: plan.name, monthly: Number($('newDpsMonthly').value) || 0, years: Number($('newDpsYears').value) || 0, rate: plan.rate, paidMonths: 0, status: 'চালু' }); saveState(state); renderAll(); showUserPanel('myDps'); toast('নতুন DPS খোলা হয়েছে: ' + plan.name + ' প্ল্যান।'); });
    $('withdrawForm').addEventListener('submit', function (e) { e.preventDefault(); var amt = Number($('withdrawAmount').value) || 0; if (amt > currentUser().balance) { toast('ব্যালেন্সের চেয়ে বেশি উত্তোলন করা যাবে না।'); return; } state.transactions.push({ id: uid('txn'), userId: DEMO_USER_ID, type: 'withdrawal', amount: amt, method: $('withdrawMethod').value, planName: '—', status: 'pending', date: today(), trx: '' }); saveState(state); renderAll(); showUserPanel('history'); toast('উত্তোলনের অনুরোধ পাঠানো হয়েছে — অ্যাডমিন অনুমোদনের অপেক্ষায়।'); });
    $('addPlanForm').addEventListener('submit', function (e) { e.preventDefault(); state.plans.push({ id: uid('plan'), name: $('planName').value.trim(), rate: Number($('planRate').value) || 0, min: Number($('planMin').value) || 0, max: Number($('planMax').value) || 0, desc: $('planDesc').value.trim() || 'নতুন প্ল্যান।', years: '১–১০ বছর' }); saveState(state); renderAll(); e.target.reset(); toast('নতুন প্ল্যান যোগ হয়েছে।'); });
    $('noticeForm').addEventListener('submit', function (e) { e.preventDefault(); state.notices.unshift({ id: uid('n'), title: $('noticeTitle').value.trim(), body: $('noticeBody').value.trim(), date: today() }); saveState(state); renderNotices(); e.target.reset(); toast('নোটিস প্রকাশিত হয়েছে।'); });
  });
})();
