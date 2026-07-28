import { useState } from "react";
import { FadeIn, Card, FormInput, NeonBtn, SectionHeader } from "../../components/UI";
import { useToastCtx } from "../../context/ToastContext";

export default function Contact() {
  const toast = useToastCtx();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) {
      toast?.("Please fill out all contact fields", "error");
      return;
    }
    toast?.("Support ticket logged successfully!", "success");
    setName("");
    setEmail("");
    setMessage("");
  };

  return (
    <div className="space-y-6">
      <FadeIn>
        <h1 className="font-display text-lg font-bold text-slate-100">Contact Support 📞</h1>
        <p className="text-sm text-cyan-400/50 mt-1">Get in touch with the Arena staff</p>
      </FadeIn>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <FadeIn delay={0.1}>
          <Card className="p-5">
            <SectionHeader title="Send Message" />
            <form onSubmit={handleSubmit} className="space-y-3">
              <FormInput label="Name" placeholder="John Doe" value={name} onChange={e => setName(e.target.value)} />
              <FormInput label="Email" type="email" placeholder="john@email.com" value={email} onChange={e => setEmail(e.target.value)} />
              <div className="mb-4">
                <label className="block text-xs font-semibold tracking-widest text-cyan-400/50 uppercase mb-1.5">Message</label>
                <textarea
                  placeholder="Ask us anything..."
                  rows={4}
                  value={message}
                  onChange={e => setMessage(e.target.value)}
                  className="w-full bg-bg-secondary border border-cyan-950/50 rounded-xl px-4 py-2.5 text-sm text-slate-100 placeholder-cyan-850/40 focus:outline-none focus:border-neon-cyan focus:shadow-neon-sm transition-all"
                />
              </div>
              <NeonBtn type="submit" className="w-full justify-center">Send Inquiry</NeonBtn>
            </form>
          </Card>
        </FadeIn>

        <FadeIn delay={0.2} className="space-y-4">
          <Card className="p-5">
            <SectionHeader title="Arena Details" />
            <div className="space-y-3 text-sm text-slate-300">
              <p>📍 <b>Address</b>:<br />102 Esports Plaza, Cyber City, Mumbai, India</p>
              <p>📞 <b>Phone Support</b>:<br />+91 90297 03989</p>
              <p>✉️ <b>Email Support</b>:<br />support@neonarena.com</p>
              <p>⏱️ <b>Operating Hours</b>:<br />Open 24/7 · 365 Days</p>
            </div>
          </Card>

          <Card className="p-4 flex items-center justify-between border border-cyan-800/20">
            <div>
              <div className="text-xs font-semibold text-slate-200">Need PC Troubleshooting?</div>
              <div className="text-[10px] text-cyan-400/50 mt-0.5">Contact technical floor support at desk</div>
            </div>
            <span className="text-xl">🛠️</span>
          </Card>
        </FadeIn>
      </div>
    </div>
  );
}
