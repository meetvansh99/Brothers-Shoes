import React, { useState, useEffect } from 'react';
import { ShoppingBag, ArrowUpRight, Phone, Instagram, MapPin, MessageCircle, Menu, X, Lock, Eye, Check, HelpCircle } from 'lucide-react';
import { db, auth } from './firebase'; 
import { collection, getDocs } from 'firebase/firestore'; 
import { signInWithEmailAndPassword } from 'firebase/auth';
import Admin from './Admin';

function App() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isAdminMode, setIsAdminMode] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Data States
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [category, setCategory] = useState('All');
  const [selectedProduct, setSelectedProduct] = useState(null);

  // --- CONTACTS ---
  const WHATSAPP_NUMBER = "916352246544"; 
  const INSTAGRAM_LINK = "https://www.instagram.com/syntax_star?igsh=MW1tcnZtd3Rod2E1aA==";

  useEffect(() => {
    const fetchProducts = async () => {
      const querySnapshot = await getDocs(collection(db, "products"));
      const list = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setProducts(list);
      setFilteredProducts(list);
    };
    fetchProducts();
  }, [isAdminMode]);

  useEffect(() => {
    if (category === 'All') {
      setFilteredProducts(products);
    } else {
      setFilteredProducts(products.filter(p => p.category === category));
    }
  }, [category, products]);

  const handleLogin = async () => {
    setError(''); setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      setIsAdminMode(true); setShowLoginModal(false);
    } catch (err) { setError("Invalid Credentials"); }
    setLoading(false);
  };

  // --- 🛒 BUY MESSAGE (With Photo Link) ---
  const handleBuy = (product) => {
    // Message ko sundar banaya hai taaki owner ko sab saaf dikhe
    const message = `👋 Hi, I want to order this:\n\n👟 *Name:* ${product.name}\n💰 *Price:* ₹${product.price}\n🔗 *Photo:* ${product.image}\n\nPlease confirm availability.`;
    
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`, '_blank');
  };

  // --- ❓ ENQUIRY MESSAGE (With Photo Link) ---
  const handleEnquiry = (product) => {
    const message = `👋 Hi, I need more details about this:\n\n👟 *Name:* ${product.name}\n🔗 *Photo:* ${product.image}\n\nPlease send more photos or video.`;
    
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`, '_blank');
  };

  if (isAdminMode) return <Admin onBack={() => setIsAdminMode(false)} />;

  return (
    <div className="min-h-screen bg-black pb-10 overflow-x-hidden relative font-sans">
      
      {/* --- VIEW DETAILS MODAL --- */}
      {selectedProduct && (
        <div className="fixed inset-0 z-[60] flex items-end md:items-center justify-center bg-black/90 backdrop-blur-sm p-0 md:p-4 animate-in fade-in zoom-in duration-300">
          <div className="bg-[#111] w-full md:max-w-2xl rounded-t-[2rem] md:rounded-3xl border border-white/10 overflow-hidden relative shadow-2xl shadow-[#ffc107]/10">
            
            <button onClick={() => setSelectedProduct(null)} className="absolute top-4 right-4 bg-black/50 text-white p-2 rounded-full z-10 hover:bg-white hover:text-black transition">
              <X size={20} />
            </button>

            <div className="grid grid-cols-1 md:grid-cols-2">
              <div className="h-64 md:h-full bg-gray-900">
                <img src={selectedProduct.image} className="w-full h-full object-cover" alt="" />
              </div>
              
              <div className="p-8 flex flex-col justify-between h-full">
                <div>
                  <span className="text-[#ffc107] text-xs font-bold tracking-widest uppercase mb-2 block">{selectedProduct.category || "Premium"}</span>
                  <h2 className="text-3xl text-white font-display mb-2">{selectedProduct.name}</h2>
                  <p className="text-2xl text-white font-bold mb-6">₹{selectedProduct.price.toLocaleString()}</p>
                  
                  <p className="text-gray-400 text-sm leading-relaxed mb-6">
                    {selectedProduct.description || "Experience the finest quality and comfort. Designed for those who walk their own path."}
                  </p>
                  
                  <div className="space-y-2 mb-8">
                    <div className="flex items-center gap-2 text-gray-500 text-xs">
                      <Check size={14} className="text-[#ffc107]" /> 100% Original Product
                    </div>
                    <div className="flex items-center gap-2 text-gray-500 text-xs">
                      <Check size={14} className="text-[#ffc107]" /> Pay on Delivery Available
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-3">
                  <button onClick={() => handleBuy(selectedProduct)} className="w-full bg-[#ffc107] text-black font-bold py-3 rounded-xl uppercase tracking-widest hover:bg-[#ffdb73] shadow-[0_0_20px_rgba(255,193,7,0.3)] flex justify-center items-center gap-2">
                    Buy on WhatsApp <ArrowUpRight size={18} />
                  </button>
                  
                  <button onClick={() => handleEnquiry(selectedProduct)} className="w-full bg-[#222] text-white font-bold py-3 rounded-xl uppercase tracking-widest hover:bg-[#333] border border-white/10 flex justify-center items-center gap-2 text-xs">
                    <HelpCircle size={16} className="text-[#ffc107]" /> Ask for More Details
                  </button>
                </div>

              </div>
            </div>
          </div>
        </div>
      )}

      {/* NAVBAR */}
      <nav className="fixed w-full z-50 top-0 bg-black/95 backdrop-blur-md border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 md:px-6 h-16 flex justify-between items-center">
            <div className="flex items-center gap-2">
                <ShoppingBag className="text-[#ffc107]" size={20} />
                <span className="font-display text-base sm:text-xl tracking-wider text-white whitespace-nowrap">
                BROTHERS <span className="text-gold">SHOES</span>
                </span>
            </div>
            <div className="hidden md:flex gap-8 text-sm font-bold text-gray-400 uppercase tracking-widest items-center">
                <a href="#home" className="hover:text-[#ffc107]">Home</a>
                <a href="#products" className="hover:text-[#ffc107]">Products</a>
                <a href="#contact" className="hover:text-[#ffc107]">Contact</a>
            </div>
            <button className="md:hidden text-white" onClick={() => setIsMenuOpen(!isMenuOpen)}>
                {isMenuOpen ? <X /> : <Menu />}
            </button>
        </div>
        {isMenuOpen && (
          <div className="md:hidden bg-[#0a0a0a] border-b border-white/10 py-6 px-4 flex flex-col gap-6 text-center">
            <a href="#home" onClick={() => setIsMenuOpen(false)} className="text-white text-sm font-bold uppercase">Home</a>
            <a href="#products" onClick={() => setIsMenuOpen(false)} className="text-white text-sm font-bold uppercase">Products</a>
            <a href="#contact" onClick={() => setIsMenuOpen(false)} className="text-white text-sm font-bold uppercase">Contact</a>
          </div>
        )}
      </nav>

      {/* HERO */}
      <div id="home" className="pt-36 pb-20 px-4 text-center">
        <h1 className="font-display leading-none mb-8">
            <span className="block text-white text-4xl sm:text-6xl md:text-8xl font-black tracking-tight mb-2">BROTHERS</span>
            <span className="text-sand text-5xl sm:text-7xl md:text-9xl font-black tracking-tighter block">SHOES</span>
        </h1>
        <p className="text-gray-400 text-sm md:text-lg max-w-lg mx-auto mb-10 font-light tracking-wide">
            Step into the legacy. <span className="text-gold font-medium">Luxury Defined.</span>
        </p>
      </div>

      {/* FILTERS */}
      <div className="max-w-7xl mx-auto px-4 mb-8">
        <div className="flex justify-center gap-3 flex-wrap">
          {['All', 'Running', 'Sneakers', 'Formal'].map((cat) => (
            <button key={cat} onClick={() => setCategory(cat)} className={`px-6 py-2 rounded-full text-xs font-bold uppercase tracking-widest border transition-all ${category === cat ? 'bg-[#ffc107] text-black border-[#ffc107]' : 'bg-transparent text-gray-500 border-white/10 hover:border-[#ffc107] hover:text-[#ffc107]'}`}>
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* PRODUCT GRID */}
      <div id="products" className="max-w-7xl mx-auto px-4 pb-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {filteredProducts.map((product) => (
            <div key={product.id} className="glass-card rounded-[2.5rem] p-3 group relative overflow-hidden">
              <div className="h-72 relative overflow-hidden rounded-[2rem] bg-[#111]">
                <img src={product.image} alt={product.name} className="w-full h-full object-cover opacity-80 group-hover:opacity-100 group-hover:scale-110 transition-all duration-700" />
                <div className="absolute top-4 right-4"><span className="bg-black/90 text-[#ffc107] text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-widest border border-[#ffc107]/30">{product.tag || "New"}</span></div>
              </div>
              <div className="p-4 text-center">
                <h3 className="text-lg text-white font-bold mb-1 font-display truncate">{product.name}</h3>
                <p className="text-gold text-xl font-bold mb-4">₹{product.price.toLocaleString()}</p>
                
                <div className="flex gap-2">
                  <button onClick={() => setSelectedProduct(product)} className="flex-1 bg-[#111] border border-white/20 text-white py-3 rounded-xl text-[10px] font-bold uppercase tracking-widest hover:bg-white hover:text-black transition-colors flex justify-center items-center gap-2">
                    <Eye size={14} /> View
                  </button>
                  <button onClick={() => handleBuy(product)} className="flex-1 bg-white text-black py-3 rounded-xl text-[10px] font-bold uppercase tracking-widest hover:bg-[#ffc107] hover:text-black transition-colors flex justify-center items-center gap-2">
                     Buy <ArrowUpRight size={14} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
        {filteredProducts.length === 0 && <p className="text-center text-gray-600 mt-10">No products found.</p>}
      </div>

      {/* CONTACT FOOTER */}
      <div id="contact" className="max-w-4xl mx-auto px-4 py-16 text-center border-t border-white/5 mt-10">
        <h3 className="text-xl font-display text-white mb-10 tracking-widest uppercase">Client Support</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
             <a href={`https://wa.me/${WHATSAPP_NUMBER}`} target="_blank" className="contact-box"><MessageCircle size={28} className="text-green-500 mb-2" /><span className="text-xs uppercase font-bold text-gray-400">WhatsApp</span></a>
             <a href={INSTAGRAM_LINK} target="_blank" className="contact-box"><Instagram size={28} className="text-pink-500 mb-2" /><span className="text-xs uppercase font-bold text-gray-400">Instagram</span></a>
             <a href={`tel:+${WHATSAPP_NUMBER}`} className="contact-box"><Phone size={28} className="text-blue-500 mb-2" /><span className="text-xs uppercase font-bold text-gray-400">Call</span></a>
             <a href="#" className="contact-box"><MapPin size={28} className="text-red-500 mb-2" /><span className="text-xs uppercase font-bold text-gray-400">Location</span></a>
        </div>
        <div className="mt-12 flex flex-col items-center gap-4">
          <p className="text-gray-600 text-[10px] uppercase tracking-widest">© 2026 Brothers Shoes.</p>
          <button onClick={() => setShowLoginModal(true)} className="text-gray-800 hover:text-[#ffc107] text-[10px] uppercase font-bold tracking-widest flex items-center gap-1 transition-colors"><Lock size={10} /> Staff Login</button>
        </div>
      </div>

      {/* LOGIN MODAL */}
      {showLoginModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95 backdrop-blur-md p-4">
          <div className="bg-[#111] border border-[#ffc107] p-8 rounded-2xl w-full max-w-sm text-center">
             <div className="w-16 h-16 bg-[#ffc107]/10 rounded-full flex items-center justify-center mx-auto mb-4 border border-[#ffc107]"><Lock className="text-[#ffc107]" size={30} /></div>
             <h2 className="text-white text-xl font-display mb-6">Staff Access</h2>
             {error && <p className="text-red-500 text-xs mb-4">{error}</p>}
             <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" className="w-full bg-black border border-gray-800 text-white p-3 rounded-xl mb-3 outline-none focus:border-[#ffc107]" />
             <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" className="w-full bg-black border border-gray-800 text-white p-3 rounded-xl mb-6 outline-none focus:border-[#ffc107]" />
             <button onClick={handleLogin} disabled={loading} className="w-full bg-[#ffc107] text-black font-bold py-3 rounded-xl hover:bg-[#ffdb73]">{loading ? "Verifying..." : "LOGIN"}</button>
             <button onClick={() => setShowLoginModal(false)} className="w-full text-gray-500 text-xs mt-4">Cancel</button>
          </div>
        </div>
      )}
      <style>{`.contact-box { background: #0a0a0a; border: 1px solid rgba(255,255,255,0.1); padding: 20px; border-radius: 20px; display: flex; flex-direction: column; align-items: center; transition: 0.2s; } .contact-box:hover { border-color: #ffc107; transform: translateY(-3px); }`}</style>
    </div>
  );
}

export default App;