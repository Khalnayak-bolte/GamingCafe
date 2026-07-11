import { createContext, useContext, useState, useEffect } from "react";
import { supabase } from "../utils/supabaseClient";

export const AuthCtx = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchProfile = async (uid) => {
    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", uid)
      .single();
    
    if (error) {
      console.error("Error fetching profile from DB:", error.message);
      return null;
    }
    return data;
  };

  const getProfile = async (authUser) => {
    let profile = await fetchProfile(authUser.id);
    if (!profile) {
      const role = authUser.email === "yashrajbhar41@gmail.com" ? "admin" : (authUser.user_metadata?.role || "customer");
      const tier = authUser.email === "yashrajbhar41@gmail.com" ? "Elite" : "Standard";
      const name = authUser.user_metadata?.name || authUser.email.split("@")[0];
      const phone = authUser.user_metadata?.phone || "";

      const { data, error } = await supabase
        .from("profiles")
        .insert({
          id: authUser.id,
          name,
          email: authUser.email,
          phone,
          role,
          tier,
          hours: 0,
          spent: 0,
          points: 100,
          status: "active"
        })
        .select()
        .single();
      
      if (!error) {
        profile = data;
      }
    }

    if (profile) {
      setUser({
        ...profile,
        avatar: (profile.name?.[0] || "G").toUpperCase(),
      });
    } else {
      const fallback = {
        id: authUser.id,
        name: authUser.user_metadata?.name || authUser.email.split("@")[0],
        email: authUser.email,
        phone: authUser.user_metadata?.phone || "",
        role: authUser.email === "yashrajbhar41@gmail.com" ? "admin" : (authUser.user_metadata?.role || "customer"),
        tier: authUser.email === "yashrajbhar41@gmail.com" ? "Elite" : "Standard",
        hours: 0,
        spent: 0,
        points: 100,
        joined: new Date().toLocaleDateString("en-IN", { month: "short", year: "numeric" }),
        avatar: (authUser.email?.[0] || "G").toUpperCase(),
      };
      setUser(fallback);
    }
    setLoading(false);
  };

  useEffect(() => {
    // Check active session on mount
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        getProfile(session.user);
      } else {
        setLoading(false);
      }
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (session?.user) {
        await getProfile(session.user);
      } else {
        setUser(null);
        setLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const login = async ({ email, password }) => {
    setLoading(true);
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) {
      setLoading(false);
      throw error;
    }
    
    let profile = await fetchProfile(data.user.id);
    if (!profile) {
      const role = data.user.email === "yashrajbhar41@gmail.com" ? "admin" : (data.user.user_metadata?.role || "customer");
      const tier = data.user.email === "yashrajbhar41@gmail.com" ? "Elite" : "Standard";
      const name = data.user.user_metadata?.name || data.user.email.split("@")[0];
      const phone = data.user.user_metadata?.phone || "";

      const { data: newProfile, error: insertError } = await supabase
        .from("profiles")
        .insert({
          id: data.user.id,
          name,
          email: data.user.email,
          phone,
          role,
          tier,
          hours: 0,
          spent: 0,
          points: 100,
          status: "active"
        })
        .select()
        .single();
      
      if (!insertError) {
        profile = newProfile;
      }
    }

    const resolvedUser = profile ? {
      ...profile,
      avatar: (profile.name?.[0] || "G").toUpperCase(),
    } : {
      id: data.user.id,
      name: data.user.user_metadata?.name || email.split("@")[0],
      email: data.user.email,
      phone: data.user.user_metadata?.phone || "",
      role: data.user.email === "yashrajbhar41@gmail.com" ? "admin" : (data.user.user_metadata?.role || "customer"),
      tier: data.user.email === "yashrajbhar41@gmail.com" ? "Elite" : "Standard",
      hours: 0,
      spent: 0,
      points: 100,
      joined: "Jul 2026",
      avatar: (email[0] || "G").toUpperCase(),
    };
    setUser(resolvedUser);
    setLoading(false);
    return resolvedUser;
  };

  const signup = async ({ name, email, phone, password, role = "customer" }) => {
    setLoading(true);
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          name,
          phone,
          role,
        },
      },
    });
    if (error) {
      setLoading(false);
      throw error;
    }
    
    setLoading(false);

    if (data.session) {
      const newUser = {
        id: data.user.id,
        name,
        email,
        phone,
        role,
        tier: "Standard",
        hours: 0,
        spent: 0,
        points: 100,
        joined: new Date().toLocaleDateString("en-IN", { month: "short", year: "numeric" }),
        avatar: (name?.[0] || "G").toUpperCase(),
      };
      setUser(newUser);
      return { user: newUser, session: data.session, needsConfirmation: false };
    }

    return { user: data.user, session: null, needsConfirmation: true };
  };

  const logout = async () => {
    setLoading(true);
    const { error } = await supabase.auth.signOut();
    if (error) {
      setLoading(false);
      throw error;
    }
    setUser(null);
    setLoading(false);
  };

  const updateProfile = async (patch) => {
    if (!user) return;
    const { error } = await supabase
      .from("profiles")
      .update(patch)
      .eq("id", user.id);
    if (error) throw error;
    setUser((prev) => ({ ...prev, ...patch }));
  };

  return (
    <AuthCtx.Provider value={{ user, login, signup, logout, updateProfile, isAuthed: !!user, loading }}>
      {children}
    </AuthCtx.Provider>
  );
}

export const useAuth = () => useContext(AuthCtx);
