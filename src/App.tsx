/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { Mail, Phone, MapPin, Facebook, Linkedin, Instagram, Youtube, Send, CheckCircle, Menu, X, ArrowRight, Star, Shield, Factory, Globe, Truck, Award, Leaf, Building, MessageCircle, Lock, LogOut, Trash2, Calendar, User, Globe2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { db, auth } from './firebase';
import { collection, addDoc, serverTimestamp, query, orderBy, onSnapshot, deleteDoc, doc } from 'firebase/firestore';
import { signInWithPopup, GoogleAuthProvider, onAuthStateChanged, signOut, User as FirebaseUser } from 'firebase/auth';
import { Toaster, toast } from 'sonner';

const products = [
  { id: 'tack', title: 'Saddles & Bridles', cat: 'Tack & Saddlery', image: '/saddle.jpg', desc: 'Handcrafted leather saddles for dressage, jumping, western, and endurance riding.' },
  { id: 'apparel', title: 'Riding Gear', cat: 'Riding Apparel', image: '/ridinggear.jpg', desc: 'Breeches, helmets, gloves, boots, and full riding kits for professionals.' },
  { id: 'stable', title: 'Horse Rugs', cat: 'Horse Rugs', image: '/horserugs.jpg', desc: 'Premium turnout rugs, stable sheets, and fly rugs designed for maximum comfort and durability.' },
  { id: 'protection', title: 'Horse Boots', cat: 'Protection', image: '/horseboots.webp', desc: 'Tendon boots, brushing boots, bell boots, and polo wraps for maximum protection.' },
  { id: 'accessories', title: 'Leather Wallet', cat: 'Accessories', image: '/leather wallet.webp', desc: 'Premium handcrafted leather wallets made from the finest top-grain leather.' },
  { id: 'pet', title: 'Dog Food', cat: 'Pet Care', image: '/dog food.jpg', desc: 'Nutritious and balanced dog food formulated for health and vitality.' }
];

const allProducts = [
  // Tack & Saddlery
  { cat: 'Tack & Saddlery', title: 'Dressage Saddle', image: '/saddle.jpg' },
  { cat: 'Tack & Saddlery', title: 'Jumping Saddle', image: '/saddle.jpg' },
  { cat: 'Tack & Saddlery', title: 'Leather Bridle', image: '/saddle.jpg' },
  { cat: 'Tack & Saddlery', title: 'Western Saddle', image: '/saddle.jpg' },
  // Riding Apparel
  { cat: 'Riding Apparel', title: 'Riding Breeches', image: '/ridinggear.jpg' },
  { cat: 'Riding Apparel', title: 'Safety Helmet', image: '/ridinggear.jpg' },
  { cat: 'Riding Apparel', title: 'Leather Boots', image: '/ridinggear.jpg' },
  // Horse Rugs
  { cat: 'Horse Rugs', title: 'Turnout Rug', image: '/horserugs.jpg' },
  { cat: 'Horse Rugs', title: 'Stable Sheet', image: '/horserugs.jpg' },
  { cat: 'Horse Rugs', title: 'Fly Rug', image: '/horserugs.jpg' },
  // Protection
  { cat: 'Protection', title: 'Tendon Boots', image: '/horseboots.webp' },
  { cat: 'Protection', title: 'Bell Boots', image: '/horseboots.webp' },
  // Accessories
  { cat: 'Accessories', title: 'Leather Belt', image: '/leather wallet.webp' },
  { cat: 'Accessories', title: 'Key Holder', image: '/leather wallet.webp' },
  // Pet Care
  { cat: 'Pet Care', title: 'Puppy Food', image: '/dog food.jpg' },
  { cat: 'Pet Care', title: 'Adult Dog Food', image: '/dog food.jpg' }
];

export default function App() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeModal, setActiveModal] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [inquiries, setInquiries] = useState<any[]>([]);
  const [isAdmin, setIsAdmin] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const adminEmails = ["ayankhan16990@gmail.com", "qillainternational@gmail.com", "ayankhanroll.no34@gmail.com"]; // Add your client's email here

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      console.log('Auth state changed:', currentUser?.email);
      setUser(currentUser);
      const isUserAdmin = currentUser?.email ? adminEmails.includes(currentUser.email) : false;
      console.log('Is Admin:', isUserAdmin);
      setIsAdmin(isUserAdmin);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 80);
    window.addEventListener('scroll', handleScroll);
    return () => handleScroll();
  }, []);

  useEffect(() => {
    if (isAdmin) {
      const q = query(collection(db, 'inquiries'), orderBy('createdAt', 'desc'));
      const unsubscribe = onSnapshot(q, (snapshot) => {
        const docs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setInquiries(docs);
      }, (error) => {
        console.error("Firestore error:", error);
      });
      return () => unsubscribe();
    }
  }, [isAdmin]);

  const handleLogin = async () => {
    const provider = new GoogleAuthProvider();
    try {
      const result = await signInWithPopup(auth, provider);
      const loggedInUser = result.user;
      if (loggedInUser?.email && adminEmails.includes(loggedInUser.email)) {
        openModal('admin');
      }
      toast.success('Logged in successfully');
    } catch (error: any) {
      console.error('Login error:', error);
      if (error.code === 'auth/popup-blocked') {
        toast.error('Login popup was blocked. Please allow popups for this site.');
      } else if (error.code === 'auth/cancelled-popup-request') {
        toast.error('Login was cancelled.');
      } else {
        toast.error(`Failed to login: ${error.message || 'Unknown error'}`);
      }
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      toast.success('Logged out');
      setActiveModal(null);
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const confirmDeleteInquiry = async () => {
    if (!deleteConfirmId) return;
    try {
      await deleteDoc(doc(db, 'inquiries', deleteConfirmId));
      toast.success('Inquiry deleted');
      setDeleteConfirmId(null);
    } catch (error) {
      console.error('Delete error:', error);
      toast.error('Failed to delete');
    }
  };

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setMobileMenuOpen(false);
  };

  const openModal = (id: string) => {
    setActiveModal(id);
    document.body.style.overflow = 'hidden';
  };

  const closeModal = () => {
    setActiveModal(null);
    document.body.style.overflow = '';
  };

  return (
    <div className="min-h-screen font-sans text-navy bg-white">
      {/* Topbar */}
      <div className="bg-navy text-gray text-xs py-2 hidden md:block">
        <div className="max-w-7xl mx-auto px-8 flex justify-between items-center">
          <div className="flex gap-6">
            <a href="tel:+919219761859" className="flex items-center gap-2 hover:text-accent transition-colors">
              <Phone size={14} /> +91 9219761859
            </a>
            <a href="mailto:qillainternational@gmail.com" className="flex items-center gap-2 hover:text-accent transition-colors">
              <Mail size={14} /> qillainternational@gmail.com
            </a>
            <span className="flex items-center gap-2">
              <MapPin size={14} /> 
              <span>Kanpur, India</span>
              <img 
                src="https://flagcdn.com/w40/in.png" 
                alt="India flag" 
                className="w-4 h-3 rounded-sm shadow-sm"
                referrerPolicy="no-referrer"
              />
            </span>
          </div>
          <div className="flex items-center gap-6">
            <span>Mon–Sat: 9:00 AM – 6:00 PM</span>
            <div className="flex gap-3">
              <a href="https://www.instagram.com/qilla.in?igsh=MXdnZnc3ZG45ZWx3dg==" target="_blank" rel="noopener noreferrer" className="hover:text-accent transition-colors"><Instagram size={14} /></a>
              <a href="https://www.linkedin.com/in/𝗠𝗼𝗵𝗮𝗺𝗺𝗮𝗱-𝗔𝗻𝗮𝘀-1670a836b?utm_source=share_via&utm_content=profile&utm_medium=member_android" target="_blank" rel="noopener noreferrer" className="hover:text-accent transition-colors"><Linkedin size={14} /></a>
              <a href="https://wa.me/919219761859" target="_blank" rel="noopener noreferrer" className="hover:text-accent transition-colors flex items-center gap-1">
                <MessageCircle size={14} className="text-green-400" />
                <span className="hidden lg:inline">WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className={`sticky top-0 z-50 transition-all duration-300 ${isScrolled ? 'bg-navy shadow-lg py-2' : 'bg-white py-4 shadow-sm'}`}>
        <div className="max-w-7xl mx-auto px-8 flex items-center justify-between">
          <button onClick={() => scrollTo('home')} className={`text-2xl font-extrabold tracking-tight ${isScrolled ? 'text-white' : 'text-navy'}`}>
            QILLA INTERNATIONAL
          </button>

          <ul className="hidden lg:flex items-center gap-2">
            <li><button onClick={() => scrollTo('home')} className={`nav-link ${isScrolled ? 'text-white hover:text-accent' : 'text-navy hover:text-blue'}`}>Home</button></li>
            <li><button onClick={() => scrollTo('about')} className={`nav-link ${isScrolled ? 'text-white hover:text-accent' : 'text-navy hover:text-blue'}`}>About Us</button></li>
            <li><button onClick={() => scrollTo('products')} className={`nav-link ${isScrolled ? 'text-white hover:text-accent' : 'text-navy hover:text-blue'}`}>Products</button></li>
            <li><button onClick={() => scrollTo('markets')} className={`nav-link ${isScrolled ? 'text-white hover:text-accent' : 'text-navy hover:text-blue'}`}>Markets</button></li>
            <li><button onClick={() => scrollTo('process')} className={`nav-link ${isScrolled ? 'text-white hover:text-accent' : 'text-navy hover:text-blue'}`}>Process</button></li>
            <li><button onClick={() => openModal('quote')} className="nav-cta ml-4">Get a Quote</button></li>
          </ul>

          <button className="lg:hidden text-navy" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
            {mobileMenuOpen ? <X size={28} className={isScrolled ? 'text-white' : 'text-navy'} /> : <Menu size={28} className={isScrolled ? 'text-white' : 'text-navy'} />}
          </button>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="lg:hidden bg-white border-t border-gray-100 overflow-hidden"
            >
              <ul className="flex flex-col p-6 gap-4">
                <li><button onClick={() => scrollTo('home')} className="text-navy font-semibold uppercase tracking-wider">Home</button></li>
                <li><button onClick={() => scrollTo('about')} className="text-navy font-semibold uppercase tracking-wider">About Us</button></li>
                <li><button onClick={() => scrollTo('products')} className="text-navy font-semibold uppercase tracking-wider">Products</button></li>
                <li><button onClick={() => scrollTo('markets')} className="text-navy font-semibold uppercase tracking-wider">Markets</button></li>
                <li><button onClick={() => scrollTo('process')} className="text-navy font-semibold uppercase tracking-wider">Process</button></li>
                <li><button onClick={() => openModal('quote')} className="bg-blue text-white py-3 rounded-lg font-bold uppercase tracking-widest">Get a Quote</button></li>
              </ul>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      {/* Hero Section */}
      <section id="home" className="hero">
        <div className="absolute inset-0 bg-gradient-to-br from-dark via-navy to-navy2 opacity-90"></div>
        <div className="hero-content">
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
          >
            <div className="inline-flex items-center gap-2 bg-blue/20 border border-blue-light/30 text-blue-pale text-xs font-bold tracking-widest uppercase px-4 py-2 rounded-full mb-6">
              <span className="w-2 h-2 bg-accent rounded-full animate-pulse"></span>
              Trusted Global Horse Equipment Exporter
            </div>
            <h1>Premium<br />Horse <em>Equipment</em><br />Worldwide</h1>
            <p>Qilla International delivers world-class horse tack, riding gear, horse rugs, and equestrian accessories to buyers across 40+ countries. Quality certified. Competitively priced. Reliably shipped.</p>
            <div className="flex gap-4 flex-wrap">
              <button onClick={() => scrollTo('products')} className="bg-blue text-white font-bold uppercase tracking-widest px-8 py-4 rounded hover:bg-accent transition-all hover:-translate-y-1">Explore Products</button>
              <button onClick={() => openModal('quote')} className="border-2 border-white/30 text-white font-bold uppercase tracking-widest px-8 py-4 rounded hover:border-accent hover:text-accent transition-all">Request a Quote</button>
            </div>
            <div className="grid grid-cols-3 gap-8 mt-12">
              <div className="border-t-2 border-blue-light/30 pt-4">
                <div className="text-3xl font-extrabold text-white">40<span className="text-accent">+</span></div>
                <div className="text-[10px] text-gray uppercase tracking-widest mt-1">Export Markets</div>
              </div>
              <div className="border-t-2 border-blue-light/30 pt-4">
                <div className="text-3xl font-extrabold text-white">15<span className="text-accent">K+</span></div>
                <div className="text-[10px] text-gray uppercase tracking-widest mt-1">Products Shipped</div>
              </div>
              <div className="border-t-2 border-blue-light/30 pt-4">
                <div className="text-3xl font-extrabold text-white">18<span className="text-accent">+</span></div>
                <div className="text-[10px] text-gray uppercase tracking-widest mt-1">Years Experience</div>
              </div>
            </div>
          </motion.div>
          <div className="hidden lg:flex justify-center">
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="w-96 h-96 bg-gradient-to-br from-blue/20 to-navy/50 border border-blue-light/25 rounded-2xl flex items-center justify-center backdrop-blur-md p-12"
            >
              <img 
                src="/logo.png" 
                alt="Qilla International Logo" 
                className="w-full h-auto object-contain filter drop-shadow-[0_0_30px_rgba(255,255,255,0.2)]"
                referrerPolicy="no-referrer"
              />
            </motion.div>
          </div>
        </div>
      </section>

      {/* Ticker */}
      <div className="bg-blue py-3 overflow-hidden">
        <div className="ticker-inner">
          {['Saddles & Tack', 'Riding Apparel', 'Horse Rugs', 'Horse Blankets', 'Grooming Tools', 'Bridles & Bits', 'Halters & Lead Ropes', 'Protective Boots', 'Show Equipment', 'Polo Gear'].map((item, i) => (
            <span key={i} className="font-bold text-sm tracking-widest uppercase text-white px-10 flex items-center gap-10">
              {item} <span className="opacity-60">◆</span>
            </span>
          ))}
          {['Saddles & Tack', 'Riding Apparel', 'Horse Rugs', 'Horse Blankets', 'Grooming Tools', 'Bridles & Bits', 'Halters & Lead Ropes', 'Protective Boots', 'Show Equipment', 'Polo Gear'].map((item, i) => (
            <span key={i + 10} className="font-bold text-sm tracking-widest uppercase text-white px-10 flex items-center gap-10">
              {item} <span className="opacity-60">◆</span>
            </span>
          ))}
        </div>
      </div>

      {/* About Section */}
      <section id="about" className="py-24">
        <div className="section-inner">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="relative rounded-2xl overflow-hidden bg-off-white min-h-[450px] flex items-center justify-center group"
            >
              <img 
                src="/saddleworkshop.jpg" 
                alt="Qilla International Workshop" 
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-navy/20"></div>
              <div className="absolute bottom-0 right-0 bg-blue text-white p-8 rounded-tl-2xl z-10">
                <div className="text-2xl font-bold">EST. 2006</div>
                <div className="flex items-center gap-2 text-[10px] uppercase tracking-widest opacity-80">
                  Kanpur, India
                  <img 
                    src="https://flagcdn.com/w40/in.png" 
                    alt="India flag" 
                    className="w-4 h-3 rounded-sm"
                    referrerPolicy="no-referrer"
                  />
                </div>
              </div>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <span className="section-tag">About Qilla International</span>
              <h2 className="section-title">Your Trusted Partner in <em>Equestrian Exports</em></h2>
              <div className="divider"></div>
              <div className="text-gray leading-relaxed space-y-4 mb-8">
                <p>Qilla International is a Kanpur-based premium manufacturer and global exporter of horse equipment and equestrian accessories. With over 18 years of export expertise, we serve professional riders, equestrian clubs, distributors, and retailers worldwide.</p>
                <p>Our facility combines traditional leather craftsmanship with modern production technology, ensuring every product meets stringent international quality standards while remaining competitively priced for global buyers.</p>
              </div>
              <ul className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-10">
                {[
                  'ISO 9001:2015 Certified', 'OEM / Custom Branding',
                  'FOB / CIF Pricing', 'LC & TT Payment Terms',
                  'Full-Container Loads', 'DDP Shipping Available',
                  'In-House Leather Tannery', 'Samples in 7 Days'
                ].map((item, i) => (
                  <li key={i} className="flex items-center gap-3 text-sm font-medium text-navy">
                    <span className="w-5 h-5 bg-blue text-white rounded-full flex items-center justify-center text-[10px]">✓</span>
                    {item}
                  </li>
                ))}
              </ul>
              <button onClick={() => openModal('quote')} className="bg-blue text-white font-bold uppercase tracking-widest px-8 py-4 rounded hover:bg-accent transition-all">Request Free Samples</button>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Products Section */}
      <section id="products" className="py-24 bg-off-white">
        <div className="section-inner text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mb-16"
          >
            <span className="section-tag">Our Product Range</span>
            <h2 className="section-title">Premium <em>Horse Equipment</em></h2>
            <div className="divider mx-auto"></div>
            <p className="text-gray max-w-2xl mx-auto">From everyday training tack to high-performance competition gear — our comprehensive product line covers all equestrian disciplines.</p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {products.map((product, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="product-card"
                onClick={() => openModal(`catalogue-${i}`)}
              >
                <div className="product-thumb">
                  <img 
                    src={product.image.startsWith('/') ? product.image : `https://images.unsplash.com/photo-${product.image}?auto=format&fit=crop&q=80&w=600&h=400`} 
                    alt={product.title} 
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div className="product-body text-left">
                  <div className="product-cat">{product.cat}</div>
                  <div className="text-xl font-bold text-navy mb-2 uppercase tracking-tight">{product.title}</div>
                  <p className="text-sm text-gray leading-relaxed mb-6">{product.desc}</p>
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedCategory(product.cat);
                      openModal('category-view');
                    }}
                    className="text-blue font-bold text-xs uppercase tracking-widest flex items-center gap-2 group"
                  >
                    View Collection <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Us Section */}
      <section className="py-24">
        <div className="section-inner">
          <div className="text-center mb-16">
            <span className="section-tag">Why Choose Us</span>
            <h2 className="section-title">The Qilla International <em>Advantage</em></h2>
            <div className="divider mx-auto"></div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              { icon: <Factory />, title: 'Direct Manufacturing', desc: 'No middlemen. We manufacture everything in-house at our Kanpur facility.' },
              { icon: <Shield />, title: 'Certified Quality', desc: 'ISO 9001:2015 certified. Every shipment passes rigorous QC inspections.' },
              { icon: <Globe />, title: 'Custom OEM Branding', desc: 'We produce under your brand. Logo embossing and custom colors available.' },
              { icon: <Truck />, title: 'Global Shipping', desc: 'Sea freight, air cargo, and courier options with full documentation.' }
            ].map((item, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="text-center p-10 border border-gray-100 rounded-xl hover:border-blue hover:shadow-xl transition-all"
              >
                <div className="w-16 h-16 bg-gradient-to-br from-blue to-accent text-white rounded-xl flex items-center justify-center mx-auto mb-6">
                  {item.icon}
                </div>
                <div className="font-bold text-navy uppercase tracking-tight mb-3">{item.title}</div>
                <p className="text-sm text-gray leading-relaxed">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Markets Section */}
      <section id="markets" className="py-24 bg-off-white">
        <div className="section-inner">
          <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-6">
            <div>
              <span className="section-tag">Our Export Markets</span>
              <h2 className="section-title">Trusted Across <em>5 Continents</em></h2>
              <div className="divider"></div>
            </div>
            <button onClick={() => openModal('quote')} className="bg-blue text-white font-bold uppercase tracking-widest px-8 py-4 rounded hover:bg-accent transition-all">Become a Distributor</button>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {[
              { code: 'de', name: 'Germany' }, { code: 'gb', name: 'UK' }, { code: 'us', name: 'USA' }, { code: 'au', name: 'Australia' }, { code: 'ae', name: 'UAE' },
              { code: 'fr', name: 'France' }, { code: 'nl', name: 'Netherlands' }, { code: 'ca', name: 'Canada' }, { code: 'sa', name: 'Saudi Arabia' }, { code: 'za', name: 'South Africa' }
            ].map((market, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="bg-white p-6 rounded-lg text-center border border-gray-100 hover:border-blue transition-all group"
              >
                <div className="flex justify-center mb-4">
                  <div className="w-16 h-10 overflow-hidden rounded shadow-sm group-hover:shadow-md transition-all">
                    <img 
                      src={`https://flagcdn.com/w160/${market.code}.png`} 
                      alt={`${market.name} flag`}
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                </div>
                <div className="font-bold text-navy text-[10px] uppercase tracking-[0.2em]">{market.name}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Process Section */}
      <section id="process" className="py-24">
        <div className="section-inner">
          <div className="text-center mb-16">
            <span className="section-tag">How It Works</span>
            <h2 className="section-title">From Inquiry to <em>Delivery</em></h2>
            <div className="divider mx-auto"></div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-8 relative">
            <div className="hidden lg:block absolute top-8 left-[10%] right-[10%] h-0.5 bg-gradient-to-r from-blue to-accent z-0"></div>
            {[
              { step: '1', title: 'Submit Inquiry', desc: 'Send us your requirements and destination via our form.' },
              { step: '2', title: 'Quotation', desc: 'We respond with a detailed quotation within 24 hours.' },
              { step: '3', title: 'Sample Approval', desc: 'Physical samples dispatched for your inspection.' },
              { step: '4', title: 'Production', desc: 'Production begins with regular progress updates.' },
              { step: '5', title: 'Shipment', desc: 'QC-inspected goods shipped with full documentation.' }
            ].map((item, i) => (
              <div key={i} className="text-center relative z-10">
                <div className="w-16 h-16 bg-blue text-white rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-6 border-4 border-white shadow-lg">
                  {item.step}
                </div>
                <div className="font-bold text-navy uppercase tracking-tight mb-2">{item.title}</div>
                <p className="text-xs text-gray leading-relaxed px-4">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Certifications Section */}
      <section id="certifications" className="py-24 bg-white">
        <div className="section-inner text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mb-16"
          >
            <span className="section-tag">Quality Assurance</span>
            <h2 className="section-title">Our <em>Certification</em></h2>
            <div className="divider mx-auto"></div>
            <p className="text-gray max-w-2xl mx-auto">We maintain the highest international standards in manufacturing and export processes, backed by globally recognized certifications.</p>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              { id: 1, title: 'ISO 9001:2015', desc: 'Quality Management System', image: '/isocertificate.jpeg' },
              { id: 2, title: 'Export Excellence', desc: 'Council for Leather Exports', image: '/importexportcertificate.png' },
              { id: 3, title: 'Compliance Cert', desc: 'International Trade Standards', image: '/certificate of origin.webp' },
              { id: 4, title: 'Safety Standard', desc: 'Equestrian Safety Compliance', image: '/rsmc certificate.webp' }
            ].map((cert) => (
              <motion.div
                key={cert.id}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: cert.id * 0.1 }}
                whileHover={{ y: -10 }}
                className="cursor-pointer group"
                onClick={() => openModal(`cert-${cert.id}`)}
              >
                <div className="aspect-[3/4] bg-off-white rounded-xl overflow-hidden border border-gray-100 shadow-sm group-hover:shadow-2xl transition-all relative">
                  <img 
                    src={cert.image} 
                    alt={cert.title}
                    className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-navy/0 group-hover:bg-navy/20 transition-colors flex items-center justify-center">
                    <div className="bg-white/90 p-3 rounded-full opacity-0 group-hover:opacity-100 transition-opacity transform translate-y-4 group-hover:translate-y-0">
                      <ArrowRight className="text-navy" size={20} />
                    </div>
                  </div>
                </div>
                <div className="mt-4">
                  <div className="font-bold text-navy uppercase tracking-widest text-xs">{cert.title}</div>
                  <div className="text-[10px] text-gray uppercase tracking-widest mt-1">{cert.desc}</div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="py-24 bg-off-white">
        <div className="section-inner">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-20">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <span className="section-tag">Contact Us</span>
              <h2 className="section-title">Get a <em>Free Quote</em> Today</h2>
              <div className="divider"></div>
              <p className="text-gray leading-relaxed mb-10">Whether you're a retailer, distributor, or equestrian club — we're ready to discuss your requirements.</p>
              
              <div className="space-y-8">
                <div className="contact-info-item">
                  <div className="contact-icon"><MapPin /></div>
                  <div className="contact-detail">
                    <strong>Factory Address</strong>
                    <span className="flex items-center gap-2">
                      Jajmau 150 Feet road Kanpur - 208010, India
                      <img 
                        src="https://flagcdn.com/w40/in.png" 
                        alt="India flag" 
                        className="w-4 h-3 rounded-sm"
                        referrerPolicy="no-referrer"
                      />
                    </span>
                  </div>
                </div>
                <div className="contact-info-item">
                  <div className="contact-icon"><Phone /></div>
                  <div className="contact-detail">
                    <strong>Phone / WhatsApp</strong>
                    <span><a href="tel:+919219761859" className="hover:text-blue">+91 9219761859</a></span>
                  </div>
                </div>
                <div className="contact-info-item">
                  <div className="contact-icon"><Mail /></div>
                  <div className="contact-detail">
                    <strong>Email</strong>
                    <span><a href="mailto:qillainternational@gmail.com" className="hover:text-blue">qillainternational@gmail.com</a></span>
                  </div>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="bg-white p-10 rounded-2xl shadow-xl"
            >
              <form 
                className="space-y-6" 
                onSubmit={async (e) => {
                  e.preventDefault();
                  const formData = new FormData(e.currentTarget);
                  const firstName = formData.get('firstName');
                  const lastName = formData.get('lastName');
                  const email = formData.get('email');
                  const message = formData.get('message');
                  
                  try {
                    await addDoc(collection(db, 'inquiries'), {
                      name: `${firstName} ${lastName}`,
                      email,
                      phone: 'N/A', // Contact form doesn't have phone
                      requirements: message,
                      createdAt: serverTimestamp(),
                      source: 'contact_form'
                    });
                    toast.success('Inquiry sent successfully!');
                    (e.target as HTMLFormElement).reset();
                  } catch (error) {
                    console.error('Error sending inquiry:', error);
                    toast.error('Failed to send inquiry. Please try again.');
                  }
                }}
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-gray">First Name</label>
                    <input name="firstName" type="text" required className="w-full bg-off-white border border-gray-100 rounded-lg p-3 focus:outline-none focus:border-blue" placeholder="John" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-gray">Last Name</label>
                    <input name="lastName" type="text" required className="w-full bg-off-white border border-gray-100 rounded-lg p-3 focus:outline-none focus:border-blue" placeholder="Doe" />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-gray">Email Address</label>
                  <input name="email" type="email" required className="w-full bg-off-white border border-gray-100 rounded-lg p-3 focus:outline-none focus:border-blue" placeholder="john@example.com" />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-gray">Message</label>
                  <textarea name="message" required className="w-full bg-off-white border border-gray-100 rounded-lg p-3 focus:outline-none focus:border-blue min-h-[120px]" placeholder="Tell us about your requirements..."></textarea>
                </div>
                <button type="submit" className="w-full bg-blue text-white font-bold uppercase tracking-widest py-4 rounded-lg hover:bg-accent transition-all">Send Inquiry</button>
              </form>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-dark text-blue-pale pt-20 pb-10">
        <div className="footer-inner">
          <div className="lg:col-span-1">
            <button onClick={() => scrollTo('home')} className="text-2xl font-extrabold tracking-tight text-white mb-6">
              QILLA INTERNATIONAL
            </button>
            <p className="text-sm leading-relaxed mb-8">Qilla International is a Kanpur-based premium horse equipment manufacturer and exporter, supplying quality equestrian products to 40+ countries worldwide since 2006.</p>
            <div className="flex gap-4">
              <a href="https://www.linkedin.com/in/𝗠𝗼𝗵𝗮𝗺𝗺𝗮𝗱-𝗔𝗻𝗮𝘀-1670a836b?utm_source=share_via&utm_content=profile&utm_medium=member_android" target="_blank" rel="noopener noreferrer" className="w-10 h-10 bg-white/5 rounded-lg flex items-center justify-center hover:bg-blue hover:text-white transition-all"><Linkedin size={18} /></a>
              <a href="https://www.instagram.com/qilla.in?igsh=MXdnZnc3ZG45ZWx3dg==" target="_blank" rel="noopener noreferrer" className="w-10 h-10 bg-white/5 rounded-lg flex items-center justify-center hover:bg-blue hover:text-white transition-all"><Instagram size={18} /></a>
              <a href="https://wa.me/919219761859" target="_blank" rel="noopener noreferrer" className="w-10 h-10 bg-white/5 rounded-lg flex items-center justify-center hover:bg-green-600 hover:text-white transition-all"><MessageCircle size={18} /></a>
            </div>
          </div>
          <div>
            <h4 className="text-white font-bold uppercase tracking-widest mb-6">Products</h4>
            <ul className="space-y-3 text-sm">
              <li><button onClick={() => scrollTo('products')} className="hover:text-accent transition-colors">Saddles & Bridles</button></li>
              <li><button onClick={() => scrollTo('products')} className="hover:text-accent transition-colors">Riding Apparel</button></li>
              <li><button onClick={() => scrollTo('products')} className="hover:text-accent transition-colors">Horse Rugs</button></li>
              <li><button onClick={() => scrollTo('products')} className="hover:text-accent transition-colors">Horse Boots</button></li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-bold uppercase tracking-widest mb-6">Company</h4>
            <ul className="space-y-3 text-sm">
              <li><button onClick={() => scrollTo('about')} className="hover:text-accent transition-colors">About Us</button></li>
              <li><button onClick={() => scrollTo('markets')} className="hover:text-accent transition-colors">Export Markets</button></li>
              <li><button onClick={() => scrollTo('process')} className="hover:text-accent transition-colors">Process</button></li>
              <li><button onClick={() => scrollTo('contact')} className="hover:text-accent transition-colors">Contact Us</button></li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-bold uppercase tracking-widest mb-6">Newsletter</h4>
            <p className="text-xs mb-4">Get new product launches and export updates direct to your inbox.</p>
            <div className="flex flex-col gap-2">
              <input type="email" className="bg-white/5 border border-white/10 rounded p-3 text-sm focus:outline-none focus:border-blue" placeholder="Email Address" />
              <button className="bg-blue text-white font-bold uppercase tracking-widest py-3 rounded hover:bg-accent transition-all">Subscribe</button>
            </div>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-8 pt-10 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-4 text-[10px] uppercase tracking-widest">
          <div className="flex flex-col md:flex-row items-center gap-4">
            <span className="flex items-center gap-2">
              © 2024 Qilla International. All rights reserved. Kanpur, India.
              <img 
                src="https://flagcdn.com/w40/in.png" 
                alt="India flag" 
                className="w-4 h-3 rounded-sm opacity-80"
                referrerPolicy="no-referrer"
              />
            </span>
            <div className="flex gap-4 border-l border-white/10 pl-4 ml-4 hidden md:flex">
              {isAdmin ? (
                <button onClick={() => openModal('admin')} className="text-accent hover:text-white flex items-center gap-1 transition-colors">
                  <Shield size={10} /> Admin Dashboard
                </button>
              ) : (
                <button onClick={handleLogin} className="text-gray hover:text-white flex items-center gap-1 transition-colors">
                  <Lock size={10} /> Admin Login
                </button>
              )}
            </div>
          </div>
          <div className="flex gap-6">
            <a href="#" className="hover:text-white">Privacy Policy</a>
            <a href="#" className="hover:text-white">Terms of Use</a>
          </div>
        </div>
      </footer>

      {/* Certificate Modals */}
      <AnimatePresence>
        {[
          { id: 1, image: '/isocertificate.jpeg' },
          { id: 2, image: '/importexportcertificate.png' },
          { id: 3, image: '/certificate of origin.webp' },
          { id: 4, image: '/rsmc certificate.webp' }
        ].map((cert) => (
          activeModal === `cert-${cert.id}` && (
            <div key={cert.id} className="fixed inset-0 z-[100] flex items-center justify-center p-6">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={closeModal}
                className="absolute inset-0 bg-dark/90 backdrop-blur-md"
              />
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="relative max-w-3xl w-full bg-white rounded-2xl overflow-hidden shadow-2xl"
              >
                <button onClick={closeModal} className="absolute top-4 right-4 z-10 bg-navy text-white p-2 rounded-full hover:bg-accent transition-colors shadow-lg">
                  <X size={24} />
                </button>
                <div className="p-2">
                  <img 
                    src={cert.image} 
                    alt={`Certificate ${cert.id}`}
                    className="w-full h-auto rounded-lg"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div className="p-6 bg-white text-center">
                  <h3 className="text-xl font-bold text-navy uppercase tracking-tight">Official Certification {cert.id}</h3>
                  <p className="text-gray text-sm mt-1 uppercase tracking-widest">Qilla International Quality Assurance</p>
                </div>
              </motion.div>
            </div>
          )
        ))}
      </AnimatePresence>

      {/* Catalogue Modal */}
      <AnimatePresence>
        {products.map((product, i) => (
          activeModal === `catalogue-${i}` && (
            <div key={i} className="fixed inset-0 z-[100] flex items-center justify-center p-6">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={closeModal}
                className="absolute inset-0 bg-dark/90 backdrop-blur-md"
              />
              <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 20 }}
                className="relative max-w-4xl w-full bg-white rounded-2xl overflow-hidden shadow-2xl flex flex-col md:flex-row"
              >
                <button onClick={closeModal} className="absolute top-4 right-4 z-10 bg-navy text-white p-2 rounded-full hover:bg-accent transition-colors shadow-lg">
                  <X size={24} />
                </button>
                <div className="md:w-1/2 bg-off-white">
                  <img 
                    src={product.image.startsWith('/') ? product.image : `https://images.unsplash.com/photo-${product.image}?auto=format&fit=crop&q=80&w=800&h=800`} 
                    alt={product.title}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div className="md:w-1/2 p-10 flex flex-col justify-center">
                  <div className="product-cat mb-4">{product.cat}</div>
                  <h2 className="text-3xl font-extrabold text-navy uppercase tracking-tight mb-4">{product.title}</h2>
                  <div className="divider mb-6"></div>
                  <p className="text-gray leading-relaxed mb-8">{product.desc}</p>
                  
                  <div className="space-y-4 mb-8">
                    <div className="flex items-center gap-3 text-sm font-bold uppercase tracking-widest text-navy">
                      <CheckCircle size={18} className="text-blue" /> Premium Quality Leather
                    </div>
                    <div className="flex items-center gap-3 text-sm font-bold uppercase tracking-widest text-navy">
                      <CheckCircle size={18} className="text-blue" /> Export Grade Finishing
                    </div>
                    <div className="flex items-center gap-3 text-sm font-bold uppercase tracking-widest text-navy">
                      <CheckCircle size={18} className="text-blue" /> Customization Available
                    </div>
                  </div>

                  <button 
                    onClick={() => {
                      setSelectedCategory(product.cat);
                      openModal('category-view');
                    }}
                    className="bg-blue text-white font-bold uppercase tracking-widest py-4 rounded-lg hover:bg-accent transition-all"
                  >
                    View More {product.cat}
                  </button>
                </div>
              </motion.div>
            </div>
          )
        ))}
      </AnimatePresence>

      {/* Category View Modal */}
      <AnimatePresence>
        {activeModal === 'category-view' && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closeModal}
              className="absolute inset-0 bg-dark/95 backdrop-blur-xl"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 30 }}
              className="relative max-w-6xl w-full bg-white rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]"
            >
              <div className="bg-navy p-8 text-white flex justify-between items-center shrink-0">
                <div>
                  <div className="text-accent text-[10px] font-bold uppercase tracking-[0.2em] mb-1">Collection</div>
                  <h2 className="text-3xl font-extrabold uppercase tracking-tight">{selectedCategory}</h2>
                </div>
                <button onClick={closeModal} className="bg-white/10 text-white p-3 rounded-full hover:bg-accent transition-all">
                  <X size={24} />
                </button>
              </div>
              
              <div className="p-8 overflow-y-auto custom-scrollbar">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                  {allProducts
                    .filter(p => p.cat === selectedCategory)
                    .map((item, idx) => (
                      <motion.div
                        key={idx}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.05 }}
                        className="group"
                      >
                        <div className="aspect-[4/5] bg-off-white rounded-2xl overflow-hidden mb-4 relative">
                          <img 
                            src={`https://images.unsplash.com/photo-${item.image}?auto=format&fit=crop&q=80&w=600&h=800`} 
                            alt={item.title}
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                            referrerPolicy="no-referrer"
                          />
                          <div className="absolute inset-0 bg-navy/0 group-hover:bg-navy/20 transition-colors flex items-center justify-center">
                            <button 
                              onClick={() => openModal('quote')}
                              className="bg-white text-navy font-bold text-[10px] uppercase tracking-widest px-6 py-3 rounded-full opacity-0 group-hover:opacity-100 transition-all transform translate-y-4 group-hover:translate-y-0"
                            >
                              Enquire Now
                            </button>
                          </div>
                        </div>
                        <h3 className="font-bold text-navy uppercase tracking-tight">{item.title}</h3>
                        <p className="text-[10px] text-gray uppercase tracking-widest mt-1">Export Quality • {selectedCategory}</p>
                      </motion.div>
                    ))}
                </div>
              </div>
              
              <div className="p-8 bg-off-white border-t border-gray-100 flex flex-col md:flex-row justify-between items-center gap-6 shrink-0">
                <p className="text-sm text-gray max-w-md">Can't find what you're looking for? We offer full OEM customization for all {selectedCategory} products.</p>
                <button 
                  onClick={() => openModal('quote')}
                  className="bg-navy text-white font-bold uppercase tracking-widest px-10 py-4 rounded-xl hover:bg-blue transition-all whitespace-nowrap"
                >
                  Contact for Custom Orders
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Admin Modal */}
      <AnimatePresence>
        {activeModal === 'admin' && isAdmin && (
          <div className="fixed inset-0 z-[120] flex items-center justify-center p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closeModal}
              className="absolute inset-0 bg-dark/95 backdrop-blur-xl"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 30 }}
              className="relative max-w-6xl w-full bg-white rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]"
            >
              <div className="bg-navy p-8 text-white flex justify-between items-center shrink-0">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-blue rounded-full flex items-center justify-center">
                    <Shield size={24} />
                  </div>
                  <div>
                    <div className="text-accent text-[10px] font-bold uppercase tracking-[0.2em] mb-1">Secure Dashboard</div>
                    <h2 className="text-2xl font-extrabold uppercase tracking-tight">Admin Panel</h2>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <button onClick={handleLogout} className="flex items-center gap-2 bg-white/10 hover:bg-red-500/20 text-white px-4 py-2 rounded-lg transition-all text-xs font-bold uppercase tracking-widest">
                    <LogOut size={16} /> Logout
                  </button>
                  <button onClick={closeModal} className="bg-white/10 text-white p-3 rounded-full hover:bg-accent transition-all">
                    <X size={24} />
                  </button>
                </div>
              </div>
              
              <div className="p-8 overflow-y-auto custom-scrollbar bg-off-white flex-grow">
                <div className="mb-8 flex justify-between items-center">
                  <h3 className="text-navy font-bold uppercase tracking-widest text-sm">Recent Inquiries ({inquiries.length})</h3>
                </div>

                <div className="space-y-4">
                  {inquiries.length === 0 ? (
                    <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-gray-200">
                      <MessageCircle className="mx-auto text-gray-300 mb-4" size={48} />
                      <p className="text-gray font-medium">No inquiries received yet.</p>
                    </div>
                  ) : (
                    inquiries.map((inquiry) => (
                      <motion.div
                        key={inquiry.id}
                        layout
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-all group"
                      >
                        <div className="flex flex-col lg:flex-row justify-between gap-6">
                          <div className="flex-grow space-y-4">
                            <div className="flex flex-wrap items-center gap-4">
                              <div className="flex items-center gap-2 text-navy font-bold uppercase tracking-tight">
                                <User size={16} className="text-blue" /> {inquiry.name}
                              </div>
                              <div className="flex items-center gap-2 text-gray text-xs font-medium">
                                <Mail size={14} /> {inquiry.email}
                              </div>
                              {inquiry.phone && inquiry.phone !== 'N/A' && (
                                <div className="flex items-center gap-2 text-gray text-xs font-medium">
                                  <Phone size={14} /> {inquiry.phone}
                                </div>
                              )}
                              {inquiry.country && (
                                <div className="flex items-center gap-2 text-gray text-xs font-medium">
                                  <Globe2 size={14} /> {inquiry.country}
                                </div>
                              )}
                            </div>
                            
                            <div className="bg-off-white p-4 rounded-xl text-navy text-sm leading-relaxed border-l-4 border-blue">
                              {inquiry.requirements}
                            </div>
                            
                            <div className="flex items-center justify-between text-[10px] text-gray uppercase tracking-widest font-bold">
                              <div className="flex items-center gap-2">
                                <Calendar size={12} /> 
                                {inquiry.createdAt?.toDate ? inquiry.createdAt.toDate().toLocaleString() : 'Just now'}
                              </div>
                              <div className="bg-blue/10 text-blue px-2 py-1 rounded">
                                Source: {inquiry.source?.replace('_', ' ') || 'Unknown'}
                              </div>
                            </div>
                          </div>
                          
                          <div className="flex lg:flex-col justify-end gap-2 shrink-0">
                            <a 
                              href={`mailto:${inquiry.email}`}
                              className="bg-navy text-white p-3 rounded-xl hover:bg-blue transition-all flex items-center justify-center"
                              title="Reply via Email"
                            >
                              <Mail size={18} />
                            </a>
                            <button 
                              onClick={() => setDeleteConfirmId(inquiry.id)}
                              className="bg-red-50 text-red-500 p-3 rounded-xl hover:bg-red-500 hover:text-white transition-all flex items-center justify-center"
                              title="Delete Inquiry"
                            >
                              <Trash2 size={18} />
                            </button>
                          </div>
                        </div>
                      </motion.div>
                    ))
                  )}
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {deleteConfirmId && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDeleteConfirmId(null)}
              className="absolute inset-0 bg-dark/80 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="relative bg-white w-full max-w-sm rounded-2xl overflow-hidden shadow-2xl p-8 text-center"
            >
              <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-6">
                <Trash2 size={32} />
              </div>
              <h3 className="text-xl font-bold text-navy mb-2">Delete Inquiry?</h3>
              <p className="text-gray text-sm mb-8">This action cannot be undone. Are you sure you want to remove this inquiry?</p>
              <div className="flex gap-4">
                <button 
                  onClick={() => setDeleteConfirmId(null)}
                  className="flex-1 px-6 py-3 rounded-xl border border-gray-100 text-gray font-bold uppercase tracking-widest text-xs hover:bg-off-white transition-all"
                >
                  Cancel
                </button>
                <button 
                  onClick={confirmDeleteInquiry}
                  className="flex-1 px-6 py-3 rounded-xl bg-red-500 text-white font-bold uppercase tracking-widest text-xs hover:bg-red-600 transition-all shadow-lg shadow-red-500/20"
                >
                  Delete
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Quote Modal */}
      <AnimatePresence>
        {activeModal === 'quote' && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closeModal}
              className="absolute inset-0 bg-dark/80 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative bg-white w-full max-w-2xl rounded-2xl overflow-hidden shadow-2xl"
            >
              <div className="bg-navy p-8 text-white">
                <button onClick={closeModal} className="absolute top-6 right-6 text-white/60 hover:text-white"><X size={24} /></button>
                <h2 className="text-2xl font-extrabold uppercase tracking-tight">Request a Free Quote</h2>
                <p className="text-blue-pale text-sm mt-2">Fill in the form and we'll respond within 24 hours.</p>
              </div>
              <div className="p-8">
                <form 
                  className="space-y-6" 
                  onSubmit={async (e) => { 
                    e.preventDefault(); 
                    const formData = new FormData(e.currentTarget);
                    const name = formData.get('name');
                    const email = formData.get('email');
                    const phone = formData.get('phone');
                    const country = formData.get('country');
                    const requirements = formData.get('requirements');
                    
                    try {
                      await addDoc(collection(db, 'inquiries'), {
                        name,
                        email,
                        phone,
                        country,
                        requirements,
                        createdAt: serverTimestamp(),
                        source: 'quote_modal'
                      });
                      toast.success('Quote request sent successfully!');
                      closeModal(); 
                    } catch (error) {
                      console.error('Error sending quote request:', error);
                      toast.error('Failed to send request. Please try again.');
                    }
                  }}
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-xs font-bold uppercase tracking-widest text-gray">Full Name</label>
                      <input name="name" type="text" required className="w-full bg-off-white border border-gray-100 rounded-lg p-3 focus:outline-none focus:border-blue" placeholder="John Doe" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold uppercase tracking-widest text-gray">Email Address</label>
                      <input name="email" type="email" required className="w-full bg-off-white border border-gray-100 rounded-lg p-3 focus:outline-none focus:border-blue" placeholder="john@example.com" />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-xs font-bold uppercase tracking-widest text-gray">Phone Number</label>
                      <input name="phone" type="tel" required className="w-full bg-off-white border border-gray-100 rounded-lg p-3 focus:outline-none focus:border-blue" placeholder="+1 555 000 0000" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold uppercase tracking-widest text-gray">Country</label>
                      <input name="country" type="text" required className="w-full bg-off-white border border-gray-100 rounded-lg p-3 focus:outline-none focus:border-blue" placeholder="United States" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-gray">Requirements</label>
                    <textarea name="requirements" required className="w-full bg-off-white border border-gray-100 rounded-lg p-3 focus:outline-none focus:border-blue min-h-[100px]" placeholder="Describe your product needs..."></textarea>
                  </div>
                  <button type="submit" className="w-full bg-blue text-white font-bold uppercase tracking-widest py-4 rounded-lg hover:bg-accent transition-all">Send Quote Request</button>
                </form>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Floating CTAs */}
      <div className="fixed bottom-8 right-8 z-40 flex flex-col gap-4">
        <a
          href="https://wa.me/919219761859"
          target="_blank"
          rel="noopener noreferrer"
          className="bg-green-500 text-white p-4 rounded-full shadow-2xl hover:bg-green-600 transition-all flex items-center justify-center group relative"
        >
          <MessageCircle size={24} />
          <span className="absolute right-full mr-4 bg-navy text-white text-xs font-bold uppercase tracking-widest px-3 py-2 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
            Chat on WhatsApp
          </span>
        </a>
        <button
          onClick={() => openModal('quote')}
          className="bg-blue text-white font-bold uppercase tracking-widest px-6 py-4 rounded-full shadow-2xl hover:bg-accent transition-all flex items-center gap-2"
        >
          <Send size={18} /> Get a Quote
        </button>
      </div>
      <Toaster position="top-center" richColors />
    </div>
  );
}
