import React, { useState, useEffect } from 'react';
import { ShoppingBag, ArrowRight, Phone, Instagram, MessageCircle, Menu, X, Lock, MapPin, Images, Loader } from 'lucide-react';
import { db, auth } from './firebase'; 
import { collection, getDocs } from 'firebase/firestore'; 
import { signInWithEmailAndPassword } from 'firebase/auth';
import Admin from './Admin';

const CLIENT_CONFIG = {
  storeName: "BROTHERS SHOES",
  whatsapp: "916352246544", 
  instagram: "https://www.instagram.com/syntax_star",
  phone: "6352246544",
  locationLink: "https://maps.google.com/?q=Surat,Gujarat",
  currency: "₹"
};

function App() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isAdminMode, setIsAdminMode] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  
  // Auth States
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isAuthLoading, setIsAuthLoading] = useState(false);

  // Data States
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [category, setCategory] = useState('All');
  const [isDataLoading, setIsDataLoading] = useState(true);
  
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [activeImage, setActiveImage] = useState('');

  // --- MODAL LOGIC ---
  useEffect(() => {
    if (selectedProduct) {
      setActiveImage(selectedProduct.image); 
      window.history.pushState({ modal: true }, "", window.location.href);
      document.body.style.overflow = 'hidden'; 
    } else {
      document.body.style.overflow = 'auto';
    }
    const handleBackButton = (event) => {
      if (selectedProduct) {
        event.preventDefault();
        setSelectedProduct(null);
      }
    };
    window.addEventListener('popstate', handleBackButton);
    return () => window.removeEventListener('popstate', handleBackButton);
  }, [selectedProduct]);

  // --- DATA FETCHING ---
  useEffect(() => {
    const fetchProducts = async () => {
      setIsDataLoading(true);
      try {
        const querySnapshot = await getDocs(collection(db, "products"));
        const list = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setProducts(list);
        setFilteredProducts(list);
      } catch (error) {
        console.error("Error fetching products:", error);
      }
      setIsDataLoading(false);
    };
    fetchProducts();
  }, [isAdminMode]);

  // --- FILTER LOGIC ---
  useEffect(() => {
    if (category === 'All') {
      setFilteredProducts(products);
    } else {
      setFilteredProducts(products.filter(p => 
        p.category && p.category.toLowerCase() === category.toLowerCase()
      ));
    }
  }, [category, products]);

  const handleLogin = async () => {
    if(!email || !password) { alert("Please fill details"); return; }
    setIsAuthLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      setIsAdminMode(true); 
      setShowLoginModal(false);
      setEmail(''); setPassword('');
    } catch (err) { 
      alert("Wrong Email or Password!"); 
    }
    setIsAuthLoading(false);
  };

  const handleBuy = (product) => {
    const message = `👋 Hi, I want to buy:\n\n👟 *${product.name}*\n💰 *Price:* ₹${product.price}\n🔗 ${activeImage}`;
    window.open(`https://wa.me/${CLIENT_CONFIG.whatsapp}?text=${encodeURIComponent(message)}`, '_blank');
  };

  const handleSupportClick = () => {
    const message = "👋 Hi Brothers Shoes, I visited your website and need some help!";
    window.open(`https://wa.me/${CLIENT_CONFIG.whatsapp}?text=${encodeURIComponent(message)}`, '_blank');
  };

  if (isAdminMode) return <Admin onBack={() => setIsAdminMode(false)} />;

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans selection:bg-cyan-500 selection:text-black overflow-x-hidden relative scroll-smooth">
      
      {/* Background Glows */}
      <div className="fixed top-0 left-0 w-full h-full overflow-hidden -z-10 pointer-events-none">
          <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-blue-600/20 rounded-full blur-[120px] opacity-40 animate-pulse"></div>
          <div className="absolute bottom-[-10%] right-[-10%] w-[600px] h-[600px] bg-cyan-500/10 rounded-full blur-[150px] opacity-30"></div>
      </div>

      {/* --- MOBILE MENU OVERLAY --- */}
      {isMenuOpen && (
        <div className="fixed inset-0 z-[200] bg-black/95 backdrop-blur-xl flex flex-col items-center justify-center animate-in fade-in duration-200">
          <button onClick={() => setIsMenuOpen(false)} className="absolute top-8 right-8 text-white p-2 rounded-full bg-white/10 hover:bg-white/20">
            <X size={32} />
          </button>
          
          <div className="flex flex-col gap-8 text-center">
            <a href="#home" onClick={() => setIsMenuOpen(false)} className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-b from-white to-gray-500 hover:text-cyan-400 transition-all">HOME</a>
            <a href="#products" onClick={() => setIsMenuOpen(false)} className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-b from-white to-gray-500 hover:text-cyan-400 transition-all">COLLECTION</a>
            <a href="#contact" onClick={() => setIsMenuOpen(false)} className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-b from-white to-gray-500 hover:text-cyan-400 transition-all">SUPPORT</a>
            <button onClick={() => { setIsMenuOpen(false); setShowLoginModal(true); }} className="text-sm font-bold bg-white/10 px-6 py-3 rounded-full mt-8 flex items-center gap-2 mx-auto text-gray-400">
              <Lock size={14}/> STAFF LOGIN
            </button>
          </div>
        </div>
      )}

      {/* --- PRODUCT MODAL --- */}
      {selectedProduct && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-xl animate-in fade-in duration-300 overflow-y-auto">
          <div className="glass-panel w-full max-w-5xl rounded-[2.5rem] overflow-hidden relative flex flex-col md:flex-row shadow-2xl border border-white/10 my-auto">
            <button onClick={() => window.history.back()} className="absolute top-6 right-6 z-20 bg-black/40 text-white p-3 rounded-full hover:bg-white hover:text-black transition backdrop-blur-md"><X size={24} /></button>

            <div className="w-full md:w-1/2 bg-gradient-to-br from-gray-900 to-black flex flex-col items-center justify-center p-6 relative">
               <div className="relative w-full h-[300px] md:h-[400px] flex items-center justify-center mb-6">
                  <div className="absolute w-[200px] h-[200px] bg-cyan-500/20 blur-[80px] rounded-full"></div>
                  <img src={activeImage} className="max-w-full max-h-full object-contain drop-shadow-[0_35px_60px_rgba(0,0,0,0.6)] animate-in fade-in zoom-in duration-300 z-10" alt="" />
               </div>
               <div className="flex gap-3 overflow-x-auto w-full px-4 justify-center py-2 no-scrollbar z-10">
                  <img src={selectedProduct.image} onClick={() => setActiveImage(selectedProduct.image)} className={`w-16 h-16 rounded-xl object-cover cursor-pointer border-2 transition-all ${activeImage === selectedProduct.image ? 'border-cyan-400 scale-110 opacity-100 shadow-[0_0_10px_rgba(34,211,238,0.5)]' : 'border-white/10 opacity-50 hover:opacity-100'}`} />
                  {selectedProduct.gallery && selectedProduct.gallery.map((img, idx) => (
                    <img key={idx} src={img} onClick={() => setActiveImage(img)} className={`w-16 h-16 rounded-xl object-cover cursor-pointer border-2 transition-all ${activeImage === img ? 'border-cyan-400 scale-110 opacity-100 shadow-[0_0_10px_rgba(34,211,238,0.5)]' : 'border-white/10 opacity-50 hover:opacity-100'}`} />
                  ))}
               </div>
            </div>
            
            <div className="w-full md:w-1/2 p-8 md:p-12 flex flex-col justify-center bg-white/5 backdrop-blur-lg">
                <div className="inline-block px-4 py-1 rounded-full border border-cyan-500/30 bg-cyan-500/10 text-cyan-400 text-xs font-bold tracking-[0.2em] uppercase mb-4 w-fit">{selectedProduct.category || "Premium"}</div>
                <h2 className="text-3xl md:text-5xl font-black mb-4 leading-tight tracking-tight text-white">{selectedProduct.name}</h2>
                <p className="text-3xl font-bold text-cyan-400 mb-8">₹{selectedProduct.price.toLocaleString()}</p>
                <p className="text-gray-400 leading-relaxed mb-10 font-light border-l border-white/10 pl-6">{selectedProduct.description || "Experience gravity-defying comfort with our signature sole technology."}</p>
                <button disabled={selectedProduct.tag === 'Sold Out'} onClick={() => handleBuy(selectedProduct)} className={`w-full py-5 rounded-2xl font-bold text-lg tracking-widest flex items-center justify-center gap-3 transition-all duration-300 shadow-lg ${selectedProduct.tag === 'Sold Out' ? 'bg-gray-800 text-gray-500 cursor-not-allowed' : 'bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white shadow-cyan-500/20 hover:shadow-cyan-500/40 hover:scale-[1.02]'}`}>
                  {selectedProduct.tag === 'Sold Out' ? "OUT OF STOCK" : <>BUY NOW <MessageCircle className="fill-current" /></>}
                </button>
            </div>
          </div>
        </div>
      )}

      {/* --- NAVBAR --- */}
      <nav className="fixed w-full z-50 top-4 px-4">
        <div className="max-w-7xl mx-auto h-16 glass-nav rounded-full flex justify-between items-center px-6 border border-white/10 shadow-lg bg-black/40 backdrop-blur-md">
            <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-gradient-to-tr from-cyan-500 to-blue-600 rounded-lg flex items-center justify-center font-bold italic text-white shadow-lg shadow-cyan-500/20">B</div>
                <span className="font-bold text-lg tracking-wide text-white">BROTHERS SHOES</span>
            </div>
            <div className="hidden md:flex gap-8 text-xs font-bold uppercase tracking-widest text-gray-400">
                <a href="#home" className="hover:text-cyan-400 transition-colors">Home</a>
                <a href="#products" className="hover:text-cyan-400 transition-colors">Collection</a>
                <a href="#contact" className="hover:text-cyan-400 transition-colors">Support</a>
            </div>
            <button onClick={() => setIsMenuOpen(true)} className="md:hidden text-white p-2 rounded-full hover:bg-white/10 transition">
              <Menu size={24}/>
            </button>
        </div>
      </nav>

      {/* --- HERO SECTION (OPTIMIZED SMOOTH ANIMATION) --- */}
      <div id="home" className="pt-40 pb-20 px-4 text-center relative z-10 overflow-hidden min-h-[80vh] flex flex-col justify-center">
        <div className="animate-float">
          <span className="inline-block py-2 px-6 rounded-full bg-white/5 border border-white/10 text-cyan-400 text-[10px] font-bold tracking-[0.3em] mb-8 backdrop-blur-sm hover:scale-110 transition-all cursor-default">
            NEW COLLECTION 2026
          </span>
          
          {/* 🛠️ FIX: Removed 'tracking-wide' transition. Used Scale + Translate + DropShadow for butter smooth performance */}
          <h1 className="text-5xl md:text-8xl font-black tracking-tighter mb-6 leading-[0.95] text-transparent bg-clip-text bg-gradient-to-b from-white to-gray-600 drop-shadow-2xl cursor-default transition-transform duration-700 ease-out hover:scale-110 hover:-translate-y-2 group">
            STEP INTO <br /> 
            <span className="text-cyan-500 transition-all duration-500 group-hover:drop-shadow-[0_0_35px_rgba(34,211,238,0.8)]">
              FUTURE.
            </span>
          </h1>
          
          <p className="text-gray-400 max-w-xl mx-auto text-lg mb-12 font-light hover:text-white transition-colors duration-300">
            Premium footwear designed for those who lead. <br/> Don't just walk, <span className="text-white font-medium">Float.</span>
          </p>
        </div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] md:w-[600px] md:h-[600px] border border-white/5 rounded-full -z-10 animate-spin-slow will-change-transform"></div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[250px] h-[250px] md:w-[500px] md:h-[500px] border border-white/5 rounded-full -z-10 animate-spin-reverse-slow will-change-transform"></div>
      </div>

      {/* --- FILTERS --- */}
      <div className="flex justify-center gap-3 mb-16 flex-wrap px-4">
        {['All', 'Running', 'Sneakers', 'Formal'].map((cat) => (
          <button key={cat} onClick={() => setCategory(cat)} 
            className={`px-8 py-3 rounded-full text-xs font-bold uppercase tracking-widest transition-all duration-300 border backdrop-blur-md ${category === cat ? 'bg-cyan-600 text-white border-cyan-500 shadow-[0_0_20px_rgba(8,145,178,0.4)]' : 'bg-white/5 text-gray-400 border-white/5 hover:border-white/20 hover:text-white'}`}>
            {cat}
          </button>
        ))}
      </div>

      {/* --- GRID --- */}
      <div id="products" className="max-w-7xl mx-auto px-4 pb-24 min-h-[400px]">
        {isDataLoading ? (
           <div className="flex flex-col items-center justify-center h-64 text-cyan-400 gap-4">
             <Loader className="animate-spin" size={48} />
             <p className="font-bold tracking-widest text-sm animate-pulse">LOADING COLLECTION...</p>
           </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProducts.length > 0 ? (
              filteredProducts.map((product) => (
                <div key={product.id} onClick={() => setSelectedProduct(product)} className="group relative bg-white/5 hover:bg-white/10 border border-white/5 hover:border-cyan-500/30 rounded-3xl p-4 cursor-pointer transition-all duration-500 backdrop-blur-sm hover:-translate-y-2">
                  <div className="h-64 rounded-2xl bg-black/20 relative overflow-hidden flex items-center justify-center mb-5 group-hover:shadow-[inset_0_0_40px_rgba(0,0,0,0.5)] transition-all">
                     {product.tag && <span className={`absolute top-3 left-3 z-20 text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider shadow-lg ${product.tag === 'Sold Out' ? 'bg-gray-700 text-gray-300' : 'bg-cyan-400 text-black shadow-cyan-400/20'}`}>{product.tag}</span>}
                     {product.gallery && product.gallery.length > 0 && <span className="absolute bottom-3 right-3 z-20 bg-black/50 text-white p-1 rounded-full backdrop-blur-md border border-white/10"><Images size={12}/></span>}
                     <img src={product.image} className="w-[85%] drop-shadow-2xl group-hover:scale-110 group-hover:-rotate-[15deg] transition-all duration-500 ease-out z-10" alt="" />
                     <div className="absolute w-full h-full bg-cyan-500/10 blur-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                  </div>
                  <div className="px-2">
                    <div className="flex justify-between items-end">
                      <div>
                        <p className="text-gray-500 text-xs uppercase tracking-wider font-bold mb-1">{product.category}</p>
                        <h3 className="text-xl font-bold text-white group-hover:text-cyan-400 transition-colors">{product.name}</h3>
                      </div>
                      <div className="text-right"><p className="text-xl font-bold text-white">₹{product.price}</p></div>
                    </div>
                    <div className="mt-4 pt-4 border-t border-white/5 flex items-center justify-between text-xs font-bold text-gray-500 group-hover:text-white transition-colors">
                      <span>VIEW DETAILS</span>
                      <div className="bg-white/10 p-2 rounded-full group-hover:bg-cyan-500 group-hover:text-white transition-all"><ArrowRight size={14} /></div>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="col-span-full text-center py-20 text-gray-500">
                <p>No products found in this category.</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* --- FOOTER --- */}
      <div id="contact" className="border-t border-white/5 bg-black/40 backdrop-blur-lg pt-20 pb-10">
        <div className="max-w-7xl mx-auto px-6 flex flex-col items-center text-center">
           <h3 className="font-black text-3xl mb-8 tracking-tight">BROTHERS SHOES</h3>
           <div className="flex flex-wrap justify-center gap-6 mb-12">
             <a href={CLIENT_CONFIG.instagram} target="_blank" className="p-4 bg-white/5 rounded-2xl border border-white/5 group hover:bg-white/10 hover:border-pink-500/50 hover:shadow-[0_0_15px_rgba(236,72,153,0.3)] transition-all"><Instagram size={24} className="text-gray-400 group-hover:text-pink-500" /></a>
             <button onClick={handleSupportClick} className="p-4 bg-white/5 rounded-2xl border border-white/5 group hover:bg-white/10 hover:border-green-500/50 hover:shadow-[0_0_15px_rgba(34,197,94,0.3)] transition-all">
               <MessageCircle size={24} className="text-gray-400 group-hover:text-green-500" />
             </button>
             <a href={`tel:+${CLIENT_CONFIG.phone}`} className="p-4 bg-white/5 rounded-2xl border border-white/5 group hover:bg-white/10 hover:border-blue-500/50 hover:shadow-[0_0_15px_rgba(59,130,246,0.3)] transition-all"><Phone size={24} className="text-gray-400 group-hover:text-blue-500" /></a>
             <a href={CLIENT_CONFIG.locationLink} target="_blank" className="p-4 bg-white/5 rounded-2xl border border-white/5 group hover:bg-white/10 hover:border-red-500/50 hover:shadow-[0_0_15px_rgba(239,68,68,0.3)] transition-all"><MapPin size={24} className="text-gray-400 group-hover:text-red-500" /></a>
           </div>
           <button onClick={() => setShowLoginModal(true)} className="flex items-center gap-2 text-[10px] font-bold bg-white/5 hover:bg-white/10 text-gray-500 hover:text-white py-2 px-4 rounded-full transition mb-8 border border-white/5"><Lock size={10} /> STAFF LOGIN</button>
           <p className="text-gray-700 text-xs">© 2026 Brothers Shoes. Crafted with <span className="text-red-500">❤</span> for Premium Quality.</p>
        </div>
      </div>

      {/* LOGIN MODAL */}
      {showLoginModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="bg-[#111]/90 p-8 rounded-3xl w-full max-w-sm border border-white/10 shadow-2xl">
             <h2 className="text-xl font-bold mb-6 text-center text-white">Staff Access</h2>
             <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" className="w-full bg-black/50 border border-white/10 text-white p-4 rounded-xl mb-3 outline-none focus:border-cyan-500 transition" />
             <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" className="w-full bg-black/50 border border-white/10 text-white p-4 rounded-xl mb-6 outline-none focus:border-cyan-500 transition" />
             <button onClick={handleLogin} disabled={isAuthLoading} className="w-full bg-gradient-to-r from-cyan-600 to-blue-600 text-white font-bold py-4 rounded-xl hover:shadow-[0_0_20px_rgba(8,145,178,0.4)] transition-all flex items-center justify-center gap-2">
               {isAuthLoading ? <Loader className="animate-spin" size={20}/> : "Unlock Dashboard"}
             </button>
             <button onClick={() => setShowLoginModal(false)} className="w-full text-gray-500 text-xs mt-4 hover:text-white">Close</button>
          </div>
        </div>
      )}
      
      <style>{`
        @keyframes float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-20px); } }
        .animate-float { animation: float 6s ease-in-out infinite; }
        .animate-spin-slow { animation: spin 20s linear infinite; }
        .animate-spin-reverse-slow { animation: spin 25s linear infinite reverse; }
        .glass-nav { background: rgba(0, 0, 0, 0.4); backdrop-filter: blur(12px); }
        .glass-panel { background: rgba(20, 20, 20, 0.6); backdrop-filter: blur(20px); }
        .no-scrollbar::-webkit-scrollbar { display: none; }
      `}</style>
    </div>
  );
}

export default App;