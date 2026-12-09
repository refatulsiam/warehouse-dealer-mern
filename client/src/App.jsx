import { useState } from 'react';
import Dashboard from './pages/Dashboard.jsx';
import Stock from './pages/Stock.jsx';
import Distribution from './pages/Distribution.jsx';
import Shops from './pages/Shops.jsx';
import Collection from './pages/Collection.jsx';
import Report from './pages/Report.jsx';

const TABS = [
  { id: 'dashboard', label: 'ড্যাশবোর্ড', el: <Dashboard /> },
  { id: 'stock', label: 'স্টক', el: <Stock /> },
  { id: 'distribution', label: 'বিতরণ', el: <Distribution /> },
  { id: 'shops', label: 'দোকান', el: <Shops /> },
  { id: 'collection', label: 'কালেকশন', el: <Collection /> },
  { id: 'report', label: 'রিপোর্ট', el: <Report /> },
];

export default function App() {
  const [tab, setTab] = useState('dashboard');
  const active = TABS.find((t) => t.id === tab);
  return (
    <div>
      <header className="header">
        <h1>ওয়ারহাউজ ডিলার ম্যানেজমেন্ট</h1>
        <p>দৈনিক স্টক • দোকানে বিতরণ • টাকা কালেকশন • বাকির হিসাব</p>
      </header>
      <div className="container">
        <div className="tabs">
          {TABS.map((t) => <button key={t.id} className={tab === t.id ? 'active' : ''} onClick={() => setTab(t.id)}>{t.label}</button>)}
        </div>
        {active.el}
      </div>
    </div>
  );
}
