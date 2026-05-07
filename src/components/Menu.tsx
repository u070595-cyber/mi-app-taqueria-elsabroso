import React, { useState, useEffect } from 'react';
import { db } from '../lib/firebase';
import { collection, onSnapshot, addDoc, serverTimestamp } from 'firebase/firestore';
import { MenuItem, Category, OrderItem } from '../types';
import { useAuth } from '../lib/AuthContext';
import { ShoppingCart, Plus, Minus, Check, Utensils, Beer, IceCream, TrendingUp, ShoppingBag } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';

export const Menu: React.FC = () => {
  const [items, setItems] = useState<MenuItem[]>([]);
  const [cart, setCart] = useState<{ [id: string]: OrderItem }>({});
  const [activeCategory, setActiveCategory] = useState<Category | 'all'>('all');
  const [orderStatus, setOrderStatus] = useState<'idle' | 'sending' | 'success'>('idle');
  const { profile, user } = useAuth();

  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, 'menu'), (snapshot) => {
      setItems(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as MenuItem)));
    });
    return unsubscribe;
  }, []);

  const addToCart = (item: MenuItem) => {
    if (item.stock <= 0) return;
    setCart(prev => ({
      ...prev,
      [item.id]: prev[item.id] 
        ? { ...prev[item.id], quantity: Math.min(prev[item.id].quantity + 1, item.stock) }
        : { menuId: item.id, name: item.name, price: item.price, quantity: 1 }
    }));
  };

  const removeFromCart = (itemId: string) => {
    setCart(prev => {
      const newCart = { ...prev };
      if (newCart[itemId].quantity > 1) {
        newCart[itemId].quantity -= 1;
      } else {
        delete newCart[itemId];
      }
      return newCart;
    });
  };

  const calculateTotal = () => {
    return (Object.values(cart) as OrderItem[]).reduce((sum, item) => sum + item.price * item.quantity, 0);
  };

  const handleCreateOrder = async () => {
    if (!user || Object.keys(cart).length === 0) return;
    
    setOrderStatus('sending');
    try {
      await addDoc(collection(db, 'orders'), {
        customerId: user.uid,
        customerName: profile?.name || 'Cliente',
        items: Object.values(cart),
        status: 'pending',
        total: calculateTotal(),
        createdAt: serverTimestamp()
      });
      setCart({});
      setOrderStatus('success');
      setTimeout(() => setOrderStatus('idle'), 3000);
    } catch (err) {
      console.error(err);
      setOrderStatus('idle');
    }
  };

  const filteredItems = activeCategory === 'all' 
    ? items 
    : items.filter(i => i.category === activeCategory);

  const categories = [
    { id: 'all', label: 'Todo', icon: TrendingUp },
    { id: 'tacos', label: 'Tacos', icon: Utensils },
    { id: 'drinks', label: 'Bebidas', icon: Beer },
    { id: 'sides', label: 'Extras', icon: IceCream },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 pb-32 lg:pb-0">
      {/* Menu Area */}
      <div className="lg:col-span-2 space-y-8 text-orange-950">
        <div className="flex flex-col gap-4">
          <div className="flex gap-2 overflow-x-auto pb-4 scrollbar-hide">
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id as any)}
                className={cn(
                  "flex items-center gap-2 px-8 py-3 rounded-2xl font-black transition-all whitespace-nowrap shadow-sm border uppercase italic tracking-tighter",
                  activeCategory === cat.id 
                    ? "bg-orange-600 text-white border-orange-600 shadow-orange-200 scale-105" 
                    : "bg-white text-orange-400 border-orange-100 hover:border-orange-500 hover:text-orange-600"
                )}
              >
                <cat.icon size={18} />
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        <section className="bg-white rounded-[2.5rem] p-8 shadow-xl border-t-8 border-orange-600 overflow-hidden">
          <h3 className="text-2xl font-black mb-8 text-orange-950 flex items-center gap-3 italic uppercase tracking-tighter">
            🌮 Especialidades del Día
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-12 gap-y-8">
            {filteredItems.map((item) => (
              <motion.div
                layout
                key={item.id}
                className="flex items-center justify-between p-4 bg-orange-50/50 rounded-[2rem] border border-orange-100 group transition-all hover:bg-orange-50 cursor-pointer"
                onClick={() => addToCart(item)}
              >
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-2xl overflow-hidden shadow-md">
                    <img src={item.image} alt={item.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                  </div>
                  <div>
                    <h4 className="font-black text-orange-900 group-hover:text-orange-600 transition-colors uppercase leading-none mb-1">{item.name}</h4>
                    <p className="text-[10px] text-orange-700/60 font-bold uppercase tracking-widest">{item.description.slice(0, 30)}...</p>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <span className="font-black text-orange-600 text-xl italic tracking-tighter">${item.price}</span>
                  {item.stock > 0 ? (
                    <div className="bg-orange-600 text-white p-1 rounded-lg">
                      <Plus size={14} />
                    </div>
                  ) : (
                    <span className="text-[8px] font-black bg-red-100 text-red-600 px-2 py-0.5 rounded-full uppercase">Agotado</span>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        </section>
      </div>

      {/* Cart Area */}
      <div className="lg:col-span-1">
        <div className="bg-white rounded-[2.5rem] p-10 shadow-2xl border border-orange-100 sticky top-10">
          <div className="flex items-center gap-3 mb-10">
            <div className="bg-orange-600 p-3 rounded-2xl text-white shadow-lg shadow-orange-200">
              <ShoppingCart size={24} />
            </div>
            <h3 className="text-2xl font-black uppercase tracking-tighter italic text-orange-950">Tu Pedido</h3>
          </div>

          <div className="space-y-6 max-h-[40vh] overflow-y-auto mb-10 pr-2 scrollbar-thin">
            {Object.values(cart).length === 0 ? (
              <div className="text-center py-16 px-4 italic text-orange-300 font-bold flex flex-col items-center gap-6">
                <span className="text-6xl animate-bounce">🏜️</span>
                <p className="uppercase tracking-widest text-xs">El carrito está vacío</p>
              </div>
            ) : (
              (Object.values(cart) as OrderItem[]).map((item) => (
                <motion.div 
                  layout
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  key={item.menuId} 
                  className="flex items-center justify-between group"
                >
                  <div className="flex-1">
                    <h4 className="font-bold text-orange-950 uppercase tracking-tight group-hover:text-orange-600 transition-colors">{item.name}</h4>
                    <p className="text-[10px] text-orange-400 font-black uppercase tracking-widest">${item.price} c/u</p>
                  </div>
                  <div className="flex items-center gap-4 bg-orange-50 px-3 py-2 rounded-2xl">
                    <button 
                      onClick={() => removeFromCart(item.menuId)}
                      className="text-orange-300 hover:text-red-500 transition-colors"
                    >
                      <Minus size={16} strokeWidth={3} />
                    </button>
                    <span className="font-black text-orange-900 text-lg w-4 text-center">{item.quantity}</span>
                    <button 
                      onClick={() => addToCart(items.find(i => i.id === item.menuId)!)}
                      className="text-orange-300 hover:text-orange-600 transition-colors"
                    >
                      <Plus size={16} strokeWidth={3} />
                    </button>
                  </div>
                </motion.div>
              ))
            )}
          </div>

          {Object.values(cart).length > 0 && (
            <div className="border-t-2 border-orange-50 pt-10 space-y-8">
              <div className="flex justify-between items-center bg-orange-50 p-6 rounded-3xl">
                <span className="text-orange-400 font-black uppercase text-[10px] tracking-[0.2em]">Total</span>
                <span className="text-4xl font-black text-orange-600 leading-none italic tracking-tighter">${calculateTotal()}</span>
              </div>
              
              <button
                disabled={orderStatus === 'sending' || orderStatus === 'success'}
                onClick={handleCreateOrder}
                className={cn(
                  "w-full py-6 rounded-3xl font-black text-xl uppercase tracking-tighter flex items-center justify-center gap-3 transition-all active:scale-95 shadow-2xl shadow-orange-200",
                  orderStatus === 'success' 
                    ? "bg-green-600 text-white" 
                    : "bg-orange-600 text-white hover:bg-orange-700"
                )}
              >
                {orderStatus === 'sending' ? (
                  <div className="w-8 h-8 border-4 border-white border-t-transparent rounded-full animate-spin" />
                ) : orderStatus === 'success' ? (
                  <>
                    <Check size={28} strokeWidth={3} />
                    <span>¡Listo!</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag size={24} strokeWidth={2.5} />
                    <span>Pedir Ahora</span>
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
