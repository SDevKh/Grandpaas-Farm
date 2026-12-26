import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, Package, Clock, CheckCircle, XCircle } from 'lucide-react';
import { supabase } from '@/lib/supabase';

const MyOrders: React.FC = () => {
  const navigate = useNavigate();
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {
    const {
      data: { user },
    } = await supabase.auth.getSession();
    if (!user) {
      navigate('/');
      return;
    }

    const { data } = await supabase
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false });

    setOrders(data || []);
    setLoading(false);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'paid':
      case 'confirmed':
        return 'bg-[#EDF4EC] text-[#2F4B2D] border border-[#C6DEC3]';
      case 'pending':
        return 'bg-[#FDF4E3] text-[#9A4B1C] border border-[#EED9B7]';
      case 'cancelled':
        return 'bg-red-50 text-red-700 border border-red-200';
      default:
        return 'bg-[#F4EDE2] text-[#5C4738] border border-[#E2D6C3]';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'paid':
      case 'confirmed':
        return <CheckCircle className="w-4 h-4" />;
      case 'pending':
        return <Clock className="w-4 h-4" />;
      case 'cancelled':
        return <XCircle className="w-4 h-4" />;
      default:
        return <Package className="w-4 h-4" />;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAF6F0] flex items-center justify-center text-[#5C4738]">
        Loading your orders...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF6F0] py-10">
      <div className="max-w-5xl mx-auto px-4">
        <button
          onClick={() => navigate('/')}
          className="inline-flex items-center space-x-2 text-[#5C4738] hover:text-[#9A4B1C] mb-6 text-sm font-medium transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Back to Grandpaas Farm</span>
        </button>

        <div className="mb-8">
          <p className="text-xs uppercase tracking-[0.2em] text-[#9A4B1C] font-semibold mb-1">
            Grandpaas Farm
          </p>
          <h1 className="font-serif text-3xl md:text-4xl font-semibold text-[#2C1A10]">
            My Orders
          </h1>
        </div>

        {orders.length === 0 ? (
          <div className="bg-[#FFFDF9] border border-[#E6DAC8] rounded-2xl p-12 text-center">
            <Package className="w-12 h-12 text-[#B8A695] mx-auto mb-4" />
            <p className="text-lg text-[#5C4738] mb-5">You haven’t placed any orders yet.</p>
            <button
              onClick={() => navigate('/')}
              className="px-6 py-3 bg-[#9A4B1C] hover:bg-[#7F3C14] text-[#FAF6F0] font-medium rounded-xl transition-colors"
            >
              Browse Farm Pantry
            </button>
          </div>
        ) : (
          <div className="space-y-5">
            {orders.map((order) => (
              <div
                key={order.id}
                className="bg-[#FFFDF9] border border-[#E6DAC8] rounded-2xl p-6 shadow-sm"
              >
                <div className="flex flex-wrap justify-between items-start gap-4 mb-4">
                  <div>
                    <h3 className="font-serif text-xl font-semibold text-[#2C1A10]">
                      Order #{order.order_number}
                    </h3>
                    <p className="text-sm text-[#7A6454]">
                      {new Date(order.created_at).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </p>
                  </div>
                  <div
                    className={`flex items-center space-x-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold ${getStatusColor(
                      order.status
                    )}`}
                  >
                    {getStatusIcon(order.status)}
                    <span className="capitalize">{order.status}</span>
                  </div>
                </div>

                <div className="border-t border-[#EFE7DA] pt-4">
                  <div className="grid md:grid-cols-2 gap-4 mb-4">
                    <div>
                      <p className="text-xs uppercase tracking-wider text-[#8C7462] mb-1">
                        Shipping Address
                      </p>
                      <p className="font-medium text-[#2C1A10]">
                        {order.shipping_address?.address}
                      </p>
                      <p className="text-sm text-[#5C4738]">
                        {order.shipping_address?.city}, {order.shipping_address?.state} -{' '}
                        {order.shipping_address?.pincode}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs uppercase tracking-wider text-[#8C7462] mb-1">
                        Contact
                      </p>
                      <p className="font-medium text-[#2C1A10]">{order.contact_info?.name}</p>
                      <p className="text-sm text-[#5C4738]">{order.contact_info?.phone}</p>
                    </div>
                  </div>

                  <div className="flex justify-between items-center pt-4 border-t border-[#EFE7DA]">
                    <div>
                      <p className="text-xs uppercase tracking-wider text-[#8C7462]">
                        Payment Method
                      </p>
                      <p className="font-medium text-[#2C1A10] uppercase text-sm">
                        {order.payment_method}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs uppercase tracking-wider text-[#8C7462]">
                        Total Amount
                      </p>
                      <p className="font-serif text-2xl font-semibold text-[#9A4B1C]">
                        ₹{order.total?.toLocaleString()}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyOrders;
