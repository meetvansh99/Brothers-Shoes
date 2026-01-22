import React, { useState, useEffect } from 'react';
import { db } from './firebase'; 
import { collection, addDoc, getDocs, deleteDoc, doc, updateDoc } from 'firebase/firestore'; 
import { ArrowLeft, Trash2, Upload, Loader, Save, Edit2, XCircle } from 'lucide-react';

function Admin({ onBack }) {
  const [product, setProduct] = useState({
    name: '',
    price: '',
    tag: '',
    category: 'All',
    description: ''
  });
  const [imageFile, setImageFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState('');
  const [productList, setProductList] = useState([]);
  
  // --- NEW: EDIT STATE ---
  const [editingId, setEditingId] = useState(null); // Agar null hai toh 'Add' mode, warna 'Edit' mode

  const IMGBB_API_KEY = import.meta.env.VITE_IMGBB_API_KEY;

  const fetchProducts = async () => {
    const querySnapshot = await getDocs(collection(db, "products"));
    setProductList(querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleChange = (e) => {
    setProduct({ ...product, [e.target.name]: e.target.value });
  };

  const handleImageChange = (e) => {
    if (e.target.files[0]) setImageFile(e.target.files[0]);
  };

  // --- EDIT BUTTON CLICKED ---
  const handleEditClick = (item) => {
    setEditingId(item.id); // ID save kar li
    setProduct({
      name: item.name,
      price: item.price,
      tag: item.tag || '',
      category: item.category || 'All',
      description: item.description || ''
    });
    // Image file empty rakhenge, agar user nayi select karega tabhi change hogi
    setImageFile(null); 
    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // --- CANCEL EDIT ---
  const handleCancelEdit = () => {
    setEditingId(null);
    setProduct({ name: '', price: '', tag: '', category: 'All', description: '' });
    setImageFile(null);
  };

  const handleUploadToImgBB = async (file) => {
    const formData = new FormData();
    formData.append("image", file);
    const response = await fetch(`https://api.imgbb.com/1/upload?key=${IMGBB_API_KEY}`, {
      method: "POST",
      body: formData,
    });
    const data = await response.json();
    if (data.success) return data.data.url;
    throw new Error("ImgBB Upload Failed: " + (data.error ? data.error.message : "Unknown Error"));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!IMGBB_API_KEY) { alert("API Key Missing!"); return; }

    setLoading(true);

    try {
      let imageUrl = product.image; // Purani image (agar edit mode hai)

      // 1. Agar nayi file select ki hai, toh upload karo
      if (imageFile) {
        setStatus('Uploading New Image...');
        imageUrl = await handleUploadToImgBB(imageFile);
      } else if (!editingId && !imageFile) {
        // Agar naya product hai aur photo nahi hai
        alert("Photo toh select kar bhai! 📸");
        setLoading(false);
        return;
      }

      setStatus(editingId ? 'Updating Product...' : 'Saving New Product...');

      const productData = {
        name: product.name,
        price: Number(product.price),
        tag: product.tag,
        category: product.category,
        description: product.description,
        image: imageUrl || product.image // Agar nayi image nahi hai toh purani rehne do
      };

      if (editingId) {
        // --- UPDATE LOGIC ---
        await updateDoc(doc(db, "products", editingId), productData);
        alert("Product Updated Successfully! ✨");
        setEditingId(null); // Edit mode off
      } else {
        // --- ADD LOGIC ---
        await addDoc(collection(db, "products"), productData);
        alert("Product Added Successfully! 🔥");
      }

      // Reset
      setProduct({ name: '', price: '', tag: '', category: 'All', description: '' });
      setImageFile(null);
      setStatus('');
      fetchProducts();
    } catch (error) {
      console.error("Error:", error);
      alert("Error: " + error.message);
    }
    setLoading(false);
  };

  const handleDelete = async (id) => {
    if (confirm("Sach mein uda du ye joota? 🗑️")) {
      await deleteDoc(doc(db, "products", id));
      fetchProducts();
    }
  };

  return (
    <div className="min-h-screen bg-black text-white p-6 font-sans">
      <div className="max-w-xl mx-auto">
        
        <button onClick={onBack} className="flex items-center gap-2 text-gray-400 hover:text-[#ffc107] mb-8 transition">
          <ArrowLeft size={20} /> Back to Shop
        </button>

        <h1 className="text-3xl font-display text-[#ffc107] mb-6">Manage Store</h1>

        <form onSubmit={handleSubmit} className={`flex flex-col gap-5 bg-[#111] p-6 rounded-2xl border mb-12 transition-colors ${editingId ? 'border-[#ffc107] shadow-[0_0_15px_rgba(255,193,7,0.1)]' : 'border-white/10'}`}>
          <div className="flex justify-between items-center">
             <h3 className="text-lg font-bold text-white">
                {editingId ? `Editing: ${product.name}` : "Add New Shoe"}
             </h3>
             {editingId && (
               <button type="button" onClick={handleCancelEdit} className="text-xs text-red-400 hover:text-white flex items-center gap-1">
                 <XCircle size={14} /> Cancel Edit
               </button>
             )}
          </div>

          <input type="text" name="name" value={product.name} onChange={handleChange} placeholder="Shoe Name" className="admin-input" required />
          
          <div className="grid grid-cols-2 gap-4">
            <input type="number" name="price" value={product.price} onChange={handleChange} placeholder="Price (₹)" className="admin-input" required />
            <input type="text" name="tag" value={product.tag} onChange={handleChange} placeholder="Tag (e.g. New)" className="admin-input" />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <select name="category" value={product.category} onChange={handleChange} className="admin-input">
              <option value="All">All Categories</option>
              <option value="Running">Running</option>
              <option value="Sneakers">Sneakers</option>
              <option value="Formal">Formal</option>
            </select>
            
            <div className="relative group">
              <input type="file" onChange={handleImageChange} accept="image/*" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" />
              <div className={`admin-input flex items-center justify-center gap-2 transition ${imageFile ? 'text-[#ffc107] border-[#ffc107]' : 'text-gray-400 group-hover:text-white'}`}>
                <Upload size={18} /> 
                <span className="truncate max-w-[100px] text-xs">
                    {imageFile ? "New Photo Selected" : (editingId ? "Change Photo" : "Upload Photo")}
                </span>
              </div>
            </div>
          </div>

          <textarea name="description" value={product.description} onChange={handleChange} placeholder="Product Details..." className="admin-input h-24" />

          {status && <p className="text-center text-[#ffc107] text-xs animate-pulse">{status}</p>}

          <button type="submit" disabled={loading} className={`text-black font-bold py-3 rounded-xl uppercase tracking-widest hover:bg-[#ffdb73] flex justify-center items-center gap-2 disabled:opacity-50 ${editingId ? 'bg-white' : 'bg-[#ffc107]'}`}>
            {loading ? <><Loader className="animate-spin" size={18} /> Processing...</> : (editingId ? <><Save size={18} /> Update Product</> : <><Save size={18} /> Publish Product</>)}
          </button>
        </form>

        <h3 className="text-xl font-display text-white mb-4">Inventory List</h3>
        <div className="space-y-3">
          {productList.map((item) => (
            <div key={item.id} className="flex items-center justify-between bg-[#0a0a0a] p-3 rounded-xl border border-white/5 hover:border-white/20 transition">
              <div className="flex items-center gap-3">
                <img src={item.image} alt="" className="w-12 h-12 rounded-lg object-cover" />
                <div>
                  <h4 className="font-bold text-sm">{item.name}</h4>
                  <p className="text-[#ffc107] text-xs">₹{item.price}</p>
                </div>
              </div>
              
              <div className="flex gap-2">
                 {/* EDIT BUTTON */}
                 <button onClick={() => handleEditClick(item)} className="p-2 text-blue-400 hover:bg-blue-500/10 rounded-lg" title="Edit">
                    <Edit2 size={18} />
                 </button>
                 {/* DELETE BUTTON */}
                 <button onClick={() => handleDelete(item.id)} className="p-2 text-red-500 hover:bg-red-500/10 rounded-lg" title="Delete">
                    <Trash2 size={18} />
                 </button>
              </div>
            </div>
          ))}
        </div>

      </div>
      <style>{`
        .admin-input { width: 100%; background: #000; border: 1px solid #333; padding: 12px; border-radius: 10px; color: white; outline: none; transition: 0.3s; font-size: 14px; }
        .admin-input:focus { border-color: #ffc107; }
      `}</style>
    </div>
  );
}

export default Admin;