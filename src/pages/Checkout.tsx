import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, CreditCard, MapPin, User, ShieldCheck } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { products } from '@/data/products';

declare global {
  interface Window {
    Razorpay: any;
  }
}

const Checkout: React.FC = () => {
  const navigate = useNavigate();
  const [cartItems, setCartItems] = useState<{ id: number; quantity: number }[]>([]);
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    pincode: '',
    paymentMethod: 'cod',
  });

  useEffect(() => {
    const saved = localStorage.getItem('cartItems');
    if (saved) setCartItems(JSON.parse(saved));
  }, []);

  const subtotal = cartItems.reduce((total, item) => {
    const product = products.find((p) => p.id === item.id);
    return total + (product?.price || 0) * item.quantity;
  }, 0);

  const shipping = subtotal >= 799 ? 0 : 60;
  const total = subtotal + shipping;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const orderData = {
      order_number: 'GF' + Date.now(),
      items: cartItems,
      total,
      subtotal,
      shipping,
      payment_method: formData.paymentMethod,
      status: formData.paymentMethod === 'cod' ? 'confirmed' : 'pending',
      shipping_address: {
        address: formData.address,
        city: formData.city,
        state: formData.state,
        pincode: formData.pincode,
      },
      contact_info: {
        name: formData.fullName,
        email: formData.email,
        phone: formData.phone,
      },
    };

    await supabase.from('orders').insert(orderData).select().single();

    if (formData.paymentMethod === 'cod') {
      alert('Order placed successfully! Your order number is ' + orderData.order_number);
      localStorage.removeItem('cartItems');
      navigate('/');
      return;
    }

    const options = {
      key: import.meta.env.VITE_RAZORPAY_KEY,
      amount: total * 100,
      currency: 'INR',
      name: 'Grandpaas Farm',
      description: 'Organic Jaggery & Farm Foods',
      image: '/images/jaggery-powder.jpg',
      handler: async function (response: any) {
        await supabase
          .from('orders')
          .update({
            status: 'paid',
            payment_id: response.razorpay_payment_id,
          })
          .eq('order_number', orderData.order_number);

        alert('Payment successful! ID: ' + response.razorpay_payment_id);
        localStorage.removeItem('cartItems');
        navigate('/');
      },
      prefill: {
        name: formData.fullName,
        email: formData.email,
        contact: formData.phone,
      },
      theme: { color: '#9A4B1C' },
    };

    const rzp = new window.Razorpay(options);
    rzp.open();
  };

  if (cartItems.length === 0) {
    return (
      <div className="min-h-screen bg-[#FAF6F0] flex items-center justify-center px-4">
        <div className="text-center bg-[#FFFDF9] border border-[#E6DAC8] rounded-2xl p-10 max-w-md w-full">
          <p className="font-serif text-2xl text-[#2C1A10] mb-2">Your basket is empty</p>
          <p className="text-sm text-[#6E594A] mb-6">
            Add some farm-fresh jaggery powder or snacks before checking out.
          </p>
          <button
            onClick={() => navigate('/')}
            className="px-6 py-3 bg-[#9A4B1C] hover:bg-[#7F3C14] text-[#FAF6F0] font-medium rounded-xl transition-colors"
          >
            Continue Shopping
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF6F0] py-10">
      <div className="max-w-6xl mx-auto px-4">
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center space-x-2 text-[#5C4738] hover:text-[#9A4B1C] mb-6 text-sm font-medium transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Back to Store</span>
        </button>

        <div className="mb-8">
          <p className="text-xs uppercase tracking-[0.2em] text-[#9A4B1C] font-semibold mb-1">
            Grandpaas Farm
          </p>
          <h1 className="font-serif text-3xl md:text-4xl font-semibold text-[#2C1A10]">
            Checkout
          </h1>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <form
              onSubmit={handleSubmit}
              className="bg-[#FFFDF9] border border-[#E6DAC8] rounded-2xl p-6 md:p-8 space-y-8 shadow-sm"
            >
              <div>
                <h2 className="font-serif text-xl font-semibold text-[#2C1A10] mb-4 flex items-center space-x-2">
                  <User className="w-5 h-5 text-[#9A4B1C]" />
                  <span>Contact Information</span>
                </h2>
                <div className="grid md:grid-cols-2 gap-4">
                  <input
                    type="text"
                    placeholder="Full Name"
                    required
                    value={formData.fullName}
                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                    className="px-4 py-3 bg-white border border-[#DED1BE] rounded-xl text-[#2C1A10] focus:border-[#9A4B1C] focus:outline-none"
                  />
                  <input
                    type="email"
                    placeholder="Email Address"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="px-4 py-3 bg-white border border-[#DED1BE] rounded-xl text-[#2C1A10] focus:border-[#9A4B1C] focus:outline-none"
                  />
                  <input
                    type="tel"
                    placeholder="Phone Number"
                    required
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="px-4 py-3 bg-white border border-[#DED1BE] rounded-xl text-[#2C1A10] focus:border-[#9A4B1C] focus:outline-none md:col-span-2"
                  />
                </div>
              </div>

              <div>
                <h2 className="font-serif text-xl font-semibold text-[#2C1A10] mb-4 flex items-center space-x-2">
                  <MapPin className="w-5 h-5 text-[#9A4B1C]" />
                  <span>Delivery Address</span>
                </h2>
                <div className="space-y-4">
                  <input
                    type="text"
                    placeholder="House / Street / Landmark"
                    required
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    className="w-full px-4 py-3 bg-white border border-[#DED1BE] rounded-xl text-[#2C1A10] focus:border-[#9A4B1C] focus:outline-none"
                  />
                  <div className="grid md:grid-cols-3 gap-4">
                    <input
                      type="text"
                      placeholder="City"
                      required
                      value={formData.city}
                      onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                      className="px-4 py-3 bg-white border border-[#DED1BE] rounded-xl text-[#2C1A10] focus:border-[#9A4B1C] focus:outline-none"
                    />
                    <input
                      type="text"
                      placeholder="State"
                      required
                      value={formData.state}
                      onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                      className="px-4 py-3 bg-white border border-[#DED1BE] rounded-xl text-[#2C1A10] focus:border-[#9A4B1C] focus:outline-none"
                    />
                    <input
                      type="text"
                      placeholder="Pincode"
                      required
                      value={formData.pincode}
                      onChange={(e) => setFormData({ ...formData, pincode: e.target.value })}
                      className="px-4 py-3 bg-white border border-[#DED1BE] rounded-xl text-[#2C1A10] focus:border-[#9A4B1C] focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div>
                <h2 className="font-serif text-xl font-semibold text-[#2C1A10] mb-4 flex items-center space-x-2">
                  <CreditCard className="w-5 h-5 text-[#9A4B1C]" />
                  <span>Payment Method</span>
                </h2>
                <div className="grid sm:grid-cols-2 gap-3">
                  {[
                    { value: 'cod', label: 'Cash on Delivery', desc: 'Pay at your doorstep' },
                    { value: 'online', label: 'UPI / Cards / Netbanking', desc: 'Instant Razorpay checkout' },
                  ].map((method) => (
                    <label
                      key={method.value}
                      className={`flex items-start space-x-3 p-4 border rounded-xl cursor-pointer transition-colors ${
                        formData.paymentMethod === method.value
                          ? 'border-[#9A4B1C] bg-[#FDF7EE]'
                          : 'border-[#DED1BE] bg-white hover:border-[#C5B39B]'
                      }`}
                    >
                      <input
                        type="radio"
                        name="payment"
                        value={method.value}
                        checked={formData.paymentMethod === method.value}
                        onChange={(e) =>
                          setFormData({ ...formData, paymentMethod: e.target.value })
                        }
                        className="mt-1 w-4 h-4 accent-[#9A4B1C]"
                      />
                      <div>
                        <p className="font-medium text-[#2C1A10]">{method.label}</p>
                        <p className="text-xs text-[#7A6454]">{method.desc}</p>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3.5 bg-[#9A4B1C] hover:bg-[#7F3C14] text-[#FAF6F0] font-semibold rounded-xl transition-colors"
              >
                {formData.paymentMethod === 'cod'
                  ? `Place Order • ₹${total.toLocaleString()}`
                  : `Pay ₹${total.toLocaleString()} Now`}
              </button>
            </form>
          </div>

          <div className="lg:col-span-1">
            <div className="bg-[#FFFDF9] border border-[#E6DAC8] rounded-2xl p-6 sticky top-8 shadow-sm">
              <h2 className="font-serif text-xl font-semibold text-[#2C1A10] mb-4">
                Order Summary
              </h2>
              <div className="space-y-4 mb-6">
                {cartItems.map((item) => {
                  const product = products.find((p) => p.id === item.id);
                  if (!product) return null;
                  return (
                    <div key={item.id} className="flex items-center space-x-3">
                      <img
                        src={product.image}
                        alt={product.name}
                        className="w-14 h-14 object-cover rounded-xl border border-[#EFE7DA]"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm text-[#2C1A10] truncate">
                          {product.name}
                        </p>
                        <p className="text-xs text-[#7A6454]">
                          {product.weight} × {item.quantity}
                        </p>
                      </div>
                      <p className="font-semibold text-sm text-[#2C1A10]">
                        ₹{(product.price * item.quantity).toLocaleString()}
                      </p>
                    </div>
                  );
                })}
              </div>

              <div className="border-t border-[#EFE7DA] pt-4 space-y-2 text-sm">
                <div className="flex justify-between text-[#5C4738]">
                  <span>Subtotal</span>
                  <span>₹{subtotal.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-[#5C4738]">
                  <span>Delivery</span>
                  <span className={shipping === 0 ? 'text-[#3B5239] font-medium' : ''}>
                    {shipping === 0 ? 'FREE' : `₹${shipping}`}
                  </span>
                </div>
                <div className="flex justify-between text-lg font-semibold text-[#2C1A10] pt-3 border-t border-[#EFE7DA]">
                  <span>Total</span>
                  <span className="font-serif text-[#9A4B1C]">₹{total.toLocaleString()}</span>
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-[#EFE7DA] flex items-center space-x-2 text-xs text-[#6E594A]">
                <ShieldCheck className="w-4 h-4 text-[#3B5239] shrink-0" />
                <span>Freshly packed at Grandpaas Farm with tamper-proof seals.</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
