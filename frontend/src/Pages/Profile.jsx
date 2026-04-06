import { useState } from 'react';
import { User, Upload } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Profile() {
  const { user } = useAuth();
  const [photo, setPhoto] = useState(null);
  const [document, setDocument] = useState(null);

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0b1022] via-[#101833] to-[#1a2450] flex items-center justify-center p-6 text-white">
      <div className="w-full max-w-md rounded-2xl border border-white/15 bg-[#111a38] p-6 shadow-lg">
        <div className="flex flex-col items-center mb-6">
          <label className="cursor-pointer">
            <div className="h-24 w-24 rounded-full bg-[#1a295f]/60 flex items-center justify-center border border-[#C9BEFF]">
              {photo
                ? <img src={URL.createObjectURL(photo)} alt="profile" className="h-full w-full rounded-full object-cover" />
                : <User className="text-[#C9BEFF]" size={40} />}
            </div>
            <input type="file" className="hidden" onChange={(e) => setPhoto(e.target.files[0])} />
          </label>
          <p className="mt-2 text-sm text-slate-300">Upload profile picture</p>
        </div>

        <div className="space-y-4">
          {[['Email', user?.email || 'N/A'], ['Role', user?.role || 'N/A']].map(([label, value]) => (
            <div key={label} className="flex justify-between border-b border-white/15 pb-3">
              <span className="text-slate-300">{label}</span>
              <span className="text-[#C9BEFF] font-semibold">{value}</span>
            </div>
          ))}
        </div>

        <label className="flex items-center justify-between cursor-pointer border-b border-white/15 pb-3 mt-4">
          <span className="text-slate-300">Upload Identity Document</span>
          <span className="flex items-center gap-2 text-[#C9BEFF]">
            <Upload size={16} />{document ? 'Uploaded' : 'Upload'}
          </span>
          <input type="file" className="hidden" onChange={(e) => setDocument(e.target.files[0])} />
        </label>
      </div>
    </div>
  );
}