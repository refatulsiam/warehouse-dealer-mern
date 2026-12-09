import { useEffect, useState } from 'react';
import api, { fmt, todayStr } from '../api.js';

export default function Dashboard() {
  const [date, setDate] = useState(todayStr());
  const [data, setData] = useState(null);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const load = async (d) => {
    setErr('');
    try { const r = await api.get('/dashboard', { params: { date: d } }); setData(r.data); }
    catch (e) { setErr(e.message); }
  };
  useEffect(() => { load(date); }, [date]);

  const seedDemo = async () => {
    if (!window.confirm('ডেমো ডেটা যোগ করবেন? এটি শুধু পরীক্ষার জন্য, আসল ডেটা থাকলে যোগ হবে না।')) return;
    try { const r = await api.post('/seed/demo'); setMsg(r.data.message || 'ডেমো ডেটা যোগ হয়েছে'); load(date); }
    catch (e) { setErr(e.message); }
  };

  if (err) return <div className="card"><div className="error">{err}</div><p className="muted">MONGODB_URI ঠিক আছে কিনা দেখুন। README-তে Atlas সেটআপ আছে।</p></div>;
  if (!data) return <div className="card">লোড হচ্ছে…</div>;
  return (
    <div>
      {msg && <div className="success">{msg}</div>}
      <div className="card">
        <div className="row">
          <div><label>তারিখ</label><input type="date" value={date} onChange={(e) => setDate(e.target.value)} /></div>
          <div><button className="btn secondary" onClick={seedDemo}>ডেমো ডেটা যোগ করুন (পরীক্ষার জন্য)</button></div>
        </div>
      </div>
      <div className="grid">
        <div className="stat"><small>আজকের বিক্রি</small><b>{fmt(data.today.sales)}</b></div>
        <div className="stat ok"><small>আজকের কালেকশন</small><b>{fmt(data.today.collected)}</b></div>
        <div className="stat due"><small>আজকের নতুন বাকি</small><b>{fmt(data.today.newDue)}</b></div>
        <div className="stat"><small>আজ স্টক ইন</small><b>{data.today.stockInQty} পিস</b></div>
        <div className="stat"><small>আজ বিতরণ</small><b>{data.today.distributedQty} পিস ({data.today.distributionsCount} বার)</b></div>
        <div className="stat due"><small>মোট বাকি</small><b>{fmt(data.totals.totalDue)}</b></div>
        <div className="stat"><small>মোট ব্যবসা</small><b>{fmt(data.totals.totalBusiness)}</b></div>
        <div className="stat"><small>স্টকের মূল্য (কেনা দামে)</small><b>{fmt(data.totals.stockValue)}</b></div>
        <div className="stat"><small>পণ্য / দোকান</small><b>{data.totals.totalProducts} / {data.totals.totalShops}</b></div>
      </div>
      <div className="card">
        <h3>কম স্টক ⚠️</h3>
        {data.lowStock.length === 0 ? <p className="muted">কোনো পণ্য কম স্টকে নেই।</p> : (
          <table><thead><tr><th>পণ্য</th><th>স্টক</th><th>সতর্কতা সীমা</th></tr></thead>
          <tbody>{data.lowStock.map((p) => <tr key={p._id}><td>{p.name}</td><td><span className="badge red">{p.stock} পিস</span></td><td>{p.lowStockAt} পিস</td></tr>)}</tbody></table>
        )}
      </div>
    </div>
  );
}
