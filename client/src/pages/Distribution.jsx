import { useEffect, useState } from 'react';
import api, { fmt, todayStr } from '../api.js';

export default function Distribution() {
  const [shops, setShops] = useState([]);
  const [products, setProducts] = useState([]);
  const [list, setList] = useState([]);
  const [err, setErr] = useState('');
  const [msg, setMsg] = useState('');
  const [shop, setShop] = useState('');
  const [date, setDate] = useState(todayStr());
  const [paid, setPaid] = useState('');
  const [note, setNote] = useState('');
  const [items, setItems] = useState([{ product: '', quantity: 20, price: '' }]);

  const load = async () => {
    try {
      const [s, p, d] = await Promise.all([api.get('/shops'), api.get('/products'), api.get('/distributions', { params: { date: todayStr() } })]);
      setShops(s.data); setProducts(p.data); setList(d.data);
    } catch (e) { setErr(e.message); }
  };
  useEffect(() => { load(); }, []);

  const total = items.reduce((sum, it) => {
    const p = products.find((x) => x._id === it.product);
    const price = it.price !== '' ? Number(it.price) : (p ? p.sellPrice : 0);
    return sum + (Number(it.quantity) || 0) * (price || 0);
  }, 0);
  const due = total - (Number(paid) || 0);

  const submit = async (e) => {
    e.preventDefault(); setErr(''); setMsg('');
    try {
      const payload = {
        shop, date,
        items: items.map((it) => {
          const p = products.find((x) => x._id === it.product);
          return { product: it.product, quantity: Number(it.quantity), price: it.price !== '' ? Number(it.price) : p.sellPrice };
        }),
        paidAmount: Number(paid) || 0, note,
      };
      const r = await api.post('/distributions', payload);
      setMsg(`বিতরণ হয়েছে — মোট ${fmt(r.data.total)}, বাকি ${fmt(r.data.due)}`);
      setItems([{ product: '', quantity: 20, price: '' }]); setPaid(''); setNote('');
      load();
    } catch (e2) { setErr(e2.message); }
  };

  return (
    <div>
      {err && <div className="error">{err}</div>}
      {msg && <div className="success">{msg}</div>}
      <div className="card">
        <h3>দোকানে মাল দেওয়া (বিতরণ / বিক্রি)</h3>
        <form onSubmit={submit}>
          <div className="row">
            <div><label>দোকান</label><select required value={shop} onChange={(e) => setShop(e.target.value)}><option value="">বেছে নিন</option>{shops.map((s) => <option key={s._id} value={s._id}>{s.name}</option>)}</select></div>
            <div><label>তারিখ</label><input type="date" value={date} onChange={(e) => setDate(e.target.value)} /></div>
          </div>
          <br />
          {items.map((it, i) => (
            <div className="row" key={i} style={{ marginBottom: 8 }}>
              <div><label>পণ্য</label><select required value={it.product} onChange={(e) => { const v = [...items]; v[i].product = e.target.value; setItems(v); }}><option value="">বেছে নিন</option>{products.map((p) => <option key={p._id} value={p._id}>{p.name} — স্টক {p.stock}, {fmt(p.sellPrice)}</option>)}</select></div>
              <div><label>পরিমাণ (পিস)</label><input type="number" min="1" value={it.quantity} onChange={(e) => { const v = [...items]; v[i].quantity = e.target.value; setItems(v); }} /></div>
              <div><label>দাম / পিস (খালি রাখলে বেচা দাম)</label><input type="number" min="0" value={it.price} onChange={(e) => { const v = [...items]; v[i].price = e.target.value; setItems(v); }} /></div>
              <div><button type="button" className="btn small danger" onClick={() => setItems(items.filter((_, j) => j !== i))}>মুছুন</button></div>
            </div>
          ))}
          <button type="button" className="btn secondary" onClick={() => setItems([...items, { product: '', quantity: 20, price: '' }])}>+ আরেকটি পণ্য যোগ করুন</button>
          <br /><br />
          <div className="row">
            <div><label>জমা টাকা (৳)</label><input type="number" min="0" value={paid} onChange={(e) => setPaid(e.target.value)} placeholder="0" /></div>
            <div><label>নোট</label><input value={note} onChange={(e) => setNote(e.target.value)} /></div>
          </div>
          <p><b>মোট: {fmt(total)}</b> &nbsp;|&nbsp; জমা: {fmt(Number(paid) || 0)} &nbsp;|&nbsp; <b>বাকি: {fmt(due)}</b></p>
          <button className="btn" type="submit">বিতরণ সেভ করুন</button>
        </form>
      </div>
      <div className="card">
        <h3>আজকের বিতরণ</h3>
        {list.length === 0 ? <p className="muted">আজ কোনো বিতরণ হয়নি।</p> : (
          <table><thead><tr><th>দোকান</th><th>আইটেম</th><th>মোট</th><th>জমা</th><th>বাকি</th></tr></thead>
          <tbody>{list.map((d) => <tr key={d._id}><td>{d.shop?.name}</td><td>{d.items.map((i) => `${i.product?.name} × ${i.quantity}`).join(', ')}</td><td>{fmt(d.total)}</td><td>{fmt(d.paidAmount)}</td><td>{fmt(d.due)}</td></tr>)}</tbody></table>
        )}
      </div>
    </div>
  );
}
