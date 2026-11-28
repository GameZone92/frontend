import { useEffect, useState } from 'react';
import { Route, Routes, useLocation } from 'react-router';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import ChatPanel from './components/ChatPanel';
import Footer from './components/Footer';
import { Ico } from './components/Art';
import Home from './pages/Home';
import Games from './pages/Games';
import GamePage from './pages/GamePage';
import Fairness from './pages/Fairness';
import Licensing from './pages/Licensing';
import Auth from './pages/Auth';
import NotFound from './pages/NotFound';

function useScrollOnNavigate() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const el = document.getElementById(hash.slice(1));
      if (el) {
        el.scrollIntoView();
        return;
      }
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);
}

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const location = useLocation();

  useScrollOnNavigate();
  useEffect(() => setMenuOpen(false), [location.pathname, location.search, location.hash]);

  return (
    <div className="app">
      <Navbar onMenu={() => setMenuOpen(true)} onChat={() => setChatOpen((o) => !o)} />
      <div className="shell">
        <Sidebar open={menuOpen} onClose={() => setMenuOpen(false)} />
        <div className="shell__main">
          <main>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/games" element={<Games />} />
              <Route path="/games/:slug" element={<GamePage />} />
              <Route path="/fairness" element={<Fairness />} />
              <Route path="/licensing" element={<Licensing />} />
              <Route path="/signin" element={<Auth mode="signin" />} />
              <Route path="/signup" element={<Auth mode="signup" />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </div>
      <ChatPanel open={chatOpen} onClose={() => setChatOpen(false)} />
      {!chatOpen && (
        <button className="chat-fab" onClick={() => setChatOpen(true)} aria-label="Open chat">
          <Ico name="chat" size={24} />
        </button>
      )}
    </div>
  );
}
