import { useEffect, useState } from 'react';
import api, { fmt, todayStr } from '../api.js';

export default function Stock() {
  const [cats, setCats] = useState([]);
  const [products, setProducts] = useState([]);
  const [stockIns, setStockIns] = useState([]);
  const [err, setErr] = useState('');
  const [msg, setMsg] = useState('');
  const [catName, setCatName] = useState('');
  const [form, setForm] = useState({ name: '', category: '', buyPrice: '', sellPrice: '', stock: 0, lowStockAt: 10 });
  const [inForm, setInForm] = useState({ product: '', quantity: 200, date: todayStr(), note: '' });
  const [editPrice, setEditPrice] = useState({});

  const load = async () => {
    try {
      const [c, p, s] = await Promise.all([api.get('/categories'), api.get('/products'), api.get('/stock-ins', { params: { limit: 50 } })]);
      setCats(c.data); setProducts(p.data); setStockIns(s.data);
    } catch (e) { setErr(e.message); }
  };
  useEffect(() => { load(); }, []);

  const addCat = async (e) => {
    e.preventDefault(); setErr(''); setMsg('');
    try { await api.post('/categories', { name: catName }); setCatName(''); setMsg('ক্যাটাগরি যোগ হয়েছে'); load(); }
    catch (e2) { setErr(e2.message); }
  };
  const addProduct = async (e) => {
    e.preventDefault(); setErr(''); setMsg('');
    try { await api.post('/products', form); setForm({ name: '', category: '', buyPrice: '', sellPrice: '', stock: 0, lowStockAt: 10 }); setMsg('পণ্য যোগ হয়েছে'); load(); }
    catch (e2) { setErr(e2.message); }
  };
  const stockIn = async (e) => {
    e.preventDefault(); setErr(''); setMsg('');
    try { await api.post('/stock-ins', inForm); setMsg('স্টক এসেছে — ' + inForm.quantity + ' পিস যোগ হয়েছে'); load(); }
    catch (e2) { setErr(e2.message); }
  };
  const adjust = async (id, delta) => {
    setErr('');
    try { await api.post(`/products/${id}/adjust`, { delta }); load(); }
    catch (e2) { setErr(e2.message); }
  };
  const savePrice = async (p) => {
    const v = editPrice[p._id] || {};
    try {
      await api.put(`/products/${p._id}`, {
        buyPrice: v.buyPrice !== undefined && v.buyPrice !== '' ? v.buyPrice : p.buyPrice,
        sellPrice: v.sellPrice !== undefined && v.sellPrice !== '' ? v.sellPrice : p.sellPrice,
      });
      setMsg('দাম আপডেট হয়েছে'); load();
    } catch (e2) { setErr(e2.message); }
  };

  return (
    <div>
      {err && <div className="error">{err}</div>}
      {msg && <div className="success">{msg}</div>}
      <div className="card">
        <h3>ক্যাটাগরি যোগ করুন</h3>
        <form onSubmit={addCat} className="row">
          <div><input value={catName} onChange={(e) => setCatName(e.target.value)} placeholder="যেমন: বিস্কুট, সাবান" /></div>
          <div><button className="btn" type="submit">যোগ করুন</button></div>
        </form>
        <p className="muted">ক্যাটাগরি: {cats.map((c) => c.name).join(', ') || '—'}</p>
      </div>

      <div className="card">
        <h3>নতুন পণ্য যোগ করুন</h3>
        <form onSubmit={addProduct}>
          <div className="row">
            <div><label>পণ্যের নাম</label><input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
            <div><label>ক্যাটাগরি</label><select required value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}><option value="">বেছে নিন</option>{cats.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}</select></div>
            <div><label>কেনা দাম (৳)</label><input type="number" min="0" value={form.buyPrice} onChange={(e) => setForm({ ...form, buyPrice: e.target.value })} /></div>
            <div><label>বেচা দাম (৳)</label><input type="number" min="0" value={form.sellPrice} onChange={(e) => setForm({ ...form, sellPrice: e.target.value })} /></div>
            <div><label>শুরুর স্টক</label><input type="number" min="0" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} /></div>
            <div><label>কম-স্টক সীমা</label><input type="number" min="0" value={form.lowStockAt} onChange={(e) => setForm({ ...form, lowStockAt: e.target.value })} /></div>
          </div>
          <br /><button className="btn" type="submit">পণ্য যোগ করুন</button>
        </form>
      </div>

      <div className="card">
        <h3>কোম্পানি থেকে স্টক আনা (Stock In)</h3>
        <form onSubmit={stockIn} className="row">
          <div><label>পণ্য</label><select required value={inForm.product} onChange={(e) => setInForm({ ...inForm, product: e.target.value })}><option value="">বেছে নিন</option>{products.map((p) => <option key={p._id} value={p._id}>{p.name} — স্টক {p.stock}</option>)}</select></div>
          <div><label>পরিমাণ (পিস)</label><input type="number" min="1" value={inForm.quantity} onChange={(e) => setInForm({ ...inForm, quantity: e.target.value })} /></div>
          <div><label>তারিখ</label><input type="date" value={inForm.date} onChange={(e) => setInForm({ ...inForm, date: e.target.value })} /></div>
          <div><label>নোট</label><input value={inForm.note} onChange={(e) => setInForm({ ...inForm, note: e.target.value })} placeholder="চালান / কোম্পানি" /></div>
          <div><button className="btn" type="submit">স্টক যোগ করুন</button></div>
        </form>
      </div>

      <div className="card">
        <h3>স্টক তালিকা</h3>
        <table><thead><tr><th>পণ্য</th><th>ক্যাটাগরি</th><th>কেনা / বেচা</th><th>স্টক</th><th>দাম বদলান</th><th>স্টক +/-</th></tr></thead>
        <tbody>{products.map((p) => (
          <tr key={p._id}>
            <td>{p.name}</td>
            <td>{p.category?.name || ''}</td>
            <td>{fmt(p.buyPrice)} / {fmt(p.sellPrice)}</td>
            <td>{p.stock <= p.lowStockAt ? <span className="badge red">{p.stock} পিস ⚠️</span> : <span className="badge green">{p.stock} পিস</span>}</td>
            <td>
              <input style={{ width: 70 }} type="number" placeholder={'বেচা ' + p.sellPrice} onChange={(e) => setEditPrice({ ...editPrice, [p._id]: { ...editPrice[p._id], sellPrice: e.target.value } })} />
              {' '}
              <button className="btn small secondary" onClick={() => savePrice(p)}>সেভ</button>
            </td>
            <td>
              <button className="btn small secondary" onClick={() => adjust(p._id, 1)}>+1</button>{' '}
              <button className="btn small secondary" onClick={() => adjust(p._id, -1)}>-1</button>
            </td>
          </tr>
        ))}</tbody></table>
        {products.length === 0 && <p className="muted">এখনো কোনো পণ্য নেই — উপরে পণ্য যোগ করুন, অথবা ড্যাশবোর্ড থেকে ডেমো ডেটা নিন।</p>}
      </div>

      <div className="card">
        <h3>সাম্প্রতিক স্টক ইন</h3>
        {stockIns.length === 0 ? <p className="muted">কোনো রেকর্ড নেই।</p> : (
          <table><thead><tr><th>তারিখ</th><th>পণ্য</th><th>পরিমাণ</th><th>নোট</th></tr></thead>
          <tbody>{stockIns.map((r) => <tr key={r._id}><td>{new Date(r.date).toLocaleDateString('en-CA')}</td><td>{r.product?.name}</td><td>{r.quantity} পিস</td><td>{r.note}</td></tr>)}</tbody></table>
        )}
      </div>
    </div>
  );
}
