# সঞ্চয় DPS — Savings / DPS Plan Site

বাংলায় সঞ্চয় ও ডিপিএস প্ল্যানের লাইভ সাইট। ইউজার প্যানেল ও অ্যাডমিন প্যানেল সহ ডেমো সংস্করণ।

**এখন যা আছে (ডেমো):**
- ৪টি DPS প্ল্যান: শুরু ৬.৫%, পরিবার ৭%, শিক্ষা ৭.৫%, স্বপ্ন ৮%
- লাইভ ম্যাচিউরিটি ক্যালকুলেটর (মাসিক চক্রবৃদ্ধি সূত্র)
- ইউজার প্যানেল: ড্যাশবোর্ড, আমার DPS ও অগ্রগতি, bKash/Nagad-এ কিস্তি জমা, নতুন DPS খোলা, উত্তোলনের অনুরোধ, লেনদেন ইতিহাস
- অ্যাডমিন প্যানেল: পরিসংখ্যান, জমা/উত্তোলন অনুমোদন-বাতিল (অনুমোদন করলে ইউজারের ব্যালেন্স আপডেট হয়), ইউজার তালিকা, নতুন প্ল্যান যোগ, নোটিস প্রকাশ
- ডেমো লগইন: কোনো পাসওয়ার্ড লাগে না — “ইউজার হিসেবে ডেমো লগইন” / “অ্যাডমিন হিসেবে ডেমো লগইন” বোতাম
- ডেটা ব্রাউজারের localStorage-এ থাকে (`sanchayDPS_v1`) — রিফ্রেশ করলেও ডেমো ডেটা থাকে

**ফাইল:**
- `index.html` — মূল পেজ
- `styles.css` — ডিজাইন (মোবাইল-বান্ধব)
- `app.js` — সব লজিক: ক্যালকুলেটর, প্যানেল, অনুমোদন
- `firebase-config.js` — Firebase কনফিগের জায়গা (এখন প্লেসহোল্ডার)
- `README.md` — এই ফাইল

## Firebase সংযোগ (প্রজেক্ট invest-54303)

এই সাইটে এখনো আসল Firebase সংযোগ নেই — ইচ্ছা করেই আসল API key বসানো হয়নি। লাইভ করতে হলে:

1. Firebase Console খুলুন: https://console.firebase.google.com/project/invest-54303/overview
   (Google অ্যাকাউন্ট: omorfarukmuse@gmail.com)
2. Project settings (গিয়ার আইকন) → Your apps → Web app (`</>`) → অ্যাপ রেজিস্টার করুন (নাম: `sanchay-dps`)
3. দেখানো `firebaseConfig` অবজেক্টের আসল মানগুলো কপি করে `firebase-config.js`-এ বসান:
   `apiKey`, `messagingSenderId`, `appId` — প্লেসহোল্ডারগুলো বদলে দিন
4. `firebase-config.js`-এ `window.FIREBASE_ENABLED = true` করুন
5. `index.html`-এ Firebase SDK-র ৩টি script ট্যাগের কমেন্ট খুলে দিন (ফাইলে নির্দেশনা আছে)
6. Firestore-এ `users`, `dpsAccounts`, `transactions`, `plans`, `notices` কালেকশন তৈরি করুন এবং Firestore Rules সেট করুন — আসল টাকা নিয়ে কাজ করার আগে Rules ছাড়া লাইভ করবেন না

> যতক্ষণ `FIREBASE_ENABLED = false` থাকবে, সাইট localStorage মোডে পুরোপুরি কাজ করবে, ভাঙবে না।

## GitHub-এ আপলোড ও GitHub Pages-এ লাইভ করা

GitHub ইউজার: **Inbest1** — https://github.com/Inbest1

1. GitHub-এ নতুন রিপো তৈরি করুন: নাম `sanchay-dps`, Public, README ছাড়া খালি রিপো
2. কম্পিউটারে / টার্মিনালে:
   ```bash
   cd sanchay-dps
   git init
   git add .
   git commit -m "Sanchay DPS - first version"
   git branch -M main
   git remote add origin https://github.com/Inbest1/sanchay-dps.git
   git push -u origin main
   ```
   (প্রথম push-এ GitHub লগইন / Personal Access Token লাগতে পারে — পাসওয়ার্ড চ্যাটে দেবেন না)
3. GitHub-এ রিপো → Settings → Pages → Branch: `main`, Folder: `/ (root)` → Save
4. কয়েক মিনিট পর লাইভ লিংক: `https://inbest1.github.io/sanchay-dps/`

## Firebase Hosting-এ লাইভ করা (বিকল্প)

```bash
npm install -g firebase-tools
firebase login
firebase init hosting   # প্রজেক্ট: invest-54303, public directory: . (বর্তমান ফোল্ডার)
firebase deploy
```

লাইভ লিংক হবে: `https://invest-54303.web.app` (বা `https://invest-54303.firebaseapp.com`)

## পরিবর্তন করতে হলে

কোনো লেখা, হার, প্ল্যান বা ডিজাইন বদলাতে হলে জানাবেন — `index.html` / `app.js`-এ বদলে আবার `git push` করলেই GitHub Pages-এ আপডেট হবে।

## সতর্কতা

এটি ডেমো / শিক্ষামূলক নমুনা। আসল টাকা জমা নেওয়া বা রিটার্নের প্রতিশ্রুতি দেওয়ার আগে প্রয়োজনীয় লাইসেন্স ও নিয়ম মেনে চলুন। দেখানো হার ও হিসাব আনুমানিক, আর্থিক পরামর্শ নয়。
