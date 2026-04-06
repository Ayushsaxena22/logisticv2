import { useEffect, useMemo, useState } from 'react';
import axiosInstance from '../api/axiosInstance';

export default function AdminDashboard() {
  const [orders, setOrders] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [selectedDriver, setSelectedDriver] = useState({});
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');
  const [searchDestination, setSearchDestination] = useState('');
  const [suggestedDrivers, setSuggestedDrivers] = useState([]);

  const mergedDrivers = useMemo(() => {
    const map = new Map();
    for (const d of suggestedDrivers) map.set(d._id, d);
    for (const d of drivers) if (!map.has(d._id)) map.set(d._id, d);
    return Array.from(map.values());
  }, [suggestedDrivers, drivers]);

  const fetchOrders = async () => {
    try {
      const res = await axiosInstance.get('/api/orders/admin/all');
      setOrders(res.data?.data || []);
    } catch (err) {
      setMsg(err.response?.data?.message || 'Failed to load orders');
    }
  };

  const fetchDrivers = async () => {
    try {
      const res = await axiosInstance.get('/api/auth/drivers');
      setDrivers(res.data?.data || []);
    } catch { setDrivers([]); }
  };

  const searchOrdersByDestination = async () => {
    try {
      const q = searchDestination.trim();
      if (!q) { await fetchOrders(); setSuggestedDrivers([]); return; }
      const [ordersRes, driversRes] = await Promise.all([
        axiosInstance.get(`/api/orders/admin/search?destination=${encodeURIComponent(q)}`),
        axiosInstance.get(`/api/orders/admin/suggested-drivers?destination=${encodeURIComponent(q)}`),
      ]);
      setOrders(ordersRes.data?.data || []);
      setSuggestedDrivers(driversRes.data?.data || []);
    } catch (err) {
      setMsg(err.response?.data?.message || 'Search failed');
    }
  };

  const approveOrder = async (orderId) => {
    try {
      await axiosInstance.patch(`/api/orders/admin/${orderId}/approve`);
      setMsg('Order approved!');
      fetchOrders();
    } catch (err) { setMsg(err.response?.data?.message || 'Approve failed'); }
  };

  const assignDriver = async (orderId) => {
    const driverId = selectedDriver[orderId];
    if (!driverId) { setMsg('Please select a driver first'); return; }

    const driver = mergedDrivers.find(d => d._id === driverId);
    const driverEmail = driver?.email || '';

    try {
      await axiosInstance.patch(`/api/orders/admin/${orderId}/assign-driver`, {
        driverId,
        driverEmail,
      });
      setMsg('Driver assigned!');
      fetchOrders();
    } catch (err) { setMsg(err.response?.data?.message || 'Assign failed'); }
  };

  useEffect(() => {
    Promise.all([fetchOrders(), fetchDrivers()]).finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0b1022] via-[#101833] to-[#1a2450] text-white p-6">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold text-[#C9BEFF] mb-2">Admin Dashboard</h1>
        <p className="text-slate-300 mb-6">Approve orders and assign drivers</p>
        {msg && <p className="mb-4 text-[#d8cfff]">{msg}</p>}
        {loading && <p className="text-slate-300">Loading...</p>}

        <div className="mb-6 rounded-xl border border-white/15 bg-[#111a38] p-4">
          <p className="text-slate-300 mb-2">Search by destination</p>
          <div className="flex gap-2">
            <input
              value={searchDestination}
              onChange={(e) => setSearchDestination(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && searchOrdersByDestination()}
              placeholder="Enter destination"
              className="flex-1 rounded-lg bg-[#121d40] border border-white/15 px-3 py-2 text-white outline-none"
            />
            <button onClick={searchOrdersByDestination}
              className="px-4 py-2 rounded-lg bg-[#6367FF] text-white font-semibold">
              Search
            </button>
            <button onClick={() => { setSearchDestination(''); setSuggestedDrivers([]); fetchOrders(); }}
              className="px-4 py-2 rounded-lg bg-slate-600 text-white font-semibold">
              Clear
            </button>
          </div>
          {suggestedDrivers.length > 0 && (
            <p className="text-sm text-green-300 mt-2">
              Suggested drivers: {suggestedDrivers.map(d => d.email || d.username).join(', ')}
            </p>
          )}
        </div>

        {!loading && orders.length === 0 && <p className="text-slate-300">No orders found.</p>}

        <div className="grid md:grid-cols-2 gap-4">
          {orders.map((order) => (
            <div key={order._id} className="rounded-2xl border border-white/15 bg-[#111a38] p-5">
              <p className="text-sm text-slate-400">Order ID</p>
              <p className="mb-2 break-all text-sm">{order._id}</p>

              {/* ← FIXED: show customerEmail saved at order creation time */}
              <p><span className="text-slate-400">Customer:</span> {order.customerEmail || order.customer?.email || 'N/A'}</p>
              <p><span className="text-slate-400">From:</span> {order.source}</p>
              <p><span className="text-slate-400">To:</span> {order.destination}</p>
              <p><span className="text-slate-400">Weight:</span> {order.weight} kg</p>
              <p><span className="text-slate-400">Price:</span> Rs. {order.price}</p>
              <p><span className="text-slate-400">Status:</span> {order.status}</p>

              {/* ← FIXED: show driverEmail saved at assignment time */}
              <p><span className="text-slate-400">Driver:</span> {order.driverEmail || order.driver?.email || 'Not assigned'}</p>

              <div className="mt-4 space-y-2">
                <button
                  onClick={() => approveOrder(order._id)}
                  disabled={order.status !== 'pending'}
                  className="w-full px-3 py-2 rounded-lg bg-[#6367FF] text-white font-semibold disabled:opacity-40">
                  Approve Order
                </button>
                <div className="flex gap-2">
                  <select
                    value={selectedDriver[order._id] || ''}
                    onChange={(e) => setSelectedDriver(prev => ({ ...prev, [order._id]: e.target.value }))}
                    className="flex-1 rounded-lg bg-[#121d40] border border-white/15 px-3 py-2 text-white">
                    <option value="">Select Driver</option>
                    {mergedDrivers.map(d => (
                      <option key={d._id} value={d._id}>
                        {d.email || d.username}
                      </option>
                    ))}
                  </select>
                  <button
                    onClick={() => assignDriver(order._id)}
                    disabled={order.status !== 'approved'}
                    className="px-3 py-2 rounded-lg bg-[#6367FF] text-white font-semibold disabled:opacity-40">
                    Assign
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}