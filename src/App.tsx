import { useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import Layout from './components/Layout';
import PanicButton from './components/PanicButton';
import HomePage from './pages/Home';
import BrainDumpPage from './pages/BrainDumpPage';
import WorriesPage from './pages/WorriesPage';
import StatsPage from './pages/StatsPage';
import SettingsPage from './pages/SettingsPage';

export default function App() {
  const [panicActive, setPanicActive] = useState(false);

  return (
    <BrowserRouter>
      <Layout panicActive={panicActive} onPanicToggle={() => setPanicActive((p) => !p)}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/dump" element={<BrainDumpPage />} />
          <Route path="/worries" element={<WorriesPage />} />
          <Route path="/stats" element={<StatsPage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Routes>
      </Layout>

      <AnimatePresence>
        {panicActive && <PanicButton active={panicActive} onToggle={() => setPanicActive(false)} />}
      </AnimatePresence>
    </BrowserRouter>
  );
}
