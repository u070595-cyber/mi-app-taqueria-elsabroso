import React, { useState, useEffect } from 'react';
import { db } from '../lib/firebase';
import { collection, onSnapshot, query, where, orderBy, updateDoc, doc } from 'firebase/firestore';
import { Order, OrderStatus } from '../types';
import { useAuth } from '../lib/AuthContext';
import { Clock, CheckCircle2, ChefHat, Truck, XCircle, ChevronRight, User as UserIcon, Calendar } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';

export const Orders: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const { user, isAdmin } = useAuth();

  useEffect(() => {
    if (!user) return;

    let q = query(collection(db, 'orders'), orderBy('createdAt', 'desc'));
    if (!isAdmin) {
      q = query(collection(db, 'orders'), where('customerId', '==', user.uid), orderBy('createdAt', 'desc'));
    }

    const unsubscribe = onSnapshot(q, (snapshot) => {
      setOrders(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Order)));
    });
    return unsubscribe;
  }, [user, isAdmin]);

  const updateStatus = async (orderId: string, newStatus: OrderStatus) => {
    try {
      await updateDoc(doc(db, 'orders', orderId), { status: newStatus });
    } catch (err) {
      console.error(err);
    }
  };

  const statusConfig = {
    pending: { label: 'Pendiente', icon: Clock, color: 'text-amber-500', bg: 'bg-amber-50', border: 'border-amber-200' },
    preparing: { label: 'Preparando', icon: ChefHat, color: 'text-blue-500', bg: 'bg-blue-50', border: 'border-blue-200' },
    ready: { label: 'Listo', icon: CheckCircle2, color: 'text-green-500', bg: 'bg-green-50', border: 'border-green-200' },
    delivered: { label: 'Entregado', icon: Truck, color: 'text-gray-500', bg: 'bg-gray-50', border: 'border-gray-200' },
    cancelled: { label: 'Cancelado', icon: XCircle, color: 'text-red-500', bg: 'bg-red-50', border: 'border-red-200' },
  };

  const formatDate = (timestamp: any) => {
    if (!timestamp) return 'Recién hecho';
    const date = timestamp.toDate();
    return date.toLocaleString('es-MX', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: 'short' });
  };

  return (
    <div className="space-y-12">
      <div className="grid grid-cols-1 gap-8">
        {orders.length === 0 ? (
          <div className="bg-white rounded-[3rem] p-20 text-center shadow-2xl border border-orange-100">
            <div className="text-8xl mb-8 animate-bounce">🏜️</div>
            <h3 className="text-3xl font-black mb-4 uppercase italic tracking-tighter text-orange-950">Sin pedidos activos</h3>
            <p className="text-orange-400 font-bold italic uppercase tracking-widest text-xs">¡Es hora de empezar la jornada!</p>
          </div>
        ) : (
          orders.map((order) => {
            const config = statusConfig[order.status];
            return (
              <motion.div
                layout
                key={order.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-white rounded-[3rem] overflow-hidden shadow-xl border border-orange-100 flex flex-col lg:flex-row group transition-all hover:shadow-2xl"
              >
                {/* Status Bar */}
                <div className={cn("lg:w-4 w-full", config.bg.replace('bg-', 'bg-').replace('50', '600'))} />
                
                <div className="flex-1 p-10 grid grid-cols-1 lg:grid-cols-4 gap-12">
                  {/* Order Info */}
                  <div className="lg:col-span-1 space-y-6">
                    <div>
                      <span className="bg-orange-600 text-white px-4 py-1.5 rounded-xl text-sm font-black italic tracking-tighter uppercase shadow-lg shadow-orange-200">
                        #{order.id.slice(-4)}
                      </span>
                    </div>
                    
                    <div className="space-y-4 pt-2">
                       <div className="flex items-center gap-3 text-sm font-bold text-orange-400 italic">
                        <Calendar size={16} strokeWidth={2.5} />
                        {formatDate(order.createdAt)}
                      </div>
                      {isAdmin && (
                        <div className="flex items-center gap-3 text-lg font-black text-orange-950 uppercase italic tracking-tighter">
                          <UserIcon size={18} className="text-orange-600" strokeWidth={3} />
                        {order.customerName}
                        </div>
                      )}
                      <div className={cn(
                        "inline-flex items-center gap-3 px-6 py-2.5 rounded-2xl border-2 text-[10px] font-black uppercase tracking-[0.15em] shadow-sm",
                        config.bg, config.color, config.border
                      )}>
                        <config.icon size={20} strokeWidth={3} />
                        {config.label}
                      </div>
                    </div>
                  </div>

                  {/* Items List */}
                  <div className="lg:col-span-2 space-y-4">
                    <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-orange-300 ml-1">Pedido Detallado</h4>
                    <div className="bg-orange-50/50 rounded-[2rem] p-6 border border-orange-100 space-y-4">
                      {order.items.map((item, idx) => (
                        <div key={idx} className="flex justify-between items-center group/item">
                          <div className="flex items-center gap-4">
                            <span className="w-10 h-10 flex items-center justify-center bg-white rounded-2xl shadow-md font-black text-lg text-orange-600 group-hover/item:scale-110 transition-transform">
                              {item.quantity}
                            </span>
                            <span className="font-black text-orange-950 uppercase tracking-tight text-lg">{item.name}</span>
                          </div>
                          <span className="text-sm font-black text-orange-300 italic tracking-tighter">${item.price * item.quantity}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Actions / Total */}
                  <div className="lg:col-span-1 flex flex-col justify-between items-end gap-10 lg:border-l lg:border-orange-50 lg:pl-12">
                    <div className="text-right">
                      <span className="text-[10px] font-black uppercase tracking-[0.3em] text-orange-300">Total</span>
                      <div className="text-5xl font-black text-orange-600 italic tracking-tighter leading-none mt-2">${order.total}</div>
                    </div>

                    {isAdmin && (
                      <div className="w-full space-y-3">
                        {order.status === 'pending' && (
                          <button 
                            onClick={() => updateStatus(order.id, 'preparing')}
                            className="w-full bg-orange-600 text-white font-black py-4 rounded-2xl shadow-xl shadow-orange-100 hover:bg-orange-700 transition-all text-xs uppercase tracking-widest italic"
                          >
                            Empezar a Cocinar
                          </button>
                        )}
                        {order.status === 'preparing' && (
                          <button 
                            onClick={() => updateStatus(order.id, 'ready')}
                            className="w-full bg-green-600 text-white font-black py-4 rounded-2xl shadow-xl shadow-green-100 hover:bg-green-700 transition-all text-xs uppercase tracking-widest italic"
                          >
                            ¡Tacos Listos!
                          </button>
                        )}
                        {order.status === 'ready' && (
                          <button 
                            onClick={() => updateStatus(order.id, 'delivered')}
                            className="w-full bg-orange-950 text-white font-black py-4 rounded-2xl shadow-xl shadow-orange-900/10 hover:bg-black transition-all text-xs uppercase tracking-widest italic"
                          >
                            Entregar al Cliente
                          </button>
                        )}
                      </div>
                    )}
                    
                    {!isAdmin && order.status === 'pending' && (
                      <button 
                        onClick={() => updateStatus(order.id, 'cancelled')}
                        className="text-red-500 text-[10px] font-black uppercase tracking-[0.2em] hover:bg-red-50 px-4 py-2 rounded-xl transition-colors"
                      >
                        Cancelar Pedido
                      </button>
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })
        )}
      </div>
    </div>
  );
};
