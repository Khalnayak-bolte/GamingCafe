import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { FadeIn, Card, FormInput, NeonBtn, SectionHeader } from "../../components/UI";
import { useToastCtx } from "../../context/ToastContext";
import { useAuth } from "../../context/AuthContext";

export default function Profile() {
  const { user, updateProfile, logout } = useAuth();
  const toast = useToastCtx();
  const navigate = useNavigate();
  const [name, setName] = useState(user?.name ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");

  useEffect(() => {
    if (user) {
      setName(user.name ?? "");
      setPhone(user.phone ?? "");
    }
  }, [user]);

  const save = async () => {
    try {
      await updateProfile({ name, phone });
      toast?.("Profile updated", "success");
    } catch (err) {
      console.error(err);
      toast?.("Failed to update profile", "error");
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <div className="space-y-6">
      <FadeIn className="flex items-center gap-4 justify-between">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-neon-cyan to-neon-violet flex items-center justify-center text-2xl font-bold text-white shadow-neon-cyan">
            {user?.avatar || "G"}
          </div>
          <div>
            <h1 className="font-display text-lg font-bold text-slate-100">{user?.name}</h1>
            <p className="text-sm text-cyan-400/50">{user?.email}</p>
          </div>
        </div>
        <NeonBtn variant="danger" size="sm" onClick={handleLogout}>
          Log Out
        </NeonBtn>
      </FadeIn>

      <div>
        <SectionHeader title="Account Details" />
        <Card className="p-5">
          <FormInput label="Full Name" value={name} onChange={e => setName(e.target.value)} />
          <FormInput label="Phone" value={phone} onChange={e => setPhone(e.target.value)} />
          <FormInput label="Email" value={user?.email ?? ""} disabled />
          <NeonBtn onClick={save}>Save Changes</NeonBtn>
        </Card>
      </div>

      <div>
        <SectionHeader title="Membership" />
        <Card className="p-5 flex items-center justify-between flex-wrap gap-3">
          <div>
            <div className="text-sm text-slate-200 font-semibold">{user?.tier} Member</div>
            <div className="text-xs text-cyan-400/50">Since {user?.joined ? new Date(user.joined).toLocaleDateString("en-IN", { month: "short", year: "numeric" }) : ""}</div>
          </div>
          <div className="text-right">
            <div className="font-mono-game text-cyan-300">{user?.points} pts</div>
            <div className="text-xs text-cyan-400/50">{user?.hours} hrs played</div>
          </div>
        </Card>
      </div>
    </div>
  );
}
