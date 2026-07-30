import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import MatchCenter from './pages/MatchCenter';
import CreateMatch from './pages/CreateMatch';
import UpdateMatch from './pages/UpdateMatch';
import LocalMatchCenter from './pages/LocalMatchCenter';
import './index.css'; // Make sure global styles are imported

const App: React.FC = () => {
  return (
    <Router>
      <Navbar />
      <main style={{ flex: 1 }}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/match/:id" element={<MatchCenter />} />
          <Route path="/local-match/:id" element={<LocalMatchCenter />} />
          <Route path="/create-match" element={<CreateMatch />} />
          <Route path="/update-match/:id" element={<UpdateMatch />} />
        </Routes>
      </main>
      <footer style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)', borderTop: '1px solid var(--border-color)', marginTop: 'auto' }}>
        <p>&copy; 2024 CricCore. Powered by CricketData API.</p>
      </footer>
    </Router>
  );
};

export default App;
