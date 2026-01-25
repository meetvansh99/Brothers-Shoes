import React, { useState, useEffect } from 'react';
import { db } from './firebase'; 
import { collection, addDoc, getDocs, deleteDoc, doc, updateDoc } from 'firebase/firestore'; 
import { ArrowLeft, Trash2, Upload, Loader, Save, Edit2, X, Plus, Package, ChevronDown, Images } from 'lucide-react';

function Admin({ onBack }) {
  // gallery array add kiya hai state mein
  const [product, setProduct] = useState({ name: '', price: '', tag: '', category: 'All', description: '', image: '', gallery: [] });
  const [imageFile, setImageFile] = useState(null);
  const [extraFiles, setExtraFiles] = useState([]); // Extra photos ke liye
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState('');
  const [productList, setProductList] = useState([]);
  const [editingId, setEditingId] = useState(null);

  const IMGBB_API_KEY = import.meta.env.VITE_IMGBB_API_KEY;

  const fetchProducts = async () => {
    const querySnapshot = await getDocs(collection(db, "products"));
    setProductList(querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
  };

  useEffect(() => { 
    (async () => { await fetchProducts(); })(); 
  }, []);

  const handleChange = (e) => { setProduct({ ...product, [e.target.name]: e.target.value }); };
  const handleImageChange = (e) => { if (e.target.files[0]) setImageFile(e.target.files[0]); };
  
  // Multiple files handle karne ke liye
  const handleExtraImagesChange = (e) => { 
    if (e.target.files) setExtraFiles(Array.from(e.target.files)); 
  };

  const handleEditClick = (item) => {
    setEditingId(item.id);
    setProduct({ 
      name: item.name, 
      price: item.price, 
      tag: item.tag || '', 
      category: item.category || 'All', 
      description: item.description || '',
      image: item.image || '',
      gallery: item.gallery || [] // Gallery load karo
    });
    setImageFile(null);
    setExtraFiles([]);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setProduct({ name: '', price: '', tag: '', category: 'All', description: '', image: '', gallery: [] });
    setImageFile(null);
    setExtraFiles([]);
  };

  const handleUploadToImgBB = async (file) => {
    const formData = new FormData();
    formData.append("image", file);
    const response = await fetch(`https://api.imgbb.com/1/upload?key=${IMGBB_API_KEY}`, { method: "POST", body: formData });
    const data = await response.json();
    if (data.success) return data.data.url;
    throw new Error("ImgBB Upload Failed");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!IMGBB_API_KEY) { alert("API Key Missing!"); return; }
    setLoading(true);

    try {
      let mainImageUrl = product.image;
      let galleryUrls = product.gallery || [];

      // 1. Upload Main Photo
      if (imageFile) {
        setStatus('Uploading Main Photo...');
        mainImageUrl = await handleUploadToImgBB(imageFile);
      } else if (!editingId && !imageFile) {
        alert("Main photo zaroori hai!"); setLoading(false); return;
      }

      // 2. Upload Extra Photos (Loop)
      if (extraFiles.length > 0) {
        setStatus(`Uploading ${extraFiles.length} Extra Photos...`);
        // Promise.all use karke sab ek saath upload karenge
        const newGalleryUrls = await Promise.all(extraFiles.map(file => handleUploadToImgBB(file)));
        galleryUrls = [...galleryUrls, ...newGalleryUrls]; // Purani gallery me nayi add karo
      }

      setStatus('Saving to Database...');
      
      const productData = {
        name: product.name,
        price: Number(product.price),
        tag: product.tag,
        category: product.category,
        description: product.description,
        image: mainImageUrl,
        gallery: galleryUrls // Gallery save karo
      };

      if (editingId) {
        await updateDoc(doc(db, "products", editingId), productData);
        alert("Updated Successfully! ✨");
        setEditingId(null);
      } else {
        await addDoc(collection(db, "products"), productData);
        alert("Added Successfully! 🔥");
      }
      
      setProduct({ name: '', price: '', tag: '', category: 'All', description: '', image: '', gallery: [] });
      setImageFile(null);
      setExtraFiles([]);
      setStatus('');
      fetchProducts();
    } catch (error) {
      console.error(error);
      alert("Error: " + error.message);
    }
    setLoading(false);
  };

  const handleDelete = async (id) => {
    if (confirm("Delete this product?")) {
      await deleteDoc(doc(db, "products", id));
      fetchProducts();
    }
  };

  // Gallery me se photo hatane ka function
  const removeGalleryImage = (indexToRemove) => {
    const newGallery = product.gallery.filter((_, index) => index !== indexToRemove);
    setProduct({ ...product, gallery: newGallery });
  };

  return (
    <div className="min-h-screen bg-orange-50 text-gray-900 font-sans selection:bg-orange-500 selection:text-black relative overflow-x-hidden p-4 md:p-8">
      
      {/* Background Glows */}
      <div className="fixed top-0 left-0 w-full h-full overflow-hidden -z-10 pointer-events-none">
          <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-orange-300/20 rounded-full blur-[120px] opacity-30 animate-pulse"></div>
          <div className="absolute bottom-[-10%] right-[-10%] w-[600px] h-[600px] bg-orange-200/10 rounded-full blur-[150px] opacity-20"></div>
      </div>

      <div className="max-w-4xl mx-auto">
        
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <button onClick={onBack} className="flex items-center gap-2 bg-white hover:bg-gray-100 px-4 py-2 rounded-full backdrop-blur-md border border-gray-300 transition-all group">
            <ArrowLeft size={18} className="text-gray-600 group-hover:text-orange-600" />
            <span className="text-sm font-bold text-gray-600 group-hover:text-gray-900">Back to Shop</span>
          </button>
          <div className="text-right">
            <h1 className="text-2xl md:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-gray-900 to-gray-600">DASHBOARD</h1>
          </div>
        </div>

        {/* Form Panel */}
        <div className="glass-panel p-6 md:p-8 rounded-[2rem] border border-gray-200 shadow-2xl mb-12 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-orange-500 to-orange-600"></div>
          
          <div className="flex justify-between items-center mb-6">
             <h2 className="text-xl font-bold flex items-center gap-2">
               {editingId ? <Edit2 className="text-orange-400" size={20}/> : <Plus className="text-orange-400" size={20}/>}
               {editingId ? "Edit Product" : "Add New Item"}
             </h2>
             {editingId && (
               <button onClick={handleCancelEdit} className="text-xs font-bold text-red-400 hover:text-red-300 flex items-center gap-1 bg-red-500/10 px-3 py-1 rounded-full border border-red-500/20">
                 <X size={16} /> Cancel Edit
               </button>
             )}
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            
            <div className="group">
              <label className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 block ml-2">Name</label>
              <input type="text" name="name" value={product.name} onChange={handleChange} placeholder="e.g. Nike Air Jordan" 
                className="w-full bg-gray-100/20 border border-black/30 text-black p-4 rounded-xl outline-none focus:border-orange-500 transition-all" required />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 block ml-2">Price (₹)</label>
                <input type="number" name="price" value={product.price} onChange={handleChange} placeholder="4999" 
                  className="w-full bg-gray-100/20 border border-black/30 text-black p-4 rounded-xl outline-none focus:border-orange-500 transition-all" required />
              </div>
              <div>
                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 block ml-2">Tag</label>
                <input type="text" name="tag" value={product.tag} onChange={handleChange} placeholder="New / Sold Out" 
                  className="w-full bg-gray-100/20 border border-black/30 text-black p-4 rounded-xl outline-none focus:border-orange-500 transition-all" />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="relative">
                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 block ml-2">Category</label>
                <div className="relative">
                  <select name="category" value={product.category} onChange={handleChange} 
                    className="w-full bg-gray-100/20 border border-black/30 text-gray-400 p-4 rounded-xl outline-none focus:border-orange-500 transition-all appearance-none cursor-pointer">
                    <option value="All">All Categories</option>
                    <option value="Running">Running</option>
                    <option value="Sneakers">Sneakers</option>
                    <option value="Formal">Formal</option>
                  </select>
                  <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-gray-500"><ChevronDown size={20} /></div>
                </div>
              </div>
              
              {/* Main Photo Input */}
              <div>
                 <label className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 block ml-2">Main Photo</label>
                 <div className={`relative w-full p-4 rounded-xl border border-dashed transition-all flex items-center justify-center gap-2 cursor-pointer group ${imageFile ? 
                  'border-orange-500 bg-orange-500/10  text-black p-4 rounded-xl outline-none' : 'border-black/30 bg-gray-100/20 hover:border-orange-500/50'}`}>
                    <input type="file" onChange={handleImageChange} accept="image/*" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" />
                    <Upload size={18} className={imageFile ? "text-orange-400" : "text-gray-400 group-hover:text-orange-400"} />
                    <span className={`text-sm font-medium truncate ${imageFile ? "text-orange-400" : "text-gray-400 group-hover:text-orange-400"}`}>
                      {imageFile ? "Selected" : "Upload Main"}
                    </span>
                 </div>
              </div>
            </div>

            {/* Extra Photos Input */}
            <div>
               <label className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 block ml-2">Gallery Photos (Optional)</label>
               <div className={`relative w-full p-4 rounded-xl border border-dashed border-gray-500 bg-gray-100/10 hover:border-orange-500/50 transition-all flex items-center justify-center gap-2 cursor-pointer group`}>
                  <input type="file" multiple onChange={handleExtraImagesChange} accept="image/*" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" />
                  <Images size={18} className="text-gray-400 group-hover:text-orange-400" />
                  <span className="text-sm font-medium text-gray-400 group-hover:text-orange-400">
                    {extraFiles.length > 0 ? `${extraFiles.length} New Files Selected` : "Select Multiple Photos"}
                  </span>
               </div>
               
               {/* Show Existing Gallery Thumbnails */}
               {product.gallery && product.gallery.length > 0 && (
                 <div className="flex gap-2 mt-3 overflow-x-auto pb-2">
                   {product.gallery.map((url, idx) => (
                     <div key={idx} className="relative w-16 h-16 flex-shrink-0 group">
                       <img src={url} className="w-full h-full object-cover rounded-lg border border-white/10" />
                       <button type="button" onClick={() => removeGalleryImage(idx)} className="absolute -top-2 -right-2 bg-red-500 text-black rounded-full p-1 shadow-lg transform scale-0 group-hover:scale-100 transition-all"><X size={10}/></button>
                     </div>
                   ))}
                 </div>
               )}
            </div>

            <div>
              <label className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 block ml-2">Description</label>
              <textarea name="description" value={product.description} onChange={handleChange} placeholder="Details..." 
                className="w-full bg-gray-100/20 border border-black/10 text-black p-4 rounded-xl outline-none focus:border-orange-500 transition-all h-24 resize-none" />
            </div>

            {status && <div className="flex items-center justify-center gap-2 text-orange-400 text-sm font-bold animate-pulse bg-orange-500/10 py-2 rounded-lg border border-orange-500/20"><Loader size={16} className="animate-spin"/> {status}</div>}

            <button type="submit" disabled={loading} 
              className={`w-full font-bold text-white py-4 rounded-xl text-lg tracking-widest uppercase shadow-lg transition-all flex items-center justify-center gap-2
              ${editingId ? 'bg-gradient-to-r from-gray-700 to-gray-600' : 'bg-gradient-to-r from-orange-600 to-orange-400 hover:scale-[1.02]'}`}>
              {loading ? "Processing..." : (editingId ? "Update Product" : "Publish Product")}
            </button>
          </form>
        </div>

        {/* Inventory List */}
        <div className="grid gap-4 pb-20">
          {productList.map((item) => (
            <div key={item.id} className="flex items-center justify-between bg-white/5 p-4 rounded-2xl border border-gray-300 hover:border-orange-500 transition-all">
              <div className="flex items-center gap-4">
                <img src={item.image} className="w-14 h-14 rounded-xl object-cover" />
                <div>
                  <h4 className="font-bold text-gray-600">{item.name}</h4>
                  <p className="text-xs text-orange-400">₹{item.price}</p>
                </div>
              </div>
              <div className="flex gap-2">
                 <button onClick={() => handleEditClick(item)} className="p-2 bg-orange-500/10 text-orange-400 rounded-lg"><Edit2 size={16} /></button>
                 <button onClick={() => handleDelete(item.id)} className="p-2 bg-red-500/10 text-red-400 rounded-lg"><Trash2 size={16} /></button>
              </div>
            </div>
          ))}
        </div>

      </div>
      <style>{`.glass-panel { background: rgba(0, 0, 0, 0); backdrop-filter: blur(20px); } select option { background: #000; color: white; padding: 10px; }`}</style>
    </div>
  );
}

export default Admin;