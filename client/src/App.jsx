import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/Layout/ProtectedRoute';
import Navbar from './components/Layout/Navbar';
import Login from './components/Auth/Login';
import Register from './components/Auth/Register';
import Dashboard from './components/Dashboard/Dashboard';
import QuestCreate from './components/Quests/QuestCreate';
import QuestList from './components/Quests/QuestList';
import QuestActive from './components/Quests/QuestActive';
import ReflectionPrompt from './components/Reflections/ReflectionPrompt';
import './App.css';

// App component that sets up routing and authentication context
function App() {
  return (
    <AuthProvider>
      <Router>
        {/* Navbar is outside Routes so it appears on every page */}
        <Navbar />
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/quests/create" element={<ProtectedRoute><QuestCreate /></ProtectedRoute>} />
          <Route path="/quests/:id/reflect" element={<ProtectedRoute><ReflectionPrompt /></ProtectedRoute>} />
          <Route path="/quests/:id" element={<ProtectedRoute><QuestActive /></ProtectedRoute>} />
          <Route path="/quests" element={<ProtectedRoute><QuestList /></ProtectedRoute>} />
          <Route path="/" element={<Navigate to="/login" />} />
          <Route path="*" element={<Navigate to="/login" />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;