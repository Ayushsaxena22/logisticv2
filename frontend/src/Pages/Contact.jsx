import { Mail, Phone, MapPin, Send } from 'lucide-react';

export default function Contact() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0b1022] via-[#101833] to-[#1a2450] text-white px-6 py-16">
      <div className="mx-auto max-w-5xl grid md:grid-cols-2 gap-12">
        <div>
          <h1 className="text-4xl font-extrabold text-[#C9BEFF] mb-4">Contact Us</h1>
          <p className="text-slate-300 mb-8">Have questions? Our team is here to help.</p>
          {[{ icon: Mail, text: 'support@swiftdrop.com' },
            { icon: Phone, text: '+91 98765 43210' },
            { icon: MapPin, text: 'Nainital, Uttarakhand, India' }
          ].map(({ icon: Icon, text }) => (
            <div key={text} className="flex items-center gap-4 text-slate-300 mb-4">
              <Icon className="text-[#C9BEFF]" /><span>{text}</span>
            </div>
          ))}
        </div>
        <div className="rounded-2xl p-8 border border-white/15 bg-[#111a38]">
          <h2 className="text-2xl font-semibold mb-6 text-[#C9BEFF]">Send a Message</h2>
          <div className="space-y-4">
            {['Your Name', 'Your Email', 'Your Message'].map((placeholder) => (
              placeholder === 'Your Message'
                ? <textarea key={placeholder} rows={4} placeholder={placeholder} className="w-full rounded-xl bg-[#121d40]/90 text-white p-3 border border-[#8ea2ff4d] outline-none" />
                : <input key={placeholder} placeholder={placeholder} className="w-full rounded-xl bg-[#121d40]/90 text-white p-3 border border-[#8ea2ff4d] outline-none" />
            ))}
            <button className="w-full flex items-center justify-center gap-2 rounded-xl bg-[#6367FF] py-3 font-semibold text-white hover:bg-[#565bff]">
              <Send size={18} /> Send Message
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}