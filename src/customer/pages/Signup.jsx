import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { FormInput, NeonBtn } from "../../components/UI";
import { useAuth } from "../../context/AuthContext";

export default function Signup() {
  const { signup } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "" });
  const [needsConfirmation, setNeedsConfirmation] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const update = (key) => (e) => setForm(f => ({ ...f, [key]: e.target.value }));

  const handlePhoneChange = (e) => {
    const val = e.target.value.replace(/\D/g, "");
    if (val.length <= 10) {
      setForm(f => ({ ...f, phone: val }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.password) return;
    
    if (form.phone && form.phone.length !== 10) {
      setErrorMsg("Phone number must be exactly 10 digits.");
      return;
    }

    try {
      setErrorMsg("");
      const result = await signup(form);
      if (result?.needsConfirmation) {
        setNeedsConfirmation(true);
      } else {
        navigate("/", { replace: true });
      }
    } catch (err) {
      console.error(err);
      setErrorMsg(err.message || "Sign up failed.");
    }
  };

  if (needsConfirmation) {
    return (
      <div className="min-h-screen bg-bg-primary bg-grid flex items-center justify-center p-5 relative overflow-hidden">
        <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[600px] h-[400px] pointer-events-none z-0"
          style={{ background: "radial-gradient(circle, rgba(191,0,255,0.08) 0%, transparent 70%)" }} />

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="relative z-10 w-full max-w-sm glass rounded-2xl border border-purple-900/30 p-6 text-center">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-gradient-to-br from-neon-purple to-neon-pink flex items-center justify-center text-2xl shadow-neon-purple mb-4 animate-bounce">
            📬
          </div>
          <h1 className="font-display text-lg font-bold gradient-text tracking-wider mb-2">VERIFY YOUR EMAIL</h1>
          <p className="text-sm text-purple-200/80 mb-4 leading-relaxed">
            We have sent a verification link to <b className="text-purple-300">{form.email}</b>.
          </p>
          <div className="text-xs text-purple-400/50 mb-6 leading-relaxed">
            Please click the link inside the email to activate your account and gain access to Neon Arena.
          </div>
          <NeonBtn className="w-full justify-center" size="lg" onClick={() => navigate("/login")}>
            Back to Log In
          </NeonBtn>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bg-primary bg-grid flex items-center justify-center p-5 relative overflow-hidden">
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[600px] h-[400px] pointer-events-none z-0"
        style={{ background: "radial-gradient(circle, rgba(255,0,170,0.08) 0%, transparent 70%)" }} />

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 w-full max-w-sm glass rounded-2xl border border-purple-900/30 p-6">
        <div className="text-center mb-6">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-gradient-to-br from-neon-purple to-neon-pink flex items-center justify-center text-2xl shadow-neon-purple mb-3">
            🎮
          </div>
          <h1 className="font-display text-lg font-bold gradient-text tracking-wider">JOIN NEON ARENA</h1>
          <p className="text-xs text-purple-400/50 mt-1">Create your gamer account</p>
        </div>

        <div>
          <FormInput label="Full Name" placeholder="Alex Mehta" value={form.name} onChange={update("name")} required />
          <FormInput label="Email" type="email" placeholder="you@email.com" value={form.email} onChange={update("email")} required />
          <FormInput label="Phone" type="text" placeholder="10-digit number" value={form.phone} onChange={handlePhoneChange} />
          <FormInput label="Password" type="password" placeholder="••••••••" value={form.password} onChange={update("password")}
            onKeyDown={e => e.key === "Enter" && handleSubmit(e)} required />

          {errorMsg && (
            <div className="text-xs text-rose-500 bg-rose-500/10 border border-rose-500/20 rounded-lg p-2 mt-1 mb-3 text-center font-semibold">
              {errorMsg}
            </div>
          )}

          <NeonBtn className="w-full justify-center mt-2" size="lg" onClick={handleSubmit}>
            Create Account
          </NeonBtn>
        </div>

        <p className="text-center text-xs text-purple-400/50 mt-5">
          Already a member? <Link to="/login" className="text-purple-300 hover:text-purple-200 font-semibold">Log in</Link>
        </p>
      </motion.div>
    </div>
  );
}
