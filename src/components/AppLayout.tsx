import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ShoppingCart,
  Search,
  Menu,
  X,
  Phone,
  Mail,
  MapPin,
  Star,
  Plus,
  Minus,
  Trash2,
  Heart,
  User,
  LogOut,
  Sprout,
  ArrowLeft,
  ArrowRight,
  Package,
  Zap,
  Flame,
  ShieldCheck,
  Leaf,
  Sun,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import AuthModal from './AuthModal';
import { products, testimonials } from '@/data/products';

const AppLayout: React.FC = () => {
  const navigate = useNavigate();
  const [cartItems, setCartItems] = useState<{ id: number; quantity: number }[]>(() => {
    const saved = localStorage.getItem('cartItems');
    return saved ? JSON.parse(saved) : [];
  });
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [showPromoBar, setShowPromoBar] = useState(true);
  const [heroIndex, setHeroIndex] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState('all');
  const [wishlist, setWishlist] = useState<number[]>(() => {
    const saved = localStorage.getItem('wishlist');
    return saved ? JSON.parse(saved) : [];
  });
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [userProfile, setUserProfile] = useState<any>(null);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [addedId, setAddedId] = useState<number | null>(null);

  useEffect(() => {
    localStorage.setItem('cartItems', JSON.stringify(cartItems));
  }, [cartItems]);

  useEffect(() => {
    localStorage.setItem('wishlist', JSON.stringify(wishlist));
  }, [wishlist]);

  useEffect(() => {
    const checkSession = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (session?.user) {
        setUser(session.user);
        loadUserProfile(session.user.id);
        loadUserCart(session.user.id);
        loadUserWishlist(session.user.id);
      }
    };
    checkSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === 'SIGNED_IN' && session?.user) {
        setUser(session.user);
        loadUserProfile(session.user.id);
        await syncLocalDataToDatabase(session.user.id);
        loadUserCart(session.user.id);
        loadUserWishlist(session.user.id);
      } else if (event === 'SIGNED_OUT') {
        setUser(null);
        setUserProfile(null);
        setCartItems([]);
        setWishlist([]);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const loadUserProfile = async (userId: string) => {
    try {
      const { data } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('id', userId)
        .single();
      if (data) setUserProfile(data);
    } catch {
      // Optional
    }
  };

  const loadUserCart = async (userId: string) => {
    const { data } = await supabase.from('cart_items').select('*').eq('user_id', userId);
    if (data) {
      setCartItems(data.map((item) => ({ id: item.product_id, quantity: item.quantity })));
    }
  };

  const loadUserWishlist = async (userId: string) => {
    try {
      const { data } = await supabase
        .from('wishlist_items')
        .select('*')
        .eq('user_id', userId);
      if (data) {
        setWishlist(data.map((item) => item.product_id));
      }
    } catch {
      // Fallback
    }
  };

  const syncLocalDataToDatabase = async (userId: string) => {
    try {
      for (const item of cartItems) {
        await supabase.from('cart_items').upsert(
          {
            user_id: userId,
            product_id: item.id,
            quantity: item.quantity,
          },
          { onConflict: 'user_id,product_id' }
        );
      }
      for (const productId of wishlist) {
        await supabase.from('wishlist_items').upsert(
          {
            user_id: userId,
            product_id: productId,
          },
          { onConflict: 'user_id,product_id' }
        );
      }
    } catch (error) {
      console.error('Error syncing data:', error);
    }
  };

  const addToCart = async (productId: number) => {
    setCartItems((prev) => {
      const existing = prev.find((item) => item.id === productId);
      if (existing) {
        return prev.map((item) =>
          item.id === productId ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { id: productId, quantity: 1 }];
    });

    setAddedId(productId);
    setTimeout(() => setAddedId(null), 1200);

    if (user) {
      const existing = cartItems.find((item) => item.id === productId);
      await supabase.from('cart_items').upsert(
        {
          user_id: user.id,
          product_id: productId,
          quantity: existing ? existing.quantity + 1 : 1,
        },
        { onConflict: 'user_id,product_id' }
      );
    }
  };

  const removeFromCart = async (productId: number) => {
    setCartItems((prev) => prev.filter((item) => item.id !== productId));

    if (user) {
      await supabase
        .from('cart_items')
        .delete()
        .eq('user_id', user.id)
        .eq('product_id', productId);
    }
  };

  const updateQuantity = async (productId: number, delta: number) => {
    let newQuantity = 0;
    setCartItems((prev) =>
      prev
        .map((item) => {
          if (item.id === productId) {
            newQuantity = item.quantity + delta;
            return newQuantity > 0 ? { ...item, quantity: newQuantity } : item;
          }
          return item;
        })
        .filter((item) => item.quantity > 0)
    );

    if (user && newQuantity > 0) {
      await supabase
        .from('cart_items')
        .update({ quantity: newQuantity })
        .eq('user_id', user.id)
        .eq('product_id', productId);
    } else if (user && newQuantity <= 0) {
      await supabase
        .from('cart_items')
        .delete()
        .eq('user_id', user.id)
        .eq('product_id', productId);
    }
  };

  const toggleWishlist = async (productId: number) => {
    const isInWishlist = wishlist.includes(productId);
    setWishlist((prev) =>
      isInWishlist ? prev.filter((id) => id !== productId) : [...prev, productId]
    );

    if (user) {
      if (isInWishlist) {
        await supabase
          .from('wishlist_items')
          .delete()
          .eq('user_id', user.id)
          .eq('product_id', productId);
      } else {
        await supabase.from('wishlist_items').insert({
          user_id: user.id,
          product_id: productId,
        });
      }
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setUserProfile(null);
    setIsUserMenuOpen(false);
  };

  const cartTotal = cartItems.reduce((total, item) => {
    const product = products.find((p) => p.id === item.id);
    return total + (product?.price || 0) * item.quantity;
  }, 0);

  const cartCount = cartItems.reduce((total, item) => total + item.quantity, 0);

  const filteredProducts = products.filter((product) => {
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      product.name.toLowerCase().includes(q) ||
      product.subtitle.toLowerCase().includes(q) ||
      product.description.toLowerCase().includes(q);
    const matchesType = selectedType === 'all' || product.type === selectedType;
    return matchesSearch && matchesType;
  });

  const getUserDisplayName = () => {
    if (userProfile?.full_name) return userProfile.full_name.split(' ')[0];
    if (user?.user_metadata?.full_name) return user.user_metadata.full_name.split(' ')[0];
    if (user?.email) return user.email.split('@')[0];
    return 'Guest';
  };

  const scrollToSection = (id: string) => {
    setIsMobileMenuOpen(false);
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  const featuredProduct = products[heroIndex];
  const nextHero = () => setHeroIndex((prev) => (prev + 1) % products.length);
  const prevHero = () => setHeroIndex((prev) => (prev - 1 + products.length) % products.length);

  return (
    <div className="min-h-screen bg-[#110D0A] text-[#F3E7D3] selection:bg-[#E07A3D] selection:text-[#110D0A]">
      {/* Top Scrolling Promo Ticker */}
      {showPromoBar && (
        <div className="relative bg-[#0B0806] border-b border-[#2B221B] py-2 overflow-hidden">
          <div className="animate-marquee flex items-center space-x-8 font-display text-xs sm:text-sm tracking-[0.12em] uppercase text-[#F3E7D3] pr-10">
            {[
              'BUILD YOUR OWN 3-PACK & SAVE ₹120',
              'FREE SHIPPING ON ORDERS ₹799+',
              'ZERO SULPHUR • IRON-KADAI BOILED',
              'BUILD YOUR OWN 3-PACK & SAVE ₹120',
              'FREE SHIPPING ON ORDERS ₹799+',
              'ZERO SULPHUR • IRON-KADAI BOILED',
            ].map((text, idx) => (
              <span key={idx} className="flex items-center space-x-8 whitespace-nowrap">
                <span>{text}</span>
                <Zap className="w-3.5 h-3.5 text-[#E07A3D] fill-current" />
              </span>
            ))}
          </div>
          <button
            onClick={() => setShowPromoBar(false)}
            aria-label="Close announcement"
            className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-[#9A8D7E] hover:text-[#F3E7D3] bg-[#0B0806]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Header */}
      <header className="sticky top-0 z-50 bg-[#110D0A]/95 backdrop-blur-md border-b border-[#241C16]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          {/* Crest Logo */}
          <a
            href="#"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="flex items-center space-x-3 group"
          >
            <div className="w-11 h-11 rounded-full border-2 border-[#F3E7D3] bg-[#1C1510] flex items-center justify-center group-hover:border-[#E07A3D] transition-colors">
              <Sprout className="w-5 h-5 text-[#E07A3D]" />
            </div>
            <div className="leading-none">
              <span className="font-display text-xl sm:text-2xl font-bold uppercase tracking-wider text-[#F3E7D3] block">
                Grandpaas
              </span>
              <span className="font-mono text-[10px] tracking-[0.28em] uppercase text-[#E07A3D]">
                Farm • Est. 84
              </span>
            </div>
          </a>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center space-x-7 font-display text-base font-bold uppercase tracking-wider text-[#F3E7D3]">
            <button
              onClick={() => scrollToSection('products')}
              className="hover:text-[#E07A3D] transition-colors"
            >
              Shop
            </button>
            <button
              onClick={() => scrollToSection('craft')}
              className="hover:text-[#E07A3D] transition-colors"
            >
              Our Craft
            </button>
            <button
              onClick={() => scrollToSection('about')}
              className="hover:text-[#E07A3D] transition-colors"
            >
              About
            </button>
            <button
              onClick={() => scrollToSection('reviews')}
              className="hover:text-[#E07A3D] transition-colors"
            >
              Reviews
            </button>

            {user ? (
              <div className="relative">
                <button
                  onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                  className="hover:text-[#E07A3D] transition-colors flex items-center space-x-1.5"
                >
                  <User className="w-4 h-4 text-[#E07A3D]" />
                  <span>{getUserDisplayName()}</span>
                </button>

                {isUserMenuOpen && (
                  <div className="absolute right-0 mt-3 w-52 bg-[#1C1510] border border-[#342920] rounded-xl shadow-2xl overflow-hidden z-50 font-sans normal-case tracking-normal">
                    <div className="p-3.5 border-b border-[#342920]">
                      <p className="font-semibold text-sm text-[#F3E7D3]">
                        {userProfile?.full_name || getUserDisplayName()}
                      </p>
                      <p className="text-xs text-[#9A8D7E] truncate">{user.email}</p>
                    </div>
                    <div className="p-1.5">
                      <button
                        onClick={() => navigate('/myorders')}
                        className="w-full flex items-center space-x-2 px-3 py-2 text-sm text-[#F3E7D3] hover:bg-[#2B221B] rounded-lg"
                      >
                        <Package className="w-4 h-4 text-[#E07A3D]" />
                        <span>My Orders</span>
                      </button>
                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center space-x-2 px-3 py-2 text-sm text-red-400 hover:bg-red-950/40 rounded-lg"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <button
                onClick={() => setIsAuthModalOpen(true)}
                className="hover:text-[#E07A3D] transition-colors"
              >
                Account
              </button>
            )}

            <button
              onClick={() => setIsCartOpen(true)}
              className="text-[#E07A3D] hover:text-[#F3E7D3] transition-colors"
            >
              CART({cartCount})
            </button>
          </nav>

          {/* Mobile Actions */}
          <div className="flex md:hidden items-center space-x-3">
            <button
              onClick={() => setIsCartOpen(true)}
              className="font-display text-sm font-bold tracking-wider text-[#E07A3D]"
            >
              CART({cartCount})
            </button>
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              aria-label="Toggle menu"
              className="p-2 text-[#F3E7D3]"
            >
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Nav */}
        {isMobileMenuOpen && (
          <nav className="md:hidden px-4 pb-4 border-t border-[#241C16] flex flex-col space-y-2 pt-3 font-display text-lg uppercase tracking-wider">
            <button onClick={() => scrollToSection('products')} className="text-left py-1.5">
              Shop
            </button>
            <button onClick={() => scrollToSection('craft')} className="text-left py-1.5">
              Our Craft
            </button>
            <button onClick={() => scrollToSection('about')} className="text-left py-1.5">
              About
            </button>
            <button onClick={() => scrollToSection('reviews')} className="text-left py-1.5">
              Reviews
            </button>
            <button
              onClick={() => {
                setIsMobileMenuOpen(false);
                if (user) navigate('/myorders');
                else setIsAuthModalOpen(true);
              }}
              className="text-left py-1.5 text-[#E07A3D]"
            >
              {user ? `My Orders (${getUserDisplayName()})` : 'Sign In / Account'}
            </button>
          </nav>
        )}
      </header>

      {/* Funky Hero Section (Bucks Sauce Inspired) */}
      <section className="relative pt-10 pb-16 sm:pt-14 sm:pb-24 px-4 sm:px-6 overflow-hidden border-b border-[#241C16]">
        <div className="max-w-6xl mx-auto text-center">
          {/* Chunky Outline + Solid Cream Headline */}
          <h1 className="font-display text-5xl sm:text-7xl md:text-[5.25rem] font-bold uppercase leading-[0.94] tracking-tight mb-10 sm:mb-14">
            <span className="text-outline-cream">THE JAGGERY</span>{' '}
            <span className="text-[#F3E7D3]">THAT</span>
            <span className="block text-[#F3E7D3]">MAKES WHITE SUGAR</span>
            <span className="block text-[#F3E7D3]">INSECURE</span>
          </h1>

          {/* Product No. + Hairline + Featured Image over Burnt-Amber Circle */}
          <div className="relative flex items-center justify-center my-6">
            {/* Dashed horizontal hairline */}
            <div className="hidden sm:block absolute inset-x-0 top-1/2 -translate-y-1/2 border-t border-dashed border-[#342920] pointer-events-none" />

            <div className="relative z-10 w-full flex flex-col sm:flex-row items-center justify-between gap-6">
              {/* Left Product Index */}
              <div className="bg-[#110D0A] px-3 py-1 font-mono text-xs tracking-[0.2em] uppercase text-[#9A8D7E]">
                PRODUCT NO.0{heroIndex + 1}
              </div>

              {/* Center Featured Product over Orange Circle */}
              <div
                onClick={() => navigate(`/product/${featuredProduct.id}`)}
                className="relative flex items-center justify-center cursor-pointer group"
              >
                <div className="w-64 h-64 sm:w-80 sm:h-80 rounded-full bg-[#E07A3D] transition-transform duration-500 group-hover:scale-105" />
                <img
                  src={featuredProduct.image}
                  alt={featuredProduct.name}
                  className="absolute w-56 h-56 sm:w-72 sm:h-72 object-cover rounded-3xl shadow-2xl border-4 border-[#110D0A] -rotate-2 group-hover:rotate-0 transition-transform duration-300"
                />
              </div>

              {/* Right Product Name */}
              <div className="bg-[#110D0A] px-3 py-1 font-mono text-xs tracking-[0.2em] uppercase text-[#F3E7D3]">
                {featuredProduct.name}
              </div>
            </div>
          </div>

          {/* Bottom Controls: Prev Arrow | CTA + Price | Next Arrow */}
          <div className="relative flex items-center justify-between max-w-4xl mx-auto mt-10 pt-6 border-t border-dashed border-[#342920]">
            <button
              onClick={prevHero}
              aria-label="Previous product"
              className="w-12 h-12 rounded-full bg-[#F3E7D3] hover:bg-[#E07A3D] text-[#110D0A] flex items-center justify-center transition-colors shadow-lg"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>

            <div className="flex flex-col sm:flex-row items-center gap-3">
              <button
                onClick={() => addToCart(featuredProduct.id)}
                className="px-7 py-3.5 bg-[#E07A3D] hover:bg-[#F3E7D3] text-[#110D0A] font-display text-base font-bold uppercase tracking-wider rounded-full transition-colors"
              >
                {addedId === featuredProduct.id
                  ? 'ADDED TO CART!'
                  : `ADD TO CART — ₹${featuredProduct.price}`}
              </button>
              <button
                onClick={() => navigate(`/product/${featuredProduct.id}`)}
                className="px-6 py-3.5 border border-[#3B2E24] hover:border-[#F3E7D3] text-[#F3E7D3] font-mono text-xs uppercase tracking-widest rounded-full transition-colors"
              >
                VIEW DETAILS
              </button>
            </div>

            <button
              onClick={nextHero}
              aria-label="Next product"
              className="w-12 h-12 rounded-full bg-[#F3E7D3] hover:bg-[#E07A3D] text-[#110D0A] flex items-center justify-center transition-colors shadow-lg"
            >
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </section>

      {/* Bold 4-Pillar Strip */}
      <section id="craft" className="bg-[#F3E7D3] text-[#110D0A] py-10 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto grid grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { icon: ShieldCheck, title: 'ZERO SULPHUR', desc: 'Never bleached with chemicals' },
            { icon: Flame, title: 'IRON-KADAI BOILED', desc: 'Slow-simmered in small batches' },
            { icon: Leaf, title: 'WILD OKRA CLARIFIED', desc: '100% plant-based skimming' },
            { icon: Sun, title: 'SUN-DRIED & STONE-MILLED', desc: 'Fine, lump-free jaggery powder' },
          ].map((item, i) => (
            <div key={i} className="flex items-start space-x-3.5">
              <div className="w-11 h-11 rounded-full bg-[#110D0A] text-[#E07A3D] flex items-center justify-center shrink-0">
                <item.icon className="w-5 h-5" />
              </div>
              <div>
                <p className="font-display text-base font-bold uppercase tracking-wide">
                  {item.title}
                </p>
                <p className="text-xs text-[#4A3B30] mt-0.5">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Shop Grid */}
      <section id="products" className="py-16 px-4 sm:px-6 bg-[#110D0A]">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#E07A3D] mb-2">
                // THE LINEUP
              </p>
              <h2 className="font-display text-4xl sm:text-5xl font-bold uppercase tracking-tight text-[#F3E7D3]">
                <span className="text-outline-cream">REAL JAGGERY.</span> ZERO NONSENSE.
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative mr-2">
                <input
                  type="text"
                  placeholder="Search..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="px-4 py-2 pl-9 text-xs font-mono bg-[#1C1510] border border-[#342920] rounded-full text-[#F3E7D3] placeholder:text-[#7D7063] focus:border-[#E07A3D] focus:outline-none w-44"
                />
                <Search className="w-3.5 h-3.5 text-[#7D7063] absolute left-3.5 top-1/2 -translate-y-1/2" />
              </div>

              {[
                { value: 'all', label: 'ALL' },
                { value: 'powder', label: 'POWDER' },
                { value: 'blocks', label: 'BLOCKS' },
                { value: 'spiced', label: 'SPICED' },
                { value: 'snacks', label: 'CHIKKI & LADDOO' },
              ].map((cat) => (
                <button
                  key={cat.value}
                  onClick={() => setSelectedType(cat.value)}
                  className={`px-4 py-2 rounded-full font-mono text-xs uppercase tracking-wider transition-colors ${
                    selectedType === cat.value
                      ? 'bg-[#E07A3D] text-[#110D0A] font-bold'
                      : 'bg-[#1C1510] text-[#B8AA99] border border-[#2F251D] hover:border-[#F3E7D3]'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
            {filteredProducts.map((product, idx) => {
              const isAdded = addedId === product.id;

              return (
                <article
                  key={product.id}
                  onClick={() => navigate(`/product/${product.id}`)}
                  className="group bg-[#19130E] border border-[#2C221A] hover:border-[#E07A3D] rounded-3xl p-5 transition-all duration-200 cursor-pointer flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#9A8D7E]">
                        NO.0{idx + 1} • {product.weight}
                      </span>
                      <div className="flex items-center space-x-2">
                        <span className="px-2.5 py-0.5 bg-[#E07A3D]/15 text-[#E07A3D] font-mono text-[10px] uppercase tracking-wider rounded-full">
                          {product.badge}
                        </span>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleWishlist(product.id);
                          }}
                          aria-label="Toggle wishlist"
                          className={`p-1.5 rounded-full transition-colors ${
                            wishlist.includes(product.id)
                              ? 'text-[#E07A3D]'
                              : 'text-[#7D7063] hover:text-[#F3E7D3]'
                          }`}
                        >
                          <Heart
                            className={`w-4 h-4 ${
                              wishlist.includes(product.id) ? 'fill-current' : ''
                            }`}
                          />
                        </button>
                      </div>
                    </div>

                    <div className="relative overflow-hidden rounded-2xl bg-[#110D0A] aspect-[4/3] mb-4">
                      <img
                        src={product.image}
                        alt={product.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>

                    <div className="flex items-center space-x-1.5 text-xs text-[#9A8D7E] mb-1.5">
                      <Star className="w-3.5 h-3.5 text-[#E07A3D] fill-current" />
                      <span className="font-bold text-[#F3E7D3]">{product.rating}</span>
                      <span>({product.reviews} reviews)</span>
                    </div>

                    <h3 className="font-display text-2xl font-bold uppercase tracking-wide text-[#F3E7D3] leading-tight">
                      {product.name}
                    </h3>
                    <p className="text-sm text-[#9A8D7E] mt-1.5 line-clamp-2">
                      {product.subtitle}
                    </p>
                  </div>

                  <div className="pt-4 mt-5 border-t border-dashed border-[#2F251D] flex items-center justify-between gap-3">
                    <div className="flex items-baseline space-x-2">
                      <span className="font-display text-2xl font-bold text-[#F3E7D3]">
                        ₹{product.price}
                      </span>
                      <span className="text-xs text-[#7D7063] line-through">
                        ₹{product.originalPrice}
                      </span>
                    </div>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        addToCart(product.id);
                      }}
                      className={`px-5 py-2.5 rounded-full font-display text-sm font-bold uppercase tracking-wider transition-colors flex items-center space-x-1.5 ${
                        isAdded
                          ? 'bg-[#3B5239] text-[#F3E7D3]'
                          : 'bg-[#F3E7D3] hover:bg-[#E07A3D] text-[#110D0A]'
                      }`}
                    >
                      <ShoppingCart className="w-4 h-4" />
                      <span>{isAdded ? 'ADDED!' : 'ADD'}</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* About / Story Block */}
      <section id="about" className="py-16 px-4 sm:px-6 bg-[#E07A3D] text-[#110D0A]">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <p className="font-mono text-xs uppercase tracking-[0.22em] font-bold">
              // GRANDPAAS FARM STORY
            </p>
            <h2 className="font-display text-4xl sm:text-5xl font-bold uppercase leading-[0.96]">
              WHY OUR GUD IS DARKER, RICHER & ACTUALLY REAL
            </h2>
            <p className="text-base leading-relaxed text-[#24160C]">
              Supermarket jaggery is often bleached bright yellow with sodium hydrosulphite so it
              looks pretty on a shelf. We don’t play that game. Since 1984, Grandpaas Farm has
              slow-boiled single-origin organic cane juice in cast-iron kadais, clarified it
              with wild okra sap, and stone-milled it into pure, aromatic jaggery powder.
            </p>
            <button
              onClick={() => scrollToSection('products')}
              className="px-7 py-3.5 bg-[#110D0A] hover:bg-[#F3E7D3] hover:text-[#110D0A] text-[#F3E7D3] font-display text-base font-bold uppercase tracking-wider rounded-full transition-colors"
            >
              TASTE THE DIFFERENCE
            </button>
          </div>
          <div className="lg:col-span-6">
            <img
              src="/images/jaggery-blocks.jpg"
              alt="Grandpaas Farm artisan jaggery blocks"
              className="w-full h-[360px] object-cover rounded-3xl border-4 border-[#110D0A] shadow-2xl"
            />
          </div>
        </div>
      </section>

      {/* Reviews */}
      <section id="reviews" className="py-16 px-4 sm:px-6 bg-[#110D0A] border-b border-[#241C16]">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#E07A3D] mb-2">
              // WORD ON THE STREET
            </p>
            <h2 className="font-display text-4xl sm:text-5xl font-bold uppercase text-[#F3E7D3]">
              KITCHENS THAT DITCHED WHITE SUGAR
            </h2>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {testimonials.map((t, i) => (
              <div
                key={i}
                className="bg-[#19130E] border border-[#2C221A] p-6 rounded-3xl flex flex-col justify-between space-y-5"
              >
                <div>
                  <div className="flex text-[#E07A3D] mb-3">
                    {[...Array(t.rating)].map((_, idx) => (
                      <Star key={idx} className="w-4 h-4 fill-current" />
                    ))}
                  </div>
                  <p className="text-sm text-[#D8CBB8] leading-relaxed">“{t.text}”</p>
                </div>
                <div className="flex items-center space-x-3 pt-3 border-t border-dashed border-[#2F251D]">
                  <div className="w-10 h-10 bg-[#E07A3D] text-[#110D0A] rounded-full flex items-center justify-center font-display font-bold">
                    {t.avatar}
                  </div>
                  <div>
                    <p className="font-semibold text-sm text-[#F3E7D3]">{t.name}</p>
                    <p className="text-xs text-[#9A8D7E]">{t.location}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#0B0806] text-[#9A8D7E] py-14 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-4 gap-10">
            <div className="space-y-3">
              <div className="flex items-center space-x-2.5">
                <div className="w-9 h-9 rounded-full border border-[#E07A3D] flex items-center justify-center text-[#E07A3D]">
                  <Sprout className="w-5 h-5" />
                </div>
                <span className="font-display text-xl font-bold uppercase tracking-wider text-[#F3E7D3]">
                  Grandpaas Farm
                </span>
              </div>
              <p className="text-xs leading-relaxed">
                Unrefined organic jaggery powder, heritage gud blocks & peanut chikki crafted in
                small batches.
              </p>
            </div>

            <div>
              <h4 className="font-display text-sm uppercase tracking-wider text-[#F3E7D3] mb-4">
                Shop
              </h4>
              <ul className="space-y-2 text-xs font-mono">
                {['Jaggery Powder', 'Heritage Gud Blocks', 'Spiced Bites', 'Peanut Chikki'].map(
                  (l) => (
                    <li key={l}>
                      <a
                        href="#products"
                        onClick={(e) => {
                          e.preventDefault();
                          scrollToSection('products');
                        }}
                        className="hover:text-[#E07A3D] transition-colors"
                      >
                        {l}
                      </a>
                    </li>
                  )
                )}
              </ul>
            </div>

            <div>
              <h4 className="font-display text-sm uppercase tracking-wider text-[#F3E7D3] mb-4">
                Contact
              </h4>
              <ul className="space-y-2.5 text-xs">
                <li className="flex items-start space-x-2">
                  <MapPin className="w-4 h-4 text-[#E07A3D] shrink-0" />
                  <span>Plot 14, Sugarcane Collective Rd, Kolhapur, MH</span>
                </li>
                <li className="flex items-center space-x-2">
                  <Phone className="w-4 h-4 text-[#E07A3D] shrink-0" />
                  <span>+91 63504 55133</span>
                </li>
                <li className="flex items-center space-x-2">
                  <Mail className="w-4 h-4 text-[#E07A3D] shrink-0" />
                  <span>hello@grandpaasfarm.in</span>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-display text-sm uppercase tracking-wider text-[#F3E7D3] mb-4">
                Get 10% Off
              </h4>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const form = e.target as HTMLFormElement;
                  const email = (form.elements.namedItem('email') as HTMLInputElement).value;
                  if (email) {
                    alert(`Welcome! Use code HARVEST10 for 10% off (${email}).`);
                    form.reset();
                  }
                }}
                className="flex flex-col gap-2"
              >
                <input
                  type="email"
                  name="email"
                  required
                  placeholder="you@example.com"
                  className="px-4 py-2.5 rounded-full bg-[#19130E] border border-[#2F251D] text-xs text-[#F3E7D3] focus:border-[#E07A3D] focus:outline-none"
                />
                <button
                  type="submit"
                  className="px-4 py-2.5 rounded-full bg-[#E07A3D] hover:bg-[#F3E7D3] text-[#110D0A] font-display text-xs font-bold uppercase tracking-wider transition-colors"
                >
                  JOIN THE FARM
                </button>
              </form>
            </div>
          </div>

          <div className="border-t border-[#241C16] mt-10 pt-6 flex flex-col sm:flex-row justify-between items-center gap-3 text-xs font-mono">
            <p>&copy; 2026 GRANDPAAS FARM</p>
            <p>UPI • CARDS • CASH ON DELIVERY</p>
          </div>
        </div>
      </footer>

      {/* Cart Drawer */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50">
          <div
            className="absolute inset-0 bg-black/70 backdrop-blur-xs"
            onClick={() => setIsCartOpen(false)}
          />
          <div className="absolute right-0 top-0 h-full w-full max-w-md bg-[#19130E] border-l border-[#2F251D] text-[#F3E7D3] shadow-2xl">
            <div className="flex flex-col h-full">
              <div className="flex items-center justify-between px-6 py-5 border-b border-[#2F251D]">
                <div>
                  <h2 className="font-display text-2xl font-bold uppercase tracking-wider">
                    Your Cart ({cartCount})
                  </h2>
                </div>
                <button
                  onClick={() => setIsCartOpen(false)}
                  aria-label="Close cart"
                  className="p-2 hover:bg-[#2C221A] rounded-full transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-6">
                {cartItems.length === 0 ? (
                  <div className="text-center py-14">
                    <ShoppingCart className="w-12 h-12 text-[#544437] mx-auto mb-4" />
                    <p className="font-display text-xl uppercase mb-1">Cart is empty</p>
                    <p className="text-xs text-[#9A8D7E] mb-5">
                      Add some real jaggery to fix that.
                    </p>
                    <button
                      onClick={() => setIsCartOpen(false)}
                      className="px-6 py-2.5 bg-[#E07A3D] text-[#110D0A] font-display text-sm font-bold uppercase rounded-full"
                    >
                      Shop Now
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {cartItems.map((item) => {
                      const product = products.find((p) => p.id === item.id);
                      if (!product) return null;
                      return (
                        <div
                          key={item.id}
                          className="flex items-center space-x-3.5 p-3.5 bg-[#110D0A] border border-[#2C221A] rounded-2xl"
                        >
                          <img
                            src={product.image}
                            alt={product.name}
                            className="w-16 h-16 object-cover rounded-xl"
                          />
                          <div className="flex-1 min-w-0">
                            <h3 className="font-display text-base uppercase tracking-wide truncate">
                              {product.name}
                            </h3>
                            <p className="text-xs text-[#9A8D7E]">{product.weight}</p>
                            <p className="text-[#E07A3D] font-bold text-sm mt-0.5">
                              ₹{product.price.toLocaleString()}
                            </p>
                          </div>
                          <div className="flex items-center space-x-1.5">
                            <button
                              onClick={() => updateQuantity(item.id, -1)}
                              className="w-7 h-7 bg-[#241C16] rounded-full flex items-center justify-center hover:bg-[#E07A3D] hover:text-[#110D0A]"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="w-6 text-center text-sm font-bold">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() => updateQuantity(item.id, 1)}
                              className="w-7 h-7 bg-[#241C16] rounded-full flex items-center justify-center hover:bg-[#E07A3D] hover:text-[#110D0A]"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <button
                            onClick={() => removeFromCart(item.id)}
                            aria-label="Remove item"
                            className="p-1.5 text-[#7D7063] hover:text-red-400"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {cartItems.length > 0 && (
                <div className="border-t border-[#2F251D] p-6 bg-[#110D0A]">
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-mono text-xs uppercase text-[#9A8D7E]">Subtotal</span>
                    <span className="font-display text-2xl font-bold text-[#F3E7D3]">
                      ₹{cartTotal.toLocaleString()}
                    </span>
                  </div>
                  <p className="text-xs text-[#9A8D7E] mb-4">
                    {cartTotal >= 799
                      ? 'FREE SHIPPING UNLOCKED!'
                      : `Add ₹${799 - cartTotal} more for free shipping.`}
                  </p>
                  <button
                    onClick={() => {
                      if (!user) {
                        setIsCartOpen(false);
                        setIsAuthModalOpen(true);
                      } else {
                        setIsCartOpen(false);
                        navigate('/checkout');
                      }
                    }}
                    className="w-full py-3.5 bg-[#E07A3D] hover:bg-[#F3E7D3] text-[#110D0A] font-display text-base font-bold uppercase tracking-wider rounded-full transition-colors"
                  >
                    {user ? 'PROCEED TO CHECKOUT' : 'SIGN IN TO CHECKOUT'}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onAuthSuccess={(authUser) => setUser(authUser)}
      />

      {isUserMenuOpen && (
        <div className="fixed inset-0 z-40" onClick={() => setIsUserMenuOpen(false)} />
      )}
    </div>
  );
};

export default AppLayout;
