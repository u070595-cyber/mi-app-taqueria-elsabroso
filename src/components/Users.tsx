import React, { useState, useEffect } from 'react';
import { db } from '../lib/firebase';
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';
import { UserProfile } from '../types';
import { Shield, Mail, User as UserIcon, Lock, Search, Filter } from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';

export const Users: React.FC = () => {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const q = query(collection(db, 'users'), orderBy('name', 'asc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setUsers(snapshot.docs.map(doc => ({ ...doc.data() } as UserProfile)));
    });
    return unsubscribe;
  }, []);

  const filteredUsers = users.filter(u => 
    u.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    u.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-3xl font-black text-orange-900 uppercase italic tracking-tighter">Gestión de Usuarios</h2>
          <p className="text-orange-700 font-medium">Control de accesos y roles del sistema</p>
        </div>
        <div className="relative w-full md:w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-orange-300" size={18} />
          <input
            type="text"
            placeholder="Buscar por nombre, usuario..."
            className="w-full bg-white border border-orange-100 rounded-xl py-2 pl-10 pr-4 outline-none focus:ring-2 focus:ring-orange-500 shadow-sm"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </header>

      <section className="bg-white rounded-3xl shadow-xl border border-orange-100 overflow-hidden flex flex-col">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-orange-50 text-[11px] uppercase text-orange-600 font-black tracking-widest border-b border-orange-100">
              <tr>
                <th className="px-8 py-4">ID</th>
                <th className="px-6 py-4">Usuario</th>
                <th className="px-6 py-4">Correo Electrónico</th>
                <th className="px-6 py-4 text-center">Tipo de Usuario</th>
              </tr>
            </thead>
            <tbody className="text-sm text-gray-700 divide-y divide-orange-50">
              {filteredUsers.map((user) => (
                <motion.tr 
                  layout
                  key={user.uid} 
                  className="hover:bg-orange-50/30 transition-colors"
                >
                  <td className="px-8 py-4 font-mono text-xs text-orange-600 font-bold">
                    #{user.uid.slice(-4)}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center text-orange-600 font-bold uppercase">
                        {user.name.charAt(0)}
                      </div>
                      <div>
                        <p className="font-bold text-gray-900">{user.name}</p>
                        <p className="text-xs text-gray-400 font-medium italic">@{user.username}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2 text-gray-500">
                      <Mail size={14} className="text-orange-300" />
                      {user.email}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <span className={cn(
                      "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-tighter",
                      user.role === 'admin' 
                        ? "bg-purple-100 text-purple-700 border border-purple-200" 
                        : "bg-blue-100 text-blue-700 border border-blue-200"
                    )}>
                      <Shield size={10} />
                      {user.role === 'admin' ? 'Administrador' : 'Usuario'}
                    </span>
                  </td>
                </motion.tr>
              ))}
              {filteredUsers.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-8 py-12 text-center text-gray-400 italic font-medium">
                    No se encontraron usuarios que coincidan con la búsqueda.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
