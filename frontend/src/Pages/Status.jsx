import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import axiosInstance from '../api/axiosInstance';

export default function Status() {
  const { id: orderId } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        // Try status endpoint first
        const statusRes = await axiosInstance.get(`/api/orders/${orderId}/status`);
        const statusData = statusRes.data?.data;

        // If status endpoint returns full order object use it
        if (statusData && statusData.source) {
          setOrder(statusData);
        } else {
          // Status endpoint returned partial data — fetch full order from my-orders
          const ordersRes = await axiosInstance.get('/api/orders/my-orders');
          const orders = ordersRes.data?.data || [];
          const found = orders.find(o => o._id === orderId);
          if (found) {
            setOrder(found);
          } else {
            setOrder({ ...statusData, _id: orderId });
          }
        }
      } catch (e) {
        setErr(e.response?.data?.message || 'Failed to load status');
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
  }, [orderId]);

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending':          return 'bg-yellow-900 text-yellow-300 border-yellow-600';
      case 'approved':         return 'bg-blue-900 text-blue-300 border-blue-600';
      case 'assigned':         return 'bg-purple-900 text-purple-300 border-purple-600';
      case 'out_for_delivery': return 'bg-orange-900 text-orange-300 border-orange-600';
      case 'delivered':        return 'bg-green-900 text-green-300 border-green-600';
      default:                 return 'bg-slate-800 text-slate-300 border-slate-600';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'pending':          return '⏳';
      case 'approved':         return '✅';
      case 'assigned':         return '🚗';
      case 'out_for_delivery': return '🚚';
      case 'delivered':        return '📦';
      default:                 return '❓';
    }
  };

  const steps = ['pending', 'approved', 'assigned', 'out_for_delivery', 'delivered'];
  const currentStep = steps.indexOf(order?.status);

  if (loading) return (
    <div className="min-h-screen bg-gradient-to-br from-[#0b1022] via-[#101833] to-[#1a2450] flex items-center justify-center">
      <p className="text-white text-lg">Loading status...</p>
    </div>
  );

  if (err) return (
    <div className="min-h-screen bg-gradient-to-br from-[#0b1022] via-[#101833] to-[#1a2450] flex items-center justify-center">
      <p className="text-red-400 text-lg">{err}</p>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0b1022] via-[#101833] to-[#1a2450] text-white p-6">
      <div className="max-w-2xl mx-auto space-y-6">

        {/* Header */}
        <h1 className="text-3xl text-[#C9BEFF] font-bold">Order Status</h1>

        {/* Order Info Card */}
        {order && (
          <div className="rounded-2xl border border-white/15 bg-[#111a38] p-6 space-y-4">

            {/* Order ID */}
            <div className="pb-3 border-b border-white/10">
              <p className="text-slate-400 text-xs mb-1">Order ID</p>
              <p className="text-xs text-slate-300 break-all font-mono">{orderId}</p>
            </div>

            {/* From / To */}
            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-xl bg-[#121d40] p-3">
                <p className="text-slate-400 text-xs mb-1">📍 Pickup</p>
                <p className="text-white font-semibold capitalize">
                  {order.source || '—'}
                </p>
              </div>
              <div className="rounded-xl bg-[#121d40] p-3">
                <p className="text-slate-400 text-xs mb-1">🏁 Drop</p>
                <p className="text-white font-semibold capitalize">
                  {order.destination || '—'}
                </p>
              </div>
            </div>

            {/* Weight / Price */}
            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-xl bg-[#121d40] p-3">
                <p className="text-slate-400 text-xs mb-1">⚖️ Weight</p>
                <p className="text-white font-semibold">
                  {order.weight != null ? `${order.weight} kg` : '—'}
                </p>
              </div>
              <div className="rounded-xl bg-[#121d40] p-3">
                <p className="text-slate-400 text-xs mb-1">💰 Price</p>
                <p className="text-[#C9BEFF] font-bold text-lg">
                  {order.price != null ? `Rs. ${order.price}` : '—'}
                </p>
              </div>
            </div>

            {/* Driver */}
            {order.driverEmail && (
              <div className="rounded-xl bg-[#121d40] p-3">
                <p className="text-slate-400 text-xs mb-1">🚗 Driver</p>
                <p className="text-white font-semibold">{order.driverEmail}</p>
              </div>
            )}

            {/* Current Status Badge */}
            <div className="pt-1">
              <p className="text-slate-400 text-xs mb-2">Current Status</p>
              <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full border font-bold text-sm ${getStatusColor(order.status)}`}>
                <span>{getStatusIcon(order.status)}</span>
                <span className="capitalize">{order.status?.replace(/_/g, ' ') || 'Unknown'}</span>
              </div>
            </div>
          </div>
        )}

        {/* Progress Stepper */}
        {order && (
          <div className="rounded-2xl border border-white/15 bg-[#111a38] p-6">
            <h2 className="text-lg font-semibold text-[#C9BEFF] mb-6">Delivery Progress</h2>
            <div className="relative">
              {steps.map((step, idx) => {
                const isCompleted = idx <= currentStep;
                const isCurrent   = idx === currentStep;
                return (
                  <div key={step} className="flex items-start gap-4 mb-6 last:mb-0">
                    {/* Circle */}
                    <div className="flex flex-col items-center">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center text-lg border-2 transition-all ${
                        isCompleted
                          ? 'bg-[#6367FF] border-[#6367FF] text-white'
                          : 'bg-transparent border-white/20 text-slate-500'
                      } ${isCurrent ? 'ring-2 ring-[#C9BEFF] ring-offset-2 ring-offset-[#111a38]' : ''}`}>
                        {isCompleted
                          ? getStatusIcon(step)
                          : <span className="text-sm">{idx + 1}</span>
                        }
                      </div>
                      {idx < steps.length - 1 && (
                        <div className={`w-0.5 h-8 mt-1 ${idx < currentStep ? 'bg-[#6367FF]' : 'bg-white/10'}`} />
                      )}
                    </div>

                    {/* Label */}
                    <div className="pt-2">
                      <p className={`font-semibold capitalize text-sm ${isCompleted ? 'text-white' : 'text-slate-500'}`}>
                        {step.replace(/_/g, ' ')}
                      </p>
                      {isCurrent && (
                        <p className="text-xs text-[#C9BEFF] mt-0.5">Current status</p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-4">
          <Link
            to={`/customer/track/${orderId}`}
            className="text-center rounded-xl border border-white/15 bg-[#111a38] p-4 hover:bg-[#1a295f]/50 text-[#C9BEFF] font-semibold transition-all"
          >
            🗺️ Live Track
          </Link>
          <Link
            to={`/customer/history/${orderId}`}
            className="text-center rounded-xl border border-white/15 bg-[#111a38] p-4 hover:bg-[#1a295f]/50 text-[#C9BEFF] font-semibold transition-all"
          >
            📋 History
          </Link>
        </div>

        <Link to="/customer-dashboard" className="inline-block text-[#C9BEFF] hover:underline">
          ← Back to Dashboard
        </Link>

      </div>
    </div>
  );
}