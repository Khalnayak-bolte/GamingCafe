import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { FormInput, NeonBtn } from "../../components/UI";
import { useAuth } from "../../context/AuthContext";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [errorMsg, setErrorMsg] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) return;
    try {
      setErrorMsg("");
      const resolvedUser = await login({ email, password });
      if (resolvedUser.role === "admin" || resolvedUser.role === "staff") {
        navigate("/admin", { replace: true });
      } else {
        navigate("/", { replace: true });
      }
    } catch (err) {
      console.error("Login failure details:", err);
      let msg = "Invalid login credentials.";
      if (err) {
        if (typeof err === "string") {
          msg = err;
        } else if (err.message && err.message !== "{}") {
          msg = err.message;
        } else {
          // If the error object stringifies to {}
          try {
            const stringified = JSON.stringify(err);
            if (stringified && stringified !== "{}") {
              msg = stringified;
            } else {
              msg = "Authentication failed. Make sure you ran the SQL Editor script and restarted your Vite dev server.";
            }
          } catch (e) {
            msg = "Connection or credential error. Check your .env setup.";
          }
        }
      }
      setErrorMsg(msg);
    }
  };

  return (
    <div className="min-h-screen bg-bg-primary bg-grid flex items-center justify-center p-5 relative overflow-hidden">
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[600px] h-[400px] pointer-events-none z-0"
        style={{ background: "radial-gradient(circle, rgba(191,0,255,0.08) 0%, transparent 70%)" }} />

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 w-full max-w-sm glass rounded-2xl border border-purple-900/30 p-6">
        <div className="text-center mb-6">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-gradient-to-br from-neon-purple to-neon-pink flex items-center justify-center text-2xl shadow-neon-purple mb-3">
            🎮
          </div>
          <h1 className="font-display text-lg font-bold gradient-text tracking-wider">NEON ARENA</h1>
          <p className="text-xs text-purple-400/50 mt-1">Welcome back, gamer</p>
        </div>

        <div>
          <FormInput label="Email" type="email" placeholder="you@email.com"
            value={email} onChange={e => setEmail(e.target.value)} required />
          <FormInput label="Password" type="password" placeholder="••••••••"
            value={password} onChange={e => setPassword(e.target.value)}
            onKeyDown={e => e.key === "Enter" && handleSubmit(e)} required />
          
          {errorMsg && (
            <div className="text-xs text-rose-500 bg-rose-500/10 border border-rose-500/20 rounded-lg p-2 mt-1 mb-3 text-center font-semibold">
              {errorMsg}
            </div>
          )}

          <NeonBtn className="w-full justify-center mt-2" size="lg" onClick={handleSubmit}>
            Log In
          </NeonBtn>
        </div>

        <p className="text-center text-xs text-purple-400/50 mt-5">
          New here? <Link to="/signup" className="text-purple-300 hover:text-purple-200 font-semibold">Create an account</Link>
        </p>
        <p className="text-center text-[10px] text-purple-500/30 mt-3">
          <Link to="/admin" className="hover:text-purple-400/60">Staff / Admin login →</Link>
        </p>
      </motion.div>
    </div>
  );
}
