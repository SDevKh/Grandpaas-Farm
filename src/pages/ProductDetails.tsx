import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ShoppingCart,
  Heart,
  Star,
  Truck,
  ShieldCheck,
  Leaf,
  ChevronLeft,
  Plus,
  Minus,
  MapPin,
  Check,
} from 'lucide-react';
import { products } from '@/data/products';

const ProductDetails: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [quantity, setQuantity] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);
  const [isWishlisted, setIsWishlisted] = useState<boolean>(() => {
    const saved = localStorage.getItem('wishlist');
    const list: number[] = saved ? JSON.parse(saved) : [];
    return list.includes(Number(id));
  });

  const product = products.find((p) => p.id === Number(id));

  if (!product) {
    return (
      <div className="min-h-screen bg-[#FAF6F0] flex flex-col items-center justify-center p-4">
        <p className="font-serif text-2xl text-[#2C1A10] mb-4">Product not found</p>
        <button
          onClick={() => navigate('/')}
          className="px-6 py-2.5 bg-[#9A4B1C] text-[#FAF6F0] rounded-xl font-medium"
        >
          Back to Grandpaas Farm
        </button>
      </div>
    );
  }

  const handleToggleWishlist = () => {
    const saved = localStorage.getItem('wishlist');
    const list: number[] = saved ? JSON.parse(saved) : [];
    const updated = isWishlisted
      ? list.filter((pid) => pid !== product.id)
      : [...list, product.id];
    localStorage.setItem('wishlist', JSON.stringify(updated));
    setIsWishlisted(!isWishlisted);
  };

  const handleAddToCart = () => {
    const saved = localStorage.getItem('cartItems');
    const cart: { id: number; quantity: number }[] = saved ? JSON.parse(saved) : [];
    const existing = cart.find((item) => item.id === product.id);
    const updated = existing
      ? cart.map((item) =>
          item.id === product.id ? { ...item, quantity: item.quantity + quantity } : item
        )
      : [...cart, { id: product.id, quantity }];
    localStorage.setItem('cartItems', JSON.stringify(updated));
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1800);
  };

  const discount = Math.round((1 - product.price / product.originalPrice) * 100);

  return (
    <div className="min-h-screen bg-[#FAF6F0] py-10">
      <div className="max-w-6xl mx-auto px-4">
        <button
          onClick={() => navigate('/')}
          className="inline-flex items-center space-x-2 text-[#5C4738] hover:text-[#9A4B1C] mb-6 text-sm font-medium transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Back to All Products</span>
        </button>

        <div className="grid md:grid-cols-2 gap-10 bg-[#FFFDF9] border border-[#E6DAC8] rounded-3xl p-6 md:p-10 shadow-sm">
          <div>
            <div className="relative overflow-hidden rounded-2xl border border-[#EFE7DA] bg-[#F4EDE2]">
              <img
                src={product.image}
                alt={product.name}
                className="w-full aspect-square object-cover"
              />
              <span className="absolute top-4 left-4 px-3.5 py-1 bg-[#2C1A10] text-[#FAF6F0] text-xs font-medium tracking-wide rounded-full">
                {product.badge}
              </span>
              <button
                onClick={handleToggleWishlist}
                aria-label="Toggle wishlist"
                className={`absolute top-4 right-4 p-2.5 rounded-full border transition-colors ${
                  isWishlisted
                    ? 'bg-[#9A4B1C] text-white border-[#9A4B1C]'
                    : 'bg-white/90 text-[#5C4738] border-[#E6DAC8] hover:text-[#9A4B1C]'
                }`}
              >
                <Heart className={`w-5 h-5 ${isWishlisted ? 'fill-current' : ''}`} />
              </button>
            </div>
          </div>

          <div className="flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between text-xs uppercase tracking-[0.15em] text-[#3B5239] font-semibold">
                <span>Grandpaas Farm • {product.weight}</span>
                <span className="inline-flex items-center space-x-1 text-[#7A6454] normal-case tracking-normal font-normal">
                  <MapPin className="w-3.5 h-3.5 text-[#9A4B1C]" />
                  <span>{product.origin}</span>
                </span>
              </div>

              <div>
                <h1 className="font-serif text-3xl md:text-4xl font-semibold text-[#2C1A10] leading-tight">
                  {product.name}
                </h1>
                <p className="text-[#6E594A] mt-1">{product.subtitle}</p>
              </div>

              <div className="flex items-center space-x-2">
                <div className="flex text-[#C87D20]">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-4 h-4 ${
                        i < Math.floor(product.rating) ? 'fill-current' : 'opacity-30'
                      }`}
                    />
                  ))}
                </div>
                <span className="text-sm font-medium text-[#2C1A10]">{product.rating}</span>
                <span className="text-sm text-[#7A6454]">({product.reviews} verified reviews)</span>
              </div>

              <div className="flex items-baseline space-x-3 pt-1">
                <span className="font-serif text-3xl font-semibold text-[#9A4B1C]">
                  ₹{product.price.toLocaleString()}
                </span>
                <span className="text-base text-[#9E8B7B] line-through">
                  ₹{product.originalPrice.toLocaleString()}
                </span>
                <span className="px-2.5 py-0.5 bg-[#EDF4EC] text-[#2F4B2D] text-xs font-semibold rounded-full">
                  Save {discount}%
                </span>
              </div>

              <p className="text-[#4D382B] leading-relaxed">{product.description}</p>

              <div className="bg-[#F7F1E7] border border-[#E6DAC8] rounded-xl p-4">
                <p className="text-xs uppercase tracking-wider text-[#8C7462] font-semibold mb-1">
                  Ingredients
                </p>
                <p className="text-sm text-[#2C1A10]">{product.ingredients}</p>
              </div>

              <ul className="space-y-2 pt-1">
                {product.features.map((feature, i) => (
                  <li key={i} className="flex items-start space-x-2.5 text-sm text-[#4D382B]">
                    <Check className="w-4 h-4 text-[#3B5239] mt-0.5 shrink-0" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-4 pt-4 border-t border-[#EFE7DA]">
              <div className="flex items-center space-x-4">
                <span className="text-sm font-medium text-[#2C1A10]">Quantity:</span>
                <div className="inline-flex items-center border border-[#DED1BE] rounded-xl bg-white">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="w-10 h-10 flex items-center justify-center text-[#5C4738] hover:text-[#9A4B1C]"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-10 text-center font-semibold text-[#2C1A10]">
                    {quantity}
                  </span>
                  <button
                    onClick={() => setQuantity(quantity + 1)}
                    className="w-10 h-10 flex items-center justify-center text-[#5C4738] hover:text-[#9A4B1C]"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <button
                  onClick={handleAddToCart}
                  className="w-full py-3.5 bg-[#9A4B1C] hover:bg-[#7F3C14] text-[#FAF6F0] font-semibold rounded-xl transition-colors flex items-center justify-center space-x-2"
                >
                  <ShoppingCart className="w-5 h-5" />
                  <span>{addedFeedback ? 'Added to Basket!' : 'Add to Basket'}</span>
                </button>
                <button
                  onClick={() => {
                    handleAddToCart();
                    navigate('/checkout');
                  }}
                  className="w-full py-3.5 bg-[#2C1A10] hover:bg-[#1E110A] text-[#FAF6F0] font-semibold rounded-xl transition-colors"
                >
                  Buy Now
                </button>
              </div>

              <div className="grid grid-cols-3 gap-3 pt-4 border-t border-[#EFE7DA] text-center">
                <div>
                  <Truck className="w-5 h-5 text-[#9A4B1C] mx-auto mb-1" />
                  <p className="text-xs font-medium text-[#4D382B]">Free above ₹799</p>
                </div>
                <div>
                  <Leaf className="w-5 h-5 text-[#3B5239] mx-auto mb-1" />
                  <p className="text-xs font-medium text-[#4D382B]">100% Chemical-Free</p>
                </div>
                <div>
                  <ShieldCheck className="w-5 h-5 text-[#9A4B1C] mx-auto mb-1" />
                  <p className="text-xs font-medium text-[#4D382B]">Lab-Tested Purity</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetails;
