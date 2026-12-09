import { useEffect, useState } from 'react';
import api, { fmt } from '../api.js';

export default function Report() {
  const [days, setDays] = useState(7);
  const [rows, setRows] = useState([]);
  const [err, setErr] = useState('');
  useEffect(() => {
    api.get('/reports/daily', { params: { days } }).then((r) => setRows(r.data)).catch((e) => setErr(e.message));
  }, [days]);
  const total = rows.reduce((a, r) => ({ sales: a.sales + r.sales, collected: a.collected + r.collected, newDue: a.newDue + r.newDue, stockInQty: a.stockInQty + r.stockInQty, distributedQty: a.distributedQty + r.distributedQty }), { sales: 0, collected: 0, newDue: 0, stockInQty: 0, distributedQty: 0 });
  return (
    <div>
      {err && <div className="error">{err}</div>}
      <div className="card">
        <div className="row">
          <div><label>সময়কাল</label><select value={days} onChange={(e) => setDays(Number(e.target.value))}><option value={7}>শেষ ৭ দিন</option><option value={14}>শেষ ১৪ দিন</option><option value={30}>শেষ ৩০ দিন</option></select></div>
        </div>
      </div>
      <div className="grid">
        <div className="stat"><small>মোট বিক্রি</small><b>{fmt(total.sales)}</b></div>
        <div className="stat ok"><small>মোট কালেকশন</small><b>{fmt(total.collected)}</b></div>
        <div className="stat due"><small>মোট নতুন বাকি</small><b>{fmt(total.newDue)}</b></div>
        <div className="stat"><small>স্টক ইন / বিতরণ</small><b>{total.stockInQty} / {total.distributedQty} পিস</b></div>
      </div>
      <div className="card">
        <h3>দৈনিক সারসংক্ষেপ</h3>
        <table><thead><tr><th>তারিখ</th><th>বিক্রি</th><th>কালেকশন</th><th>নতুন বাকি</th><th>স্টক ইন</th><th>বিতরণ</th></tr></thead>
        <tbody>{rows.map((r) => <tr key={r.date}><td>{r.date}</td><td>{fmt(r.sales)}</td><td>{fmt(r.collected)}</td><td>{fmt(r.newDue)}</td><td>{r.stockInQty} পিস</td><td>{r.distributedQty} পিস</td></tr>)}</tbody></table>
        {rows.length === 0 && <p className="muted">কোনো ডেটা নেই।</p>}
      </div>
    </div>
  );
}
