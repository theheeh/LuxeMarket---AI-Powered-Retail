import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ShoppingBag, Search, Menu, X, Star, User, Sparkles, 
  ArrowRight, Heart, Filter, ChevronDown, Check, Trash2,
  MapPin, LogOut, Send, Loader2, Package, LayoutDashboard,
  Settings, Plus, Edit2, MoreVertical, Image as ImageIcon,
  Tag, CreditCard, Calendar, Lock, CheckCircle, Bell, Shield,
  Gift, Heart as HeartIcon, MessageCircle
} from 'lucide-react';
import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { Product, CartItem, User as UserType, Order } from './types';
import { INITIAL_PRODUCTS, CATEGORIES, TESTIMONIALS, MOCK_USERS, INITIAL_ORDERS } from './constants';

// --- Animation Components ---

const AnimatedText = ({ text, className = "", delay = 0 }: { text: string, className?: string, delay?: number }) => {
  const words = text.split(" ");

  const container = {
    hidden: { opacity: 0 },
    visible: (i = 1) => ({
      opacity: 1,
      transition: { staggerChildren: 0.05, delayChildren: 0.04 * i + delay },
    }),
  };

  const child = {
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        type: "spring" as const,
        damping: 12,
        stiffness: 100,
      },
    },
    hidden: {
      opacity: 0,
      y: 20,
      transition: {
        type: "spring" as const,
        damping: 12,
        stiffness: 100,
      },
    },
  };

  return (
    <motion.div
      style={{ overflow: "hidden", display: "flex", flexWrap: "wrap", justifyContent: "center" }}
      variants={container}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true }}
      className={className}
    >
      {words.map((word, index) => (
        <motion.span key={index} style={{ marginRight: "0.25em", display: "inline-block" }}>
          {word.split("").map((character, index) => (
            <motion.span key={index} variants={child} style={{ display: "inline-block" }}>
              {character}
            </motion.span>
          ))}
        </motion.span>
      ))}
    </motion.div>
  );
};

const BlobBackground = () => (
  <div className="absolute inset-0 overflow-hidden pointer-events-none -z-10">
    <motion.div 
      animate={{ 
        x: [0, 100, 0], 
        y: [0, 50, 0], 
        scale: [1, 1.2, 1],
        rotate: [0, 90, 0]
      }}
      transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
      className="absolute -top-20 -left-20 w-96 h-96 bg-teal-200/30 rounded-full blur-3xl mix-blend-multiply"
    />
    <motion.div 
      animate={{ 
        x: [0, -100, 0], 
        y: [0, 100, 0], 
        scale: [1, 1.5, 1],
        rotate: [0, -60, 0]
      }}
      transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
      className="absolute top-40 right-0 w-[500px] h-[500px] bg-purple-200/30 rounded-full blur-3xl mix-blend-multiply"
    />
     <motion.div 
      animate={{ 
        x: [0, 50, 0], 
        y: [0, -50, 0], 
        scale: [1, 1.3, 1],
      }}
      transition={{ duration: 18, repeat: Infinity, ease: "linear" }}
      className="absolute bottom-20 left-1/3 w-80 h-80 bg-blue-200/30 rounded-full blur-3xl mix-blend-multiply"
    />
  </div>
);

// --- Shared Components ---

