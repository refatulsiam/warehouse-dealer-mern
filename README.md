# ওয়ারহাউজ ডিলার ম্যানেজমেন্ট — Warehouse Dealer Management (MERN)

একজন কোম্পানি ডিলারের জন্য দৈনিক হিসাবের অ্যাপ — বাংলায়, টাকায় (৳)।
A daily accounting app for a company dealer — in Bangla, in Taka (৳).

**যা করা যায় / What it does**
- ক্যাটাগরি ও পণ্য যোগ করা, কেনা/বেচা দাম সেট করা
- কোম্পানি থেকে স্টক আনা — প্রতি আইটেম ২০০ পিস (বা যেকোনো সংখ্যা)
- দোকানে দোকানে ২০-৩০ পিস করে বিতরণ, জমা লিখলে বাকি অটো হিসাব
- দোকান থেকে টাকা কালেকশন — নগদ / বিকাশ / ব্যাংক
- প্রতিটি দোকানের খাতা: মোট ব্যবসা, মোট জমা, বাকি
- ড্যাশবোর্ড: আজকের বিক্রি, কালেকশন, নতুন বাকি, মোট বাকি, কম-স্টক সতর্কতা
- রিপোর্ট: শেষ ৭ / ১৪ / ৩০ দিনের দৈনিক সারসংক্ষেপ
- ডেমো ডেটা বাটন: ডেটাবেজ খালি থাকলে পরীক্ষার জন্য নমুনা ডেটা যোগ করে (স্পষ্টভাবে “ডেমো” লেখা থাকে)

**টেক / Stack:** MongoDB (Mongoose) + Express + React (Vite, plain JSX) + Node.js। কোনো লগইন নেই v1-এ — পরে JWT যোগ করা যাবে।

---

## ১) MongoDB Atlas (ফ্রি) সেটআপ — Step 1

1. https://www.mongodb.com/cloud/atlas — ফ্রি অ্যাকাউন্ট খুলুন, **Create a free cluster** (M0 Free) বানান।
2. **Database Access > Add New Database User** — ইউজারনেম + শক্ত পাসওয়ার্ড দিন, **Built-in Role: Read and write to any database** রাখুন।
3. **Network Access > Add IP Address > Allow Access from Anywhere (0.0.0.0/0)** — Vercel-এর IP বদলায়, তাই এটা লাগবেই। Confirm করুন।
4. **Database > Connect > Drivers** — connection string কপি করুন, যেমন:
   `mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/warehouse-dealer?retryWrites=true&w=majority&appName=Cluster0`
   `<password>`-এর জায়গায় আসল পাসওয়ার্ড বসান। পাসওয়ার্ডে `@ / # ?` থাকলে URL-encode করুন (যেমন `@` → `%40`)।

## ২) GitHub-এ কোড তোলা — Step 2

```bash
cd warehouse-dealer-mern
git init
git add .
git commit -m "Warehouse dealer MERN v1"
git branch -M main
git remote add origin https://github.com/<your-username>/warehouse-dealer-mern.git
git push -u origin main
```

`.env` কখনো GitHub-এ তুলবেন না — `.gitignore`-এ আছে।

## ৩) Vercel-এ ডেপ্লয় — Step 3

1. https://vercel.com — GitHub দিয়ে লগইন, **Add New > Project > Import** আপনার রিপো।
2. **Root Directory: repository root-ই থাকবে** (বদলাবেন না — `vercel.json` রুটে আছে)।
3. **Framework Preset: Vite** দেখালে ঠিক আছে, Build Command ও Output Directory `vercel.json` থেকে নেবে:
   - Build Command: `npm run vercel-build` (client install + build করে)
   - Output Directory: `client/dist`
4. **Environment Variables** — Add করুন:
   - Key: `MONGODB_URI`, Value: Atlas থেকে কপি করা পুরো connection string
5. **Deploy** চাপুন। সফল হলে `https://<project>.vercel.app` লিংক পাবেন — ফোন ও পিসি দুই জায়গাতেই চলবে।

> Vercel-এ `/api/*` যায় `api/index.js` (serverless Express)-এ, বাকি সব যায় React অ্যাপে।

## ৪) লোকালে চালানো — Local run

```bash
# 1. .env বানান
cp .env.example .env
# .env-এ MONGODB_URI বসান

# 2. সব ডিপেন্ডেন্সি
npm install
npm install --prefix client
npm install --prefix server   # শুধু nodemon-এর জন্য; না করলেও চলে

# 3. একসাথে চালান (client :5173, server :5000)
npm run dev
```

