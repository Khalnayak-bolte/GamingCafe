import { useState, useEffect } from "react";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { StatCard, FadeIn, Card, Badge, SectionHeader, DataTable, TR, TD, useToastCall } from "../components/UI";
import { supabase } from "../utils/supabaseClient";

const PIE_COLORS = ["#00f0ff", "#00ff88", "#ffaa00"];

export default function Dashboard() {
  const toast = useToastCall();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    todayRevenue: 0,
    activeSessions: 0,
    bookingsToday: 0,
    totalMembers: 0,
    foodOrders: 0,
    availableStations: 0,
    maintenanceStations: 0,
    lowStockCount: 0
  });
  const [stations, setStations] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [inventoryAlerts, setInventoryAlerts] = useState([]);
  const [activities, setActivities] = useState([]);
  const [chartData, setChartData] = useState([]);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      // 1. Fetch stations
      const { data: stationData } = await supabase.from("stations").select("*");
      const activeSessions = stationData?.filter(s => s.status === "occupied").length || 0;
      const availableStations = stationData?.filter(s => s.status === "available").length || 0;
      const maintenanceStations = stationData?.filter(s => s.status === "maintenance").length || 0;

      // 2. Fetch inventory
      const { data: invData } = await supabase.from("inventory").select("*");
      const lowStockItems = invData?.filter(i => i.status !== "ok") || [];
      const lowStockCount = lowStockItems.length;

      // 3. Fetch members
      const { count: memberCount } = await supabase
        .from("profiles")
        .select("*", { count: "exact", head: true })
        .eq("role", "customer");

      // 4. Fetch bookings
      const { data: bookingData } = await supabase
        .from("bookings")
        .select("*")
        .order("created_at", { ascending: false });

      const bookingsToday = bookingData?.filter(b => b.date === "Today").length || 0;

      // 5. Fetch transactions
      const { data: txns } = await supabase
        .from("transactions")
        .select("*")
        .order("created_at", { ascending: false });

      const todayRevenue = txns
        ?.filter(t => t.status === "success")
        .reduce((sum, t) => sum + t.amount, 0) || 0;

      // 6. Fetch orders
      const { count: orderCount } = await supabase
        .from("orders")
        .select("*", { count: "exact", head: true });

      setStats({
        todayRevenue,
        activeSessions,
        bookingsToday,
        totalMembers: memberCount || 0,
        foodOrders: orderCount || 0,
        availableStations,
        maintenanceStations,
        lowStockCount
      });

      setStations(stationData || []);
      setBookings(bookingData?.slice(0, 6) || []);
      setInventoryAlerts(lowStockItems.slice(0, 5));

      // Calculate weekly chart data from transactions
      const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
      const revenueDataMap = days.map(d => ({ day: d, gaming: 0, food: 0 }));
      
      txns?.forEach(t => {
        const dObj = new Date(t.created_at);
        const dayIdx = (dObj.getDay() + 6) % 7; // Convert Mon=0 ... Sun=6
        const dayName = days[dayIdx];
        const dataNode = revenueDataMap.find(r => r.day === dayName);
        if (dataNode) {
          if (t.type === "Session") dataNode.gaming += t.amount;
          else if (t.type === "Food") dataNode.food += t.amount;
        }
      });
      
      setChartData(revenueDataMap);

      // Create live activity logs from transactions
      const mappedActivities = txns?.slice(0, 6).map(t => {
        const dObj = new Date(t.created_at);
        const timeStr = dObj.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
        
        let icon = "💰";
        let color = "text-green-400";
        let text = `Payment of ₹${t.amount} via ${t.method} logged`;
        
        if (t.type === "Session") {
          icon = "🎮";
          color = "text-cyan-400";
          text = `${t.member_name} checkout PC session (₹${t.amount})`;
        } else if (t.type === "Food") {
          icon = "🍔";
          color = "text-rose-400";
          text = `Café order finalized for ${t.member_name} (₹${t.amount})`;
        } else if (t.type === "Membership") {
          icon = "👑";
          color = "text-yellow-400";
          text = `Membership tier upgrade registered for ${t.member_name}`;
        }
        
        return { icon, color, text, time: timeStr };
      }) || [];
      setActivities(mappedActivities);

    } catch (err) {
      console.error(err);
      toast("Error fetching live dashboard metrics", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  const pieData = [
    { name: "Occupied",    value: stats.activeSessions },
    { name: "Available",   value: stats.availableStations },
    { name: "Maintenance", value: stats.maintenanceStations },
  ];

  if (loading && stations.length === 0) {
    return (
      <div className="flex items-center justify-center py-20 text-cyan-400 font-semibold">
        Generating dashboard reports...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats row */}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <StatCard label="Today's Revenue" value={`₹${stats.todayRevenue.toLocaleString()}`} icon="💰" sub="Live sales today" color="cyan" delay={0}    />
        <StatCard label="Active Sessions"  value={stats.activeSessions}  icon="🖥️" sub={`${stats.availableStations} stations free`} color="violet"   delay={0.05} />
        <StatCard label="Bookings Today"   value={stats.bookingsToday}   icon="📅" sub="Reservations today"   color="gold" delay={0.1}  />
        <StatCard label="Total Members"    value={stats.totalMembers}    icon="👥" sub="Registered players"     color="cyan" delay={0.15} />
        <StatCard label="Avg Rate"         value="₹100/h"      icon="⏱️" sub="Base station rate"        color="violet"   delay={0.2}  />
        <StatCard label="Food Orders"      value={stats.foodOrders}      icon="🍔" sub="Delivered items"         color="rose"   delay={0.25} />
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Revenue chart */}
        <FadeIn delay={0.3} className="lg:col-span-2">
          <Card className="p-5">
            <SectionHeader title="Revenue This Week" />
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={chartData} margin={{ top: 5, right: 5, bottom: 0, left: 0 }}>
                <defs>
                  <linearGradient id="gGaming" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#00f0ff" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#00f0ff" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="gFood" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ff0055" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#ff0055" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="day" tick={{ fill: "#00f0ff", opacity: 0.5, fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: "#00f0ff", opacity: 0.5, fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={v => `₹${v/1000}k`} />
                <Tooltip
                  contentStyle={{ background: "#08080f", border: "1px solid rgba(0, 240, 255, 0.2)", borderRadius: 12, color: "#cbd5e1" }}
                  formatter={v => [`₹${v.toLocaleString()}`, ""]}
                />
                <Area type="monotone" dataKey="gaming" stroke="#00f0ff" strokeWidth={2} fill="url(#gGaming)" name="Gaming" />
                <Area type="monotone" dataKey="food"   stroke="#ff0055" strokeWidth={2} fill="url(#gFood)"   name="Food" />
              </AreaChart>
            </ResponsiveContainer>
            <div className="flex gap-5 mt-3 justify-center">
              {[["Gaming", "#00f0ff"], ["Food", "#ff0055"]].map(([l, c]) => (
                <div key={l} className="flex items-center gap-1.5 text-xs text-slate-400/60">
                  <span className="w-3 h-0.5 rounded-full" style={{ background: c }} />
                  {l}
                </div>
              ))}
            </div>
          </Card>
        </FadeIn>

        {/* Occupancy pie */}
        <FadeIn delay={0.35}>
          <Card className="p-5">
            <SectionHeader title="Station Status" />
            <div className="flex flex-col items-center gap-4">
              <div className="relative">
                <PieChart width={150} height={150}>
                  <Pie data={pieData} cx={75} cy={75} innerRadius={45} outerRadius={68} paddingAngle={3} dataKey="value" strokeWidth={0}>
                    {pieData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i]} />)}
                  </Pie>
                </PieChart>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="font-display text-2xl font-bold gradient-text">
                    {stations.length > 0 ? Math.round(stats.activeSessions/stations.length*100) : 0}%
                  </span>
                  <span className="text-[10px] text-cyan-400/50">occupied</span>
                </div>
              </div>
              <div className="w-full space-y-2">
                {[["Occupied", stats.activeSessions, "#00f0ff"], ["Available", stats.availableStations, "#00ff88"], ["Maintenance", stats.maintenanceStations, "#ffaa00"]].map(([l, v, c]) => (
                  <div key={l} className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full" style={{ background: c }} />
                      <span className="text-slate-400/60">{l}</span>
                    </div>
                    <span className="font-mono-game" style={{ color: c }}>{v}</span>
                  </div>
                ))}
              </div>
            </div>
          </Card>
        </FadeIn>
      </div>

      {/* Activity + Bookings */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <FadeIn delay={0.4}>
          <Card className="p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-xs font-bold tracking-widest text-cyan-300/70 uppercase">Live Activity</h2>
              <span className="flex items-center gap-1.5 text-xs text-green-400 font-semibold">
                <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-ping" />LIVE
              </span>
            </div>
            <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
              {activities.length === 0 ? (
                <div className="text-center py-10 text-cyan-400/40 text-xs">No recent activity logged</div>
              ) : (
                activities.map((a, i) => (
                  <div key={i} className="flex gap-3 pb-3 border-b border-cyan-950/20 last:border-0">
                    <div className={`w-8 h-8 rounded-lg bg-cyan-950/30 flex items-center justify-center flex-shrink-0 text-sm ${a.color}`}>{a.icon}</div>
                    <div className="flex-1">
                      <div className="text-sm text-slate-200 leading-snug">{a.text}</div>
                      <div className="text-xs text-slate-500 mt-0.5">{a.time}</div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </Card>
        </FadeIn>

        <FadeIn delay={0.45}>
          <Card className="p-5">
            <SectionHeader title="Upcoming Bookings" />
            <DataTable headers={["Member", "Station", "Time", "Status"]}>
              {bookings.map((b) => (
                <TR key={b.id}>
                  <TD>{b.member_name}</TD>
                  <TD><span className="font-mono-game text-cyan-400">{b.station_name}</span></TD>
                  <TD><span className="font-mono-game text-sm">{b.time}</span></TD>
                  <TD><Badge status={b.status} /></TD>
                </TR>
              ))}
              {bookings.length === 0 && (
                <TR><TD colSpan={4} className="text-center py-6 text-cyan-400/40 text-xs">No upcoming bookings</TD></TR>
              )}
            </DataTable>
          </Card>
        </FadeIn>
      </div>

      {/* Low stock alerts */}
      {inventoryAlerts.length > 0 && (
        <FadeIn delay={0.5}>
          <Card className="p-5 border-amber-500/20">
            <SectionHeader title="⚠️ Low Stock Alerts" />
            <DataTable headers={["Item", "Category", "In Stock", "Min Required", "Status"]}>
              {inventoryAlerts.map(item => (
                <TR key={item.id}>
                  <TD><span className="font-semibold text-slate-100">{item.name}</span></TD>
                  <TD><span className="text-slate-400/60">{item.category}</span></TD>
                  <TD><span className={`font-mono-game font-bold ${item.qty === 0 ? "text-red-400" : "text-yellow-400"}`}>{item.qty}</span></TD>
                  <TD><span className="font-mono-game text-slate-500">{item.min}</span></TD>
                  <TD><Badge status={item.status} /></TD>
                </TR>
              ))}
            </DataTable>
          </Card>
        </FadeIn>
      )}
    </div>
  );
}
