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
  Truck,
  ShieldCheck,
  Leaf,
  ChevronDown,
  Plus,
  Minus,
  Trash2,
  Heart,
  Filter,
  User,
  LogOut,
  Sprout,
  Flame,
  Sun,
  ArrowRight,
  Package,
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
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState('all');
  const [priceRange, setPriceRange] = useState('all');
  const [sortBy, setSortBy] = useState('popular');
  const [wishlist, setWishlist] = useState<number[]>(() => {
    const saved = localStorage.getItem('wishlist');
    return saved ? JSON.parse(saved) : [];
  });
  const [isFilterOpen, setIsFilterOpen] = useState(false);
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
      // Profile table optional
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
      // Fallback to localStorage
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

  let filteredProducts = products.filter((product) => {
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      product.name.toLowerCase().includes(q) ||
      product.subtitle.toLowerCase().includes(q) ||
      product.description.toLowerCase().includes(q);
    const matchesType = selectedType === 'all' || product.type === selectedType;
    let matchesPrice = true;
    if (priceRange === 'under300') matchesPrice = product.price < 300;
    else if (priceRange === '300-400')
      matchesPrice = product.price >= 300 && product.price <= 400;
    else if (priceRange === 'above400') matchesPrice = product.price > 400;
    return matchesSearch && matchesType && matchesPrice;
  });

  if (sortBy === 'priceLow') {
    filteredProducts = [...filteredProducts].sort((a, b) => a.price - b.price);
  } else if (sortBy === 'priceHigh') {
    filteredProducts = [...filteredProducts].sort((a, b) => b.price - a.price);
  } else if (sortBy === 'rating') {
    filteredProducts = [...filteredProducts].sort((a, b) => b.rating - a.rating);
  }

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

  return (
    <div className="min-h-screen bg-[#FAF6F0] text-[#2C1A10] selection:bg-[#9A4B1C]/20">
      {/* Announcement Strip */}
      <div className="bg-[#2C1A10] text-[#F4EDE2] text-center py-2 px-4 text-xs sm:text-sm tracking-wide">
        Fresh Winter Harvest Batch • Free delivery on orders above ₹799 • 100% Chemical-Free & Unrefined
      </div>

      {/* Header */}
      <header className="sticky top-0 z-50 bg-[#FAF6F0]/95 backdrop-blur-md border-b border-[#E6DAC8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5">
          <div className="flex items-center justify-between gap-4">
            {/* Brand Wordmark */}
            <a
              href="#"
              onClick={(e) => {
                e.preventDefault();
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="flex items-center space-x-2.5 shrink-0"
            >
              <div className="w-10 h-10 rounded-xl bg-[#9A4B1C] flex items-center justify-center text-[#FAF6F0] shadow-sm">
                <Sprout className="w-5 h-5" />
              </div>
              <div>
                <span className="font-serif text-xl sm:text-2xl font-semibold tracking-tight text-[#2C1A10] block leading-none">
                  Grandpaas Farm
                </span>
                <span className="text-[11px] uppercase tracking-[0.18em] text-[#7A6454] font-medium">
                  Est. 1984 • Pure Jaggery
                </span>
              </div>
            </a>

            {/* Desktop Navigation */}
            <nav className="hidden lg:flex items-center space-x-7 text-sm font-medium text-[#4D382B]">
              <button
                onClick={() => scrollToSection('products')}
                className="hover:text-[#9A4B1C] transition-colors"
              >
                Shop Pantry
              </button>
              <button
                onClick={() => scrollToSection('craft')}
                className="hover:text-[#9A4B1C] transition-colors"
              >
                Our Craft
              </button>
              <button
                onClick={() => scrollToSection('reviews')}
                className="hover:text-[#9A4B1C] transition-colors"
              >
                Reviews
              </button>
              <button
                onClick={() => scrollToSection('footer')}
                className="hover:text-[#9A4B1C] transition-colors"
              >
                Contact
              </button>
            </nav>

            {/* Search Bar - Desktop */}
            <div className="hidden md:flex flex-1 max-w-xs lg:max-w-sm">
              <div className="relative w-full">
                <input
                  type="text"
                  placeholder="Search jaggery powder, chikki..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full px-4 py-2 pl-10 text-sm bg-white border border-[#DED1BE] rounded-xl text-[#2C1A10] placeholder:text-[#9E8B7B] focus:border-[#9A4B1C] focus:outline-none focus:ring-2 focus:ring-[#9A4B1C]/15 transition-all"
                />
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8C7462] w-4 h-4" />
              </div>
            </div>

            {/* Right Actions */}
            <div className="flex items-center space-x-2.5 sm:space-x-3">
              {user ? (
                <div className="relative">
                  <button
                    onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                    className="flex items-center space-x-2 px-3 py-2 bg-[#F4EDE2] border border-[#E2D6C3] text-[#2C1A10] rounded-xl hover:bg-[#ECE2D2] transition-colors"
                  >
                    <div className="w-7 h-7 bg-[#9A4B1C] rounded-lg flex items-center justify-center text-[#FAF6F0] text-xs font-semibold">
                      {getUserDisplayName()[0].toUpperCase()}
                    </div>
                    <span className="hidden sm:block text-sm font-medium">
                      {getUserDisplayName()}
                    </span>
                    <ChevronDown className="w-4 h-4 text-[#7A6454]" />
                  </button>

                  {isUserMenuOpen && (
                    <div className="absolute right-0 mt-2 w-56 bg-[#FFFDF9] rounded-2xl shadow-xl border border-[#E6DAC8] overflow-hidden z-50">
                      <div className="p-4 bg-[#F7F1E7] border-b border-[#E6DAC8]">
                        <p className="font-semibold text-[#2C1A10] text-sm">
                          {userProfile?.full_name || getUserDisplayName()}
                        </p>
                        <p className="text-xs text-[#7A6454] truncate">{user.email}</p>
                      </div>
                      <div className="p-1.5">
                        <button
                          onClick={() => navigate('/myorders')}
                          className="w-full flex items-center space-x-2.5 px-3 py-2.5 text-sm text-[#3D281C] hover:bg-[#F4EDE2] rounded-xl transition-colors"
                        >
                          <Package className="w-4 h-4 text-[#9A4B1C]" />
                          <span>My Orders</span>
                        </button>
                        <button
                          onClick={() => {
                            setIsUserMenuOpen(false);
                            scrollToSection('products');
                          }}
                          className="w-full flex items-center space-x-2.5 px-3 py-2.5 text-sm text-[#3D281C] hover:bg-[#F4EDE2] rounded-xl transition-colors"
                        >
                          <Heart className="w-4 h-4 text-[#9A4B1C]" />
                          <span>Saved ({wishlist.length})</span>
                        </button>
                        <hr className="my-1.5 border-[#EFE7DA]" />
                        <button
                          onClick={handleLogout}
                          className="w-full flex items-center space-x-2.5 px-3 py-2.5 text-sm text-red-700 hover:bg-red-50 rounded-xl transition-colors"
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
                  className="flex items-center space-x-1.5 px-3.5 py-2 border border-[#DED1BE] bg-white hover:bg-[#F4EDE2] text-[#2C1A10] rounded-xl text-sm font-medium transition-colors"
                >
                  <User className="w-4 h-4 text-[#9A4B1C]" />
                  <span className="hidden sm:inline">Sign In</span>
                </button>
              )}

              <button
                onClick={() => setIsCartOpen(true)}
                aria-label="Open basket"
                className="relative flex items-center space-x-2 px-3.5 py-2 bg-[#9A4B1C] hover:bg-[#7F3C14] text-[#FAF6F0] rounded-xl text-sm font-medium transition-colors"
              >
                <ShoppingCart className="w-4 h-4" />
                <span className="hidden sm:inline">Basket</span>
                {cartCount > 0 && (
                  <span className="ml-0.5 px-1.5 py-0.5 bg-[#FAF6F0] text-[#2C1A10] text-xs font-bold rounded-md leading-none">
                    {cartCount}
                  </span>
                )}
              </button>

              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                aria-label="Toggle menu"
                className="lg:hidden p-2 text-[#4D382B] hover:bg-[#F4EDE2] rounded-xl"
              >
                {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {/* Mobile Search */}
          <div className="md:hidden mt-3">
            <div className="relative">
              <input
                type="text"
                placeholder="Search jaggery powder, chikki..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full px-4 py-2.5 pl-10 text-sm bg-white border border-[#DED1BE] rounded-xl focus:border-[#9A4B1C] focus:outline-none"
              />
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8C7462] w-4 h-4" />
            </div>
          </div>

          {/* Mobile Nav */}
          {isMobileMenuOpen && (
            <nav className="lg:hidden mt-3 pt-3 border-t border-[#E6DAC8] flex flex-col space-y-1 text-sm font-medium">
              <button
                onClick={() => scrollToSection('products')}
                className="text-left py-2 px-3 rounded-lg hover:bg-[#F4EDE2]"
              >
                Shop Pantry
              </button>
              <button
                onClick={() => scrollToSection('craft')}
                className="text-left py-2 px-3 rounded-lg hover:bg-[#F4EDE2]"
              >
                Our Craft
              </button>
              <button
                onClick={() => scrollToSection('reviews')}
                className="text-left py-2 px-3 rounded-lg hover:bg-[#F4EDE2]"
              >
                Reviews
              </button>
              <button
                onClick={() => scrollToSection('footer')}
                className="text-left py-2 px-3 rounded-lg hover:bg-[#F4EDE2]"
              >
                Contact
              </button>
            </nav>
          )}
        </div>
      </header>

      {/* Editorial Hero Section */}
      <section className="border-b border-[#E6DAC8] bg-[#F4EDE2]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 md:py-20">
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-[#E9DEC9] text-[#5C3A21] text-xs font-semibold uppercase tracking-[0.14em]">
                <Leaf className="w-3.5 h-3.5 text-[#3B5239]" />
                <span>
                  {user
                    ? `Welcome back, ${getUserDisplayName()}`
                    : 'Single-Origin • Chemical-Free • Small Batch'}
                </span>
              </div>

              <h1 className="font-serif text-4xl sm:text-5xl lg:text-[3.4rem] font-semibold text-[#2C1A10] leading-[1.1] tracking-tight">
                Slow-boiled in iron kadais, just like Grandpa made.
              </h1>

              <p className="text-base sm:text-lg text-[#5C4738] leading-relaxed max-w-xl">
                From fine, free-flowing organic jaggery powder for your morning chai to crunchy
                peanut chikki and spiced tulsi bites—unrefined sweetness straight from partner
                sugarcane farms.
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-1">
                <button
                  onClick={() => scrollToSection('products')}
                  className="inline-flex items-center space-x-2 px-7 py-3.5 bg-[#9A4B1C] hover:bg-[#7F3C14] text-[#FAF6F0] font-semibold rounded-xl transition-colors shadow-sm"
                >
                  <span>Shop Jaggery Pantry</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  onClick={() => scrollToSection('craft')}
                  className="px-6 py-3.5 bg-[#FFFDF9] border border-[#D8C9B4] hover:border-[#9A4B1C] text-[#2C1A10] font-medium rounded-xl transition-colors"
                >
                  How It’s Made
                </button>
              </div>

              <div className="grid grid-cols-3 gap-6 pt-6 border-t border-[#E2D6C3] max-w-lg">
                <div>
                  <p className="font-serif text-2xl font-semibold text-[#2C1A10]">0%</p>
                  <p className="text-xs text-[#6E594A] mt-0.5">Sulphur or bleach</p>
                </div>
                <div>
                  <p className="font-serif text-2xl font-semibold text-[#2C1A10]">4.9/5</p>
                  <p className="text-xs text-[#6E594A] mt-0.5">From 1,500+ kitchens</p>
                </div>
                <div>
                  <p className="font-serif text-2xl font-semibold text-[#2C1A10]">48 hr</p>
                  <p className="text-xs text-[#6E594A] mt-0.5">Farm-to-jar packing</p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative rounded-3xl overflow-hidden border border-[#DFD1BC] shadow-xl bg-[#E9DEC9]">
                <img
                  src="/images/hero-jaggery.jpg"
                  alt="Grandpaas Farm organic jaggery powder in a brass bowl with sugarcane stalks"
                  className="w-full h-[360px] sm:h-[440px] lg:h-[480px] object-cover"
                />
                <div className="absolute bottom-4 left-4 right-4 sm:right-auto sm:max-w-xs bg-[#FFFDF9]/95 backdrop-blur-sm border border-[#E6DAC8] rounded-2xl p-4 shadow-md">
                  <p className="text-[11px] uppercase tracking-[0.16em] text-[#9A4B1C] font-semibold">
                    Harvest Lot #26-W
                  </p>
                  <p className="font-serif text-base font-semibold text-[#2C1A10] mt-0.5">
                    Kolhapur & Mandya Cane
                  </p>
                  <p className="text-xs text-[#6E594A] mt-1">
                    Clarified naturally with wild okra sap—never lime or hydros.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Value Pillars */}
      <section className="bg-[#FFFDF9] border-b border-[#E6DAC8] py-7">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                icon: Leaf,
                title: '100% Unrefined',
                desc: 'Retains natural iron & minerals',
              },
              {
                icon: ShieldCheck,
                title: 'Lab-Tested Purity',
                desc: 'Zero sulphur, zero added sugar',
              },
              {
                icon: Truck,
                title: 'Free Shipping',
                desc: 'On all orders above ₹799',
              },
              {
                icon: Phone,
                title: 'Farm Support',
                desc: 'Mon–Sat on WhatsApp & Call',
              },
            ].map((item, idx) => (
              <div key={idx} className="flex items-start space-x-3.5">
                <div className="w-10 h-10 rounded-xl bg-[#F4EDE2] border border-[#E6DAC8] flex items-center justify-center text-[#9A4B1C] shrink-0">
                  <item.icon className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-semibold text-sm text-[#2C1A10]">{item.title}</p>
                  <p className="text-xs text-[#6E594A] mt-0.5">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Products Section */}
      <section id="products" className="py-16 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-[#9A4B1C] font-semibold mb-2">
                The Farm Pantry
              </p>
              <h2 className="font-serif text-3xl md:text-4xl font-semibold text-[#2C1A10]">
                Jaggery Powder & Wholesome Foods
              </h2>
            </div>
            <p className="text-sm text-[#6E594A] max-w-md">
              Small-batch sweeteners and traditional jaggery snacks crafted without refined sugar,
              liquid glucose, or synthetic preservatives.
            </p>
          </div>

          {/* Filters Bar */}
          <div className="mb-8">
            <button
              onClick={() => setIsFilterOpen(!isFilterOpen)}
              className="md:hidden inline-flex items-center space-x-2 px-4 py-2 bg-[#FFFDF9] border border-[#DED1BE] text-[#2C1A10] rounded-xl text-sm font-medium mb-3"
            >
              <Filter className="w-4 h-4 text-[#9A4B1C]" />
              <span>Filter & Sort</span>
            </button>

            <div
              className={`${
                isFilterOpen ? 'block' : 'hidden'
              } md:flex flex-wrap gap-4 items-center justify-between bg-[#FFFDF9] border border-[#E6DAC8] p-4 rounded-2xl`}
            >
              <div className="flex flex-wrap items-center gap-2">
                {[
                  { value: 'all', label: 'All Products' },
                  { value: 'powder', label: 'Jaggery Powder' },
                  { value: 'blocks', label: 'Jaggery Blocks' },
                  { value: 'spiced', label: 'Spiced & Infused' },
                  { value: 'snacks', label: 'Chikki & Laddoo' },
                ].map((cat) => (
                  <button
                    key={cat.value}
                    onClick={() => setSelectedType(cat.value)}
                    className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
                      selectedType === cat.value
                        ? 'bg-[#2C1A10] text-[#FAF6F0]'
                        : 'bg-[#F4EDE2] text-[#4D382B] hover:bg-[#E9DEC9]'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap gap-3 mt-3 md:mt-0">
                <select
                  value={priceRange}
                  onChange={(e) => setPriceRange(e.target.value)}
                  className="px-3.5 py-2 text-sm rounded-xl border border-[#DED1BE] bg-white text-[#2C1A10] focus:border-[#9A4B1C] focus:outline-none"
                >
                  <option value="all">All Prices</option>
                  <option value="under300">Under ₹300</option>
                  <option value="300-400">₹300 – ₹400</option>
                  <option value="above400">Above ₹400</option>
                </select>

                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="px-3.5 py-2 text-sm rounded-xl border border-[#DED1BE] bg-white text-[#2C1A10] focus:border-[#9A4B1C] focus:outline-none"
                >
                  <option value="popular">Most Popular</option>
                  <option value="priceLow">Price: Low to High</option>
                  <option value="priceHigh">Price: High to Low</option>
                  <option value="rating">Highest Rated</option>
                </select>
              </div>
            </div>
          </div>

          {/* Product Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
            {filteredProducts.map((product) => {
              const discount = Math.round(
                (1 - product.price / product.originalPrice) * 100
              );
              const isAdded = addedId === product.id;

              return (
                <article
                  key={product.id}
                  onClick={() => navigate(`/product/${product.id}`)}
                  className="group bg-[#FFFDF9] border border-[#E6DAC8] rounded-2xl overflow-hidden hover:border-[#C5A888] hover:shadow-lg transition-all duration-200 cursor-pointer flex flex-col"
                >
                  <div className="relative overflow-hidden bg-[#F4EDE2] aspect-[4/3]">
                    <img
                      src={product.image}
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <span className="absolute top-3 left-3 px-3 py-1 bg-[#2C1A10]/90 text-[#FAF6F0] text-xs font-medium rounded-full">
                      {product.badge}
                    </span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleWishlist(product.id);
                      }}
                      aria-label="Toggle wishlist"
                      className={`absolute top-3 right-3 p-2 rounded-full border transition-colors ${
                        wishlist.includes(product.id)
                          ? 'bg-[#9A4B1C] text-white border-[#9A4B1C]'
                          : 'bg-white/90 text-[#5C4738] border-[#E6DAC8] hover:text-[#9A4B1C]'
                      }`}
                    >
                      <Heart
                        className={`w-4 h-4 ${
                          wishlist.includes(product.id) ? 'fill-current' : ''
                        }`}
                      />
                    </button>
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                    <div>
                      <div className="flex items-center justify-between text-xs text-[#7A6454] mb-1.5">
                        <span className="font-medium text-[#3B5239]">{product.weight}</span>
                        <div className="flex items-center space-x-1">
                          <Star className="w-3.5 h-3.5 text-[#C87D20] fill-current" />
                          <span className="font-medium text-[#2C1A10]">{product.rating}</span>
                          <span>({product.reviews})</span>
                        </div>
                      </div>

                      <h3 className="font-serif text-xl font-semibold text-[#2C1A10] leading-snug">
                        {product.name}
                      </h3>
                      <p className="text-sm text-[#6E594A] mt-1 line-clamp-2">
                        {product.subtitle}
                      </p>
                    </div>

                    <div className="pt-2 border-t border-[#EFE7DA] flex items-center justify-between gap-3">
                      <div>
                        <div className="flex items-baseline space-x-2">
                          <span className="font-serif text-xl font-semibold text-[#9A4B1C]">
                            ₹{product.price}
                          </span>
                          <span className="text-xs text-[#9E8B7B] line-through">
                            ₹{product.originalPrice}
                          </span>
                        </div>
                        <span className="text-[11px] font-medium text-[#3B5239]">
                          Save {discount}%
                        </span>
                      </div>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          addToCart(product.id);
                        }}
                        className={`px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors flex items-center space-x-1.5 ${
                          isAdded
                            ? 'bg-[#3B5239] text-white'
                            : 'bg-[#9A4B1C] hover:bg-[#7F3C14] text-[#FAF6F0]'
                        }`}
                      >
                        <ShoppingCart className="w-4 h-4" />
                        <span>{isAdded ? 'Added' : 'Add'}</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {filteredProducts.length === 0 && (
            <div className="text-center py-14 bg-[#FFFDF9] border border-[#E6DAC8] rounded-2xl">
              <p className="text-[#5C4738] text-base mb-4">
                No products matched your current search or filter.
              </p>
              <button
                onClick={() => {
                  setSearchQuery('');
                  setSelectedType('all');
                  setPriceRange('all');
                }}
                className="px-5 py-2.5 bg-[#9A4B1C] text-[#FAF6F0] rounded-xl text-sm font-medium hover:bg-[#7F3C14] transition-colors"
              >
                Reset Filters
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Our Craft Section */}
      <section id="craft" className="py-16 px-4 sm:px-6 bg-[#F4EDE2] border-y border-[#E6DAC8]">
        <div className="max-w-7xl mx-auto">
          <div className="max-w-2xl mb-12">
            <p className="text-xs uppercase tracking-[0.2em] text-[#9A4B1C] font-semibold mb-2">
              From Cane to Kitchen
            </p>
            <h2 className="font-serif text-3xl md:text-4xl font-semibold text-[#2C1A10]">
              Why Grandpaas Farm Jaggery Tastes Different
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                icon: Sprout,
                step: '01',
                title: 'Harvested at Peak Brix',
                desc: 'We partner directly with organic sugarcane growers in Kolhapur and Mandya, harvesting only mature winter cane for natural sweetness without bitterness.',
              },
              {
                icon: Flame,
                step: '02',
                title: 'Slow-Simmered in Iron Kadais',
                desc: 'Fresh cane juice is clarified with wild okra sap—never chemical hydros or lime—and reduced slowly over bagasse fires to preserve micronutrients.',
              },
              {
                icon: Sun,
                step: '03',
                title: 'Sun-Dried & Stone-Ground',
                desc: 'For our jaggery powder, golden slabs are sun-cured and stone-milled into a fine, lump-free grain that pours and dissolves effortlessly.',
              },
            ].map((item) => (
              <div
                key={item.step}
                className="bg-[#FFFDF9] border border-[#E6DAC8] rounded-2xl p-6 space-y-4"
              >
                <div className="flex items-center justify-between">
                  <div className="w-11 h-11 rounded-xl bg-[#F4EDE2] flex items-center justify-center text-[#9A4B1C]">
                    <item.icon className="w-5 h-5" />
                  </div>
                  <span className="font-serif text-2xl font-semibold text-[#D5C3AA]">
                    {item.step}
                  </span>
                </div>
                <h3 className="font-serif text-xl font-semibold text-[#2C1A10]">{item.title}</h3>
                <p className="text-sm text-[#5C4738] leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section id="reviews" className="py-16 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-xl mx-auto mb-12">
            <p className="text-xs uppercase tracking-[0.2em] text-[#9A4B1C] font-semibold mb-2">
              Community Notes
            </p>
            <h2 className="font-serif text-3xl md:text-4xl font-semibold text-[#2C1A10]">
              Loved in Kitchens Across India
            </h2>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {testimonials.map((t, i) => (
              <div
                key={i}
                className="bg-[#FFFDF9] border border-[#E6DAC8] p-6 rounded-2xl flex flex-col justify-between space-y-5"
              >
                <div>
                  <div className="flex text-[#C87D20] mb-3">
                    {[...Array(t.rating)].map((_, idx) => (
                      <Star key={idx} className="w-4 h-4 fill-current" />
                    ))}
                  </div>
                  <p className="text-sm text-[#4D382B] leading-relaxed">“{t.text}”</p>
                </div>
                <div className="flex items-center space-x-3 pt-3 border-t border-[#EFE7DA]">
                  <div className="w-10 h-10 bg-[#2C1A10] text-[#FAF6F0] rounded-full flex items-center justify-center text-xs font-semibold">
                    {t.avatar}
                  </div>
                  <div>
                    <p className="font-semibold text-sm text-[#2C1A10]">{t.name}</p>
                    <p className="text-xs text-[#7A6454]">{t.location}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Newsletter */}
      <section className="py-14 px-4 sm:px-6 bg-[#3B5239] text-[#FAF6F0]">
        <div className="max-w-3xl mx-auto text-center space-y-4">
          <p className="text-xs uppercase tracking-[0.2em] text-[#CFE0CC] font-semibold">
            Harvest Dispatch
          </p>
          <h2 className="font-serif text-3xl md:text-4xl font-semibold">
            Get 10% Off Your First Farm Order
          </h2>
          <p className="text-sm sm:text-base text-[#DCE8D9]">
            Receive seasonal harvest alerts, traditional jaggery recipes, and small-batch drops.
          </p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const form = e.target as HTMLFormElement;
              const email = (form.elements.namedItem('email') as HTMLInputElement).value;
              if (email) {
                alert(
                  `Thank you for joining Grandpaas Farm with ${email}! Your 10% welcome code is HARVEST10.`
                );
                form.reset();
              }
            }}
            className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto pt-2"
          >
            <input
              type="email"
              name="email"
              placeholder="Enter your email"
              required
              className="flex-1 px-4 py-3 rounded-xl bg-[#FAF6F0] text-[#2C1A10] placeholder:text-[#7A6454] text-sm focus:outline-none"
            />
            <button
              type="submit"
              className="px-6 py-3 bg-[#9A4B1C] hover:bg-[#7F3C14] text-[#FAF6F0] text-sm font-semibold rounded-xl transition-colors"
            >
              Join List
            </button>
          </form>
        </div>
      </section>

      {/* Footer */}
      <footer id="footer" className="bg-[#23140C] text-[#E6DAC8] py-14 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-4 gap-10">
            <div className="space-y-4">
              <div className="flex items-center space-x-2.5">
                <div className="w-9 h-9 rounded-lg bg-[#9A4B1C] flex items-center justify-center text-[#FAF6F0]">
                  <Sprout className="w-5 h-5" />
                </div>
                <span className="font-serif text-xl font-semibold text-[#FAF6F0]">
                  Grandpaas Farm
                </span>
              </div>
              <p className="text-sm text-[#B8A695] leading-relaxed">
                Unrefined organic jaggery powder, traditional gud blocks, and wholesome jaggery
                snacks made without chemicals.
              </p>
            </div>

            <div>
              <h4 className="font-serif text-base font-semibold text-[#FAF6F0] mb-4">
                Shop
              </h4>
              <ul className="space-y-2.5 text-sm text-[#B8A695]">
                {['Jaggery Powder', 'Heritage Gud Blocks', 'Spiced Jaggery Bites', 'Peanut Chikki'].map(
                  (link) => (
                    <li key={link}>
                      <a
                        href="#products"
                        onClick={(e) => {
                          e.preventDefault();
                          scrollToSection('products');
                        }}
                        className="hover:text-[#FAF6F0] transition-colors"
                      >
                        {link}
                      </a>
                    </li>
                  )
                )}
              </ul>
            </div>

            <div>
              <h4 className="font-serif text-base font-semibold text-[#FAF6F0] mb-4">
                Customer Care
              </h4>
              <ul className="space-y-2.5 text-sm text-[#B8A695]">
                {['Shipping & Delivery', 'Lab Purity Reports', 'Bulk & Gifting', 'Returns Policy'].map(
                  (link) => (
                    <li key={link}>
                      <a
                        href="#"
                        onClick={(e) => e.preventDefault()}
                        className="hover:text-[#FAF6F0] transition-colors"
                      >
                        {link}
                      </a>
                    </li>
                  )
                )}
              </ul>
            </div>

            <div>
              <h4 className="font-serif text-base font-semibold text-[#FAF6F0] mb-4">
                Reach the Farm
              </h4>
              <ul className="space-y-3 text-sm text-[#B8A695]">
                <li className="flex items-start space-x-2.5">
                  <MapPin className="w-4 h-4 text-[#C87D20] mt-0.5 shrink-0" />
                  <span>Plot 14, Sugarcane Collective Rd, Kolhapur, Maharashtra 416003</span>
                </li>
                <li className="flex items-center space-x-2.5">
                  <Phone className="w-4 h-4 text-[#C87D20] shrink-0" />
                  <span>+91 63504 55133</span>
                </li>
                <li className="flex items-center space-x-2.5">
                  <Mail className="w-4 h-4 text-[#C87D20] shrink-0" />
                  <span>hello@grandpaasfarm.in</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="border-t border-[#3B261A] mt-10 pt-6 flex flex-col sm:flex-row justify-between items-center gap-3 text-xs text-[#9E8B7B]">
            <p>&copy; 2026 Grandpaas Farm. All rights reserved.</p>
            <p>UPI • Cards • Cash on Delivery</p>
          </div>
        </div>
      </footer>

      {/* Cart Drawer */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50">
          <div
            className="absolute inset-0 bg-[#1F1209]/55 backdrop-blur-xs"
            onClick={() => setIsCartOpen(false)}
          />
          <div className="absolute right-0 top-0 h-full w-full max-w-md bg-[#FFFDF9] border-l border-[#E6DAC8] shadow-2xl">
            <div className="flex flex-col h-full">
              <div className="flex items-center justify-between px-6 py-5 border-b border-[#E6DAC8] bg-[#2C1A10] text-[#FAF6F0]">
                <div>
                  <h2 className="font-serif text-xl font-semibold">Your Farm Basket</h2>
                  <p className="text-xs text-[#D8CBB8]">{cartCount} item(s)</p>
                </div>
                <button
                  onClick={() => setIsCartOpen(false)}
                  aria-label="Close basket"
                  className="p-2 hover:bg-white/10 rounded-full transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-6">
                {cartItems.length === 0 ? (
                  <div className="text-center py-14">
                    <ShoppingCart className="w-12 h-12 text-[#C5B39B] mx-auto mb-4" />
                    <p className="font-serif text-lg text-[#2C1A10] mb-1">Your basket is empty</p>
                    <p className="text-sm text-[#7A6454] mb-5">
                      Explore our organic jaggery powders and snacks.
                    </p>
                    <button
                      onClick={() => setIsCartOpen(false)}
                      className="px-5 py-2.5 bg-[#9A4B1C] text-[#FAF6F0] text-sm font-medium rounded-xl hover:bg-[#7F3C14] transition-colors"
                    >
                      Continue Shopping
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
                          className="flex items-center space-x-3.5 p-3.5 bg-[#F7F1E7] border border-[#E6DAC8] rounded-2xl"
                        >
                          <img
                            src={product.image}
                            alt={product.name}
                            className="w-16 h-16 object-cover rounded-xl border border-[#E2D6C3]"
                          />
                          <div className="flex-1 min-w-0">
                            <h3 className="font-medium text-sm text-[#2C1A10] truncate">
                              {product.name}
                            </h3>
                            <p className="text-xs text-[#7A6454]">{product.weight}</p>
                            <p className="text-[#9A4B1C] font-semibold text-sm mt-0.5">
                              ₹{product.price.toLocaleString()}
                            </p>
                          </div>
                          <div className="flex items-center space-x-1.5">
                            <button
                              onClick={() => updateQuantity(item.id, -1)}
                              className="w-7 h-7 bg-white border border-[#DED1BE] rounded-lg flex items-center justify-center hover:border-[#9A4B1C]"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="w-6 text-center text-sm font-semibold">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() => updateQuantity(item.id, 1)}
                              className="w-7 h-7 bg-white border border-[#DED1BE] rounded-lg flex items-center justify-center hover:border-[#9A4B1C]"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <button
                            onClick={() => removeFromCart(item.id)}
                            aria-label="Remove item"
                            className="p-1.5 text-[#8C7462] hover:text-red-700 transition-colors"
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
                <div className="border-t border-[#E6DAC8] p-6 bg-[#F7F1E7]">
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-sm text-[#5C4738]">Subtotal</span>
                    <span className="font-serif text-2xl font-semibold text-[#2C1A10]">
                      ₹{cartTotal.toLocaleString()}
                    </span>
                  </div>
                  <p className="text-xs text-[#7A6454] mb-4">
                    {cartTotal >= 799
                      ? 'You qualify for FREE farm delivery!'
                      : `Add ₹${799 - cartTotal} more for free delivery.`}
                  </p>
                  {!user && (
                    <p className="text-xs text-[#5C3A21] mb-3 bg-[#EFE4D2] p-2.5 rounded-xl">
                      <button
                        onClick={() => {
                          setIsCartOpen(false);
                          setIsAuthModalOpen(true);
                        }}
                        className="font-semibold underline text-[#9A4B1C]"
                      >
                        Sign in
                      </button>{' '}
                      to save your basket & track orders.
                    </p>
                  )}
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
                    className="w-full py-3.5 bg-[#9A4B1C] hover:bg-[#7F3C14] text-[#FAF6F0] font-semibold rounded-xl transition-colors"
                  >
                    {user ? 'Proceed to Checkout' : 'Sign In to Checkout'}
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
