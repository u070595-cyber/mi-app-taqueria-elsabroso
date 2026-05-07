import React, { useState, useEffect } from 'react';
import { db } from '../lib/firebase';
import { collection, addDoc, onSnapshot, updateDoc, doc, deleteDoc } from 'firebase/firestore';
import { MenuItem, Category } from '../types';
import { Plus, Trash2, Edit2, Package, Save, X, Utensils, Beer, IceCream } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';

export const Inventory: React.FC = () => {
  const [items, setItems] = useState<MenuItem[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [newItem, setNewItem] = useState({
    name: '',
    description: '',
    price: 0,
    category: 'tacos' as Category,
    stock: 0,
    image: 'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?auto=format&fit=crop&q=80&w=400'
  });

  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, 'menu'), (snapshot) => {
      setItems(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as MenuItem)));
    });
    return unsubscribe;
  }, []);

  const handleAddItem = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await addDoc(collection(db, 'menu'), newItem);
      setIsAdding(false);
      setNewItem({ name: '', description: '', price: 0, category: 'tacos', stock: 0, image: newItem.image });
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateStock = async (id: string, newStock: number) => {
    try {
      await updateDoc(doc(db, 'menu', id), { stock: newStock });
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('¿Eliminar este producto?')) {
      await deleteDoc(doc(db, 'menu', id));
    }
  };

  const handleSeedData = async () => {
    const catalog = [
      // Tacos
      { name: 'Taco al Pastor', description: 'Tradicional con piña, cebolla y cilantro', price: 18, category: 'tacos', stock: 100, image: 'https://images.unsplash.com/photo-1593560708920-61dd98c46a4e?auto=format&fit=crop&q=80&w=400' },
      { name: 'Taco de Cochinita Pibil', description: 'Cerdo marinado en achiote y cebolla morada', price: 22, category: 'tacos', stock: 100, image: 'https://images.unsplash.com/photo-1552332386-f8dd00dc2f85?auto=format&fit=crop&q=80&w=400' },
      { name: 'Taco de Carnitas', description: 'Estilo Michoacán con cuerito', price: 20, category: 'tacos', stock: 80, image: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&q=80&w=400' },
      { name: 'Taco de Suadero', description: 'Res confitada suave y jugosa', price: 18, category: 'tacos', stock: 120, image: 'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?auto=format&fit=crop&q=80&w=400' },
      { name: 'Taco de Bisteck', description: 'Res a la plancha con cebollas asadas', price: 20, category: 'tacos', stock: 100, image: 'https://images.unsplash.com/photo-1613514785940-daed07799d9b?auto=format&fit=crop&q=80&w=400' },
      
      // Bebidas
      { name: 'Coca Cola', description: 'Refresco original 600ml', price: 25, category: 'drinks', stock: 50, image: 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?auto=format&fit=crop&q=80&w=400' },
      { name: 'Pepsi', description: 'Refresco 600ml', price: 23, category: 'drinks', stock: 50, image: 'https://images.unsplash.com/photo-1629203851022-3cd2638f4c39?auto=format&fit=crop&q=80&w=400' },
      { name: 'Jugo de Naranja', description: 'Natural 100% exprimido', price: 30, category: 'drinks', stock: 30, image: 'https://images.unsplash.com/photo-1621506289937-a8e4df240d0b?auto=format&fit=crop&q=80&w=400' },
      { name: 'Jugo de Limón', description: 'Limonada fresca casera', price: 28, category: 'drinks', stock: 30, image: 'https://images.unsplash.com/photo-1534353436294-0dbd4bdac845?auto=format&fit=crop&q=80&w=400' },
      { name: 'Jugo de Uva', description: 'Jugo natural de uva seleccionada', price: 32, category: 'drinks', stock: 20, image: 'https://images.unsplash.com/photo-1615485290382-441e4d049cb5?auto=format&fit=crop&q=80&w=400' },

      // Postres / Extras
      { name: 'Helado de Chocolate', description: 'Capa cremosa de cacao belga', price: 45, category: 'sides', stock: 15, image: 'https://images.unsplash.com/photo-1563805042-7684c019e1cb?auto=format&fit=crop&q=80&w=400' },
      { name: 'Helado de Vainilla', description: 'Vainilla clásica de Papantla', price: 45, category: 'sides', stock: 15, image: 'https://images.unsplash.com/photo-1570197788417-0e93323c93bf?auto=format&fit=crop&q=80&w=400' },
      { name: 'Helado de Fresa', description: 'Fresas naturales picadas', price: 45, category: 'sides', stock: 15, image: 'https://images.unsplash.com/photo-1565958011703-44f9829ba187?auto=format&fit=crop&q=80&w=400' },
      { name: 'Helado de Oreo', description: 'Con trozos reales de galleta', price: 50, category: 'sides', stock: 15, image: 'https://images.unsplash.com/photo-1549395156-978aeb2d3a70?auto=format&fit=crop&q=80&w=400' },
      { name: 'Pastel de Tres Leches', description: 'Bañado en mezcla secreta de leche', price: 65, category: 'sides', stock: 10, image: 'https://images.unsplash.com/photo-1464349095431-e9a21285b5f3?auto=format&fit=crop&q=80&w=400' },
      { name: 'Pastel de Chocolate', description: 'Bizcocho húmedo de chocolate oscuro', price: 60, category: 'sides', stock: 10, image: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&q=80&w=400' },
      { name: 'Pastel de Trufa', description: 'Trufa de chocolate y ganache', price: 70, category: 'sides', stock: 8, image: 'https://images.unsplash.com/photo-1551024601-bec78aea704b?auto=format&fit=crop&q=80&w=400' },
      { name: 'Fresas con Crema', description: 'Fresas dulces con crema batida', price: 55, category: 'sides', stock: 20, image: 'https://images.unsplash.com/photo-1553177595-4de2bb0842b9?auto=format&fit=crop&q=80&w=400' },
    ];

    if (window.confirm('¿Deseas cargar el menú completo sugerido?')) {
      for (const item of catalog) {
        await addDoc(collection(db, 'menu'), item);
      }
      alert('¡Menú cargado con éxito!');
    }
  };

  const categoryIcons = {
    tacos: Utensils,
    drinks: Beer,
    sides: IceCream
  };

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center bg-white p-6 rounded-3xl shadow-sm border border-black/5">
        <div>
          <h2 className="text-3xl font-black tracking-tight uppercase">Inventario</h2>
          <p className="text-gray-500 font-medium">Gestiona tus productos y existencias</p>
        </div>
        <div className="flex gap-4">
          <button
            onClick={handleSeedData}
            className="bg-orange-100 text-orange-600 p-4 rounded-2xl shadow-sm hover:bg-orange-200 transition-colors flex items-center gap-2 font-black uppercase text-xs italic"
          >
            <Plus size={20} /> Cargar Catálogo
          </button>
          <button
            onClick={() => setIsAdding(true)}
            className="bg-[#FF6321] text-white p-4 rounded-2xl shadow-lg hover:scale-105 transition-transform flex items-center gap-2 font-bold uppercase text-sm"
          >
            <Plus size={20} /> Nuevo Producto
          </button>
        </div>
      </div>

      <AnimatePresence>
        {isAdding && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="bg-white p-8 rounded-3xl shadow-xl border-2 border-[#FF6321]/20"
          >
            <div className="flex justify-between items-start mb-6">
              <h3 className="text-xl font-bold uppercase">Agregar Producto</h3>
              <button onClick={() => setIsAdding(false)} className="p-2 hover:bg-gray-100 rounded-full">
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleAddItem} className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <label className="block">
                  <span className="text-xs font-bold uppercase text-gray-500 ml-1">Nombre</span>
                  <input
                    type="text"
                    className="w-full bg-gray-50 border-none rounded-xl py-3 px-4 mt-1 ring-1 ring-black/5 focus:ring-2 focus:ring-[#FF6321] outline-none"
                    value={newItem.name}
                    onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
                    required
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-bold uppercase text-gray-500 ml-1">Descripción</span>
                  <textarea
                    className="w-full bg-gray-50 border-none rounded-xl py-3 px-4 mt-1 ring-1 ring-black/5 focus:ring-2 focus:ring-[#FF6321] outline-none h-24"
                    value={newItem.description}
                    onChange={(e) => setNewItem({ ...newItem, description: e.target.value })}
                  />
                </label>
              </div>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <label className="block">
                    <span className="text-xs font-bold uppercase text-gray-500 ml-1">Precio ($)</span>
                    <input
                      type="number"
                      className="w-full bg-gray-50 border-none rounded-xl py-3 px-4 mt-1 ring-1 ring-black/5 focus:ring-2 focus:ring-[#FF6321] outline-none"
                      value={newItem.price}
                      onChange={(e) => setNewItem({ ...newItem, price: parseFloat(e.target.value) })}
                      required
                    />
                  </label>
                  <label className="block">
                    <span className="text-xs font-bold uppercase text-gray-500 ml-1">Categoría</span>
                    <select
                      className="w-full bg-gray-50 border-none rounded-xl py-3 px-4 mt-1 ring-1 ring-black/5 focus:ring-2 focus:ring-[#FF6321] outline-none capitalize"
                      value={newItem.category}
                      onChange={(e) => setNewItem({ ...newItem, category: e.target.value as Category })}
                    >
                      <option value="tacos">Tacos</option>
                      <option value="drinks">Bebidas</option>
                      <option value="sides">Complementos</option>
                    </select>
                  </label>
                </div>
                <label className="block">
                  <span className="text-xs font-bold uppercase text-gray-500 ml-1">Stock Inicial</span>
                  <input
                    type="number"
                    className="w-full bg-gray-50 border-none rounded-xl py-3 px-4 mt-1 ring-1 ring-black/5 focus:ring-2 focus:ring-[#FF6321] outline-none"
                    value={newItem.stock}
                    onChange={(e) => setNewItem({ ...newItem, stock: parseInt(e.target.value) })}
                    required
                  />
                </label>
                <button
                  type="submit"
                  className="w-full bg-[#FF6321] text-white font-bold py-4 rounded-xl shadow-lg hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2"
                >
                  <Save size={20} /> Guardar Producto
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {items.map((item) => (
          <motion.div
            layout
            key={item.id}
            className="group bg-white rounded-[3rem] overflow-hidden shadow-xl border border-orange-100 flex flex-col"
          >
            <div className="h-44 relative overflow-hidden">
              <img src={item.image} alt={item.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
              <div className="absolute top-4 left-4 bg-white/90 backdrop-blur px-4 py-1.5 rounded-2xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2 shadow-lg text-orange-600">
                {React.createElement(categoryIcons[item.category], { size: 14 })}
                {item.category}
              </div>
              <div className="absolute top-4 right-4 flex gap-2">
                <button 
                  onClick={() => handleDelete(item.id)}
                  className="p-2.5 bg-red-500/10 text-red-600 hover:bg-red-600 hover:text-white rounded-xl transition-all backdrop-blur-md border border-red-200/20"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
            <div className="p-8 flex-1 flex flex-col">
              <div className="flex justify-between items-start mb-2">
                <h3 className="text-2xl font-black uppercase tracking-tighter italic text-orange-950">{item.name}</h3>
                <span className="text-orange-600 font-black text-2xl italic tracking-tighter">${item.price}</span>
              </div>
              <p className="text-orange-800/50 text-xs font-bold mb-8 italic">{item.description}</p>
              
              <div className="mt-auto space-y-4">
                <div className="flex justify-between items-end mb-1">
                  <span className="text-[10px] font-black uppercase tracking-widest text-orange-950">Existencias</span>
                  <span className={cn(
                    "font-black text-lg italic tracking-tighter",
                    item.stock < 10 ? "text-red-500" : "text-green-600"
                  )}>
                    {item.stock < 10 ? `Bajo - ${item.stock}` : `${item.stock} pzas`}
                  </span>
                </div>
                <div className="w-full bg-orange-50 rounded-full h-3 shadow-inner border border-orange-100 overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.min((item.stock / 50) * 100, 100)}%` }}
                    className={cn(
                      "h-full rounded-full shadow-sm",
                      item.stock < 10 ? "bg-red-500" : "bg-green-500"
                    )} 
                  />
                </div>
                
                <div className="flex items-center justify-between pt-4 border-t border-orange-50">
                  <span className="text-[9px] font-black uppercase tracking-widest text-orange-300">Ajustar Stock</span>
                  <div className="flex gap-2">
                    <button 
                      onClick={() => handleUpdateStock(item.id, item.stock - 1)}
                      className="w-10 h-10 flex items-center justify-center rounded-xl bg-orange-50 hover:bg-orange-100 text-orange-600 transition-colors text-xl font-black shadow-sm"
                    >
                      -
                    </button>
                    <button 
                      onClick={() => handleUpdateStock(item.id, item.stock + 1)}
                      className="w-10 h-10 flex items-center justify-center rounded-xl bg-orange-50 hover:bg-orange-100 text-orange-600 transition-colors text-xl font-black shadow-sm"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};
