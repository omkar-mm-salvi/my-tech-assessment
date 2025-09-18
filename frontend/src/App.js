import React from 'react';
import { BrowserRouter as Router, Route, Routes, Link } from 'react-router-dom';
import MappingPage from './components/MappingPage';
import ExecutivePage from './components/ExecutivePage';
import './App.css';

function App() {
  return (
    <Router>
      <div>
        <nav className="main-nav">
          <Link to="/">Mapping Page (Admin)</Link>
          <Link to="/executive">Executive Page (Viewer)</Link>
        </nav>
        <Routes>
          <Route path="/" element={<MappingPage />} />
          <Route path="/executive" element={<ExecutivePage />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;