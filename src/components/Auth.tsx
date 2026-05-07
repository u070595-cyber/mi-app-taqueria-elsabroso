import React, { useState } from 'react';
import { auth, db } from '../lib/firebase';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { motion } from 'motion/react';
import { LogIn, UserPlus, Mail, Lock, User, AtSign, Shield, Eye, EyeOff } from 'lucide-react';
import { UserRole } from '../types';

export const AuthScreen: React.FC = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [role, setRole] = useState<UserRole>('customer');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      if (isLogin) {
        await signInWithEmailAndPassword(auth, email, password);
      } else {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;
        
        await setDoc(doc(db, 'users', user.uid), {
          uid: user.uid,
          name,
          username,
          email,
          role,
        });
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-orange-50 flex flex-col items-center justify-center p-6 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]">
      <motion.div 
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="w-full max-w-md bg-white rounded-[3rem] shadow-[0_32px_64px_-15px_rgba(234,88,12,0.3)] overflow-hidden p-10 border border-orange-100"
      >
        <div className="flex justify-center mb-10">
          <div className="bg-orange-600 p-5 rounded-[2rem] shadow-2xl shadow-orange-200 -rotate-6">
            <span className="text-5xl">🌮</span>
          </div>
        </div>

        <h2 className="text-4xl font-black text-center mb-2 uppercase tracking-tighter italic text-orange-950">
          {isLogin ? '¡Taco Master!' : 'Nueva Cuenta'}
        </h2>
        <p className="text-center text-orange-700/60 mb-10 font-bold uppercase tracking-widest text-[10px]">
          {isLogin ? 'Inicia sesión para empezar a comer' : 'Regístrate en la mejor taquería'}
        </p>

        {error && (
          <div className="bg-red-50 text-red-600 p-5 rounded-2xl mb-8 text-xs font-bold leading-relaxed border-2 border-red-100 flex items-start gap-3">
            <Shield size={20} className="shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleAuth} className="space-y-5">
          {!isLogin && (
            <>
              <div className="relative group">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 text-orange-300 group-focus-within:text-orange-600 transition-colors" size={20} />
                <input
                  type="text"
                  placeholder="Nombre completo"
                  className="w-full bg-orange-50/50 border-2 border-orange-50 rounded-2xl py-4 pl-12 pr-4 focus:ring-4 focus:ring-orange-100 focus:border-orange-600 transition-all outline-none font-bold placeholder:text-orange-200"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
              <div className="relative group">
                <AtSign className="absolute left-4 top-1/2 -translate-y-1/2 text-orange-300 group-focus-within:text-orange-600 transition-colors" size={20} />
                <input
                  type="text"
                  placeholder="Usuario único"
                  className="w-full bg-orange-50/50 border-2 border-orange-50 rounded-2xl py-4 pl-12 pr-4 focus:ring-4 focus:ring-orange-100 focus:border-orange-600 transition-all outline-none font-bold placeholder:text-orange-200"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                />
              </div>
              <div className="flex gap-2 p-1.5 bg-orange-50 rounded-2xl mb-2">
                <button
                  type="button"
                  onClick={() => setRole('customer')}
                  className={`flex-1 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${role === 'customer' ? 'bg-orange-600 text-white shadow-lg' : 'text-orange-300 hover:text-orange-500'}`}
                >
                  Cliente
                </button>
                <button
                  type="button"
                  onClick={() => setRole('admin')}
                  className={`flex-1 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${role === 'admin' ? 'bg-orange-600 text-white shadow-lg' : 'text-orange-300 hover:text-orange-500'}`}
                >
                  Administrador
                </button>
              </div>
            </>
          )}

          <div className="relative group">
            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-orange-300 group-focus-within:text-orange-600 transition-colors" size={20} />
            <input
              type="email"
              placeholder="Correo electrónico"
              className="w-full bg-orange-50/50 border-2 border-orange-50 rounded-2xl py-4 pl-12 pr-4 focus:ring-4 focus:ring-orange-100 focus:border-orange-600 transition-all outline-none font-bold placeholder:text-orange-200"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="relative group">
            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-orange-300 group-focus-within:text-orange-600 transition-colors" size={20} />
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Tu contraseña"
              className="w-full bg-orange-50/50 border-2 border-orange-50 rounded-2xl py-4 pl-12 pr-12 focus:ring-4 focus:ring-orange-100 focus:border-orange-600 transition-all outline-none font-bold placeholder:text-orange-200"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-orange-300 hover:text-orange-600 transition-colors"
            >
              {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-orange-600 hover:bg-orange-700 text-white font-black py-5 rounded-[2rem] shadow-2xl shadow-orange-200 transition-all active:scale-[0.98] flex items-center justify-center gap-3 mt-6 uppercase tracking-widest text-sm italic"
          >
            {loading ? (
              <div className="w-6 h-6 border-4 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                {isLogin ? <LogIn size={20} strokeWidth={3} /> : <UserPlus size={20} strokeWidth={3} />}
                {isLogin ? 'Entrar' : 'Registrarme'}
              </>
            )}
          </button>
        </form>

        <div className="mt-10 text-center text-[10px] font-black uppercase tracking-widest text-orange-300">
          {isLogin ? '¿Aún no tienes cuenta?' : '¿Ya eres de la familia?'} 
          <button 
            onClick={() => setIsLogin(!isLogin)}
            className="text-orange-600 font-black ml-2 hover:underline underline-offset-4 decoration-2"
          >
            {isLogin ? 'Regístrate Gratis' : 'Iniciar Sesión'}
          </button>
        </div>
      </motion.div>
    </div>
  );
};
