import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/common/ProtectedRoute';

import Login from './pages/Login';
import Register from './pages/Register';
import ChangePassword from './pages/ChangePassword';

import AdminDashboard from './pages/admin/AdminDashboard';
import AdminUsers from './pages/admin/AdminUsers';
import AdminStores from './pages/admin/AdminStores';

import UserStores from './pages/user/UserStores';

import OwnerDashboard from './pages/owner/OwnerDashboard';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Admin */}
          <Route path="/admin/dashboard" element={
            <ProtectedRoute roles={['admin']}><AdminDashboard /></ProtectedRoute>
          } />
          <Route path="/admin/users" element={
            <ProtectedRoute roles={['admin']}><AdminUsers /></ProtectedRoute>
          } />
          <Route path="/admin/stores" element={
            <ProtectedRoute roles={['admin']}><AdminStores /></ProtectedRoute>
          } />

          {/* Normal User */}
          <Route path="/user/stores" element={
            <ProtectedRoute roles={['user']}><UserStores /></ProtectedRoute>
          } />
          <Route path="/user/password" element={
            <ProtectedRoute roles={['user']}><ChangePassword /></ProtectedRoute>
          } />

          {/* Store Owner */}
          <Route path="/owner/dashboard" element={
            <ProtectedRoute roles={['store_owner']}><OwnerDashboard /></ProtectedRoute>
          } />
          <Route path="/owner/password" element={
            <ProtectedRoute roles={['store_owner']}><ChangePassword /></ProtectedRoute>
          } />

          {/* Default */}
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
