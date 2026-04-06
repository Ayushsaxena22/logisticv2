import { Truck, ShieldCheck, Users } from 'lucide-react';

export default function About() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0b1022] via-[#101833] to-[#1a2450] text-white px-6 py-16">
      <div className="mx-auto max-w-5xl">
        <h1 className="text-center text-4xl font-extrabold text-[#C9BEFF] mb-4">About SwiftDrop</h1>
        <p className="text-center text-slate-300 max-w-2xl mx-auto mb-16">Modern logistics platform delivering fast, secure shipping across India.</p>
        <div className="grid md:grid-cols-3 gap-8">
          {[{ icon: Truck, title: 'Fast Delivery', desc: 'Optimized logistics and smart routing.' },
            { icon: ShieldCheck, title: 'Secure Shipments', desc: 'Identity verification and real-time tracking.' },
            { icon: Users, title: 'Customer First', desc: 'Transparency, trust, and excellent experience.' }
          ].map(({ icon: Icon, title, desc }) => (
            <div key={title} className="rounded-2xl p-6 border border-white/15 bg-[#0f1836]">
              <Icon size={36} className="text-[#C9BEFF] mb-4" />
              <h3 className="text-xl font-semibold mb-2">{title}</h3>
              <p className="text-slate-300 text-sm">{desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}