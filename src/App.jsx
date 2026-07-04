import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import DisplayScreen from './Components/DisplayScreen';
import AdminAuction from './Components/Admin/AdminAuction';
import BiddingConsole from './Components/Admin/BiddingConsole'; // Imported New Console
import TeamPortal from './Components/TeamPortal/TeamPortal';
import ProjectorPortal from './Components/ProjectorPortal/Projector'; 

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/display" element={<DisplayScreen />} />
        <Route path="/admin" element={<AdminAuction />} />
        <Route path="/bidding-console" element={<BiddingConsole />} /> {/* Registered New Console */}
        <Route path="/team-portal" element={<TeamPortal />} />
        <Route path="/projector" element={<ProjectorPortal />} />
        
        {/* Default route */}
        <Route path="*" element={
          <div style={{ padding: '60px', color: '#fff', background: '#0f172a', minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontFamily: 'sans-serif' }}>
            <h1>IPL Auction Portal</h1>
            <div style={{ display: 'flex', gap: '20px', marginTop: '30px', flexWrap: 'wrap', justifyContent: 'center' }}>
              <Link to="/admin" style={btnStyle}>Open Admin Panel</Link>
              <Link to="/bidding-console" style={{ ...btnStyle, backgroundColor: '#f59e0b', borderColor: '#d97706' }}>Open Operator Console</Link>
              <Link to="/display" style={{ ...btnStyle, backgroundColor: '#38bdf8', color: '#000' }}>Open Stream Display</Link>
              <Link to="/team-portal" style={{ ...btnStyle, backgroundColor: '#10b981' }}>Open Team Owner Portal</Link>
            </div>
          </div>
        } />
      </Routes>
    </Router>
  );
}

const btnStyle = {
  padding: '15px 30px',
  textDecoration: 'none',
  color: '#fff',
  background: '#1e293b',
  borderRadius: '8px',
  fontWeight: 'bold',
  border: '2px solid #334155',
  transition: 'transform 0.1s ease'
};

export default App;