import { useEffect, useState } from 'react';
import api, { fmt } from '../api.js';

export default function Shops() {
  const [shops, setShops] = useState([]);
  const [ledger, setLedger] = useState(null);
  const [err, setErr] = useState('');
  const [msg, setMsg] = useState('');
  const [form, setForm] = useState({ name: '', owner: '', phone: '', address: '' });

  const load = async () => {
    try { const r = await api.get('/shops'); setShops(r.data); }
    catch (e) { setErr(e.message); }
  };
  useEffect(() => { load(); }, []);

  const add = async (e) => {
    e.preventDefault(); setErr(''); setMsg('');
    try { await api.post('/shops', form); setForm({ name: '', owner: '', phone: '', address: '' }); setMsg('দোকান যোগ হয়েছে'); load(); }
    catch (e2) { setErr(e2.message); }
  };
  const openLedger = async (id) => {
    try { const r = await api.get(`/shops/${id}/ledger`); setLedger(r.data); }
    catch (e) { setErr(e.message); }
  };

  return (
    <div>
      {err && <div className="error">{err}</div>}
      {msg && <div className="success">{msg}</div>}
      <div className="card">
        <h3>নতুন দোকান যোগ করুন</h3>
        <form onSubmit={add} className="row">
          <div><label>দোকানের নাম</label><input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
          <div><label>মালিক</label><input value={form.owner} onChange={(e) => setForm({ ...form, owner: e.target.value })} /></div>
          <div><label>ফোন</label><input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
          <div><label>ঠিকানা / বাজার</label><input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} /></div>
          <div><button className="btn" type="submit">যোগ করুন</button></div>
        </form>
      </div>
      <div className="card">
        <h3>দোকান তালিকা</h3>
        <table><thead><tr><th>দোকান</th><th>মালিক</th><th>ফোন</th><th></th></tr></thead>
        <tbody>{shops.map((s) => <tr key={s._id}><td>{s.name}<br /><span className="muted">{s.address}</span></td><td>{s.owner}</td><td>{s.phone}</td><td><button className="btn small" onClick={() => openLedger(s._id)}>খাতা দেখুন</button></td></tr>)}</tbody></table>
        {shops.length === 0 && <p className="muted">এখনো কোনো দোকান নেই।</p>}
      </div>
      {ledger && (
        <div className="card">
          <h3>খাতা — {ledger.shop.name}</h3>
          <div className="grid">
            <div className="stat"><small>মোট ব্যবসা</small><b>{fmt(ledger.totalBusiness)}</b></div>
            <div className="stat ok"><small>মোট জমা</small><b>{fmt(ledger.totalPaid)}</b></div>
            <div className="stat due"><small>বাকি</small><b>{fmt(ledger.due)}</b></div>
          </div>
          <h4>বিতরণের ইতিহাস</h4>
          {ledger.distributions.map((d) => <p key={d._id}>{new Date(d.date).toLocaleDateString('en-CA')} — {d.items.map((i) => `${i.product?.name} × ${i.quantity}`).join(', ')} — মোট {fmt(d.total)}, জমা {fmt(d.paidAmount)}, বাকি {fmt(d.due)}</p>)}
          <h4>পরে কালেকশন</h4>
          {ledger.payments.length === 0 ? <p className="muted">কোনো আলাদা কালেকশন নেই।</p> : ledger.payments.map((p) => <p key={p._id}>{new Date(p.date).toLocaleDateString('en-CA')} — {fmt(p.amount)} ({p.method}) {p.note}</p>)}
        </div>
      )}
    </div>
  );
}
