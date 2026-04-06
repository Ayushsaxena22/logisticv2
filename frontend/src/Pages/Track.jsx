import { useEffect, useRef, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { io } from 'socket.io-client';
import axiosInstance from '../api/axiosInstance';
import 'leaflet/dist/leaflet.css';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

const truckIcon = L.divIcon({
  html: '<div style="background:#6367FF;border:3px solid white;border-radius:50%;width:36px;height:36px;display:flex;align-items:center;justify-content:center;font-size:18px;box-shadow:0 2px 8px rgba(0,0,0,0.4);">🚚</div>',
  className: '',
  iconSize: [36, 36],
  iconAnchor: [18, 18],
});

function MapFlyTo({ position }) {
  const map = useMap();
  useEffect(() => {
    if (position) map.flyTo(position, 15, { duration: 1.5 });
  }, [position, map]);
  return null;
}

export default function Track() {
  const { id: orderId } = useParams();
  const [timeline, setTimeline] = useState([]);
  const [driverLocation, setDriverLocation] = useState(null);
  const [orderStatus, setOrderStatus] = useState('');
  const [isLive, setIsLive] = useState(false);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');
  const socketRef = useRef(null);

  useEffect(() => {
    axiosInstance.get('/api/orders/my-orders')
      .then(res => {
        const orders = res.data?.data || [];
        const found = orders.find(o => o._id === orderId);
        if (found) setOrderStatus(found.status);
      })
      .catch(() => {});

    axiosInstance.get('/api/orders/' + orderId + '/track')
      .then(res => {
        const data = res.data?.data || [];
        setTimeline(data);
        if (data.length > 0) {
          const sorted = [...data].sort((a, b) => new Date(b.at) - new Date(a.at));
          setOrderStatus(prev => prev || sorted[0].status);
        }
      })
      .catch(e => setErr(e.response?.data?.message || 'Failed to load'))
      .finally(() => setLoading(false));

    axiosInstance.get('/api/tracking/last-location/' + orderId)
      .then(res => {
        const loc = res.data?.data;
        if (loc) setDriverLocation({ lat: loc.latitude, lng: loc.longitude });
      })
      .catch(() => {});
  }, [orderId]);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) return;
    const socket = io('http://localhost:8080', {
      auth: { token: 'Bearer ' + token },
      transports: ['websocket'],
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 2000,
    });
    socketRef.current = socket;
    socket.on('connect', () => {
      setIsLive(true);
      setTimeout(() => socket.emit('track:order', { orderId }), 300);
    });
    socket.on('disconnect', () => setIsLive(false));
    socket.on('connect_error', () => setIsLive(false));
    socket.on('driver:location', (data) => {
      setDriverLocation({ lat: data.latitude, lng: data.longitude });
    });
    socket.on('order:status', (data) => {
      setOrderStatus(data.status);
      setTimeline(prev => [...prev, { status: data.status, note: 'Status updated in real-time', at: new Date() }]);
    });
    return () => socket.disconnect();
  }, [orderId]);

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending':          return 'bg-yellow-900 text-yellow-300';
      case 'approved':         return 'bg-blue-900 text-blue-300';
      case 'assigned':         return 'bg-purple-900 text-purple-300';
      case 'out_for_delivery': return 'bg-orange-900 text-orange-300';
      case 'delivered':        return 'bg-green-900 text-green-300';
      default:                 return 'bg-slate-800 text-slate-300';
    }
  };

  const defaultCenter = [19.076, 72.877];
  const mapCenter = driverLocation ? [driverLocation.lat, driverLocation.lng] : defaultCenter;

  if (loading) return <div className="p-6 text-white">Loading...</div>;
  if (err) return <div className="p-6 text-red-400">{err}</div>;

  const isDelivered = orderStatus === 'delivered';
  const sortedTimeline = [...timeline].sort((a, b) => new Date(b.at) - new Date(a.at));

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0b1022] via-[#101833] to-[#1a2450] text-white p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl text-[#C9BEFF] font-bold">Track Order</h1>
          <div className="flex items-center gap-2">
            <div className={'w-2 h-2 rounded-full ' + (isLive ? 'bg-green-400 animate-pulse' : 'bg-red-400')} />
            <span className="text-sm text-slate-300">{isLive ? 'Live' : 'Connecting...'}</span>
          </div>
        </div>

        {orderStatus && (
          <div className="rounded-xl border border-white/15 bg-[#111a38] px-4 py-3 flex items-center gap-3">
            <span className="text-slate-400 text-sm">Current Status:</span>
            <span className={'font-bold capitalize text-sm px-3 py-1 rounded-full ' + getStatusColor(orderStatus)}>
              {orderStatus.replace(/_/g, ' ')}
            </span>
          </div>
        )}

        <div className="rounded-2xl overflow-hidden border border-white/15 shadow-2xl">
          {isDelivered ? (
            <div className="h-64 bg-[#111a38] flex flex-col items-center justify-center gap-3">
              <span className="text-5xl">✅</span>
              <p className="text-green-300 font-bold text-lg">Order Delivered!</p>
              <p className="text-slate-400 text-sm">Your package has been delivered successfully.</p>
            </div>
          ) : (
            <MapContainer center={mapCenter} zoom={13} style={{ height: '400px', width: '100%' }} zoomControl={true}>
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              {driverLocation && (
                <>
                  <MapFlyTo position={[driverLocation.lat, driverLocation.lng]} />
                  <Marker position={[driverLocation.lat, driverLocation.lng]} icon={truckIcon}>
                    <Popup>
                      <div className="text-center">
                        <strong>Your Driver</strong><br />
                        <span className="text-xs text-gray-500">
                          {driverLocation.lat.toFixed(5)}, {driverLocation.lng.toFixed(5)}
                        </span>
                      </div>
                    </Popup>
                  </Marker>
                </>
              )}
            </MapContainer>
          )}
        </div>

        {!driverLocation && !isDelivered && (
          <div className="rounded-xl border border-white/10 bg-[#111a38] px-4 py-3 text-center">
            <p className="text-slate-400 text-sm">
              {orderStatus === 'assigned' || orderStatus === 'out_for_delivery'
                ? '📍 Waiting for driver location...'
                : '⏳ Driver will appear on map once assigned and out for delivery'}
            </p>
          </div>
        )}

        <div>
          <h2 className="text-lg font-semibold text-[#C9BEFF] mb-3">Order Timeline</h2>
          <div className="space-y-3">
            {sortedTimeline.map((item, idx) => (
              <div key={idx} className="border border-white/15 rounded-xl p-4 bg-[#111a38]">
                <p className="font-semibold text-[#C9BEFF] capitalize">{item.status?.replace(/_/g, ' ')}</p>
                <p className="text-slate-300 text-sm">{item.note}</p>
                <p className="text-slate-400 text-xs">{new Date(item.at).toLocaleString('en-IN')}</p>
              </div>
            ))}
            {timeline.length === 0 && <p className="text-slate-400 text-sm">No events yet.</p>}
          </div>
        </div>

        <Link to="/customer-dashboard" className="inline-block text-[#C9BEFF] hover:underline">
          ← Back to Dashboard
        </Link>
      </div>
    </div>
  );
}