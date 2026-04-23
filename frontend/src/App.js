import React, { useState } from 'react';
import { AuthProvider, useAuth } from './AuthContext';
import Login from './components/Login';
import UploadZone from './components/UploadZone';
import Dashboard from './components/Dashboard';
import './App.css';

function AppContent() {
  const { user, logout } = useAuth();
  const [sessionData, setSessionData] = useState(null);
  const [loggedIn, setLoggedIn] = useState(false);

  if (!user && !loggedIn) {
    return <Login onSuccess={() => setLoggedIn(true)} />;
  }

  return (
    <div className="app">
      <header className="app-header">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1>⚡ AutoEDA Studio</h1>
            <p>Upload your CSV — AI will analyze and clean it for you</p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <span style={{ color: '#f59e0b', fontSize: '0.9rem' }}>👋 Hey, {user?.name}</span>
            <button onClick={() => { logout(); setLoggedIn(false); setSessionData(null); }} style={{
              background: 'transparent', border: '1px solid #2a2d3e',
              color: '#888', padding: '8px 16px', borderRadius: '8px',
              cursor: 'pointer', fontSize: '0.85rem'
            }}>
              Logout
            </button>
          </div>
        </div>
      </header>
      <main className="app-main">
        {!sessionData ? (
          <UploadZone onUploadSuccess={setSessionData} />
        ) : (
          <Dashboard sessionData={sessionData} />
        )}
      </main>
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;