const Button = ({ children, variant = 'primary', className = '', onClick, disabled, type = 'button' }: any) => {
  const baseStyle = "px-6 py-3 rounded-full font-medium transition-all duration-300 flex items-center justify-center gap-2 relative overflow-hidden active:scale-95";
  const variants = {
    primary: "bg-slate-900 text-white hover:bg-slate-800 disabled:bg-slate-700 shadow-lg shadow-slate-900/20",
    secondary: "bg-white text-slate-900 border border-slate-200 hover:border-slate-900 hover:shadow-md",
    accent: "bg-teal-600 text-white hover:bg-teal-700 shadow-lg shadow-teal-600/20",
    ghost: "text-slate-600 hover:text-slate-900 hover:bg-slate-50",
    danger: "bg-red-50 text-red-600 hover:bg-red-100"
  };
  return (
    <motion.button 
      type={type}
      whileTap={{ scale: 0.98 }}
      className={`${baseStyle} ${variants[variant as keyof typeof variants]} ${className} ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
      onClick={onClick}
      disabled={disabled}
    >
      {children}
    </motion.button>
  );
};

const Input = ({ label, ...props }: any) => (
  <div className="flex flex-col gap-1.5 w-full">
    {label && <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">{label}</label>}
    <input 
      className="px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:border-slate-900 focus:outline-none transition-all duration-300 focus:shadow-lg focus:shadow-slate-200/50 w-full"
      {...props}
    />
  </div>
);

const Badge = ({ children, color = 'slate' }: any) => {
  const colors = {
    slate: "bg-slate-100 text-slate-800",
    teal: "bg-teal-50 text-teal-700",
    red: "bg-rose-50 text-rose-700",
    green: "bg-green-50 text-green-700",
    yellow: "bg-amber-50 text-amber-700",
    blue: "bg-blue-50 text-blue-700"
  };
  return (
    <span className={`px-2 py-1 rounded-md text-xs font-semibold uppercase tracking-wide ${colors[color as keyof typeof colors]}`}>
      {children}
    </span>
  );
};

const Toast = ({ message, type = 'success' }: { message: string, type?: 'success' | 'info' }) => (
  <motion.div
    initial={{ opacity: 0, y: 20, scale: 0.9 }}
    animate={{ opacity: 1, y: 0, scale: 1 }}
    exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
    className="bg-slate-900 text-white px-6 py-4 rounded-2xl shadow-2xl flex items-center gap-4 min-w-[300px]"
  >
    {type === 'success' ? <CheckCircle className="w-5 h-5 text-teal-400" /> : <Bell className="w-5 h-5 text-blue-400" />}
    <span className="text-sm font-medium">{message}</span>
  </motion.div>
);

const DeleteConfirmationModal = ({ isOpen, onClose, onConfirm, title, message }: any) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0 }} 
        animate={{ opacity: 1 }} 
        exit={{ opacity: 0 }}
        className="absolute inset-0 bg-black/40 backdrop-blur-sm" 
        onClick={onClose}
      />
      <motion.div 
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="relative w-full max-w-sm bg-white rounded-3xl shadow-2xl overflow-hidden p-6 text-center"
      >
        <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-4">
            <Trash2 className="w-8 h-8 text-red-500" />
        </div>
        <h3 className="text-xl font-serif font-bold text-slate-900 mb-2">{title}</h3>
        <p className="text-slate-500 text-sm mb-6 leading-relaxed">
          {message}
        </p>
        <div className="flex gap-3">
          <Button variant="secondary" onClick={onClose} className="flex-1">Cancel</Button>
          <Button variant="danger" onClick={onConfirm} className="flex-1">Delete</Button>
        </div>
      </motion.div>
    </div>
  );
};

const ProductCard = ({ product, isWishlisted, onToggleWishlist, onClick }: { product: Product; isWishlisted: boolean; onToggleWishlist: (id: string) => void; onClick: () => void }) => (
  <motion.div 
    layout
    initial={{ opacity: 0, scale: 0.95 }}
    animate={{ opacity: 1, scale: 1 }}
    whileHover={{ y: -8 }}
    transition={{ duration: 0.4, ease: "easeOut" }}
    className="group cursor-pointer relative"
    onClick={onClick}
  >
    <div className="relative overflow-hidden rounded-3xl bg-slate-100 aspect-[4/5] mb-4">
      <img 
        src={product.images[0]} 
        alt={product.name}
        className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-700 ease-out"
      />
      <div className="absolute top-4 left-4 flex gap-2">
        {product.isNew && <Badge color="teal">New</Badge>}
        {product.isOnSale && <Badge color="red">Sale</Badge>}
      </div>
      <motion.button 
        whileTap={{ scale: 0.8 }}
        onClick={(e) => { e.stopPropagation(); onToggleWishlist(product.id); }}
        className="absolute top-4 right-4 p-2.5 rounded-full bg-white/80 backdrop-blur-sm hover:bg-white transition-colors z-10 shadow-sm"
      >
        <Heart className={`w-4 h-4 transition-colors ${isWishlisted ? 'fill-rose-500 text-rose-500' : 'text-slate-900'}`} />
      </motion.button>
      
      {/* Quick view overlay */}
      <div className="absolute inset-x-0 bottom-0 p-4 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
        <div className="bg-white/90 backdrop-blur-md text-slate-900 text-xs font-bold py-3 rounded-xl text-center uppercase tracking-widest shadow-lg">
          View Details
        </div>
      </div>
    </div>
    <div className="space-y-1">
      <div className="flex justify-between items-start">
        <h3 className="font-serif text-lg font-medium text-slate-900 group-hover:text-teal-700 transition-colors">{product.name}</h3>
        <span className="font-medium text-slate-900">${product.salePrice || product.price}</span>
      </div>
      <p className="text-slate-500 text-sm">{product.category}</p>
    </div>
  </motion.div>
);

const CheckoutModal = ({ isOpen, onClose, total, onComplete }: { isOpen: boolean; onClose: () => void; total: number; onComplete: () => void }) => {
  const [step, setStep] = useState<'shipping' | 'payment' | 'processing' | 'success'>('shipping');
  const [formData, setFormData] = useState({
    address: '',
    city: '',
    zip: '',
    cardName: '',
    cardNumber: '',
    expiry: '',
    cvv: ''
  });

  useEffect(() => {
    if (isOpen) setStep('shipping');
  }, [isOpen]);

  const handlePay = async (e: React.FormEvent) => {
    e.preventDefault();
    setStep('processing');
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 2000));
    setStep('success');
    // Close after success animation
    setTimeout(() => {
      onComplete();
    }, 2000);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0 }} 
        animate={{ opacity: 1 }} 
        exit={{ opacity: 0 }}
        className="absolute inset-0 bg-black/40 backdrop-blur-sm" 
        onClick={onClose}
      />
      <motion.div 
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
      >
        <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
          <h2 className="text-xl font-serif font-bold text-slate-900">
            {step === 'success' ? 'Order Confirmed' : step === 'processing' ? 'Processing' : 'Secure Checkout'}
          </h2>
          {step !== 'processing' && step !== 'success' && (
            <button onClick={onClose} className="p-2 hover:bg-slate-200 rounded-full transition-colors">
              <X className="w-5 h-5 text-slate-500" />
            </button>
          )}
        </div>

        <div className="p-8 overflow-y-auto">
          <AnimatePresence mode="wait">
            {step === 'shipping' && (
              <motion.form
                key="shipping"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                onSubmit={(e) => { e.preventDefault(); setStep('payment'); }}
                className="space-y-6"
              >
                <div className="space-y-4">
                  <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-2">
                    <MapPin className="w-4 h-4" /> Shipping Address
                  </h3>
                  <Input 
                    label="Street Address" 
                    placeholder="123 Luxury Ave" 
                    required 
                    value={formData.address}
                    onChange={(e: any) => setFormData({...formData, address: e.target.value})}
                  />
                  <div className="grid grid-cols-2 gap-4">
                    <Input 
                      label="City" 
                      placeholder="New York" 
                      required 
                      value={formData.city}
                      onChange={(e: any) => setFormData({...formData, city: e.target.value})}
                    />
                    <Input 
                      label="ZIP Code" 
                      placeholder="10001" 
                      required 
                      value={formData.zip}
                      onChange={(e: any) => setFormData({...formData, zip: e.target.value})}
                    />
                  </div>
                </div>
                <Button type="submit" className="w-full">Continue to Payment</Button>
              </motion.form>
            )}

            {step === 'payment' && (
              <motion.form
                key="payment"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                onSubmit={handlePay}
                className="space-y-6"
              >
                <div className="bg-slate-50 p-4 rounded-2xl mb-6 flex justify-between items-center">
                  <span className="text-slate-600 font-medium">Total Amount</span>
                  <span className="text-2xl font-serif font-bold text-slate-900">${total.toFixed(2)}</span>
                </div>

                <div className="space-y-4">
                  <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-2">
                    <CreditCard className="w-4 h-4" /> Payment Details
                  </h3>
                  <Input 
                    label="Cardholder Name" 
                    placeholder="John Doe" 
                    required 
                    value={formData.cardName}
                    onChange={(e: any) => setFormData({...formData, cardName: e.target.value})}
                  />
                  <div className="relative">
                     <Input 
                      label="Card Number" 
                      placeholder="0000 0000 0000 0000" 
                      required 
                      maxLength={19}
                      value={formData.cardNumber}
                      onChange={(e: any) => setFormData({...formData, cardNumber: e.target.value})}
                    />
                    <Lock className="w-4 h-4 text-slate-400 absolute right-4 bottom-3.5" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <Input 
                      label="Expiry Date" 
                      placeholder="MM/YY" 
                      required 
                      maxLength={5}
                      value={formData.expiry}
                      onChange={(e: any) => setFormData({...formData, expiry: e.target.value})}
                    />
                    <Input 
                      label="CVV" 
                      placeholder="123" 
                      required 
                      maxLength={4}
                      type="password"
                      value={formData.cvv}
                      onChange={(e: any) => setFormData({...formData, cvv: e.target.value})}
                    />
                  </div>
                </div>
                <div className="flex gap-3">
                  <Button variant="secondary" onClick={() => setStep('shipping')} className="flex-1">Back</Button>
                  <Button type="submit" className="flex-[2]">Pay Now</Button>
                </div>
              </motion.form>
            )}

            {step === 'processing' && (
              <motion.div
                key="processing"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                className="py-12 flex flex-col items-center text-center space-y-6"
              >
                <div className="relative">
                  <div className="w-20 h-20 rounded-full border-4 border-slate-100" />
                  <div className="absolute inset-0 w-20 h-20 rounded-full border-4 border-teal-500 border-t-transparent animate-spin" />
                </div>
                <div>
                  <h3 className="text-xl font-medium text-slate-900">Processing Payment</h3>
                  <p className="text-slate-500 mt-2">Please wait while we secure your order...</p>
                </div>
              </motion.div>
            )}

            {step === 'success' && (
              <motion.div
                key="success"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                className="py-8 flex flex-col items-center text-center space-y-6"
              >
                <div className="w-24 h-24 bg-green-50 rounded-full flex items-center justify-center">
                  <CheckCircle className="w-12 h-12 text-green-500" />
                </div>
                <div>
                  <h3 className="text-2xl font-serif font-bold text-slate-900">Order Placed!</h3>
                  <p className="text-slate-500 mt-2">Thank you for shopping with LuxeMarket.</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        
        <div className="p-4 bg-slate-50 border-t border-slate-100 text-center">
           <p className="text-xs text-slate-400 flex items-center justify-center gap-2">
             <Lock className="w-3 h-3" /> 256-bit SSL Secure Payment
           </p>
        </div>
      </motion.div>
    </div>
  );
};

const LoginModal = ({ 
  isOpen, 
  onClose, 
  onLogin, 
  onRegister, 
  users 
}: { 
  isOpen: boolean; 
  onClose: () => void; 
  onLogin: (u: UserType) => void; 
  onRegister: (u: UserType) => void;
  users: UserType[] 
}) => {
  const [isRegister, setIsRegister] = useState(false);
  const [isForgotPassword, setIsForgotPassword] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    setError('');
    setSuccessMessage('');
  }, [isRegister, isForgotPassword]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMessage('');
    
    // Normalize email to prevent case/whitespace issues
    const normalizedEmail = email.toLowerCase().trim();
    
    // Check against the dynamic users list passed from App props
    const existingUser = users.find(u => u.email.toLowerCase() === normalizedEmail);

    if (isForgotPassword) {
      if (existingUser) {
        setSuccessMessage(`Password reset link sent to ${email}`);
        // In a real app, this would trigger an API call
      } else {
        setError('No account found with this email address.');
      }
      return;
    }
    
    if (existingUser) {
      // Logic for existing users
      if (isRegister) {
        setError('User already exists. Please sign in.');
      } else {
         // Simple mock password check
         if (password === 'password') { 
           onLogin(existingUser);
           onClose();
         } else {
           setError('Invalid password (try "password")');
         }
      }
    } else {
      // Logic for new users
      if (isRegister) {
        const newUser: UserType = {
          id: `u_${Date.now()}`,
          name: normalizedEmail.split('@')[0],
          email: normalizedEmail,
          role: 'user',
          points: 0,
          orders: [],
          phone: ''
        };
        onRegister(newUser);
        onClose();
      } else {
        setError('User not found. Please register.');
      }
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0 }} 
        animate={{ opacity: 1 }} 
        exit={{ opacity: 0 }}
        className="absolute inset-0 bg-black/30 backdrop-blur-sm" 
        onClick={onClose}
      />
      <motion.div 
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden"
      >
        <div className="p-8">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-serif font-bold mb-2">
              {isForgotPassword ? 'Reset Password' : 'Welcome to LuxeMarket'}
            </h2>
            <p className="text-slate-500 text-sm">
              {isForgotPassword 
                ? 'Enter your email to receive reset instructions' 
                : 'Sign in to access your exclusive benefits'}
            </p>
          </div>
          
          {successMessage ? (
            <div className="text-center space-y-6">
               <div className="w-16 h-16 bg-green-50 rounded-full flex items-center justify-center mx-auto">
                   <CheckCircle className="w-8 h-8 text-green-500" />
               </div>
               <p className="text-slate-600">{successMessage}</p>
               <Button onClick={() => { setIsForgotPassword(false); setSuccessMessage(''); }} className="w-full">
                   Back to Sign In
               </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <Input 
                label="Email Address" 
                type="email" 
                value={email} 
                onChange={(e: any) => setEmail(e.target.value)} 
                placeholder="user@luxe.com or admin@luxe.com"
                required 
              />
              {!isForgotPassword && (
                <div className="space-y-1">
                  <Input 
                    label="Password" 
                    type="password" 
                    value={password} 
                    onChange={(e: any) => setPassword(e.target.value)} 
                    placeholder="password"
                    required 
                  />
                  {!isRegister && (
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() => setIsForgotPassword(true)}
                        className="text-xs text-slate-400 hover:text-slate-900 transition-colors"
                      >
                        Forgot Password?
                      </button>
                    </div>
                  )}
                </div>
              )}
              
              {error && <p className="text-red-500 text-sm text-center">{error}</p>}

              <Button type="submit" className="w-full">
                {isForgotPassword ? 'Send Reset Link' : (isRegister ? 'Create Account' : 'Sign In')}
              </Button>
            </form>
          )}

          {!successMessage && (
            <div className="mt-6 text-center">
              {isForgotPassword ? (
                <button
                  onClick={() => setIsForgotPassword(false)}
                  className="text-sm text-slate-500 hover:text-slate-900 transition-colors"
                >
                  Back to Sign In
                </button>
              ) : (
                <button 
                  onClick={() => { setIsRegister(!isRegister); setError(''); }}
                  className="text-sm text-slate-500 hover:text-slate-900 transition-colors"
                >
                  {isRegister ? 'Already have an account? Sign in' : "Don't have an account? Register"}
                </button>
              )}
            </div>
          )}
        </div>
        {!isForgotPassword && !successMessage && (
          <div className="bg-slate-50 p-4 text-center text-xs text-slate-400">
            Demo Credentials: admin@luxe.com / password
          </div>
        )}
      </motion.div>
    </div>
  );
};

const AIStylist = ({ onClose }: { onClose: () => void }) => {
  const [messages, setMessages] = useState<{role: 'user' | 'model', text: string}[]>([
    { role: 'model', text: "Hello! I'm your personal stylist at LuxeMarket. How can I assist you with your wardrobe today?" }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(scrollToBottom, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;
    
    const userMsg = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setIsLoading(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const history = messages.map(m => ({
        role: m.role,
        parts: [{ text: m.text }]
      }));

      const chat = ai.chats.create({
        model: 'gemini-3-flash-preview',
        history: history,
        config: {
          systemInstruction: "You are a sophisticated, high-end fashion stylist for LuxeMarket. Your tone is elegant, helpful, and concise. Recommend products based on the user's request. If they ask about stock or prices, answer generally as you don't have real-time DB access, but guide them to the Shop section. Keep responses under 100 words unless necessary.",
        }
      });

      const result = await chat.sendMessage({ message: userMsg });
      const responseText = result.text || "I apologize, I'm having trouble connecting to the styling service right now.";

      setMessages(prev => [...prev, { role: 'model', text: responseText }]);
    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, { role: 'model', text: "I'm sorry, I encountered an error. Please try again." }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 20, scale: 0.95 }}
      className="fixed bottom-24 right-6 w-96 h-[500px] bg-white rounded-3xl shadow-2xl border border-slate-100 flex flex-col overflow-hidden z-50"
    >
      <div className="p-4 bg-slate-900 text-white flex justify-between items-center">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-teal-400" />
          <h3 className="font-serif font-medium">Luxe AI Stylist</h3>
        </div>
        <button onClick={onClose} className="hover:text-teal-400 transition-colors">
          <X className="w-5 h-5" />
        </button>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50">
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[80%] p-3 rounded-2xl text-sm leading-relaxed ${
              msg.role === 'user' 
                ? 'bg-slate-900 text-white rounded-br-none' 
                : 'bg-white border border-slate-200 text-slate-800 rounded-bl-none shadow-sm'
            }`}>
              {msg.text}
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-white border border-slate-200 p-3 rounded-2xl rounded-bl-none shadow-sm">
              <Loader2 className="w-4 h-4 animate-spin text-teal-600" />
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="p-3 bg-white border-t border-slate-100 flex gap-2">
        <input 
          type="text" 
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder="Ask for styling advice..."
          className="flex-1 bg-slate-50 border-none rounded-xl px-4 py-2 text-sm focus:ring-1 focus:ring-slate-200 focus:outline-none"
        />
        <button 
          onClick={handleSend}
          disabled={isLoading || !input.trim()}
          className="p-2 bg-slate-900 text-white rounded-xl hover:bg-slate-800 disabled:opacity-50 transition-colors"
        >
          <Send className="w-4 h-4" />
        </button>
      </div>
    </motion.div>
  );
};

