/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { AuthProvider, useAuth } from './lib/AuthContext';
import { AuthScreen } from './components/Auth';
import { Layout } from './components/Layout';
import { Menu } from './components/Menu';
import { Orders } from './components/Orders';
import { Inventory } from './components/Inventory';

import { Users } from './components/Users';

function AppContent() {
  const { user, loading, isAdmin } = useAuth();
  const [activeTab, setActiveTab] = useState('menu');

  if (loading) {
    return (
      <div className="min-h-screen bg-orange-600 flex flex-col items-center justify-center gap-4">
        <div className="bg-white p-6 rounded-full shadow-2xl animate-bounce">
          <span className="text-6xl">🌮</span>
        </div>
        <div className="w-12 h-12 border-4 border-white border-t-transparent rounded-full animate-spin" />
        <p className="text-white font-black uppercase tracking-widest text-sm">Calentando el comal...</p>
      </div>
    );
  }

  if (!user) {
    return <AuthScreen />;
  }

  return (
    <Layout activeTab={activeTab} setActiveTab={setActiveTab}>
      {activeTab === 'menu' && <Menu />}
      {activeTab === 'orders' && <Orders />}
      {activeTab === 'inventory' && isAdmin && <Inventory />}
      {activeTab === 'users' && isAdmin && <Users />}
    </Layout>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
