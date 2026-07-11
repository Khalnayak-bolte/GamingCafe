export const stations = Array.from({ length: 16 }, (_, i) => {
  const specs = [
    { gpu: "RTX 4090", cpu: "i9-13900K", ram: "32GB DDR5", monitor: "27\" 360Hz" },
    { gpu: "RTX 4080", cpu: "i7-13700K", ram: "32GB DDR5", monitor: "24\" 240Hz" },
    { gpu: "RTX 4070 Ti", cpu: "R9 7900X",  ram: "32GB DDR4", monitor: "27\" 165Hz" },
    { gpu: "RTX 4070",   cpu: "i5-13600K", ram: "16GB DDR4", monitor: "24\" 144Hz" },
  ];
  const statusList = ["available","occupied","occupied","occupied","available","maintenance","occupied","available"];
  const users  = ["Alex M.","Sarah K.","Raj P.","Nina V.",null,null,"Tom H.",null];
  const times  = ["01:23:45","02:45:12","00:58:33","03:12:07",null,null,"01:05:22",null];
  const games  = ["Valorant","CS2","Apex Legends","Fortnite","GTA V","Elden Ring","FIFA 24","CoD"];
  const zones  = ["VIP Zone","VIP Zone","VIP Zone","VIP Zone","Pro Zone","Pro Zone","Pro Zone","Pro Zone","Standard Zone","Standard Zone","Standard Zone","Standard Zone","Casual Zone","Casual Zone","Casual Zone","Casual Zone"];
  const rates  = [120,120,120,120,100,100,100,100,80,80,80,80,70,70,70,70];
  return {
    id: i+1, name:`PC-${String(i+1).padStart(2,"0")}`,
    status: statusList[i%8], spec: specs[i%4],
    user: users[i%8], time: times[i%8], game: games[i%8],
    zone: zones[i], rate: rates[i],
  };
});

export const inventory = [
  { id:1, name:"RGB Gaming Mouse",      category:"Peripherals", qty:24, min:5,  price:2499,   status:"ok" },
  { id:2, name:"Mechanical Keyboard",   category:"Peripherals", qty:3,  min:5,  price:4999,   status:"low" },
  { id:3, name:"Gaming Headset 7.1",    category:"Peripherals", qty:18, min:8,  price:3499,   status:"ok" },
  { id:4, name:"Mousepad XL",           category:"Accessories", qty:12, min:5,  price:799,    status:"ok" },
  { id:5, name:"RTX 4090 GPU",          category:"Hardware",    qty:2,  min:1,  price:189999, status:"ok" },
  { id:6, name:"HDMI Cables 2m",        category:"Accessories", qty:1,  min:10, price:399,    status:"critical" },
  { id:7, name:"USB Hub 7-port",        category:"Accessories", qty:7,  min:5,  price:1199,   status:"ok" },
  { id:8, name:"27\" IPS Monitor",      category:"Hardware",    qty:0,  min:2,  price:34999,  status:"out" },
  { id:9, name:"Gaming Chair",          category:"Furniture",   qty:5,  min:2,  price:24999,  status:"ok" },
  {id:10, name:"Thermal Paste",         category:"Maintenance", qty:4,  min:3,  price:249,    status:"ok" },
  {id:11, name:"Controller PS5",        category:"Peripherals", qty:8,  min:4,  price:6499,   status:"ok" },
  {id:12, name:"LAN Switch 24-port",    category:"Network",     qty:1,  min:1,  price:12999,  status:"ok" },
];

export const menuItems = [
  { id:1,  name:"Energy Boost Pack",      category:"Combos",    price:299, cost:110, available:true,  popular:true,  orders:243 },
  { id:2,  name:"Gamer Burger",           category:"Food",      price:189, cost:65,  available:true,  popular:true,  orders:189 },
  { id:3,  name:"Monster Energy (Can)",   category:"Beverages", price:99,  cost:45,  available:true,  popular:true,  orders:512 },
  { id:4,  name:"Loaded Nachos",          category:"Snacks",    price:149, cost:55,  available:true,  popular:false, orders:134 },
  { id:5,  name:"Cold Brew Coffee",       category:"Beverages", price:120, cost:40,  available:true,  popular:false, orders:98  },
  { id:6,  name:"Chicken Wings (6pc)",    category:"Food",      price:229, cost:85,  available:false, popular:false, orders:76  },
  { id:7,  name:"Red Bull",              category:"Beverages", price:110, cost:50,  available:true,  popular:false, orders:287 },
  { id:8,  name:"Pizza Slice",            category:"Food",      price:99,  cost:35,  available:true,  popular:false, orders:156 },
  { id:9,  name:"Cheese Fries",           category:"Snacks",    price:129, cost:48,  available:true,  popular:false, orders:201 },
  {id:10,  name:"PC + Meal Combo (1hr)",  category:"Combos",    price:299, cost:115, available:true,  popular:true,  orders:320 },
  {id:11,  name:"Iced Lemonade",          category:"Beverages", price:79,  cost:25,  available:true,  popular:false, orders:167 },
  {id:12,  name:"Mango Lassi",            category:"Beverages", price:89,  cost:30,  available:true,  popular:false, orders:89  },
];

