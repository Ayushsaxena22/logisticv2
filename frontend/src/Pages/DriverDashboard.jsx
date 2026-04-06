import { useEffect, useState, useRef } from 'react';
import { io } from 'socket.io-client';
import axiosInstance from '../api/axiosInstance';

export default function DriverDashboard() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');
  const [activeOrderId, setActiveOrderId] = useState(null);
  const [isTracking, setIsTracking] = useState(false);
  const [locationStatus, setLocationStatus] = useState('');
  const locationIntervalRef = useRef(null);
  const socketRef = useRef(null);

  const fetchOrders = async () => {
    try {
      const res = await axiosInstance.get('/api/orders/driver/my-assigned');
      setOrders(res.data?.data || []);
    } catch (err) {
      setMsg(err.response?.data?.message || 'Failed to load orders');
    } finally { setLoading(false); }
  };

  const markOutForDelivery = async (orderId) => {
    try {
      await axiosInstance.patch(`/api/orders/driver/${orderId}/out-for-delivery`);
      setMsg('Marked as out for delivery');
      fetchOrders();
    } catch (err) { setMsg(err.response?.data?.message || 'Update failed'); }
  };

  const markDelivered = async (orderId) => {
    try {
      await axiosInstance.patch(`/api/orders/driver/${orderId}/delivered`);
      setMsg('Marked as delivered');
      stopLocationTracking();
      fetchOrders();
    } catch (err) { setMsg(err.response?.data?.message || 'Update failed'); }
  };

  // Start sending GPS location every 10 seconds
  const startLocationTracking = (orderId) => {
    if (!navigator.geolocation) {
      setLocationStatus('Geolocation not supported by your browser');
      return;
    }

    setActiveOrderId(orderId);
    setIsTracking(true);
    setLocationStatus('Starting location tracking...');

    // Connect WebSocket for this driver session
    const token = localStorage.getItem('token');
    const socket = io('http://localhost:8080', {
      auth: { token: `Bearer ${token}` },
      transports: ['websocket'],
    });
    socketRef.current = socket;

    socket.on('connect', () => {
      setLocationStatus('Connected to tracking server');
    });

    // Send location immediately, then every 10 seconds
    const sendLocation = () => {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords;
          try {
            await axiosInstance.post('/api/tracking/location', {
              orderId,
              latitude,
              longitude,
            });
            setLocationStatus(
              `📍 Last update: ${latitude.toFixed(5)}, ${longitude.toFixed(5)} ` +
              `at ${new Date().toLocaleTimeString('en-IN')}`
            );
          } catch (err) {
            setLocationStatus('Failed to send location: ' + (err.response?.data?.message || err.message));
          }
        },
        (error) => {
          setLocationStatus(`GPS error: ${error.message}`);
        },
        { enableHighAccuracy: true, timeout: 5000 }
      );
    };

    sendLocation(); // send immediately
    locationIntervalRef.current = setInterval(sendLocation, 10000); // then every 10s
  };

  const stopLocationTracking = () => {
    if (locationIntervalRef.current) {
      clearInterval(locationIntervalRef.current);
      locationIntervalRef.current = null;
    }
    if (socketRef.current) {
      socketRef.current.disconnect();
      socketRef.current = null;
    }
    setIsTracking(false);
    setActiveOrderId(null);
    setLocationStatus('Location tracking stopped');
  };

  // Cleanup on unmount
  useEffect(() => {
    fetchOrders();
    return () => {
      stopLocationTracking();
    };
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0b1022] via-[#101833] to-[#1a2450] text-white p-6">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold text-[#C9BEFF] mb-2">Driver Dashboard</h1>
        <p className="text-slate-300 mb-6">Manage your assigned deliveries</p>
        {msg && <p className="mb-4 text-[#d8cfff]">{msg}</p>}
        {loading && <p>Loading...</p>}

        {/* Location tracking status banner */}
        {isTracking && (
          <div className="mb-6 rounded-xl border border-green-500/40 bg-green-900/20 px-4 py-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                <span className="text-green-300 font-semibold text-sm">Live Tracking Active</span>
              </div>
              <button
                onClick={stopLocationTracking}
                className="px-3 py-1 rounded-lg bg-red-700 hover:bg-red-600 text-white text-sm font-semibold"
              >
                Stop Tracking
              </button>
            </div>
            {locationStatus && (
              <p className="text-green-200 text-xs mt-1">{locationStatus}</p>
            )}
          </div>
        )}

        {!loading && orders.length === 0 && (
          <p className="text-slate-300">No assigned orders.</p>
        )}

        <div className="grid md:grid-cols-2 gap-4">
          {orders.map((order) => (
            <div key={order._id} className="rounded-2xl border border-white/15 bg-[#111a38] p-5">
              <p className="text-sm text-slate-400">Order ID</p>
              <p className="mb-2 break-all text-sm">{order._id}</p>
              <p><span className="text-slate-400">Pickup:</span> {order.source}</p>
              <p><span className="text-slate-400">Drop:</span> {order.destination}</p>
              <p><span className="text-slate-400">Status:</span> {order.status}</p>

              <div className="flex flex-wrap gap-2 mt-4">
                <button
                  onClick={() => markOutForDelivery(order._id)}
                  disabled={order.status !== 'assigned'}
                  className="px-3 py-2 rounded-lg bg-[#6367FF] text-white font-semibold disabled:opacity-40"
                >
                  Out for Delivery
                </button>
                <button
                  onClick={() => markDelivered(order._id)}
                  disabled={order.status !== 'out_for_delivery'}
                  className="px-3 py-2 rounded-lg bg-[#6367FF] text-white font-semibold disabled:opacity-40"
                >
                  Delivered
                </button>

                {/* Location tracking toggle */}
                {order.status === 'out_for_delivery' && (
                  <>
                    {activeOrderId === order._id && isTracking ? (
                      <button
                        onClick={stopLocationTracking}
                        className="px-3 py-2 rounded-lg bg-red-700 hover:bg-red-600 text-white font-semibold"
                      >
                        ⏹ Stop GPS
                      </button>
                    ) : (
                      <button
                        onClick={() => startLocationTracking(order._id)}
                        disabled={isTracking && activeOrderId !== order._id}
                        className="px-3 py-2 rounded-lg bg-green-700 hover:bg-green-600 text-white font-semibold disabled:opacity-40"
                      >
                        📍 Start GPS
                      </button>
                    )}
                  </>
                )}
              </div>

              {/* Per-order location status */}
              {activeOrderId === order._id && locationStatus && (
                <p className="mt-2 text-xs text-green-300">{locationStatus}</p>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}