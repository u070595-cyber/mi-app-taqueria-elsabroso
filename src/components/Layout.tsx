import React from 'react';
import { useAuth } from '../lib/AuthContext';
import { User, Menu as MenuIcon, ShoppingBag, ClipboardList, LogOut, Package } from 'lucide-react';
import { auth } from '../lib/firebase';
import { cn } from '../lib/utils';
import { motion } from 'motion/react';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export const Layout: React.FC<LayoutProps> = ({ children, activeTab, setActiveTab }) => {
  const { profile, isAdmin } = useAuth();

  const navItems = [
    { id: 'menu', label: 'Menú Digital', icon: MenuIcon },
    { id: 'orders', label: 'Pedidos en Vivo', icon: ClipboardList },
  ];

  if (isAdmin) {
    navItems.push({ id: 'inventory', label: 'Inventario', icon: Package });
    navItems.push({ id: 'users', label: 'Usuarios', icon: User });
  }

  return (
    <div className="min-h-screen bg-orange-50 font-sans flex overflow-hidden">
      {/* Sidebar Navigation - Desktop */}
      <nav className="hidden lg:flex w-72 bg-orange-600 h-screen flex-col p-8 text-white shadow-2xl shrink-0">
        <div className="flex items-center gap-3 mb-16 px-2">
          <div className="bg-white p-2 rounded-2xl text-orange-600 shadow-xl shadow-orange-900/20">
            <span className="text-3xl">🌮</span>
          </div>
          <h1 className="text-2xl font-black italic tracking-tighter uppercase leading-tight">Taco Master</h1>
        </div>
        
        <ul className="space-y-3 flex-grow">
          {navItems.map((item) => (
            <li 
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={cn(
                "p-4 rounded-2xl flex items-center gap-4 cursor-pointer transition-all font-bold group",
                activeTab === item.id 
                  ? "bg-orange-700/60 border-l-4 border-white translate-x-2" 
                  : "hover:bg-orange-500/50 hover:translate-x-1"
              )}
            >
              <item.icon size={22} className={cn(activeTab === item.id ? "text-white" : "text-orange-200 group-hover:text-white")} />
              <span className="tracking-tight">{item.label}</span>
            </li>
          ))}
        </ul>

        {profile && (
          <div className="mt-auto bg-orange-700/80 p-5 rounded-[2rem] border border-orange-500/30 flex items-center gap-4">
            <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center text-orange-600 font-black">
              {profile.name.charAt(0)}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[10px] opacity-70 uppercase font-black tracking-widest leading-none mb-1">Sesión Iniciada</p>
              <p className="font-bold truncate text-sm">{profile.name}</p>
            </div>
            <button 
              onClick={() => auth.signOut()}
              className="p-2 hover:bg-white/20 rounded-full transition-colors shrink-0"
            >
              <LogOut size={18} />
            </button>
          </div>
        )}
      </nav>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden">
        {/* Mobile Header */}
        <header className="lg:hidden bg-orange-600 text-white p-6 shadow-lg flex justify-between items-center sticky top-0 z-50">
          <div className="flex items-center gap-3">
            <div className="bg-white p-1.5 rounded-xl text-orange-600">
              <span className="text-xl">🌮</span>
            </div>
            <h1 className="text-xl font-black italic tracking-tighter uppercase">Taco Master</h1>
          </div>
          <button 
            onClick={() => auth.signOut()}
            className="p-2 hover:bg-white/20 rounded-full transition-colors"
          >
            <LogOut size={20} />
          </button>
        </header>

        {/* Header Stats / Welcome - Desktop only or combined */}
        <div className="p-6 md:p-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="space-y-1">
            <h2 className="text-4xl font-black text-orange-900 tracking-tighter uppercase italic">
              {navItems.find(n => n.id === activeTab)?.label || 'Panel de Control'}
            </h2>
            <p className="text-orange-700 font-medium italic">¡La mejor taquería de la ciudad!</p>
          </div>
          <div className="flex gap-4 w-full md:w-auto">
            <div className="flex-1 md:flex-none bg-white px-8 py-4 rounded-[2rem] shadow-sm border border-orange-100 flex flex-col items-center justify-center">
              <span className="text-orange-600 font-black text-2xl tracking-tighter leading-none">42</span>
              <span className="text-[9px] uppercase font-black text-gray-400 tracking-widest mt-1">Tacos Hoy</span>
            </div>
            <div className="flex-1 md:flex-none bg-white px-8 py-4 rounded-[2rem] shadow-sm border border-orange-100 flex flex-col items-center justify-center">
              <span className="text-red-600 font-black text-2xl tracking-tighter leading-none">3</span>
              <span className="text-[9px] uppercase font-black text-gray-400 tracking-widest mt-1">Stock Bajo</span>
            </div>
          </div>
        </div>

        <main className="flex-1 overflow-y-auto px-6 pb-24 lg:pb-10 md:px-10">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
          >
            {children}
          </motion.div>
        </main>
      </div>

      {/* Bottom Navigation - Mobile only */}
      <nav className="lg:hidden bg-white/90 backdrop-blur-xl border-t border-orange-100 py-3 px-6 flex justify-around items-center absolute bottom-0 left-0 right-0 z-50">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={cn(
              "flex flex-col items-center gap-1 p-2 transition-all rounded-2xl min-w-[72px]",
              activeTab === item.id 
                ? "text-orange-600 bg-orange-50" 
                : "text-gray-400 hover:text-orange-400"
            )}
          >
            <item.icon size={22} className={activeTab === item.id ? "animate-pulse" : ""} />
            <span className="text-[9px] font-black uppercase tracking-widest">{item.label.split(' ')[0]}</span>
          </button>
        ))}
      </nav>
    </div>
  );
};
