import { useEffect, useState } from 'react';
import api, { fmt, todayStr } from '../api.js';

export default function Collection() {
  const [shops, setShops] = useState([]);
  const [list, setList] = useState([]);
  const [err, setErr] = useState('');
  const [msg, setMsg] = useState('');
  const [form, setForm] = useState({ shop: '', amount: '', method: 'cash', date: todayStr(), note: '' });

  const load = async () => {
    try {
      const [s, p] = await Promise.all([api.get('/shops'), api.get('/payments', { params: { date: todayStr() } })]);
      setShops(s.data); setList(p.data);
    } catch (e) { setErr(e.message); }
  };
  useEffect(() => { load(); }, []);

  const submit = async (e) => {
    e.preventDefault(); setErr(''); setMsg('');
    try { await api.post('/payments', form); setMsg('কালেকশন সেভ হয়েছে — ' + fmt(form.amount)); setForm({ ...form, amount: '', note: '' }); load(); }
    catch (e2) { setErr(e2.message); }
  };

  return (
    <div>
      {err && <div className="error">{err}</div>}
      {msg && <div className="success">{msg}</div>}
      <div className="card">
        <h3>টাকা কালেকশন</h3>
        <form onSubmit={submit}>
          <div className="row">
            <div><label>দোকান</label><select required value={form.shop} onChange={(e) => setForm({ ...form, shop: e.target.value })}><option value="">বেছে নিন</option>{shops.map((s) => <option key={s._id} value={s._id}>{s.name}</option>)}</select></div>
            <div><label>টাকা (৳)</label><input type="number" min="1" required value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} /></div>
            <div><label>মাধ্যম</label><select value={form.method} onChange={(e) => setForm({ ...form, method: e.target.value })}><option value="cash">নগদ</option><option value="bkash">বিকাশ</option><option value="bank">ব্যাংক</option></select></div>
            <div><label>তারিখ</label><input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} /></div>
            <div><label>নোট</label><input value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} /></div>
          </div>
          <br /><button className="btn" type="submit">কালেকশন সেভ করুন</button>
        </form>
      </div>
      <div className="card">
        <h3>আজকের কালেকশন</h3>
        {list.length === 0 ? <p className="muted">আজ কোনো আলাদা কালেকশন হয়নি। (বিতরণের সময় দেওয়া জমা ড্যাশবোর্ডে ধরা হয়।)</p> : (
          <table><thead><tr><th>দোকান</th><th>টাকা</th><th>মাধ্যম</th><th>নোট</th></tr></thead>
          <tbody>{list.map((p) => <tr key={p._id}><td>{p.shop?.name}</td><td>{fmt(p.amount)}</td><td>{p.method}</td><td>{p.note}</td></tr>)}</tbody></table>
        )}
      </div>
    </div>
  );
}