export const bookings = Array.from({ length: 14 }, (_, i) => {
  const members  = ["Alex M.","Sarah K.","Raj P.","Nina V.","Tom H.","Priya S.","Karan R.","Aisha B."];
  const statuses = ["confirmed","confirmed","pending","completed","confirmed","cancelled","completed","pending"];
  const times    = ["10:00","11:30","13:00","14:30","16:00","17:00","18:30","20:00"];
  const durations= [1,2,1,3,2,1,2,1];
  const games    = ["Valorant","CS2","Fortnite","FIFA","Apex","GTA V"];
  const dates    = ["Today","Today","Today","Tomorrow","Tomorrow","17 Jun","17 Jun","18 Jun"];
  return {
    id:`BK-${1001+i}`, member:members[i%8],
    station:`PC-${String((i%10)+1).padStart(2,"0")}`,
    date:dates[i%8], time:times[i%8], duration:durations[i%8],
    game:games[i%6], amount:durations[i%8]*100, status:statuses[i%8],
  };
});

export const members = [
  { id:"M-001", name:"Alex Mehta",   tier:"Elite",    hours:245, spent:24500, points:2450, joined:"Jan 2023", email:"alex.mehta@email.com",   phone:"+91 98001 11111", status:"active"   },
  { id:"M-002", name:"Sarah Khan",   tier:"Pro",      hours:189, spent:18900, points:1890, joined:"Feb 2023", email:"sarah.khan@email.com",    phone:"+91 98001 22222", status:"active"   },
  { id:"M-003", name:"Raj Patel",    tier:"Standard", hours:134, spent:13400, points:1340, joined:"Mar 2023", email:"raj.patel@email.com",     phone:"+91 98001 33333", status:"active"   },
  { id:"M-004", name:"Nina Verma",   tier:"Standard", hours:87,  spent:8700,  points:870,  joined:"Apr 2023", email:"nina.verma@email.com",    phone:"+91 98001 44444", status:"active"   },
  { id:"M-005", name:"Tom Huang",    tier:"Pro",      hours:156, spent:15600, points:1560, joined:"May 2023", email:"tom.huang@email.com",     phone:"+91 98001 55555", status:"active"   },
  { id:"M-006", name:"Priya Singh",  tier:"Elite",    hours:312, spent:31200, points:3120, joined:"Jun 2022", email:"priya.singh@email.com",   phone:"+91 98001 66666", status:"active"   },
  { id:"M-007", name:"Karan Roy",    tier:"Standard", hours:45,  spent:4500,  points:450,  joined:"Jul 2023", email:"karan.roy@email.com",     phone:"+91 98001 77777", status:"inactive" },
  { id:"M-008", name:"Aisha Bose",   tier:"Pro",      hours:203, spent:20300, points:2030, joined:"Aug 2022", email:"aisha.bose@email.com",    phone:"+91 98001 88888", status:"active"   },
  { id:"M-009", name:"Dev Sharma",   tier:"Standard", hours:67,  spent:6700,  points:670,  joined:"Sep 2023", email:"dev.sharma@email.com",    phone:"+91 98001 99999", status:"active"   },
  { id:"M-010", name:"Zara Ali",     tier:"Elite",    hours:289, spent:28900, points:2890, joined:"Oct 2022", email:"zara.ali@email.com",      phone:"+91 98001 10101", status:"active"   },
];

export const staff = [
  { id:"S-001", name:"Vikram Nair",  role:"Manager",      shift:"Morning", status:"active", salary:35000, joined:"Jan 2022", phone:"+91 98001 12345" },
  { id:"S-002", name:"Deepa Rao",   role:"Cashier",      shift:"Morning", status:"active", salary:18000, joined:"Mar 2023", phone:"+91 98001 23456" },
  { id:"S-003", name:"Arjun Dev",   role:"Tech Support", shift:"Evening", status:"active", salary:22000, joined:"Jun 2022", phone:"+91 98001 34567" },
  { id:"S-004", name:"Pooja Menon", role:"Cafe Staff",   shift:"Morning", status:"active", salary:15000, joined:"Sep 2023", phone:"+91 98001 45678" },
  { id:"S-005", name:"Rohit Gupta", role:"Tech Support", shift:"Night",   status:"active", salary:22000, joined:"Dec 2022", phone:"+91 98001 56789" },
  { id:"S-006", name:"Ananya Iyer", role:"Cashier",      shift:"Evening", status:"leave",  salary:18000, joined:"Feb 2023", phone:"+91 98001 67890" },
  { id:"S-007", name:"Suresh Kumar",role:"Cafe Staff",   shift:"Evening", status:"active", salary:15000, joined:"Jul 2023", phone:"+91 98001 78901" },
  { id:"S-008", name:"Meena Pillai",role:"Security",     shift:"Night",   status:"active", salary:16000, joined:"Apr 2022", phone:"+91 98001 89012" },
];

export const transactions = Array.from({ length: 18 }, (_, i) => {
  const types   = ["Session","Food","Membership","Session","Food","Session","Merch","Session"];
  const mems    = ["Alex M.","Sarah K.","Raj P.","Nina V.","Tom H.","Priya S.","Karan R.","Walk-in"];
  const amounts = [200,299,999,150,149,400,599,100];
  return {
    id:`TXN-${5001+i}`, member:mems[i%8], type:types[i%8],
    amount:amounts[i%8], method:["UPI","Cash","Card","UPI"][i%4],
    time:`${String(9+(i%12)).padStart(2,"0")}:${["00","15","30","45"][i%4]}`,
    status: i%9===0 ? "refunded" : "success",
  };
});

export const revenueData = [
  { day:"Mon", gaming:8500, food:1200, membership:2000 },
  { day:"Tue", gaming:6200, food:980,  membership:1500 },
  { day:"Wed", gaming:11000,food:1800, membership:2500 },
  { day:"Thu", gaming:7800, food:1100, membership:1800 },
  { day:"Fri", gaming:14500,food:2400, membership:3000 },
  { day:"Sat", gaming:18000,food:3200, membership:4000 },
  { day:"Sun", gaming:13200,food:2800, membership:3500 },
];