আলাদা করে চালাতে: `npm run dev --prefix client` ও `npm run dev --prefix server`।
শুধু সার্ভার: `npm start` (পোর্ট 5000)।

---

## ফাইল গঠন / Structure

```
vercel.json                 Vercel: client build + /api/* -> serverless, SPA fallback
package.json                Root scripts + server deps (Express/Mongoose, Vercel-এ লাগে)
api/index.js                Vercel serverless entry (serverless-http + ../server/app)
server/
  server.js                 Local dev server (PORT 5000)
  app.js                    Express app (সব route mount করে)
  utils/db.js               MongoDB cached connection (serverless-safe)
  utils/date.js             Asia/Dhaka দিনের হিসাব
  models/                   Category, Product, Shop, StockIn, Distribution, Payment
  routes/                   categories, products, shops, stock-ins, distributions,
                            payments, dashboard, reports, seed
client/                     Vite + React (plain JSX), Bangla UI, Hind Siliguri font
  src/api.js                Axios wrapper (VITE_API_URL বা relative /api)
  src/pages/                Dashboard, Stock, Distribution, Shops, Collection, Report
```

## API (সংক্ষেপ)

| Method | Route | কাজ |
|---|---|---|
| GET/POST | `/api/categories` | ক্যাটাগরি তালিকা / যোগ |
| GET/POST/PUT | `/api/products`, `/api/products/:id` | পণ্য, দাম বদল |
| POST | `/api/products/:id/adjust` | স্টক +/- (`{delta}`) |
| GET/POST | `/api/shops`, `/api/shops/:id/ledger` | দোকান, খাতা |
| GET/POST | `/api/stock-ins` | কোম্পানি থেকে স্টক আনা (স্টক বাড়ে) |
| GET/POST | `/api/distributions` | দোকানে বিতরণ (স্টক কমে, total/due অটো) |
| GET/POST | `/api/payments` | কালেকশন (cash/bkash/bank) |
| GET | `/api/dashboard?date=YYYY-MM-DD` | আজকের + মোট হিসাব |
| GET | `/api/reports/daily?days=7` | দৈনিক রিপোর্ট (7/14/30) |
| POST | `/api/seed/demo` | ডেমো ডেটা (DB খালি থাকলেই) |
| GET | `/api/health` | সার্ভার ঠিক আছে কিনা |

হিসাবের নিয়ম: দোকানের **মোট ব্যবসা** = সব বিতরণের মোট; **মোট জমা** = বিতরণের সময় জমা + পরের কালেকশন; **বাকি** = ব্যবসা − জমা।

---

## সমস্যা হলে / Troubleshooting

| সমস্যা | সমাধান |
|---|---|
| `MONGODB_URI is not set` / ডেটাবেজে সংযোগ হয়নি | Vercel > Settings > Environment Variables-এ `MONGODB_URI` আছে কিনা দেখুন, তারপর **Redeploy** করুন। লোকালে `.env` ফাইল রুটে আছে কিনা দেখুন। |
| `MongooseServerSelectionError` / timeout | Atlas **Network Access-এ 0.0.0.0/0** আছে কিনা, ক্লাস্টার **Active** কিনা দেখুন। পাসওয়ার্ডে বিশেষ চিহ্ন থাকলে URL-encode করুন। |
| `Authentication failed` | Database Access-এর ইউজারনেম/পাসওয়ার্ড connection string-এর সঙ্গে মিলছে কিনা দেখুন। |
| Vercel build-এ `vite: command not found` / client build fail | রুটের `vercel.json` ও `package.json`-এর `vercel-build` স্ক্রিপ্ট বদলাবেন না — এটি client-এর `npm install` চালায়। |
| API 404 (`/api/...` পাওয়া যায়নি) | `vercel.json`-এর rewrites আছে কিনা দেখুন; `api/index.js` ফাইল আছে কিনা দেখুন। |
| পেজ খালি / সাদা স্ক্রিন | ব্রাউজার Console দেখুন; সাধারণত API সংযোগের সমস্যা — `/api/health` খুলে দেখুন JSON আসে কিনা। |
| স্টক কমানো যাচ্ছে না | বিতরণে স্টকের চেয়ে বেশি পরিমাণ দিলে সার্ভার আটকে দেবে — আগে Stock In করুন। |
| লগইন চাই? | v1-এ লগইন নেই। পরে চাইলে JWT + Login পেজ যোগ করা যাবে — জানালে বানিয়ে দেব। |