const SupportChat = ({ onClose }: { onClose: () => void }) => {
  const [messages, setMessages] = useState<{role: 'user' | 'model', text: string}[]>([
    { role: 'model', text: "Hi there! I'm your LuxeMarket support assistant. How can I help you with your order, shipping, or returns today?" }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(scrollToBottom, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;
    
    const userMsg = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setIsLoading(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const history = messages.map(m => ({
        role: m.role,
        parts: [{ text: m.text }]
      }));

      const chat = ai.chats.create({
        model: 'gemini-3-flash-preview',
        history: history,
        config: {
          systemInstruction: "You are a helpful customer support agent for LuxeMarket. You assist with shipping, returns, account issues, and general product questions. Policies: Returns accepted within 30 days. Free shipping over $500. Support email: support@luxe.com. Be polite, professional, and concise.",
        }
      });

      const result = await chat.sendMessage({ message: userMsg });
      const responseText = result.text || "I'm having trouble accessing the support database. Please try again.";

      setMessages(prev => [...prev, { role: 'model', text: responseText }]);
    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, { role: 'model', text: "System error. Please contact support@luxe.com." }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 20, scale: 0.95 }}
      className="fixed bottom-24 right-6 w-96 h-[500px] bg-white rounded-3xl shadow-2xl border border-slate-100 flex flex-col overflow-hidden z-50"
    >
      <div className="p-4 bg-slate-900 text-white flex justify-between items-center">
        <div className="flex items-center gap-2">
          <MessageCircle className="w-4 h-4 text-blue-400" />
          <h3 className="font-serif font-medium">Luxe Support</h3>
        </div>
        <button onClick={onClose} className="hover:text-blue-400 transition-colors">
          <X className="w-5 h-5" />
        </button>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50">
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[80%] p-3 rounded-2xl text-sm leading-relaxed ${
              msg.role === 'user' 
                ? 'bg-slate-900 text-white rounded-br-none' 
                : 'bg-white border border-slate-200 text-slate-800 rounded-bl-none shadow-sm'
            }`}>
              {msg.text}
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-white border border-slate-200 p-3 rounded-2xl rounded-bl-none shadow-sm">
              <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="p-3 bg-white border-t border-slate-100 flex gap-2">
        <input 
          type="text" 
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder="How can we help?"
          className="flex-1 bg-slate-50 border-none rounded-xl px-4 py-2 text-sm focus:ring-1 focus:ring-slate-200 focus:outline-none"
        />
        <button 
          onClick={handleSend}
          disabled={isLoading || !input.trim()}
          className="p-2 bg-slate-900 text-white rounded-xl hover:bg-slate-800 disabled:opacity-50 transition-colors"
        >
          <Send className="w-4 h-4" />
        </button>
      </div>
    </motion.div>
  );
};

const AdminLayout = ({ children, title, view, setView, onLogout }: any) => (
  <div className="flex min-h-screen bg-slate-50">
    <aside className="w-64 bg-slate-900 text-white fixed h-full hidden md:flex flex-col">
      <div className="p-6 border-b border-slate-800">
         <div className="font-serif font-bold text-xl tracking-tight">LuxeAdmin</div>
      </div>
      <nav className="flex-1 p-4 space-y-2">
        <button 
          onClick={() => setView('admin-dashboard')}
          className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${view === 'admin-dashboard' ? 'bg-teal-600 text-white' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}
        >
          <LayoutDashboard className="w-5 h-5" /> Dashboard
        </button>
        <button 
          onClick={() => setView('admin-products')}
          className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${view === 'admin-products' ? 'bg-teal-600 text-white' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}
        >
          <Package className="w-5 h-5" /> Products
        </button>
        <button 
          onClick={() => setView('admin-orders')}
          className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${view === 'admin-orders' ? 'bg-teal-600 text-white' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}
        >
          <ShoppingBag className="w-5 h-5" /> Orders
        </button>
      </nav>
      <div className="p-4 border-t border-slate-800">
        <div className="flex items-center gap-3 px-4 py-3 text-slate-400">
          <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center font-serif text-white">A</div>
          <div className="flex-1 text-sm">
            <div className="text-white">Admin</div>
            <div className="text-xs">admin@luxe.com</div>
          </div>
          <button onClick={onLogout}><LogOut className="w-4 h-4 hover:text-white" /></button>
        </div>
      </div>
    </aside>
    
    <div className="flex-1 md:ml-64">
      <header className="bg-white border-b border-slate-200 px-8 py-6 flex justify-between items-center">
        <h1 className="text-2xl font-serif font-medium text-slate-900">{title}</h1>
        <div className="md:hidden">
           <Button variant="secondary" onClick={() => onLogout()}>Logout</Button>
        </div>
      </header>
      <div className="p-8">
        {children}
      </div>
    </div>
  </div>
);

const AdminDashboard = ({ orders, products, users }: any) => (
  <>
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
         <div className="flex justify-between items-start mb-4">
           <div className="p-2 bg-teal-50 text-teal-600 rounded-lg"><ShoppingBag className="w-6 h-6" /></div>
           <span className="text-xs font-medium text-green-600 bg-green-50 px-2 py-1 rounded-full">+12%</span>
         </div>
         <div className="text-3xl font-semibold text-slate-900 mb-1">{orders.length}</div>
         <div className="text-sm text-slate-500">Total Orders</div>
      </div>
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
         <div className="flex justify-between items-start mb-4">
           <div className="p-2 bg-blue-50 text-blue-600 rounded-lg"><User className="w-6 h-6" /></div>
           <span className="text-xs font-medium text-green-600 bg-green-50 px-2 py-1 rounded-full">+5%</span>
         </div>
         <div className="text-3xl font-semibold text-slate-900 mb-1">{users.length}</div>
         <div className="text-sm text-slate-500">Active Users</div>
      </div>
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
         <div className="flex justify-between items-start mb-4">
           <div className="p-2 bg-purple-50 text-purple-600 rounded-lg"><Package className="w-6 h-6" /></div>
           <span className="text-xs font-medium text-slate-500 bg-slate-50 px-2 py-1 rounded-full">Low Stock</span>
         </div>
         <div className="text-3xl font-semibold text-slate-900 mb-1">{products.length}</div>
         <div className="text-sm text-slate-500">Products Total</div>
      </div>
    </div>
    
    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
      <h3 className="font-serif font-medium text-lg mb-6">Recent Orders</h3>
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="text-xs text-slate-500 uppercase bg-slate-50">
            <tr>
              <th className="px-6 py-3 rounded-l-lg">Order ID</th>
              <th className="px-6 py-3">Customer</th>
              <th className="px-6 py-3">Total</th>
              <th className="px-6 py-3">Status</th>
              <th className="px-6 py-3 rounded-r-lg">Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {orders.slice(0, 5).map((order: any) => (
              <tr key={order.id} className="hover:bg-slate-50 transition-colors">
                <td className="px-6 py-4 font-medium text-slate-900">#{order.id}</td>
                <td className="px-6 py-4">Jane Doe</td>
                <td className="px-6 py-4">${order.total}</td>
                <td className="px-6 py-4">
                  <Badge color={order.status === 'delivered' ? 'green' : order.status === 'shipped' ? 'blue' : 'yellow'}>
                     {order.status}
                  </Badge>
                </td>
                <td className="px-6 py-4 text-slate-500">{order.date}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  </>
);

const AdminProducts = ({ products, setProducts }: { products: Product[], setProducts: React.Dispatch<React.SetStateAction<Product[]>> }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editProduct, setEditProduct] = useState<Partial<Product>>({});
  const [deleteModal, setDeleteModal] = useState({ 
    isOpen: false, 
    productId: null as string | null, 
    productName: '' 
  });

  const handleSave = () => {
    // Basic validation
    if (!editProduct.name || !editProduct.price) {
      alert("Please fill in required fields (Name, Price)");
      return;
    }

    // Format data
    const imageUrl = editProduct.images?.[0] || 'https://images.unsplash.com/photo-1591561954557-26941169b49e?auto=format&fit=crop&q=80&w=800';
    const productData = {
      ...editProduct,
      images: [imageUrl],
      price: Number(editProduct.price),
      stock: Number(editProduct.stock || 0),
      salePrice: editProduct.isOnSale ? Number(editProduct.salePrice) : undefined
    };

    if (editProduct.id) {
      // Edit
      setProducts(prev => prev.map(p => p.id === editProduct.id ? { ...p, ...productData } as Product : p));
    } else {
      // Add
      const newProduct = {
         ...productData, 
         id: Date.now().toString(),
         rating: 0,
         reviews: 0,
      } as Product;
      setProducts(prev => [...prev, newProduct]);
    }
    setIsEditing(false);
    setEditProduct({});
  };

  const requestDelete = (product: Product) => {
    setDeleteModal({
        isOpen: true,
        productId: product.id,
        productName: product.name
    });
  };

  const confirmDelete = () => {
    if (deleteModal.productId) {
        setProducts(prev => prev.filter(p => p.id !== deleteModal.productId));
        setDeleteModal({ isOpen: false, productId: null, productName: '' });
    }
  };

  return (
    <>
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex justify-between items-center">
           <div className="relative w-64">
             <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
             <input placeholder="Search products..." className="w-full pl-10 pr-4 py-2 bg-slate-50 rounded-lg text-sm outline-none" />
           </div>
           <Button onClick={() => { setEditProduct({}); setIsEditing(true); }} className="px-4 py-2 text-sm">
             <Plus className="w-4 h-4" /> Add Product
           </Button>
        </div>
        
        <table className="w-full text-sm text-left">
          <thead className="text-xs text-slate-500 uppercase bg-slate-50">
            <tr>
              <th className="px-6 py-4">Product</th>
              <th className="px-6 py-4">Category</th>
              <th className="px-6 py-4">Price</th>
              <th className="px-6 py-4">Stock</th>
              <th className="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {products.map(product => (
              <tr key={product.id} className="hover:bg-slate-50">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <img src={product.images[0]} className="w-10 h-10 rounded-lg object-cover bg-slate-100" />
                    <span className="font-medium text-slate-900">{product.name}</span>
                  </div>
                </td>
                <td className="px-6 py-4">{product.category}</td>
                <td className="px-6 py-4">${product.price}</td>
                <td className="px-6 py-4">{product.stock}</td>
                <td className="px-6 py-4 text-right">
                  <div className="flex justify-end gap-2">
                    <button onClick={() => { setEditProduct(product); setIsEditing(true); }} className="p-2 hover:bg-slate-200 rounded-lg text-slate-500"><Edit2 className="w-4 h-4" /></button>
                    <button onClick={() => requestDelete(product)} className="p-2 hover:bg-red-50 rounded-lg text-red-500"><Trash2 className="w-4 h-4" /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Edit Modal (re-using existing implementation, just omitted for brevity if unchanged logic, but including render code for completeness in XML) */}
      <AnimatePresence>
        {isEditing && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]"
            >
              {/* ... (Same as previous Edit Modal content) ... */}
               <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                <h3 className="text-xl font-serif font-bold text-slate-900">
                  {editProduct.id ? 'Edit Product' : 'Add New Product'}
                </h3>
                <button onClick={() => setIsEditing(false)} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
                  <X className="w-5 h-5 text-slate-500" />
                </button>
              </div>
              
              <div className="p-8 overflow-y-auto space-y-6">
                {/* Basic Info */}
                <div className="grid md:grid-cols-2 gap-6">
                  <Input 
                    label="Product Name" 
                    value={editProduct.name || ''} 
                    onChange={(e: any) => setEditProduct({...editProduct, name: e.target.value})} 
                    placeholder="e.g. Leather Tote"
                  />
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">Category</label>
                    <select 
                      className="px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:border-slate-900 focus:outline-none transition-colors"
                      value={editProduct.category || ''}
                      onChange={(e) => setEditProduct({...editProduct, category: e.target.value})}
                    >
                      <option value="">Select Category...</option>
                      {CATEGORIES.slice(1).map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                </div>

                {/* Pricing & Stock */}
                <div className="grid md:grid-cols-3 gap-6">
                  <Input 
                    label="Price ($)" 
                    type="number" 
                    value={editProduct.price || ''} 
                    onChange={(e: any) => setEditProduct({...editProduct, price: e.target.value})} 
                    placeholder="0.00"
                  />
                   <Input 
                    label="Stock Qty" 
                    type="number" 
                    value={editProduct.stock || ''} 
                    onChange={(e: any) => setEditProduct({...editProduct, stock: e.target.value})} 
                    placeholder="0"
                  />
                  {editProduct.isOnSale && (
                    <Input 
                      label="Sale Price ($)" 
                      type="number" 
                      value={editProduct.salePrice || ''} 
                      onChange={(e: any) => setEditProduct({...editProduct, salePrice: e.target.value})} 
                      placeholder="0.00"
                      className="border-red-200 bg-red-50 focus:border-red-500"
                    />
                  )}
                </div>

                {/* Description */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">Description</label>
                  <textarea 
                    className="px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:border-slate-900 focus:outline-none transition-colors min-h-[100px] resize-none"
                    value={editProduct.description || ''}
                    onChange={(e) => setEditProduct({...editProduct, description: e.target.value})}
                    placeholder="Product details..."
                  />
                </div>

                {/* Image URL */}
                <div className="space-y-4">
                   <Input 
                    label="Image URL" 
                    value={editProduct.images?.[0] || ''} 
                    onChange={(e: any) => setEditProduct({...editProduct, images: [e.target.value]})} 
                    placeholder="https://..."
                  />
                </div>

                {/* Toggles */}
                <div className="flex gap-6 pt-2">
                  <label className="flex items-center gap-3 cursor-pointer group">
                    <div className={`w-6 h-6 rounded border flex items-center justify-center transition-colors ${editProduct.isNew ? 'bg-teal-600 border-teal-600' : 'border-slate-300 bg-white'}`}>
                      {editProduct.isNew && <Check className="w-4 h-4 text-white" />}
                    </div>
                    <input 
                      type="checkbox" 
                      className="hidden" 
                      checked={!!editProduct.isNew} 
                      onChange={(e) => setEditProduct({...editProduct, isNew: e.target.checked})} 
                    />
                    <span className="text-sm font-medium text-slate-700 group-hover:text-slate-900">New Arrival</span>
                  </label>

                  <label className="flex items-center gap-3 cursor-pointer group">
                    <div className={`w-6 h-6 rounded border flex items-center justify-center transition-colors ${editProduct.isOnSale ? 'bg-red-500 border-red-500' : 'border-slate-300 bg-white'}`}>
                      {editProduct.isOnSale && <Check className="w-4 h-4 text-white" />}
                    </div>
                    <input 
                      type="checkbox" 
                      className="hidden" 
                      checked={!!editProduct.isOnSale} 
                      onChange={(e) => setEditProduct({...editProduct, isOnSale: e.target.checked})} 
                    />
                    <span className="text-sm font-medium text-slate-700 group-hover:text-slate-900">On Sale</span>
                  </label>
                </div>
              </div>

              <div className="p-6 border-t border-slate-100 bg-slate-50/50 flex justify-end gap-3">
                <Button variant="ghost" onClick={() => setIsEditing(false)}>Cancel</Button>
                <Button onClick={handleSave}>
                  {editProduct.id ? 'Save Changes' : 'Create Product'}
                </Button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {deleteModal.isOpen && (
          <DeleteConfirmationModal
            isOpen={deleteModal.isOpen}
            onClose={() => setDeleteModal({ ...deleteModal, isOpen: false })}
            onConfirm={confirmDelete}
            title="Delete Product?"
            message={<span>Are you sure you want to delete <strong>{deleteModal.productName}</strong>? This action cannot be undone.</span>}
          />
        )}
      </AnimatePresence>
    </>
  );
};

const AdminOrders = ({ orders, setOrders }: any) => {
  const updateStatus = (id: string, status: Order['status']) => {
    setOrders((prev: Order[]) => prev.map(o => o.id === id ? { ...o, status } : o));
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
      <table className="w-full text-sm text-left">
        <thead className="text-xs text-slate-500 uppercase bg-slate-50">
          <tr>
            <th className="px-6 py-4">Order ID</th>
            <th className="px-6 py-4">Date</th>
            <th className="px-6 py-4">Total</th>
            <th className="px-6 py-4">Status</th>
            <th className="px-6 py-4 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {orders.map((order: any) => (
            <tr key={order.id} className="hover:bg-slate-50">
              <td className="px-6 py-4 font-medium">#{order.id}</td>
              <td className="px-6 py-4 text-slate-500">{order.date}</td>
              <td className="px-6 py-4 font-medium">${order.total}</td>
              <td className="px-6 py-4">
                <Badge color={order.status === 'delivered' ? 'green' : order.status === 'shipped' ? 'blue' : 'yellow'}>
                   {order.status}
                </Badge>
              </td>
              <td className="px-6 py-4 text-right">
                <div className="flex justify-end gap-2">
                   {order.status === 'pending' && (
                     <Button variant="secondary" className="px-3 py-1 text-xs h-auto" onClick={() => updateStatus(order.id, 'shipped')}>
                       Mark Shipped
                     </Button>
                   )}
                   {order.status === 'shipped' && (
                     <Button variant="accent" className="px-3 py-1 text-xs h-auto" onClick={() => updateStatus(order.id, 'delivered')}>
                       Mark Delivered
                     </Button>
                   )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

// --- Main App Component ---

export default function App() {
  const [view, setView] = useState<'home' | 'shop' | 'product-detail' | 'profile' | 'admin-dashboard' | 'admin-products' | 'admin-orders'>('home');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isStylistOpen, setIsStylistOpen] = useState(false);
  const [isSupportOpen, setIsSupportOpen] = useState(false);
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [toasts, setToasts] = useState<{id: number, message: string, type: 'success' | 'info'}[]>([]);
  
  // Data State
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [user, setUser] = useState<UserType | null>(() => {
    // Initialize active user from localStorage
    if (typeof window !== 'undefined') {
      const savedUser = localStorage.getItem('luxe_active_user');
      return savedUser ? JSON.parse(savedUser) : null;
    }
    return null;
  });
  const [users, setUsers] = useState<UserType[]>(() => {
    // Initialize users from localStorage or fall back to MOCK_USERS
    if (typeof window !== 'undefined') {
      const savedUsers = localStorage.getItem('luxe_users');
      return savedUsers ? JSON.parse(savedUsers) : MOCK_USERS;
    }
    return MOCK_USERS;
  });
  const [orders, setOrders] = useState<Order[]>(INITIAL_ORDERS);
  
  // Persistence
  useEffect(() => {
    const savedCart = localStorage.getItem('luxe_cart');
    if (savedCart) setCart(JSON.parse(savedCart));
    const savedWishlist = localStorage.getItem('luxe_wishlist');
    if (savedWishlist) setWishlist(JSON.parse(savedWishlist));
  }, []);

  useEffect(() => {
    localStorage.setItem('luxe_cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem('luxe_wishlist', JSON.stringify(wishlist));
  }, [wishlist]);

  // Persist users whenever they change
  useEffect(() => {
    localStorage.setItem('luxe_users', JSON.stringify(users));
  }, [users]);

  // Persist active user
  useEffect(() => {
    if (user) {
      localStorage.setItem('luxe_active_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('luxe_active_user');
    }
  }, [user]);

  // Toast Helper
  const addToast = (message: string, type: 'success' | 'info' = 'success') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 3000);
  };

  // Auth Handling
  const handleLogin = (u: UserType) => {
    setUser(u);
    addToast(`Welcome back, ${u.name}!`);
    // If admin, go to dashboard
    if (u.role === 'admin') {
      setView('admin-dashboard');
    } else {
      setView('profile');
    }
  };

  const handleRegister = (newUser: UserType) => {
    setUsers(prev => [...prev, newUser]);
    handleLogin(newUser);
  };

  const handleLogout = () => {
    setUser(null);
    addToast('Logged out successfully', 'info');
    setView('home');
  };

  // Cart Logic
  const addToCart = (product: Product) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item);
      }
      return [...prev, { ...product, quantity: 1 }];
    });
    addToast(`Added ${product.name} to cart`);
    setIsCartOpen(true);
  };

  const removeFromCart = (id: string) => {
    setCart(prev => prev.filter(item => item.id !== id));
  };

  const cartTotal = cart.reduce((sum, item) => sum + (item.salePrice || item.price) * item.quantity, 0);

  const toggleWishlist = (id: string) => {
    if (wishlist.includes(id)) {
      setWishlist(prev => prev.filter(wid => wid !== id));
      addToast('Removed from wishlist', 'info');
    } else {
      setWishlist(prev => [...prev, id]);
      addToast('Added to wishlist');
    }
  };

  const handlePaymentSuccess = () => {
    const newOrder: Order = {
      id: `ord_${Date.now()}`,
      date: new Date().toISOString().split('T')[0],
      items: [...cart],
      total: cartTotal,
      status: 'pending'
    };
    setOrders(prev => [newOrder, ...prev]);
    setCart([]);
    setIsCheckoutOpen(false);
    addToast('Order placed successfully!');
    if (user) setView('profile');
  };

  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          p.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCat = activeCategory === 'All' || p.category === activeCategory;
    return matchesSearch && matchesCat;
  });

  const navigateToProduct = (product: Product) => {
    setSelectedProduct(product);
    setView('product-detail');
  };

  // --- Views ---

  const HomeView = () => (
    <div className="space-y-24 pb-20 overflow-hidden">
      {/* Hero */}
      <section className="relative h-[85vh] flex items-center justify-center overflow-hidden bg-slate-900">
        {/* Ambient Background Motion */}
        <motion.div 
          className="absolute inset-0 opacity-40"
          animate={{
            background: [
              "radial-gradient(circle at 50% 50%, #0d9488 0%, transparent 50%)",
              "radial-gradient(circle at 80% 20%, #4f46e5 0%, transparent 50%)",
              "radial-gradient(circle at 20% 80%, #0d9488 0%, transparent 50%)",
              "radial-gradient(circle at 50% 50%, #0d9488 0%, transparent 50%)",
            ]
          }}
          transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
        />
        <div className="absolute inset-0 backdrop-blur-3xl" />
        <BlobBackground />

        <div className="relative z-10 text-center text-white space-y-6 max-w-4xl px-6">
          <div className="overflow-hidden">
             <AnimatedText text="Redefining Modern Luxury" className="text-5xl md:text-7xl font-serif font-bold leading-tight" delay={0.2} />
          </div>
          
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 1 }}
            className="text-lg md:text-xl text-white/90 font-light"
          >
            Curated essentials for the contemporary lifestyle.
          </motion.p>
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 1.2 }}
            className="flex gap-4 justify-center pt-4"
          >
            <Button variant="primary" className="bg-black text-white hover:bg-gray-800" onClick={() => setView('shop')}>
              Shop Collection
            </Button>
          </motion.div>
        </div>
      </section>

      {/* Featured Categories */}
      <section className="max-w-7xl mx-auto px-6 relative">
        <div className="flex justify-between items-end mb-12">
          <h2 className="text-3xl font-serif font-medium text-slate-900">Curated Categories</h2>
          <button onClick={() => setView('shop')} className="text-slate-500 hover:text-teal-600 flex items-center gap-1">
            View all <ArrowRight className="w-4 h-4" />
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {['Bags', 'Jewelry', 'Timepieces'].map((cat, idx) => (
            <motion.div 
              key={cat}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.1 }}
              className="relative aspect-[3/4] rounded-3xl overflow-hidden cursor-pointer group"
              onClick={() => { setActiveCategory(cat); setView('shop'); }}
            >
              <img 
                src={products.find(p => p.category === cat)?.images[0]} 
                alt={cat}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
              <div className="absolute bottom-6 left-6 text-white">
                <h3 className="text-2xl font-serif">{cat}</h3>
                <span className="text-sm text-white/80 group-hover:text-white transition-colors">Explore Category</span>
              </div>
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  );

  const ShopView = () => (
    <div className="max-w-7xl mx-auto px-6 py-12 space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-center gap-6">
        <h1 className="text-4xl font-serif font-medium text-slate-900">Collection</h1>
        <div className="flex items-center gap-4 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-full text-sm focus:outline-none focus:border-slate-900"
            />
          </div>
          <Button variant="secondary" className="px-4 py-2 text-sm">
            <Filter className="w-4 h-4" /> Filter
          </Button>
        </div>
      </div>
      
      {/* Categories */}
      <div className="flex gap-2 overflow-x-auto pb-2 hide-scrollbar">
        {CATEGORIES.map(cat => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`px-6 py-2 rounded-full whitespace-nowrap text-sm font-medium transition-colors ${
              activeCategory === cat 
                ? 'bg-slate-900 text-white' 
                : 'bg-white text-slate-600 hover:bg-slate-100'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <motion.div 
        layout
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8"
      >
        <AnimatePresence>
          {filteredProducts.map(product => (
            <ProductCard 
              key={product.id} 
              product={product} 
              isWishlisted={wishlist.includes(product.id)}
              onToggleWishlist={toggleWishlist}
              onClick={() => navigateToProduct(product)} 
            />
          ))}
        </AnimatePresence>
      </motion.div>
      
      {filteredProducts.length === 0 && (
        <div className="text-center py-24 text-slate-500">
          No products found matching your criteria.
        </div>
      )}
    </div>
  );

  const ProductDetailView = () => {
    if (!selectedProduct) return null;
    const isLiked = wishlist.includes(selectedProduct.id);

    return (
      <div className="max-w-7xl mx-auto px-6 py-12">
        <button onClick={() => setView('shop')} className="mb-8 text-slate-500 hover:text-slate-900 flex items-center gap-2">
          ← Back to Collection
        </button>
        <div className="grid md:grid-cols-2 gap-12">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-4"
          >
            <div className="aspect-[4/5] rounded-3xl overflow-hidden bg-slate-100 relative">
              <img src={selectedProduct.images[0]} alt={selectedProduct.name} className="w-full h-full object-cover" />
              <div className="absolute top-4 left-4 flex gap-2">
                {selectedProduct.isNew && <Badge color="teal">New Arrival</Badge>}
                {selectedProduct.isOnSale && <Badge color="red">Sale</Badge>}
              </div>
            </div>
          </motion.div>
          
          <motion.div 
             initial={{ opacity: 0, x: 20 }}
             animate={{ opacity: 1, x: 0 }}
             transition={{ delay: 0.2 }}
             className="space-y-8"
          >
            <div>
              <div className="flex justify-between items-start">
                 <h1 className="text-4xl font-serif font-medium text-slate-900 mb-2">{selectedProduct.name}</h1>
                 <button 
                  onClick={() => toggleWishlist(selectedProduct.id)}
                  className="p-3 rounded-full bg-slate-50 hover:bg-red-50 transition-colors"
                 >
                   <Heart className={`w-6 h-6 ${isLiked ? 'fill-red-500 text-red-500' : 'text-slate-400'}`} />
                 </button>
              </div>
              <div className="flex items-center gap-4 text-sm text-slate-500">
                <span className="bg-slate-100 px-2 py-1 rounded text-slate-900">{selectedProduct.category}</span>
                <div className="flex items-center gap-1 text-amber-500">
                  <Star className="w-4 h-4 fill-current" />
                  <span className="text-slate-700 font-medium">{selectedProduct.rating}</span>
                  <span className="text-slate-400">({selectedProduct.reviews} reviews)</span>
                </div>
              </div>
            </div>

            <div className="text-3xl font-medium text-slate-900">
              ${selectedProduct.salePrice || selectedProduct.price}
              {selectedProduct.salePrice && (
                 <span className="ml-4 text-xl text-slate-400 line-through">${selectedProduct.price}</span>
              )}
            </div>

            <p className="text-lg text-slate-600 leading-relaxed font-light">
              {selectedProduct.description}
            </p>

            <div className="pt-8 border-t border-slate-100 space-y-4">
               <Button onClick={() => addToCart(selectedProduct)} className="w-full justify-center">
                 Add to Cart - ${(selectedProduct.salePrice || selectedProduct.price).toFixed(2)}
               </Button>
               <div className="flex gap-4 justify-center text-sm text-slate-500">
                 <span>Free Shipping</span> • <span>30-Day Returns</span> • <span>Secure Checkout</span>
               </div>
            </div>
          </motion.div>
        </div>
      </div>
    );
  };

  const ProfileView = () => {
    if (!user) return null;
    const [activeTab, setActiveTab] = useState<'overview' | 'orders' | 'wishlist' | 'settings'>('overview');
    const [settingsForm, setSettingsForm] = useState({
      name: user.name,
      phone: user.phone || ''
    });

    const wishlistedProducts = products.filter(p => wishlist.includes(p.id));

    return (
      <div className="max-w-6xl mx-auto px-6 py-12 flex flex-col md:flex-row gap-12">
        {/* Sidebar Nav */}
        <div className="w-full md:w-64 flex-shrink-0 space-y-8">
           <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-2xl border border-slate-100">
             <div className="w-12 h-12 rounded-full bg-slate-200 flex items-center justify-center text-xl font-serif text-slate-500">
               {user.name.charAt(0)}
             </div>
             <div className="overflow-hidden">
               <h3 className="font-medium text-slate-900 truncate">{user.name}</h3>
               <p className="text-xs text-slate-500 truncate">{user.email}</p>
             </div>
           </div>

           <nav className="space-y-1">
             {[
               { id: 'overview', icon: LayoutDashboard, label: 'Overview' },
               { id: 'orders', icon: Package, label: 'Orders' },
               { id: 'wishlist', icon: Heart, label: 'Wishlist' },
               { id: 'settings', icon: Settings, label: 'Settings' }
             ].map((item) => (
               <button
                 key={item.id}
                 onClick={() => setActiveTab(item.id as any)}
                 className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                   activeTab === item.id 
                     ? 'bg-slate-900 text-white shadow-md' 
                     : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
                 }`}
               >
                 <item.icon className="w-4 h-4" />
                 <span className="text-sm font-medium">{item.label}</span>
               </button>
             ))}
             <button 
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-red-500 hover:bg-red-50 transition-colors mt-8"
             >
               <LogOut className="w-4 h-4" />
               <span className="text-sm font-medium">Sign Out</span>
             </button>
           </nav>
        </div>

        {/* Content Area */}
        <div className="flex-1 min-h-[500px]">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
            >
              {activeTab === 'overview' && (
                <div className="space-y-8">
                  <h2 className="text-2xl font-serif font-medium">Overview</h2>
                  {/* Loyalty Card */}
                  <div className="relative overflow-hidden rounded-3xl bg-slate-900 text-white p-8 md:p-12 shadow-2xl">
                    <div className="absolute top-0 right-0 p-32 bg-teal-600/20 blur-3xl rounded-full translate-x-1/2 -translate-y-1/2" />
                    <div className="relative z-10 flex flex-col md:flex-row justify-between items-center gap-8">
                      <div className="space-y-2">
                        <h3 className="text-sm uppercase tracking-widest text-teal-400 font-semibold">Luxe Membership</h3>
                        <div className="text-5xl font-serif font-medium">{user.points} <span className="text-2xl text-slate-400">pts</span></div>
                        <p className="text-slate-400">Silver Tier Member</p>
                      </div>
                      <div className="w-full md:w-auto p-6 bg-white/10 backdrop-blur-md rounded-2xl border border-white/10">
                        <div className="text-sm text-slate-300 mb-1">Next Reward</div>
                        <div className="text-xl font-medium">$50 Credit at 1500 pts</div>
                        <div className="w-full bg-white/20 h-1 mt-3 rounded-full overflow-hidden">
                          <div className="bg-teal-400 h-full w-[80%]" />
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
                      <div className="flex items-center gap-3 mb-4">
                        <div className="p-2 bg-blue-50 text-blue-600 rounded-lg"><Package className="w-5 h-5"/></div>
                        <h3 className="font-medium">Total Orders</h3>
                      </div>
                      <p className="text-3xl font-semibold">{orders.length}</p>
                    </div>
                    <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
                      <div className="flex items-center gap-3 mb-4">
                         <div className="p-2 bg-rose-50 text-rose-600 rounded-lg"><Heart className="w-5 h-5"/></div>
                         <h3 className="font-medium">Wishlist Items</h3>
                      </div>
                      <p className="text-3xl font-semibold">{wishlistedProducts.length}</p>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'orders' && (
                <div className="space-y-6">
                  <h2 className="text-2xl font-serif font-medium">Order History</h2>
                  {orders.length === 0 ? (
                    <div className="text-center py-20 bg-slate-50 rounded-2xl border border-slate-100 border-dashed">
                      <Package className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                      <p className="text-slate-500">No orders yet.</p>
                      <Button variant="ghost" onClick={() => setView('shop')} className="mt-4">Start Shopping</Button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {orders.map((order, idx) => (
                        <motion.div 
                          key={order.id}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: idx * 0.1 }}
                          className="bg-white border border-slate-100 rounded-2xl p-6 hover:shadow-md transition-shadow"
                        >
                          <div className="flex flex-wrap justify-between items-center gap-4 mb-4 pb-4 border-b border-slate-50">
                            <div>
                               <div className="font-medium text-slate-900">Order #{order.id}</div>
                               <div className="text-sm text-slate-500">{order.date}</div>
                            </div>
                            <div className="flex items-center gap-4">
                               <Badge color={order.status === 'delivered' ? 'green' : order.status === 'shipped' ? 'blue' : 'yellow'}>
                                 {order.status}
                               </Badge>
                               <span className="font-medium">${order.total}</span>
                            </div>
                          </div>
                          <div className="flex gap-4 overflow-x-auto pb-2">
                             {order.items.map((item, i) => (
                               <div key={i} className="flex-shrink-0 w-16 h-16 rounded-lg bg-slate-100 overflow-hidden relative group">
                                 <img src={item.images[0]} className="w-full h-full object-cover" />
                                 <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-white text-xs">
                                   x{item.quantity}
                                 </div>
                               </div>
                             ))}
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'wishlist' && (
                <div className="space-y-6">
                  <h2 className="text-2xl font-serif font-medium">My Wishlist</h2>
                  {wishlistedProducts.length === 0 ? (
                    <div className="text-center py-20 bg-slate-50 rounded-2xl border border-slate-100 border-dashed">
                      <HeartIcon className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                      <p className="text-slate-500">Your wishlist is empty.</p>
                      <Button variant="ghost" onClick={() => setView('shop')} className="mt-4">Explore Collection</Button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                      {wishlistedProducts.map(product => (
                        <ProductCard 
                          key={product.id} 
                          product={product} 
                          isWishlisted={true}
                          onToggleWishlist={toggleWishlist}
                          onClick={() => navigateToProduct(product)} 
                        />
                      ))}
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'settings' && (
                <div className="space-y-8">
                  <h2 className="text-2xl font-serif font-medium">Account Settings</h2>
                  <div className="bg-white border border-slate-100 rounded-2xl p-8 space-y-6">
                    <div className="grid md:grid-cols-2 gap-6">
                       <Input 
                         label="Full Name" 
                         value={settingsForm.name} 
                         onChange={(e: any) => setSettingsForm({...settingsForm, name: e.target.value})}
                       />
                       <Input label="Email Address" defaultValue={user.email} disabled />
                    </div>
                    <Input 
                      label="Phone Number" 
                      placeholder="+1 (555) 000-0000" 
                      value={settingsForm.phone}
                      onChange={(e: any) => setSettingsForm({...settingsForm, phone: e.target.value})}
                    />
                    
                    <div className="pt-6 border-t border-slate-100">
                      <h3 className="font-medium mb-4">Password</h3>
                      <div className="grid md:grid-cols-2 gap-6">
                        <Input type="password" label="Current Password" />
                        <Input type="password" label="New Password" />
                      </div>
                    </div>
                    
                    <div className="flex justify-end pt-4">
                      <Button onClick={() => {
                        if (window.confirm('Are you sure you want to save changes?')) {
                          const updatedUser = { ...user, name: settingsForm.name, phone: settingsForm.phone };
                          setUser(updatedUser);
                          setUsers(prev => prev.map(u => u.id === user.id ? updatedUser : u));
                          addToast('Settings saved successfully');
                        }
                      }}>Save Changes</Button>
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    );
  };

  // --- Main App Render ---

  if (view.startsWith('admin-')) {
    return (
      <AdminLayout 
        title={view === 'admin-dashboard' ? 'Overview' : view === 'admin-products' ? 'Product Management' : 'Order Management'} 
        view={view} 
        setView={setView} 
        onLogout={handleLogout}
      >
        {view === 'admin-dashboard' && <AdminDashboard orders={orders} products={products} users={users} />}
        {view === 'admin-products' && <AdminProducts products={products} setProducts={setProducts} />}
        {view === 'admin-orders' && <AdminOrders orders={orders} setOrders={setOrders} />}
      </AdminLayout>
    );
  }

  // Normal User Layout
  return (
    <div className="min-h-screen bg-white text-slate-900 font-sans selection:bg-teal-100 relative">
      {/* Toast Container */}
      <div className="fixed bottom-6 left-6 z-[100] flex flex-col gap-2 pointer-events-none">
         <AnimatePresence>
           {toasts.map(t => (
             <Toast key={t.id} message={t.message} type={t.type} />
           ))}
         </AnimatePresence>
      </div>

      {/* Navigation */}
      <nav className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-8">
            <div className="text-2xl font-serif font-bold tracking-tight cursor-pointer" onClick={() => setView('home')}>
              LuxeMarket
            </div>
            <div className="hidden md:flex gap-6 text-sm font-medium text-slate-600">
              <button onClick={() => setView('home')} className={`hover:text-slate-900 transition-colors ${view === 'home' ? 'text-slate-900' : ''}`}>Home</button>
              <button onClick={() => setView('shop')} className={`hover:text-slate-900 transition-colors ${view === 'shop' ? 'text-slate-900' : ''}`}>Shop</button>
              {user && <button onClick={() => setView('profile')} className={`hover:text-slate-900 transition-colors ${view === 'profile' ? 'text-slate-900' : ''}`}>Profile</button>}
            </div>
          </div>
          <div className="flex items-center gap-4">
            <button className="p-2 hover:bg-slate-100 rounded-full transition-colors">
              <Search className="w-5 h-5 text-slate-600" />
            </button>
            <button className="p-2 hover:bg-slate-100 rounded-full transition-colors relative" onClick={() => setIsCartOpen(true)}>
              <ShoppingBag className="w-5 h-5 text-slate-600" />
              {cart.length > 0 && (
                <span className="absolute top-1 right-1 w-2 h-2 bg-teal-500 rounded-full animate-pulse" />
              )}
            </button>
            <button 
              className={`p-2 rounded-full transition-colors ${user ? 'bg-slate-100 text-slate-900' : 'hover:bg-slate-100 text-slate-600'}`}
              onClick={() => user ? setView('profile') : setIsLoginOpen(true)}
            >
              <User className="w-5 h-5" />
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main>
        <AnimatePresence mode="wait">
          <motion.div
            key={view}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="min-h-[calc(100vh-80px)]"
          >
            {view === 'home' && <HomeView />}
            {view === 'shop' && <ShopView />}
            {view === 'product-detail' && <ProductDetailView />}
            {view === 'profile' && <ProfileView />}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-100 py-16 relative overflow-hidden">
        <BlobBackground />
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-4 gap-12 relative z-10">
           <div>
             <h4 className="font-serif font-bold text-lg mb-4">LuxeMarket</h4>
             <p className="text-slate-500 text-sm leading-relaxed">
               Elevating the everyday through curated design and exceptional quality.
             </p>
           </div>
           <div>
             <h4 className="font-semibold mb-4">Shop</h4>
             <ul className="space-y-2 text-sm text-slate-500">
               <li>New Arrivals</li>
               <li>Best Sellers</li>
               <li>Accessories</li>
               <li>Gift Cards</li>
             </ul>
           </div>
           <div>
             <h4 className="font-semibold mb-4">Support</h4>
             <ul className="space-y-2 text-sm text-slate-500">
               <li>Contact Us</li>
               <li>Shipping & Returns</li>
               <li>FAQ</li>
               <li>Size Guide</li>
             </ul>
           </div>
           <div>
             <h4 className="font-semibold mb-4">Stay Connected</h4>
             <div className="flex gap-2 mb-4">
               <Input placeholder="Enter your email" />
               <Button variant="primary" className="px-4"><ArrowRight className="w-4 h-4" /></Button>
             </div>
           </div>
        </div>
      </footer>

      {/* Login Modal */}
      <AnimatePresence>
        {isLoginOpen && (
          <LoginModal 
            isOpen={isLoginOpen} 
            onClose={() => setIsLoginOpen(false)} 
            onLogin={handleLogin}
            onRegister={handleRegister}
            users={users}
          />
        )}
      </AnimatePresence>

       {/* Checkout Modal */}
       <AnimatePresence>
        {isCheckoutOpen && (
          <CheckoutModal 
            isOpen={isCheckoutOpen} 
            onClose={() => setIsCheckoutOpen(false)} 
            total={cartTotal}
            onComplete={handlePaymentSuccess}
          />
        )}
      </AnimatePresence>

      {/* Cart Drawer */}
      <AnimatePresence>
        {isCartOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsCartOpen(false)}
              className="fixed inset-0 bg-black/20 backdrop-blur-sm z-50"
            />
            <motion.div 
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed right-0 top-0 bottom-0 w-full max-w-md bg-white shadow-2xl z-50 flex flex-col"
            >
              <div className="p-6 flex justify-between items-center border-b border-slate-100">
                <h2 className="text-2xl font-serif font-medium">Your Cart ({cart.length})</h2>
                <button onClick={() => setIsCartOpen(false)} className="p-2 hover:bg-slate-100 rounded-full">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                {cart.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-slate-500 space-y-4">
                    <ShoppingBag className="w-12 h-12 opacity-20" />
                    <p>Your shopping bag is empty.</p>
                    <Button variant="secondary" onClick={() => { setIsCartOpen(false); setView('shop'); }}>
                      Start Shopping
                    </Button>
                  </div>
                ) : (
                  cart.map(item => (
                    <motion.div 
                      layout
                      key={item.id} 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex gap-4"
                    >
                      <div className="w-20 h-24 bg-slate-100 rounded-xl overflow-hidden flex-shrink-0">
                        <img src={item.images[0]} alt={item.name} className="w-full h-full object-cover" />
                      </div>
                      <div className="flex-1 flex flex-col justify-between">
                        <div>
                          <h3 className="font-medium text-slate-900">{item.name}</h3>
                          <p className="text-sm text-slate-500">{item.category}</p>
                        </div>
                        <div className="flex justify-between items-end">
                          <span className="font-medium">${item.salePrice || item.price}</span>
                          <div className="flex items-center gap-3">
                            <span className="text-sm text-slate-500">Qty: {item.quantity}</span>
                            <button onClick={() => removeFromCart(item.id)} className="text-slate-400 hover:text-red-500 transition-colors">
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ))
                )}
              </div>
              {cart.length > 0 && (
                <div className="p-6 border-t border-slate-100 space-y-4">
                  <div className="flex justify-between text-lg font-medium">
                    <span>Total</span>
                    <span>${cartTotal.toFixed(2)}</span>
                  </div>
                  <Button className="w-full justify-center" onClick={() => { setIsCartOpen(false); setIsCheckoutOpen(true); }}>
                    Checkout
                  </Button>
                </div>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Support Chat FAB */}
      <motion.button
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => { setIsSupportOpen(!isSupportOpen); setIsStylistOpen(false); }}
        className="fixed bottom-6 right-24 w-14 h-14 bg-white text-slate-900 border border-slate-200 rounded-full shadow-lg flex items-center justify-center z-40 hover:bg-slate-50 transition-colors"
      >
        {isSupportOpen ? <X className="w-6 h-6" /> : <MessageCircle className="w-6 h-6 text-slate-900" />}
      </motion.button>

      {/* AI Stylist FAB */}
      <motion.button
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => { setIsStylistOpen(!isStylistOpen); setIsSupportOpen(false); }}
        className="fixed bottom-6 right-6 w-14 h-14 bg-slate-900 text-white rounded-full shadow-lg flex items-center justify-center z-40 hover:bg-slate-800 transition-colors"
      >
        {isStylistOpen ? <X className="w-6 h-6" /> : <Sparkles className="w-6 h-6 text-teal-400" />}
      </motion.button>

      {/* AI Stylist Window */}
      <AnimatePresence>
        {isStylistOpen && <AIStylist onClose={() => setIsStylistOpen(false)} />}
      </AnimatePresence>

      {/* Support Chat Window */}
      <AnimatePresence>
        {isSupportOpen && <SupportChat onClose={() => setIsSupportOpen(false)} />}
      </AnimatePresence>
    </div>
  );
}