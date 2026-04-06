import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Navigation, Weight, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import axiosInstance from '../api/axiosInstance';

function InputField({ icon: Icon, placeholder, value, onChange, type = 'text', min, step }) {
  return (
    <div className="relative">
      <Icon className="absolute left-3 top-3.5 text-[#C9BEFF]" size={18} />
      <input type={type} value={value} onChange={onChange} placeholder={placeholder}
        min={min} step={step}
        className="w-full pl-10 pr-4 py-3 bg-[#121d40]/90 rounded-xl border border-white/15 focus:border-[#C9BEFF] outline-none text-white" />
    </div>
  );
}

export default function CustomerDashboard() {
  const [source, setSource] = useState('');
  const [destination, setDestination] = useState('');
  const [weight, setWeight] = useState('');
  const [price, setPrice] = useState(null);
  const [popup, setPopup] = useState(null);
  const [orderId, setOrderId] = useState(localStorage.getItem('lastOrderId') || null);
  const [loadingPrice, setLoadingPrice] = useState(false);
  const [placingOrder, setPlacingOrder] = useState(false);

  // On mount: fetch latest order so Track/Status/History always show
  useEffect(() => {
    const fetchLatestOrder = async () => {
      try {
        const res = await axiosInstance.get('/api/orders/my-orders');
        const orders = res.data?.data || [];
        if (orders.length > 0) {
          const latest = orders[orders.length - 1];
          setOrderId(latest._id);
          localStorage.setItem('lastOrderId', latest._id);
        }
      } catch (err) {
        console.error('Failed to fetch latest order', err);
      }
    };
    fetchLatestOrder();
  }, []);

  const showPopup = (type, message) => {
    setPopup({ type, message });
    setTimeout(() => setPopup(null), 3000);
  };

  const handleCalculatePrice = async () => {
    try {
      setLoadingPrice(true);
      setPrice(null);
      const res = await axiosInstance.post('/api/orders/calculate-price', { source, destination, weight });
      setPrice(res.data.data.price);
    } catch (err) {
      showPopup('error', err.response?.data?.message || 'Failed to calculate price');
    } finally {
      setLoadingPrice(false);
    }
  };

  const handleOrder = async () => {
    try {
      setPlacingOrder(true);
      const res = await axiosInstance.post('/api/orders/create-order', { source, destination, weight });
      const order = res.data?.data;
      const newOrderId = order?._id;
      setOrderId(newOrderId);
      if (newOrderId) localStorage.setItem('lastOrderId', newOrderId);
      setPrice(order?.price ?? null);
      showPopup('success', `Order placed! Price: Rs. ${order.price}. Status: pending`);
      setSource(''); setDestination(''); setWeight('');
    } catch (err) {
      showPopup('error', err.response?.data?.message || 'Failed to place order');
    } finally {
      setPlacingOrder(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0b1022] via-[#101833] to-[#1a2450] text-white p-6">
      <div className="max-w-5xl mx-auto space-y-8">
        <div className="w-full max-w-md mx-auto rounded-3xl border border-white/15 bg-[#111a38] p-8 shadow-2xl">
          <h2 className="text-3xl font-extrabold text-[#C9BEFF] text-center mb-6">Place Order</h2>
          <div className="space-y-4">
            <InputField icon={MapPin} placeholder="Pickup Location" value={source} onChange={(e) => setSource(e.target.value)} />
            <InputField icon={Navigation} placeholder="Drop Location" value={destination} onChange={(e) => setDestination(e.target.value)} />
            <InputField icon={Weight} type="number" min="0" step="0.1" placeholder="Package Weight (kg)" value={weight} onChange={(e) => setWeight(e.target.value)} />
            <button onClick={handleCalculatePrice} disabled={loadingPrice}
              className="w-full py-3 rounded-2xl bg-[#3f46d8] hover:bg-[#343bc2] text-white font-bold text-lg disabled:opacity-60">
              {loadingPrice ? 'Calculating...' : 'Calculate Price'}
            </button>
            {price !== null && (
              <div className="space-y-4 text-center">
                <div className="rounded-2xl border border-white/15 bg-[#121d40]/60 py-4">
                  <p className="text-slate-300">Estimated Price</p>
                  <p className="text-2xl font-extrabold text-[#C9BEFF]">Rs. {price}</p>
                </div>
                <button onClick={handleOrder} disabled={placingOrder}
                  className="w-full py-3 rounded-2xl bg-[#6367FF] hover:bg-[#565bff] text-white font-bold disabled:opacity-60">
                  {placingOrder ? 'Placing Order...' : 'Place Order'}
                </button>
              </div>
            )}
          </div>
        </div>

        {orderId && (
          <div className="max-w-3xl mx-auto grid md:grid-cols-3 gap-4">
            {[['Track', 'track'], ['Status', 'status'], ['History', 'history']].map(([label, path]) => (
              <Link key={path} to={`/customer/${path}/${orderId}`}
                className="text-center rounded-xl border border-white/15 bg-[#111a38] p-4 hover:bg-[#1a295f]/50 text-[#C9BEFF] font-semibold">
                {label}
              </Link>
            ))}
          </div>
        )}
      </div>

      <AnimatePresence>
        {popup && (
          <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 40 }}
            className={`fixed bottom-4 right-4 z-50 rounded-xl px-5 py-4 shadow-xl flex items-start gap-4 min-w-[260px] border ${popup.type === 'error' ? 'bg-red-50 text-red-700 border-red-400' : 'bg-white text-[#2a3170] border-[#C9BEFF]'}`}>
            <div className="flex-1 font-semibold">{popup.message}</div>
            <button onClick={() => setPopup(null)}><X size={18} /></button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}