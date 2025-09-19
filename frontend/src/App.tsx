import React, { useState } from 'react';
import FileUpload from './FileUpload';
import FileList from './FileList';
import Login from './Login';
import Register from './Register';
import { useAuth } from './AuthContext';
import './App.css';

function App() {
  const { isAuthenticated, logout } = useAuth();
  const [showRegister, setShowRegister] = useState<boolean>(false);

  return (
    <div className="App">
      <h1>Distributed File Storage & Retrieval System</h1>
      {isAuthenticated ? (
        <>
          <button onClick={logout}>Logout</button>
          <FileUpload />
          <FileList />
        </>
      ) : (
        <>
          {showRegister ? <Register /> : <Login />}
          <button onClick={() => setShowRegister(!showRegister)}>
            {showRegister ? 'Already have an account? Login' : `Don't have an account? Register`}
            </button>
        </>
      )}
    </div>
  );
}

export default App;
