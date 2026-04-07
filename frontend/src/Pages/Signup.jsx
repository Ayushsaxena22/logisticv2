import { useState } from 'react';
import { User, Shield, Truck, Mail, Lock, Loader2 } from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
import axiosInstance from '../api/axiosInstance';

export default function Signup() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: '', email: '', password: '', role: 'customer' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await axiosInstance.post('/api/auth/signup', form);
      alert('Account created successfully!');
      navigate('/login');
    } catch (err) {
      setError(err.response?.data?.message || err.response?.data?.error || 'Signup failed');
    } finally {
      setLoading(false);
    }
  };

  const roles = [
    { value: 'customer', label: 'Customer', icon: User },
    { value: 'driver', label: 'Driver', icon: Truck },
    { value: 'admin', label: 'Admin', icon: Shield },
  ];

  return (
    <div className="relative min-h-screen overflow-hidden">
      <video autoPlay loop muted playsInline className="absolute inset-0 h-full w-full object-cover">
        <source src="/video1.mp4" type="video/mp4" />
      </video>
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(9,14,34,0.35)_0%,rgba(6,9,20,0.78)_62%,rgba(4,6,14,0.9)_100%)]" />
      <div className="relative z-10 min-h-screen flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-lg rounded-3xl border border-white/15 bg-[#0c142bcc] backdrop-blur-2xl shadow-[0_30px_100px_rgba(0,0,0,0.6)] p-8">
          <p className="text-center text-[11px] tracking-[0.28em] text-[#aeb9ff] mb-4">SWIFTDROP LOGISTICS</p>
          <h2 className="text-4xl font-black text-center text-white mb-2">Create Account</h2>
          <p className="text-center text-slate-300 mb-6">Join as Customer, Driver, or Admin</p>

          {error && <p className="mb-4 text-red-400 text-center text-sm">{error}</p>}

          <form onSubmit={handleSubmit} className="space-y-5">
            {[{ name: 'username', placeholder: 'Enter your username', icon: User, type: 'text' },
              { name: 'email', placeholder: 'Enter your email', icon: Mail, type: 'email' },
              { name: 'password', placeholder: 'Create a strong password', icon: Lock, type: 'password' }
            ].map(({ name, placeholder, icon: Icon, type }) => (
              <div key={name}>
                <label className="text-sm text-slate-200 capitalize">{name}</label>
                <div className="relative mt-1">
                  <Icon className="absolute left-3 top-3 text-[#b8c2ff]" size={18} />
                  <input type={type} name={name} value={form[name]} onChange={handleChange}
                    placeholder={placeholder}
                    className="w-full pl-10 pr-4 py-3 bg-[#121d40]/90 text-white rounded-xl border border-[#8ea2ff4d] placeholder:text-slate-400 focus:border-[#c8d2ff] outline-none" />
                </div>
                {name === 'password' && (
                  <p className="mt-2 text-xs text-slate-300">
                    Use at least 8 characters with uppercase, lowercase, number, and special character.
                  </p>
                )}
              </div>
            ))}

            <div>
              <label className="text-sm text-slate-200 mb-2 block">Select Role</label>
              <div className="grid grid-cols-3 gap-3">
                {roles.map(({ value, label, icon: Icon }) => (
                  <label key={value} className={`cursor-pointer rounded-xl border p-3 flex flex-col items-center gap-2 transition ${form.role === value ? 'border-[#c8d2ff] bg-[#1a295f]/60' : 'border-[#8ea2ff40]'}`}>
                    <input type="radio" name="role" value={value} checked={form.role === value} onChange={handleChange} className="hidden" />
                    <Icon className="text-[#c8d2ff]" size={18} />
                    <span className="text-slate-200 text-sm">{label}</span>
                  </label>
                ))}
              </div>
            </div>

            <button type="submit" disabled={loading}
              className="w-full py-3 rounded-2xl bg-[#6367FF] hover:bg-[#565bff] text-white font-bold text-lg disabled:opacity-60 flex items-center justify-center gap-2">
              {loading && <Loader2 size={18} className="animate-spin" />}
              {loading ? 'Creating...' : 'Sign Up'}
            </button>
            <p className="text-center text-slate-300">
              Already have an account?{' '}
              <Link to="/login" className="text-white hover:underline font-semibold">Login</Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
