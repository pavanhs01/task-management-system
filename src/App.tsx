import { useEffect, useMemo, useState } from "react";
import {
  LineChart, Line, AreaChart, Area,
  BarChart, Bar,
  PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer
} from "recharts";
import { cn } from "./utils/cn";

/* ---------- Types ---------- */
type Workstream = "Engineering" | "Design" | "Ops" | "QA" | "Support";
type Priority = "P0" | "P1" | "P2" | "P3";
type Status = "Clean" | "Rework" | "Escalated" | "Blocked" | "In Review";
type TaskRow = {
  id: string;
  date: string;
  title: string;
  owner: string;
  workstream: Workstream;
  priority: Priority;
  status: Status;
  cycleMin: number;
  checksPassed: number;
  checksTotal: number;
  integrity: number;
  touches: number;
  createdAt: number;
  // ---- deadline + completion + reminder ----
  deadline: string;                 // ISO datetime "2025-01-04T17:30"
  completed: boolean;
  completedAt?: number;
  reminderEnabled: boolean;
  reminderMinutesBefore: number;    // e.g. 30, 60, 1440
  reminderEmail: string;            // default pin.business2025@gmail.com
  reminderSent: boolean;
  reminderLastSentAt?: number;
};

type ReminderLogEntry = {
  id: string;
  taskId: string;
  taskTitle: string;
  email: string;
  firedAt: number;
  deadline: string;
  type: "auto" | "manual";
};
type User = {
  id: string;
  email: string;
  name: string;
  passwordHash: string;
  createdAt: number;
};

/* ---------- Constants ---------- */
const WORKSTREAMS: Workstream[] = ["Engineering","Design","Ops","QA","Support"];
const PRIORITIES: Priority[] = ["P0","P1","P2","P3"];
const STATUSES: Status[] = ["Clean","Rework","In Review","Escalated","Blocked"];

const fmt = (d: Date) => d.toISOString().slice(0,10);

/* ---------- Storage helpers (per-user isolated) ---------- */
const USERS_KEY = "clarity.users.v1";
const SESSION_KEY = "clarity.session.v1";
const tasksKeyFor = (userId: string) => `clarity.tasks.v1.${userId}`;
const remindersKeyFor = (userId: string) => `clarity.reminders.v1.${userId}`;

<<<<<<< HEAD
const SITE_NAME = "Task Manager";
const SITE_TAGLINE = "Plan Better. Manage Tasks. Get Things Done.";
=======
>>>>>>> 8c56284a1f930d4962543b8e9f6abaada9f050a4
const DEFAULT_REMINDER_EMAIL = "pin.business2025@gmail.com";

/* ---------- Deadline helpers ---------- */
type DeadlineState = "Completed" | "Overdue" | "Due soon" | "Pending";

const getDeadlineState = (t: TaskRow): DeadlineState => {
  if (t.completed) return "Completed";
  if (!t.deadline) return "Pending";
  const now = Date.now();
  const due = new Date(t.deadline).getTime();
  if (isNaN(due)) return "Pending";
  if (due < now) return "Overdue";
  if (due - now < 1000*60*60*24) return "Due soon";
  return "Pending";
};

const formatTimeLeft = (deadline: string, completed: boolean): string => {
  if (completed) return "done";
  if (!deadline) return "—";
  const ms = new Date(deadline).getTime() - Date.now();
  const abs = Math.abs(ms);
  const d = Math.floor(abs/86400000);
  const h = Math.floor((abs%86400000)/3600000);
  const m = Math.floor((abs%3600000)/60000);
  const sign = ms < 0 ? "-" : "";
  if (d > 0) return `${sign}${d}d ${h}h`;
  if (h > 0) return `${sign}${h}h ${m}m`;
  return `${sign}${m}m`;
};

const formatDeadline = (iso: string): string => {
  if (!iso) return "—";
  const d = new Date(iso);
  if (isNaN(d.getTime())) return "—";
  return d.toLocaleString("en-US", { month:"short", day:"numeric", hour:"2-digit", minute:"2-digit" });
};

const loadReminders = (uid: string): ReminderLogEntry[] => {
  try { return JSON.parse(localStorage.getItem(remindersKeyFor(uid)) || "[]"); } catch { return []; }
};
const saveReminders = (uid: string, rs: ReminderLogEntry[]) =>
  localStorage.setItem(remindersKeyFor(uid), JSON.stringify(rs));

/* ---------- Email trigger (mailto opens default mail client) ---------- */
const triggerEmail = (t: TaskRow, toEmail: string) => {
<<<<<<< HEAD
  const subject = `⏰ ${SITE_NAME} reminder · "${t.title}" — ${t.priority} · due ${formatDeadline(t.deadline)}`;
  const body =
`Hi,

This is an automated reminder from ${SITE_NAME} — ${SITE_TAGLINE}
=======
  const subject = `⏰ Clarity reminder · "${t.title}" — ${t.priority} · due ${formatDeadline(t.deadline)}`;
  const body =
`Hi,

This is an automated reminder from Clarity (Task Integrity Console).
>>>>>>> 8c56284a1f930d4962543b8e9f6abaada9f050a4

Task: ${t.title}
Owner: ${t.owner}
Workstream: ${t.workstream}
Priority: ${t.priority}
Status: ${t.status}
Deadline: ${formatDeadline(t.deadline)}
Time remaining: ${formatTimeLeft(t.deadline, t.completed)}

This task has NOT been marked completed yet. Please finish it on time to satisfy the client SLA.

Task ID: ${t.id}
<<<<<<< HEAD
— ${SITE_NAME} reminder engine`;
=======
— Clarity reminder engine`;
>>>>>>> 8c56284a1f930d4962543b8e9f6abaada9f050a4
  const href = `mailto:${encodeURIComponent(toEmail)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  try {
    // Use a transient anchor so popup blockers don't interfere as much
    const a = document.createElement("a");
    a.href = href;
    a.rel = "noopener";
    document.body.appendChild(a);
    a.click();
    a.remove();
  } catch {
    window.location.href = href;
  }
};

// trivial hash (NOT cryptographic — for demo isolation only)
const hash = (s: string) => {
  let h = 5381;
  for (let i=0;i<s.length;i++) h = ((h<<5)+h) ^ s.charCodeAt(i);
  return (h >>> 0).toString(16);
};

const loadUsers = (): User[] => {
  try { return JSON.parse(localStorage.getItem(USERS_KEY) || "[]"); } catch { return []; }
};
const saveUsers = (u: User[]) => localStorage.setItem(USERS_KEY, JSON.stringify(u));
const loadSession = (): string | null => localStorage.getItem(SESSION_KEY);
const saveSession = (id: string | null) => {
  if (id) localStorage.setItem(SESSION_KEY, id);
  else localStorage.removeItem(SESSION_KEY);
};
const loadTasks = (uid: string): TaskRow[] => {
  try { return JSON.parse(localStorage.getItem(tasksKeyFor(uid)) || "[]"); } catch { return []; }
};
const saveTasks = (uid: string, rows: TaskRow[]) =>
  localStorage.setItem(tasksKeyFor(uid), JSON.stringify(rows));

const uid = () => Math.random().toString(36).slice(2, 10);

/* =============================================================
   ROOT APP — handles auth state and routes to Auth or Dashboard
============================================================= */
export default function App() {
  const [dark, setDark] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem("clarity-dark");
    if (saved) setDark(saved === "1");
    else setDark(window.matchMedia('(prefers-color-scheme: dark)').matches);

    const sid = loadSession();
    if (sid) {
      const u = loadUsers().find(x => x.id === sid);
      if (u) setCurrentUser(u);
      else saveSession(null);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("clarity-dark", dark ? "1" : "0");
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);

  const handleAuth = (user: User) => {
    saveSession(user.id);
    setCurrentUser(user);
  };
  const handleLogout = () => {
    saveSession(null);
    setCurrentUser(null);
  };

  return (
    <div
      style={{ fontFamily: '"Inter", system-ui, -apple-system, sans-serif' }}
      className={cn(
        "min-h-screen w-full transition-colors duration-300 antialiased",
        dark ? "bg-[#121316] text-[#ebe8e3]" : "bg-[#f6f2ea] text-[#262421]"
      )}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300;0,9..144,500;1,9..144,300&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap');
        .fraunces { font-family: "Fraunces", Georgia, serif; }
        .mono { font-family: "JetBrains Mono", ui-monospace, monospace; }
        ::-webkit-scrollbar { width:8px;height:8px }
        ::-webkit-scrollbar-thumb { background:${dark ? "#2a2b32":"#d6cdc0"}; border-radius:8px }
        ::-webkit-scrollbar-track { background:transparent }
        * { scrollbar-width: thin; scrollbar-color:${dark ? "#2a2b32 transparent":"#d6cdc0 transparent"} }
        @keyframes slideUp { from { opacity:0; transform: translateY(10px) } to { opacity:1; transform: translateY(0) } }
        .anim-in { animation: slideUp .35s ease both }
<<<<<<< HEAD

        /* ---- Fluid base typography + display scaling ---- */
        html { -webkit-text-size-adjust: 100%; text-size-adjust: 100%; }
        body { font-size: 15px; }
        /* fluid heading helpers */
        .fluid-h1 { font-size: clamp(28px, 5.2vw, 52px); line-height: 1.04; }
        .fluid-h2 { font-size: clamp(22px, 3.4vw, 34px); line-height: 1.08; }
        .fluid-sec { font-size: clamp(18px, 2.2vw, 24px); line-height: 1.1; }
        /* container upgrades for very large displays */
        @media (min-width: 1536px) { .max-w-\[1300px\] { max-width: 1500px !important } .max-w-\[420px\] { max-width: 460px !important } }
        @media (min-width: 1920px) { body { font-size: 16px } .max-w-\[1300px\] { max-width: 1760px !important } }
        @media (min-width: 2560px) { body { font-size: 17px } .max-w-\[1300px\] { max-width: 2200px !important } }
        @media (min-width: 3840px) { body { font-size: 19px } .max-w-\[1300px\] { max-width: 3200px !important } }
        /* scale padding on big screens */
        @media (min-width: 1536px) { .pad-shell { padding-left: 56px !important; padding-right: 56px !important } }
        @media (min-width: 2560px) { .pad-shell { padding-left: 80px !important; padding-right: 80px !important } @media (min-width: 3840px){ .pad-shell { padding-left: 120px !important; padding-right: 120px !important } } }
        /* prevent tiny screens from overflowing */
        @media (max-width: 380px) { body { font-size: 14px } }
=======
>>>>>>> 8c56284a1f930d4962543b8e9f6abaada9f050a4
      `}</style>

      {currentUser
        ? <Dashboard user={currentUser} dark={dark} setDark={setDark} onLogout={handleLogout} />
        : <AuthScreen dark={dark} setDark={setDark} onAuth={handleAuth} />}
    </div>
  );
}

/* =============================================================
   AUTH SCREEN
============================================================= */
function AuthScreen({ dark, setDark, onAuth }:{
  dark:boolean, setDark:(b:boolean)=>void, onAuth:(u:User)=>void
}) {
  const [mode, setMode] = useState<"login"|"signup">("signup");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    setTimeout(()=>{
      try {
        const e2 = email.trim().toLowerCase();
        if (!e2 || !password) { setError("Email and password are required."); return; }
        if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e2)) { setError("Enter a valid email."); return; }
        if (password.length < 6) { setError("Password must be at least 6 characters."); return; }

        const users = loadUsers();
        if (mode === "signup") {
          if (!name.trim()) { setError("Please enter your name."); return; }
          if (users.find(u => u.email === e2)) { setError("An account with this email already exists. Try logging in."); return; }
          const u: User = {
            id: uid(),
            email: e2,
            name: name.trim(),
            passwordHash: hash(password),
            createdAt: Date.now()
          };
          users.push(u);
          saveUsers(users);
          // ensure tasks bucket exists & is empty (isolated for this user)
          saveTasks(u.id, []);
          onAuth(u);
        } else {
          const u = users.find(x => x.email === e2);
          if (!u || u.passwordHash !== hash(password)) { setError("Invalid email or password."); return; }
          onAuth(u);
        }
      } finally { setBusy(false); }
    }, 250);
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* top */}
      <header className={cn(
        "border-b", dark ? "border-[#23242c]" : "border-[#e1dad0]"
      )}>
<<<<<<< HEAD
        <div className="max-w-[1300px] mx-auto px-5 md:px-10 pad-shell h-[70px] flex items-center justify-between">
=======
        <div className="max-w-[1300px] mx-auto px-5 md:px-10 h-[70px] flex items-center justify-between">
>>>>>>> 8c56284a1f930d4962543b8e9f6abaada9f050a4
          <Brand dark={dark}/>
          <button
            onClick={()=>setDark(!dark)}
            className={cn(
              "h-9 px-3 rounded-full text-[12px] border mono transition",
              dark ? "border-[#2a2b36] text-[#b9b9c3] hover:bg-[#1c1d23]" : "border-[#ddd4c5] text-[#5a5247] hover:bg-[#efe9de]"
            )}
          >{dark ? "☾ dark" : "◐ light"}</button>
        </div>
      </header>

      <main className="flex-1 grid lg:grid-cols-2 items-stretch">
        {/* left brand panel */}
        <div className={cn("hidden lg:flex flex-col justify-between p-12 border-r",
          dark ? "border-[#23242c] bg-[#15161b]" : "border-[#e4dacc] bg-[#fffdf8]")}>
          <div className="anim-in">
            <div className={cn("mono text-[11.5px] uppercase tracking-[0.18em] mb-6",
<<<<<<< HEAD
              dark?"text-[#8e8e99]":"text-[#84766a]")}>{SITE_NAME}</div>
            <h1 className="fraunces fluid-h1" style={{fontWeight:300}}>
              Plan Better.<br/>Manage Tasks.<br/><em style={{fontStyle:"italic"}}>Get Things Done.</em>
            </h1>
            <p className={cn("mt-5 text-[14.5px] max-w-[440px]", dark?"text-[#a0a0ab]":"text-[#6f6660]")}>
              {SITE_NAME} records every task you complete and computes integrity, cycle time, and
=======
              dark?"text-[#8e8e99]":"text-[#84766a]")}>Task Integrity Console</div>
            <h1 className="fraunces text-[46px] leading-[1.04]" style={{fontWeight:300}}>
              Your tasks.<br/>Your data. <em style={{fontStyle:"italic"}}>Yours alone.</em>
            </h1>
            <p className={cn("mt-5 text-[14.5px] max-w-[440px]", dark?"text-[#a0a0ab]":"text-[#6f6660]")}>
              Clarity records every task you complete and computes integrity, cycle time, and
>>>>>>> 8c56284a1f930d4962543b8e9f6abaada9f050a4
              error rates — privately, per account. No seeded data. No mixing between users.
            </p>
          </div>
          <div className="space-y-4 anim-in" style={{animationDelay:"60ms"}}>
            {[
              ["Per-user isolation", "Each account stores its own ledger. No record is ever shared."],
              ["Real entries only", "Charts populate as you log tasks — no synthetic samples."],
              ["Local-first", "Data stays on your device. Sign out, switch accounts safely."],
            ].map(([t,d])=>(
              <div key={t} className="flex gap-3 items-start">
                <div className="mt-[5px] w-[7px] h-[7px] rounded-full" style={{background:"#5c9152"}}/>
                <div>
                  <div className="text-[13.5px]" style={{fontWeight:500}}>{t}</div>
                  <div className={cn("text-[12.5px]", dark?"text-[#8d8d99]":"text-[#82776c]")}>{d}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* right form */}
        <div className="flex items-center justify-center p-6 md:p-12">
          <form onSubmit={submit} className={cn(
            "w-full max-w-[420px] rounded-[26px] border p-7 md:p-9 anim-in",
            dark ? "border-[#262730] bg-[#17181d]" : "border-[#e4dacc] bg-[#fffdf8]"
          )}>
            <div className="flex items-center gap-1 mb-6 mono text-[12px]">
              <button type="button" onClick={()=>setMode("signup")}
                className={cn("px-3 py-1.5 rounded-full transition",
                  mode==="signup"
                    ? dark ? "bg-[#23262e] text-[#f0efe9]" : "bg-[#1f1d19] text-[#f7f3ea]"
                    : dark ? "text-[#9a9aa6]" : "text-[#73685b]")}>
                create account
              </button>
              <button type="button" onClick={()=>setMode("login")}
                className={cn("px-3 py-1.5 rounded-full transition",
                  mode==="login"
                    ? dark ? "bg-[#23262e] text-[#f0efe9]" : "bg-[#1f1d19] text-[#f7f3ea]"
                    : dark ? "text-[#9a9aa6]" : "text-[#73685b]")}>
                log in
              </button>
            </div>

<<<<<<< HEAD
            <h2 className="fraunces fluid-sec mb-1" style={{fontWeight:400}}>
=======
            <h2 className="fraunces text-[28px] leading-[1.1] mb-1" style={{fontWeight:400}}>
>>>>>>> 8c56284a1f930d4962543b8e9f6abaada9f050a4
              {mode==="signup" ? "Start your clean ledger" : "Welcome back"}
            </h2>
            <p className={cn("text-[13px] mb-6", dark?"text-[#9696a2]":"text-[#766d62]")}>
              {mode==="signup"
                ? "Fresh account, zero records. You build the data."
                : "Pick up your private task ledger where you left off."}
            </p>
<<<<<<< HEAD
            <p className={cn("lg:hidden -mt-4 mb-6 text-[11.5px] mono", dark?"text-[#8e8e99]":"text-[#84766a]")}>
              {SITE_TAGLINE}
            </p>
=======
>>>>>>> 8c56284a1f930d4962543b8e9f6abaada9f050a4

            {mode==="signup" && (
              <Field label="Name" dark={dark}>
                <input value={name} onChange={e=>setName(e.target.value)} autoComplete="name"
                  placeholder="e.g. Maren Voss"
                  className={inputCls(dark)}/>
              </Field>
            )}
            <Field label="Email" dark={dark}>
              <input value={email} onChange={e=>setEmail(e.target.value)} type="email" autoComplete="email"
                placeholder="you@studio.co"
                className={inputCls(dark)}/>
            </Field>
            <Field label="Password" dark={dark}>
              <input value={password} onChange={e=>setPassword(e.target.value)} type="password"
                autoComplete={mode==="signup"?"new-password":"current-password"}
                placeholder="min. 6 characters"
                className={inputCls(dark)}/>
            </Field>

            {error && (
              <div className={cn("text-[12.5px] mt-2 px-3 py-2 rounded-lg border",
                dark?"border-[#5a2a2a] bg-[#2a1414] text-[#f0a39a]":"border-[#f2c1a7] bg-[#fff1ec] text-[#a64b22]")}>
                {error}
              </div>
            )}

            <button type="submit" disabled={busy}
              className={cn(
                "w-full mt-6 h-[44px] rounded-full text-[13.5px] mono transition",
                dark ? "bg-[#e9e6dd] text-[#1a1b20] hover:bg-[#fff]"
                     : "bg-[#1f1d19] text-[#f7f3ea] hover:bg-[#34302a]",
                busy && "opacity-60 cursor-wait"
              )}>
              {busy ? "…" : mode==="signup" ? "create account →" : "log in →"}
            </button>

            <div className={cn("mt-5 text-[11.5px] mono text-center",
              dark?"text-[#83848f]":"text-[#857a6c]")}>
              data is stored locally per account — fully isolated
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}

function Field({label, children, dark}:{label:string, children:React.ReactNode, dark:boolean}){
  return (
    <label className="block mt-4">
      <span className={cn("text-[11.5px] mono uppercase tracking-wider",
        dark?"text-[#8e8e99]":"text-[#84766a]")}>{label}</span>
      <div className="mt-1.5">{children}</div>
    </label>
  );
}
const inputCls = (dark:boolean)=> cn(
  "w-full px-3.5 py-[10px] rounded-xl border text-[13.5px] bg-transparent outline-none transition",
  dark
    ? "border-[#2b2c36] placeholder-[#757683] text-[#dfdfe3] focus:border-[#5a6b7a]"
    : "border-[#ddd3c2] placeholder-[#a39789] text-[#302b26] focus:border-[#9b8a6f]"
);

/* =============================================================
   DASHBOARD — operates ONLY on tasks for the logged-in user
============================================================= */
function Dashboard({ user, dark, setDark, onLogout }:{
  user: User, dark:boolean, setDark:(b:boolean)=>void, onLogout:()=>void
}) {
  // ---- user-scoped tasks ----
  const [tasks, setTasks] = useState<TaskRow[]>(() => loadTasks(user.id));

  // Re-load when user changes (login switch)
  useEffect(() => {
    setTasks(loadTasks(user.id));
  }, [user.id]);

  // Persist whenever tasks change — strictly under this user's key
  useEffect(() => {
    saveTasks(user.id, tasks);
  }, [tasks, user.id]);

  // ---- filters ----
  const [range, setRange] = useState<"7"|"30"|"90"|"custom">("30");
  const [customStart, setCustomStart] = useState("");
  const [customEnd, setCustomEnd] = useState("");
  const [workstream, setWorkstream] = useState<Workstream | "All">("All");
  const [priorityFilter, setPriorityFilter] = useState<Priority|"All">("All");
  const [statusFilter, setStatusFilter] = useState<Status | "All">("All");
  const [completionFilter, setCompletionFilter] = useState<"All"|"Completed"|"Pending"|"Overdue"|"DueSoon">("All");
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState<keyof TaskRow>("date");
  const [sortDir, setSortDir] = useState<"asc"|"desc">("desc");
  const [showAdd, setShowAdd] = useState(false);
  const [tick, setTick] = useState(0);
  const [reminders, setReminders] = useState<ReminderLogEntry[]>(() => loadReminders(user.id));
  const [toast, setToast] = useState<{title:string, body:string, kind?:"info"|"warn"}|null>(null);
  const [showReminderLog, setShowReminderLog] = useState(false);

  // ---- date window ----
  const windowDates = useMemo(() => {
    if (range !== "custom") {
      const end = new Date();
      const start = new Date();
      start.setDate(end.getDate() - (parseInt(range) - 1));
      return { start: fmt(start), end: fmt(end) };
    }
    if (customStart && customEnd) return { start: customStart, end: customEnd };
    const end = new Date();
    const start = new Date();
    start.setDate(end.getDate()-29);
    return { start: fmt(start), end: fmt(end) };
  }, [range, customStart, customEnd]);

  const filtered = useMemo(() => {
    const now = Date.now();
    return tasks.filter(t => {
      if (t.date < windowDates.start || t.date > windowDates.end) return false;
      if (workstream !== "All" && t.workstream !== workstream) return false;
      if (priorityFilter !== "All" && t.priority !== priorityFilter) return false;
      if (statusFilter !== "All" && t.status !== statusFilter) return false;
      if (completionFilter !== "All") {
        const dt = t.deadline ? new Date(t.deadline).getTime() : 0;
        if (completionFilter === "Completed" && !t.completed) return false;
        if (completionFilter === "Pending" && t.completed) return false;
        if (completionFilter === "Overdue" && (t.completed || !dt || dt >= now)) return false;
        if (completionFilter === "DueSoon" && (t.completed || !dt || dt < now || dt - now > 86400000)) return false;
      }
      if (search && !(`${t.title} ${t.id} ${t.owner}`.toLowerCase().includes(search.toLowerCase()))) return false;
      return true;
    });
  }, [tasks, windowDates, workstream, priorityFilter, statusFilter, completionFilter, search, tick]);

  // previous period comparator
  const prevWindow = useMemo(() => {
    const s = new Date(windowDates.start);
    const e = new Date(windowDates.end);
    const days = Math.floor((e.getTime()-s.getTime())/86400000)+1;
    const ps = new Date(s); ps.setDate(ps.getDate()-days);
    const pe = new Date(e); pe.setDate(pe.getDate()-days);
    return { start: fmt(ps), end: fmt(pe) };
  }, [windowDates]);

  const prevFiltered = useMemo(() => {
    return tasks.filter(t =>
      t.date >= prevWindow.start && t.date <= prevWindow.end &&
      (workstream==="All" || t.workstream===workstream) &&
      (priorityFilter==="All" || t.priority===priorityFilter) &&
      (statusFilter==="All" || t.status===statusFilter)
    );
  }, [tasks, prevWindow, workstream, priorityFilter, statusFilter]);

  // KPIs
  const kpi = useMemo(() => {
    const total = filtered.length;
    if (!total) return { total:0, clean:0, accuracy:0, avgCycle:0, escapes:0 };
    const clean = filtered.filter(f=>f.status==="Clean").length;
    const accuracy = +(clean/total*100).toFixed(1);
    const avgCycle = Math.round(filtered.reduce((a,b)=>a+b.cycleMin,0)/total);
    const escapes = filtered.filter(f=>f.status==="Escalated" || f.status==="Blocked").length;
    return { total, clean, accuracy, avgCycle, escapes };
  }, [filtered]);

  const kpiPrev = useMemo(()=> {
    const total = prevFiltered.length;
    if (!total) return { accuracy:0, avgCycle:0, escapes:0, total:0 };
    const clean = prevFiltered.filter(f=>f.status==="Clean").length;
    const accuracy = +(clean/total*100).toFixed(1);
    const avgCycle = Math.round(prevFiltered.reduce((a,b)=>a+b.cycleMin,0)/total);
    const escapes = prevFiltered.filter(f=>f.status==="Escalated" || f.status==="Blocked").length;
    return { accuracy, avgCycle, escapes, total };
  },[prevFiltered]);

  const pct = (a:number,b:number)=> b===0 ? (a===0 ? 0 : 100) : Math.round(((a-b)/b)*1000)/10;

  // velocity daily
  const velocityDaily = useMemo(()=> {
    const map = new Map<string,{date:string,clean:number,rework:number,review:number,error:number}>();
    const days: string[] = [];
    const dStart = new Date(windowDates.start);
    const dEnd = new Date(windowDates.end);
    for (let dt = new Date(dStart); dt <= dEnd; dt.setDate(dt.getDate()+1)){
      const key = fmt(dt);
      days.push(key);
      map.set(key,{date:key,clean:0,rework:0,review:0,error:0});
    }
    filtered.forEach(t=>{
      const m = map.get(t.date);
      if(!m) return;
      if(t.status==="Clean") m.clean++;
      else if(t.status==="Rework") m.rework++;
      else if(t.status==="In Review") m.review++;
      else m.error++;
    });
    return days.map(d=>map.get(d)!).map(r=>({
      ...r,
      dateShort: new Date(r.date).toLocaleDateString("en-US",{month:"short",day:"numeric"}),
      errRate: r.clean+r.rework ? +(r.rework/(r.clean+r.rework)*100).toFixed(1) : 0
    }));
  }, [filtered, windowDates]);

  const distByStream = useMemo(()=>{
    const sums = new Map<Workstream,{clean:number, other:number}>();
    WORKSTREAMS.forEach(ws=>sums.set(ws,{clean:0,other:0}));
    filtered.forEach(t=>{
      const s = sums.get(t.workstream)!;
      if(t.status==="Clean") s.clean++; else s.other++;
    });
    return Array.from(sums.entries())
      .map(([name, v])=>({...v, name, total:v.clean+v.other}))
      .filter(d=>d.total>0);
  },[filtered]);

  const throughput = useMemo(()=> {
    return WORKSTREAMS.map(ws=>{
      const t = filtered.filter(f=>f.workstream===ws);
      const clean = t.filter(x=>x.status==="Clean").length;
      return {
        name: ws,
        done: t.length,
        clean,
        accuracy: t.length ? Math.round(clean/t.length*100) : 0,
      }
    }).sort((a,b)=>b.done-a.done);
  }, [filtered]);

  const tableRows = useMemo(()=> {
    const data = [...filtered];
    data.sort((a,b)=>{
      const av = a[sortBy];
      const bv = b[sortBy];
      let comp = 0;
      if (typeof av === "number" && typeof bv === "number") comp = av - bv;
      else comp = String(av).localeCompare(String(bv));
      return sortDir === "asc" ? comp : -comp;
    });
    return data;
  }, [filtered, sortBy, sortDir]);

  const totalChecksPassed = filtered.reduce((a,b)=>a+b.checksPassed,0);
  const totalChecks = filtered.reduce((a,b)=>a+b.checksTotal,0);
  const checkRate = totalChecks ? Math.round(totalChecksPassed/totalChecks*100) : 0;

  const gridLine = dark ? "#23242b" : "#e7e3db";
  const tickCol = dark ? "#848595" : "#7a7570";
  const palette = {
    clean: "#4a5e31",
    rework: "#ba5b3a",
    review: "#b79a38",
    donut: ["#2f3d21", "#556b3b", "#8b5d3a", "#b57d4b", "#6d6a7c"]
  };

  // task ops
  const addTask = (t: Omit<TaskRow,"id"|"integrity"|"createdAt">) => {
    const integrity = t.checksTotal>0 ? Math.round((t.checksPassed/t.checksTotal)*100) : 0;
    const row: TaskRow = {
      ...t,
      id: `T-${t.date}-${uid().slice(0,4)}`,
      integrity,
      createdAt: Date.now()
    };
    setTasks(prev => [row, ...prev]);
  };
  const removeTask = (id: string) => setTasks(prev => prev.filter(t=>t.id!==id));
  const toggleComplete = (id: string) => {
    setTasks(prev => prev.map(t => t.id===id
      ? { ...t, completed: !t.completed, completedAt: !t.completed ? Date.now() : undefined }
      : t));
  };
  const clearAll = () => {
    if (confirm("Delete all your tasks? This cannot be undone.")) setTasks([]);
  };

  // ---- Reminders side-effects ----
  useEffect(() => { setReminders(loadReminders(user.id)); }, [user.id]);
  useEffect(() => { saveReminders(user.id, reminders); }, [reminders, user.id]);

  // tick every 30s so deadlines/time-left stay live and reminders fire on time
  useEffect(() => {
    const i = setInterval(() => setTick(t => t+1), 30000);
    return () => clearInterval(i);
  }, []);

  // Reminder engine — runs on every tick and on task changes
  useEffect(() => {
    const now = Date.now();
    const due: TaskRow[] = [];
    const updated = tasks.map(t => {
      if (t.completed || !t.reminderEnabled || t.reminderSent || !t.deadline) return t;
      const dueTime = new Date(t.deadline).getTime();
      if (isNaN(dueTime)) return t;
      const fireAt = dueTime - (t.reminderMinutesBefore || 0)*60000;
      if (now >= fireAt) {
        due.push(t);
        return { ...t, reminderSent: true, reminderLastSentAt: now };
      }
      return t;
    });
    if (due.length) {
      setTasks(updated);
      const newLogs: ReminderLogEntry[] = due.map(t => ({
        id: uid(),
        taskId: t.id,
        taskTitle: t.title,
        email: t.reminderEmail || DEFAULT_REMINDER_EMAIL,
        firedAt: now,
        deadline: t.deadline,
        type: "auto"
      }));
      setReminders(prev => [...newLogs, ...prev].slice(0, 50));
      // fire mailto trigger for the first one (browser will open default mail client)
      triggerEmail(due[0], due[0].reminderEmail || DEFAULT_REMINDER_EMAIL);
      setToast({
        title: `Reminder sent · ${due.length} task${due.length>1?"s":""}`,
        body: `Email triggered to ${due[0].reminderEmail || DEFAULT_REMINDER_EMAIL}`,
        kind: "warn"
      });
    }
  }, [tick, tasks]);

  // auto-dismiss toast
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(()=>setToast(null), 5000);
    return ()=>clearTimeout(t);
  }, [toast]);

  const sendReminderNow = (taskId: string) => {
    const t = tasks.find(x=>x.id===taskId);
    if (!t) return;
    const email = t.reminderEmail || DEFAULT_REMINDER_EMAIL;
    triggerEmail(t, email);
    const log: ReminderLogEntry = {
      id: uid(), taskId: t.id, taskTitle: t.title,
      email, firedAt: Date.now(), deadline: t.deadline, type:"manual"
    };
    setReminders(prev => [log, ...prev].slice(0,50));
    setTasks(prev => prev.map(x => x.id===taskId ? { ...x, reminderLastSentAt: Date.now() } : x));
    setToast({ title:"Reminder dispatched", body:`Email opened for ${email}`, kind:"info" });
  };

  // metrics for completion
  const completionStats = useMemo(()=>{
    const total = filtered.length;
    const completed = filtered.filter(t=>t.completed).length;
    const overdue = filtered.filter(t=>!t.completed && t.deadline && new Date(t.deadline).getTime() < Date.now()).length;
    const dueSoon = filtered.filter(t=>!t.completed && t.deadline && (() => {
      const d = new Date(t.deadline).getTime();
      return d >= Date.now() && d - Date.now() < 1000*60*60*24;
    })()).length;
    const pending = total - completed;
    return { total, completed, overdue, dueSoon, pending,
      onTimeRate: total ? Math.round(completed/total*100) : 0 };
  }, [filtered, tick]);

  const pendingRemindersCount = tasks.filter(t=>!t.completed && t.reminderEnabled && !t.reminderSent && t.deadline).length;

  const isEmpty = tasks.length === 0;

  return (
    <>
      {/* Top bar */}
      <header className={cn(
        "w-full border-b sticky top-0 z-40 backdrop-blur-xl",
        dark ? "bg-[#14151aee] border-[#23242c]" : "bg-[#f6f2eaf6] border-[#e1dad0]"
      )}>
<<<<<<< HEAD
        <div className="max-w-[1300px] mx-auto px-5 md:px-10 pad-shell h-[70px] flex items-center justify-between gap-6">
=======
        <div className="max-w-[1300px] mx-auto px-5 md:px-10 h-[70px] flex items-center justify-between gap-6">
>>>>>>> 8c56284a1f930d4962543b8e9f6abaada9f050a4
          <Brand dark={dark}/>
          <div className="hidden lg:flex items-center gap-5 text-[13px] mono">
            <span className={dark ? "text-[#9a9ba8]" : "text-[#857f77]"}>PRIVATE</span>
            <span className="flex items-center gap-1.5">
              <span className="w-[7px] h-[7px] rounded-full bg-[#599a48]" />
              <span className={dark?"text-[#c8c8cf]":"text-[#3d3934]"}>{user.email}</span>
            </span>
          </div>

<<<<<<< HEAD
          <div className="flex items-center gap-2 gap-1.5 sm:gap-2">
            <button
              onClick={()=>setShowAdd(true)}
              className={cn(
                "h-9 rounded-full text-[12.5px] mono transition flex items-center justify-center",
                "px-2.5 sm:px-4",
                dark ? "bg-[#e9e6dd] text-[#1a1b20] hover:bg-white"
                     : "bg-[#1f1d19] text-[#f7f3ea] hover:bg-[#34302a]"
              )}
              title="Log a task"
            >
              <span className="sm:hidden text-[15px] leading-none">+</span>
              <span className="hidden sm:inline">+ log task</span>
            </button>
=======
          <div className="flex items-center gap-2">
            <button
              onClick={()=>setShowAdd(true)}
              className={cn(
                "h-9 px-4 rounded-full text-[12.5px] mono transition",
                dark ? "bg-[#e9e6dd] text-[#1a1b20] hover:bg-white"
                     : "bg-[#1f1d19] text-[#f7f3ea] hover:bg-[#34302a]"
              )}
            >+ log task</button>
>>>>>>> 8c56284a1f930d4962543b8e9f6abaada9f050a4
            <button
              onClick={()=>setShowReminderLog(true)}
              title="Reminders"
              className={cn(
                "relative h-9 w-9 rounded-full border flex items-center justify-center transition",
                dark ? "border-[#2a2b36] text-[#d4d4d9] hover:bg-[#1c1d23]"
                     : "border-[#ddd4c5] text-[#5a5247] hover:bg-[#efe9de]"
              )}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/>
                <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>
              </svg>
              {pendingRemindersCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[16px] h-[16px] px-[4px] rounded-full text-[9.5px] mono flex items-center justify-center"
                  style={{background:"#ba5b3a", color:"#fff"}}>
                  {pendingRemindersCount}
                </span>
              )}
            </button>
            <button
              onClick={()=>setDark(!dark)}
              className={cn(
                "h-9 px-3 rounded-full text-[12px] border mono transition",
                dark ? "border-[#2a2b36] text-[#b9b9c3] hover:bg-[#1c1d23]"
                     : "border-[#ddd4c5] text-[#5a5247] hover:bg-[#efe9de]"
              )}
            >{dark ? "☾" : "◐"}</button>
            <UserMenu user={user} dark={dark} onLogout={onLogout} onClearAll={clearAll} taskCount={tasks.length}/>
          </div>
        </div>
      </header>

      {/* Filters bar */}
      <div className={cn("border-b", dark ? "border-[#22242a]" : "border-[#e5ddd0]")}>
<<<<<<< HEAD
        <div className="max-w-[1300px] mx-auto px-5 md:px-10 pad-shell py-[16px] flex flex-wrap gap-[14px] items-center">
=======
        <div className="max-w-[1300px] mx-auto px-5 md:px-10 py-[16px] flex flex-wrap gap-[14px] items-center">
>>>>>>> 8c56284a1f930d4962543b8e9f6abaada9f050a4
          <div className={cn(
            "flex items-center rounded-full border p-[3px] text-[12.5px]",
            dark ? "border-[#2a2b33] bg-[#191a1f]" : "border-[#ddd2c0] bg-[#fbf8f2]"
          )}>
            {(["7","30","90","custom"] as const).map(r=>(
              <button key={r} onClick={()=>setRange(r)}
                className={cn(
                  "px-3 py-[5px] rounded-full transition mono",
                  range===r
                    ? dark ? "bg-[#23262e] text-[#f0efe9]" : "bg-[#1f1d19] text-[#f7f3ea]"
                    : dark ? "text-[#9a9aa6] hover:text-[#e6e6ec]" : "text-[#73685b] hover:text-[#2a2520]"
                )}
              >{r==="custom" ? "custom" : r+"d"}</button>
            ))}
          </div>

          {range==="custom" && (
            <div className="flex items-center gap-2 text-[12px] mono">
              <input type="date" value={customStart} onChange={e=>setCustomStart(e.target.value)}
                className={cn("px-2 py-1.5 rounded-lg border text-[12px] bg-transparent",
                  dark?"border-[#2d2f39] text-[#d6d6db]":"border-[#ddd2c0] text-[#332e28]")} />
              <span className={dark?"text-[#7d7d89]":"text-[#9a8f82]"}>→</span>
              <input type="date" value={customEnd} onChange={e=>setCustomEnd(e.target.value)}
                className={cn("px-2 py-1.5 rounded-lg border text-[12px] bg-transparent",
                  dark?"border-[#2d2f39] text-[#d6d6db]":"border-[#ddd2c0] text-[#332e28]")} />
            </div>
          )}

          <select value={workstream} onChange={e=>setWorkstream(e.target.value as any)}
            className={selectCls(dark)}>
            <option>All</option>
            {WORKSTREAMS.map(ws=> <option key={ws}>{ws}</option>)}
          </select>

          <select value={statusFilter} onChange={e=>setStatusFilter(e.target.value as any)}
            className={selectCls(dark)}>
            <option value="All">All status</option>
            {STATUSES.map(s=> <option key={s}>{s}</option>)}
          </select>

          <select value={priorityFilter} onChange={e=>setPriorityFilter(e.target.value as any)}
            className={selectCls(dark)}>
            <option value="All">All priority</option>
            {PRIORITIES.map(p=> <option key={p}>{p}</option>)}
          </select>

          <select value={completionFilter} onChange={e=>setCompletionFilter(e.target.value as any)}
            className={selectCls(dark)}>
            <option value="All">All deadlines</option>
            <option value="Completed">Completed</option>
            <option value="Pending">Pending</option>
            <option value="Overdue">Overdue</option>
            <option value="DueSoon">Due in 24h</option>
          </select>

          <div className="flex-1 min-w-[170px] flex justify-end">
            <input
              placeholder="Search task, owner, id…"
              value={search} onChange={e=>setSearch(e.target.value)}
              className={cn(
                "w-full max-w-[300px] px-4 py-[7px] rounded-full border text-[13px] bg-transparent outline-none transition",
                dark ? "border-[#2b2c36] placeholder-[#757683] text-[#dfdfe3] focus:border-[#4a586d]"
                     : "border-[#ddd3c2] placeholder-[#a39789] text-[#302b26] focus:border-[#b7a78d]"
              )}
            />
          </div>
        </div>
      </div>

<<<<<<< HEAD
      <main className="max-w-[1300px] mx-auto px-5 md:px-10 pad-shell py-8 md:py-12">
        {/* Headline */}
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="fraunces fluid-h1" style={{fontWeight: 300}}>
=======
      <main className="max-w-[1300px] mx-auto px-5 md:px-10 py-8 md:py-12">
        {/* Headline */}
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="fraunces text-[34px] md:text-[41px] leading-[1.05]" style={{fontWeight: 300}}>
>>>>>>> 8c56284a1f930d4962543b8e9f6abaada9f050a4
              {isEmpty ? <>Hello, <em style={{fontStyle:"italic"}}>{user.name.split(" ")[0]}</em></> :
                <>Operations without <em style={{fontStyle:"italic"}}>mistakes</em></>}
            </div>
            <p className={cn("mt-2 text-[14.5px] max-w-[640px]", dark ? "text-[#9e9ea9]" : "text-[#6f6660]")}>
              {isEmpty
                ? "Your ledger is empty. Log your first task to start tracking clean handoffs, cycle time and integrity."
                : <>Tracking integrity across <b>{kpi.total.toLocaleString()}</b> of your tasks in {workstream==="All" ? "all workstreams" : workstream}, {new Date(windowDates.start).toLocaleDateString("en-US",{month:"short", day:"numeric"})} — {new Date(windowDates.end).toLocaleDateString("en-US",{month:"short", day:"numeric"})}.</>}
            </p>
          </div>
          <div className={cn("text-[11.5px] mono", dark ? "text-[#94949f]" : "text-[#857a6c]")}>
            account · {user.email}
          </div>
        </div>

        {isEmpty ? (
          <EmptyState dark={dark} onAdd={()=>setShowAdd(true)}/>
        ) : (
          <>
            {/* KPI */}
            <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 md:gap-6 mb-6">
              <KpiCard dark={dark} label="On-time completion"
                value={`${completionStats.onTimeRate}%`}
                sub={`${completionStats.completed} completed · ${completionStats.pending} pending`}
                delta={pct(completionStats.onTimeRate, kpiPrev.accuracy)}
                tone={completionStats.onTimeRate >= 80 ? "green" : completionStats.onTimeRate >= 50 ? "amber" : "red"}
                spark={velocityDaily.slice(-14).map(d=>d.clean)}/>
              <KpiCard dark={dark} label="Overdue tasks"
                value={completionStats.overdue.toString()}
                sub={`${completionStats.dueSoon} due in next 24h`}
                delta={pct(0, completionStats.overdue)}
                tone={completionStats.overdue === 0 ? "green" : completionStats.overdue <= 2 ? "amber" : "red"}
                spark={velocityDaily.slice(-14).map(d=>d.error||0)} invertSpark/>
              <KpiCard dark={dark} label="First-try rate" value={`${kpi.accuracy}%`}
                sub={`${kpi.clean} / ${kpi.total} tasks`}
                delta={pct(kpi.accuracy, kpiPrev.accuracy)} tone="neutral"
                spark={velocityDaily.slice(-14).map(d=>d.errRate)} invertSpark/>
              <KpiCard dark={dark} label="Avg cycle time" value={`${kpi.avgCycle}m`}
                sub={`check rate ${checkRate}%`}
                delta={pct(kpiPrev.avgCycle, kpi.avgCycle)}
                tone={kpi.avgCycle < 48 ? "green" : "amber"}
                spark={velocityDaily.slice(-14).map(d=>d.clean+d.rework||0)}/>
            </section>

            {/* Deadlines / pending strip */}
            <DeadlineStrip dark={dark} tasks={filtered} onComplete={toggleComplete}
              onSendReminder={sendReminderNow} onOpenLog={()=>setShowReminderLog(true)} tick={tick}/>

            {/* Charts row 1 */}
            <section className="grid grid-cols-12 gap-5 md:gap-6 mb-6">
              <div className={cardCls(dark, "col-span-12 xl:col-span-8")}>
                <div className="flex flex-wrap items-start justify-between gap-3 mb-5">
                  <div>
                    <h3 className="fraunces text-[22px] md:text-[24px]" style={{fontWeight:400}}>Completion velocity</h3>
                    <div className={cn("text-[12.7px]", dark?"text-[#9696a2]":"text-[#766d62]")}>Clean handoffs by day, with rework overlay</div>
                  </div>
                  <div className="flex items-center gap-4 text-[11.5px] mono">
                    <LegendDot color={palette.clean} label="clean" />
                    <LegendDot color={palette.rework} label="rework" />
                    <LegendDot color={palette.review} label="review" />
                  </div>
                </div>
                <div className="h-[308px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={velocityDaily} margin={{ top: 10, right: 8, left: -20, bottom: 0 }}>
                      <defs>
                        <linearGradient id="cleanGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor={palette.clean} stopOpacity={dark?0.45:0.31}/>
                          <stop offset="100%" stopColor={palette.clean} stopOpacity={0}/>
                        </linearGradient>
                        <linearGradient id="reworkGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor={palette.rework} stopOpacity={0.4}/>
                          <stop offset="100%" stopColor={palette.rework} stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke={gridLine} vertical={false}/>
                      <XAxis dataKey="dateShort" tick={{ fill: tickCol, fontSize: 11, fontFamily: "JetBrains Mono" }} tickLine={false} axisLine={false}/>
                      <YAxis tick={{ fill: tickCol, fontSize: 11, fontFamily: "JetBrains Mono" }} tickLine={false} axisLine={false} allowDecimals={false}/>
                      <Tooltip content={<CustomTooltip dark={dark} />} />
                      <Area type="monotone" dataKey="review" stackId="1" stroke={palette.review} strokeWidth={1.5} fill="none" />
                      <Area type="monotone" dataKey="rework" stackId="1" stroke={palette.rework} strokeWidth={1.6} fill="url(#reworkGrad)" />
                      <Area type="monotone" dataKey="clean" stackId="1" stroke={palette.clean} strokeWidth={1.9} fill="url(#cleanGrad)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className={cardCls(dark, "col-span-12 xl:col-span-4")}>
                <h3 className="fraunces text-[22px] mb-1" style={{fontWeight:400}}>Workstream integrity</h3>
                <div className={cn("text-[12.7px] mb-4", dark?"text-[#9696a2]":"text-[#766d62]")}>Clean vs rework split</div>
                {distByStream.length === 0 ? (
                  <ChartEmpty dark={dark} h={210} label="No clean tasks in this window yet"/>
                ) : (
                  <>
                    <div className="h-[210px]">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie data={distByStream} dataKey="clean" nameKey="name"
                            innerRadius={62} outerRadius={86} paddingAngle={2.8}
                            stroke={dark ? "#16181d" : "#fffdf9"} strokeWidth={3}>
                            {distByStream.map((_e, i) => (
                              <Cell key={i} fill={palette.donut[i % palette.donut.length]} />
                            ))}
                          </Pie>
                          <Tooltip content={<CustomTooltip dark={dark} />} />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                    <div className="grid grid-cols-2 gap-y-2 gap-x-4 text-[12px] mt-2">
                      {distByStream.map((d,i)=>(
                        <div key={d.name} className="flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full" style={{background: palette.donut[i%palette.donut.length]}} />
                          <span className={dark?"text-[#c9c9cf]":"text-[#3d3731]"}>{d.name}</span>
                          <span className={cn("ml-auto mono text-[11.5px]", dark?"text-[#9d9da8]":"text-[#73695d]")}>
                            {Math.round(d.clean/d.total*100)}%
                          </span>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </div>
            </section>

            {/* Charts row 2 */}
            <section className="grid grid-cols-12 gap-5 md:gap-6 mb-10">
              <div className={cardCls(dark, "col-span-12 lg:col-span-7")}>
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="fraunces text-[22px]" style={{fontWeight:400}}>Throughput by category</h3>
                    <div className={cn("text-[12.7px]", dark?"text-[#9696a2]":"text-[#766d62]")}>Total volume vs clean completions</div>
                  </div>
                </div>
                {throughput.every(t=>t.done===0) ? (
                  <ChartEmpty dark={dark} h={270} label="Log tasks to populate categories"/>
                ) : (
                  <div className="h-[270px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={throughput} layout="vertical" margin={{ top: 5, right: 24, left: 12, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke={gridLine} horizontal={false} />
                        <XAxis type="number" tick={{ fill: tickCol, fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false}/>
                        <YAxis dataKey="name" type="category" width={96}
                          tick={{ fill: tickCol, fontSize: 12 }} axisLine={false} tickLine={false}/>
                        <Tooltip content={<CustomTooltip dark={dark} />} cursor={{ fill: dark ? "rgba(255,255,255,0.03)" : "rgba(0,0,0,0.024)"}}/>
                        <Bar dataKey="done" radius={[0,8,8,0]} fill={dark ? "#3a4035" : "#d7e3c5"} barSize={20}/>
                        <Bar dataKey="clean" radius={[0,8,8,0]} fill={palette.clean} barSize={20}/>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </div>

              <div className={cardCls(dark, "col-span-12 lg:col-span-5")}>
                <h3 className="fraunces text-[22px] mb-1" style={{fontWeight:400}}>Daily error surface</h3>
                <div className={cn("text-[12.7px] mb-4", dark?"text-[#9696a2]":"text-[#766d62]")}>Rework % over time</div>
                <div className="h-[244px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={velocityDaily} margin={{ top: 8, right: 10, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke={gridLine} vertical={false}/>
                      <XAxis dataKey="dateShort" tick={{ fill: tickCol, fontSize: 10, fontFamily:"JetBrains Mono"}} tickLine={false} axisLine={false} interval={Math.max(1, Math.ceil(velocityDaily.length/7))}/>
                      <YAxis tick={{ fill: tickCol, fontSize: 11 }} tickLine={false} axisLine={false} unit="%"/>
                      <Tooltip content={<CustomTooltip dark={dark} />} />
                      <Line type="monotone" dataKey="errRate" stroke={palette.rework} strokeWidth={2.3} dot={false} activeDot={{ r:4 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
                <div className="flex items-center gap-5 text-[11.5px] mono mt-3">
                  <span className={dark?"text-[#a6a6b2]":"text-[#6f655a]"}>
                    7-day avg: <b className={dark?"text-[#e9e9ef]":"text-[#2c2a27]"}>{velocityDaily.length ? (velocityDaily.slice(-7).reduce((a,b)=>a+b.errRate,0)/Math.min(7,velocityDaily.length)).toFixed(1) : "0"}%</b>
                  </span>
                  <span className={dark?"text-[#7d7d8b]":"text-[#9c9081]"}>target &lt; 9.5%</span>
                </div>
              </div>
            </section>

            {/* Table */}
            <section className={cn("rounded-[26px] border", dark ? "border-[#25262d] bg-[#17181d]/90" : "border-[#e4dacc] bg-[#fffdf8]")}>
              <div className="p-5 md:p-7 pb-3 flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h3 className="fraunces text-[22px] md:text-[24px]" style={{fontWeight:400}}>Integrity ledger</h3>
                  <div className={cn("text-[12.7px]", dark?"text-[#9696a2]":"text-[#716760]")}>
                    {tableRows.length} of your tasks shown — private to {user.email}
                  </div>
                </div>
                <div className={cn("text-[11px] mono px-3 py-[5px] rounded-full", dark?"bg-[#1c1d23] text-[#9d9da8]":"bg-[#f1ebe0] text-[#6d6152]")}>
                  check pass {checkRate}%
                </div>
              </div>

              <div className="overflow-x-auto px-1 pb-2">
                <table className="w-full min-w-[1200px] text-[13px]">
                  <thead>
                    <tr className={cn("border-y", dark?"border-[#262730] text-[#8e8f9a]":"border-[#e9dfcf] text-[#817469]")}>
                      <th className="px-3 md:px-5 py-[11px]">
                        <span className="mono text-[11.5px] tracking-wide">Done</span>
                      </th>
                      {[
                        { key:"title", label:"Title" },
                        { key:"owner", label:"Owner" },
                        { key:"workstream", label:"Stream" },
                        { key:"priority", label:"Pri" },
                        { key:"status", label:"Status" },
                        { key:"completed", label:"Completion" },
                        { key:"deadline", label:"Deadline" },
                        { key:"cycleMin", label:"Cycle" },
                        { key:"integrity", label:"Integrity" },
                      ].map(col=>(
                        <th key={col.key} className="text-left font-medium px-3 md:px-5 py-[11px] cursor-pointer select-none"
                          onClick={()=>{
                            if(sortBy===col.key as any){ setSortDir(sortDir==="asc"?"desc":"asc") }
                            else { setSortBy(col.key as any); setSortDir("desc") }
                          }}>
                          <span className="mono text-[11.5px] tracking-wide flex items-center gap-1">
                            {col.label}
                            {sortBy===col.key && <span className={dark?"text-[#c8c8d2]":"text-[#403832]"}>{sortDir==="asc"?"↑":"↓"}</span>}
                          </span>
                        </th>
                      ))}
                      <th className="px-3 md:px-5 py-[11px]">
                        <span className="mono text-[11.5px] tracking-wide">Actions</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {tableRows.map((r)=>{
                      const dState = getDeadlineState(r);
                      return (
                      <tr key={r.id}
                        className={cn("transition-colors group border-b",
                          dark ? "hover:bg-[#1b1c22] border-[#1f2028]" : "hover:bg-[#f7f2e8] border-[#f0e7d6]",
                          r.completed && (dark?"opacity-60":"opacity-65"))}>
                        <td className="px-3 md:px-5 py-[12px]">
                          <button onClick={()=>toggleComplete(r.id)}
                            title={r.completed ? "Mark as pending" : "Mark as completed"}
                            className={cn("w-[20px] h-[20px] rounded-md border flex items-center justify-center transition",
                              r.completed
                                ? "border-[#5b8450] bg-[#5b8450]"
                                : dark ? "border-[#3a3b46] hover:border-[#7e7f8c]" : "border-[#c8bca8] hover:border-[#7a6f5d]"
                            )}>
                            {r.completed && <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>}
                          </button>
                        </td>
                        <td className="px-3 md:px-5 py-[12px]">
                          <div className={cn("flex flex-col", r.completed && "line-through")}>
                            <span className={dark?"text-[#e6e3dd]":"text-[#312c26]"}>{r.title}</span>
                            <span className={cn("mono text-[10.5px]", dark?"text-[#7c7d8a]":"text-[#9c9081]")}>{r.id}</span>
                          </div>
                        </td>
                        <td className="px-3 md:px-5 py-[12px]" style={{ color: dark?"#c4c4cc":"#4b4237"}}>{r.owner}</td>
                        <td className="px-3 md:px-5 py-[12px] text-[12px]" style={{ color: dark?"#a8a8b3":"#695d51"}}>{r.workstream}</td>
                        <td className="px-3 md:px-5 py-[12px]">
                          <span className={cn(
                            "mono text-[10.5px] px-2 py-[3px] rounded-full border",
                            r.priority==="P0" ? (dark ? "border-[#a84b3a] text-[#f06b54] bg-[#3a1a15]" : "border-[#e7b7ac] text-[#b23d25] bg-[#fff1ee]") :
                            r.priority==="P1" ? (dark ? "border-[#7a5f2a] text-[#e2bb5a] bg-[#2a2010]" : "border-[#e1c985] text-[#856012] bg-[#fff6dc]") :
                            dark ? "border-[#2f313a] text-[#b3b3bc] bg-[#1a1b20]" : "border-[#ddd1c1] text-[#6b5f52] bg-[#f7f2e8]"
                          )}>{r.priority}</span>
                        </td>
                        <td className="px-3 md:px-5 py-[12px]"><StatusBadge s={r.status} dark={dark}/></td>
                        <td className="px-3 md:px-5 py-[12px]"><CompletionBadge state={dState} dark={dark}/></td>
                        <td className="px-3 md:px-5 py-[12px]">
                          <div className="flex flex-col">
                            <span className={cn("text-[12px]", dark?"text-[#d0d0d8]":"text-[#3d3731]")}>{formatDeadline(r.deadline)}</span>
                            <span className={cn("mono text-[10.5px]",
                              dState==="Overdue" ? "text-[#b94f3b]" :
                              dState==="Due soon" ? "text-[#b8922d]" :
                              dState==="Completed" ? "text-[#5b8450]" :
                              dark?"text-[#7c7d8a]":"text-[#9c9081]"
                            )}>
                              {r.completed ? "delivered" : dState==="Overdue" ? `late by ${formatTimeLeft(r.deadline, false).replace("-","")}` : `${formatTimeLeft(r.deadline, false)} left`}
                            </span>
                          </div>
                        </td>
                        <td className="px-3 md:px-5 py-[12px] mono text-[12px]">{r.cycleMin}m</td>
                        <td className="px-3 md:px-5 py-[12px]">
                          <div className="flex items-center gap-3">
                            <div className="w-[60px] h-[5px] rounded-full overflow-hidden" style={{ background: dark ? "#23242b" : "#e7ddd0" }}>
                              <div className="h-full rounded-full" style={{
                                width: `${r.integrity}%`,
                                background: r.integrity >= 90 ? "#5b8450" : r.integrity >= 70 ? "#b79a38" : "#b8563a"
                              }}/>
                            </div>
                            <span className="mono text-[11.5px]" style={{ color: dark?"#b8b8c2":"#5a5146"}}>{r.integrity}%</span>
                          </div>
                        </td>
                        <td className="px-3 md:px-5 py-[12px]">
                          <div className="flex items-center gap-1">
                            {!r.completed && r.deadline && (
                              <button onClick={()=>sendReminderNow(r.id)}
                                title={`Send reminder to ${r.reminderEmail || DEFAULT_REMINDER_EMAIL}`}
                                className={cn("text-[11px] mono px-2 py-1 rounded-full transition flex items-center gap-1",
                                  dark ? "text-[#b8922d] hover:bg-[#1f1a10]" : "text-[#8a6b15] hover:bg-[#fff6dc]"
                                )}>
                                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                  <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/>
                                  <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>
                                </svg>
                                remind
                              </button>
                            )}
                            <button onClick={()=>removeTask(r.id)}
                              className={cn("opacity-0 group-hover:opacity-100 transition text-[11px] mono px-2 py-1 rounded-full",
                                dark ? "text-[#b94f3b] hover:bg-[#2a1414]" : "text-[#b23d25] hover:bg-[#fff1ec]"
                              )}>delete</button>
                          </div>
                        </td>
                      </tr>
                      );
                    })}
                    {tableRows.length===0 && (
                      <tr><td colSpan={11} className="text-center py-12 text-[13px]" style={{color: dark?"#8b8b96":"#887b6d"}}>
                        No tasks matched those filters. Try widening the date range.
                      </td></tr>
                    )}
                  </tbody>
                </table>
              </div>

              <div className={cn("px-5 md:px-7 py-4 border-t text-[11.5px] mono flex flex-wrap items-center justify-between gap-2",
                  dark?"border-[#252631] text-[#83848f]":"border-[#e7ddd0] text-[#837668]"
              )}>
                <span>{tableRows.length} of {filtered.length} filtered • {tasks.length} total tasks for this account</span>
                <span>clean rate {kpi.accuracy}%</span>
              </div>
            </section>
          </>
        )}

        {/* footer */}
        <div className={cn("mt-12 pt-6 border-t flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-[12.3px]",
          dark ? "border-[#25262d] text-[#8a8a96]" : "border-[#e1d6c5] text-[#837668]"
        )}>
          <div>
<<<<<<< HEAD
            <span className="fraunces text-[17px] mr-2" style={{fontWeight:400}}>{SITE_NAME}</span>
            {SITE_TAGLINE} — isolated, local task ledger for {user.name}.
=======
            <span className="fraunces text-[17px] mr-2" style={{fontWeight:400}}>Clarity</span>
            isolated, local task ledger for {user.name}.
>>>>>>> 8c56284a1f930d4962543b8e9f6abaada9f050a4
          </div>
          <div className="mono text-[11px]">data scoped to account · never shared</div>
        </div>
      </main>

      {showAdd && (
        <AddTaskModal dark={dark} defaultOwner={user.name}
          onClose={()=>setShowAdd(false)}
          onSubmit={(t)=>{ addTask(t); setShowAdd(false); }}/>
      )}
      {showReminderLog && (
        <ReminderLogModal dark={dark} reminders={reminders} tasks={tasks}
          onClose={()=>setShowReminderLog(false)}
          onResend={(taskId)=>sendReminderNow(taskId)}
          onClear={()=>{ setReminders([]); }}/>
      )}
      {toast && <ToastBanner dark={dark} title={toast.title} body={toast.body} kind={toast.kind}/>}
    </>
  );
}

/* ---- DeadlineStrip ---- */
function DeadlineStrip({dark, tasks, onComplete, onSendReminder, onOpenLog, tick}:{
  dark:boolean, tasks:TaskRow[],
  onComplete:(id:string)=>void, onSendReminder:(id:string)=>void, onOpenLog:()=>void, tick:number
}){
  // upcoming: not completed, has deadline, sorted by deadline asc, show next 5
  const upcoming = useMemo(()=> {
    void tick;
    return tasks
      .filter(t=>!t.completed && t.deadline)
      .sort((a,b)=> new Date(a.deadline).getTime() - new Date(b.deadline).getTime())
      .slice(0,5);
  }, [tasks, tick]);

  if (upcoming.length === 0) return null;

  return (
    <section className={cn("rounded-[26px] border p-5 md:p-7 mb-10 anim-in",
      dark ? "border-[#25262d] bg-[#17181d]/85" : "border-[#e4dacc] bg-[#fffdf8]")}>
      <div className="flex flex-wrap items-start justify-between gap-3 mb-5">
        <div>
          <h3 className="fraunces text-[22px] md:text-[24px]" style={{fontWeight:400}}>Upcoming deadlines</h3>
          <div className={cn("text-[12.7px]", dark?"text-[#9696a2]":"text-[#766d62]")}>
            Pending tasks sorted by client SLA. Reminders fire automatically.
          </div>
        </div>
        <button onClick={onOpenLog}
          className={cn("text-[11.5px] mono px-3 py-[6px] rounded-full border transition",
            dark ? "border-[#2a2b36] text-[#b9b9c3] hover:bg-[#1c1d23]" : "border-[#ddd4c5] text-[#5a5247] hover:bg-[#efe9de]"
          )}>view reminder log →</button>
      </div>
      <div className="space-y-2">
        {upcoming.map(t => {
          const state = getDeadlineState(t);
          const tone =
            state==="Overdue" ? { bg: dark?"#2a1414":"#fff1ec", fg:"#b94f3b", br: dark?"#5a2a2a":"#f2c1a7" } :
            state==="Due soon" ? { bg: dark?"#231f10":"#fff7da", fg:"#b8922d", br: dark?"#4a3d17":"#ebd48b" } :
            { bg: dark?"#15181d":"#fbf6ec", fg: dark?"#a4a4ae":"#73695d", br: dark?"#262730":"#e9dfcf" };
          return (
            <div key={t.id} className="flex flex-wrap items-center gap-3 p-3 md:p-4 rounded-2xl border transition"
              style={{ background: tone.bg, borderColor: tone.br }}>
              <button onClick={()=>onComplete(t.id)}
                className={cn("w-[22px] h-[22px] rounded-md border flex-shrink-0 flex items-center justify-center transition",
                  dark ? "border-[#3a3b46] hover:border-[#7e7f8c]" : "border-[#c8bca8] hover:border-[#7a6f5d]"
                )} title="Mark completed"/>
              <div className="flex-1 min-w-[180px]">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[14px]" style={{fontWeight:500, color: dark?"#e6e3dd":"#312c26"}}>{t.title}</span>
                  <CompletionBadge state={state} dark={dark}/>
                </div>
                <div className={cn("text-[11.5px] mono mt-0.5", dark?"text-[#8d8d99]":"text-[#82776c]")}>
                  {t.owner} · {t.workstream} · {t.priority}
                </div>
              </div>
              <div className="text-right min-w-[140px]">
                <div className="text-[12.5px]" style={{color: dark?"#d0d0d8":"#3d3731]"}}>{formatDeadline(t.deadline)}</div>
                <div className="mono text-[11px]" style={{color: tone.fg}}>
                  {state==="Overdue" ? `overdue by ${formatTimeLeft(t.deadline, false).replace("-","")}` : `${formatTimeLeft(t.deadline, false)} left`}
                </div>
              </div>
              <button onClick={()=>onSendReminder(t.id)}
                title={`Email ${t.reminderEmail || DEFAULT_REMINDER_EMAIL}`}
                className={cn("text-[11.5px] mono px-3 py-[6px] rounded-full transition flex items-center gap-1.5",
                  dark ? "bg-[#23242a] text-[#d4d4d9] hover:bg-[#2d2f39]" : "bg-[#1f1d19] text-[#f7f3ea] hover:bg-[#34302a]"
                )}>
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>
                </svg>
                send reminder
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
}

/* ---- Completion badge ---- */
function CompletionBadge({state, dark}:{state:DeadlineState, dark:boolean}){
  const map: Record<DeadlineState, {bg:string,fg:string,br:string,label:string}> = {
    "Completed":{ bg: dark?"#152117":"#eef6e4", fg: dark?"#8dc56f":"#3b6d2a", br: dark?"#274027":"#c3dfa8", label:"completed"},
    "Overdue":  { bg: dark?"#301616":"#ffeaea", fg: dark?"#e56b5f":"#b62e2e", br: dark?"#5a2a2a":"#f2b9b9", label:"overdue"},
    "Due soon": { bg: dark?"#231f10":"#fff7da", fg: dark?"#dcba4a":"#8a6b15", br: dark?"#4a3d17":"#ebd48b", label:"due soon"},
    "Pending":  { bg: dark?"#1e1e24":"#f1ece4", fg: dark?"#c8c8d4":"#5d5144", br: dark?"#393941":"#d9cec0", label:"pending"},
  };
  const s = map[state];
  return <span className="mono text-[10.5px] px-[9px] py-[3.5px] rounded-full border"
    style={{background:s.bg, color:s.fg, borderColor:s.br}}>{s.label}</span>;
}

/* ---- Reminder log modal ---- */
function ReminderLogModal({dark, reminders, tasks, onClose, onResend, onClear}:{
  dark:boolean, reminders:ReminderLogEntry[], tasks:TaskRow[],
  onClose:()=>void, onResend:(taskId:string)=>void, onClear:()=>void
}){
  return (
    <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center p-0 md:p-6">
      <div className="absolute inset-0 bg-black/45 backdrop-blur-sm" onClick={onClose}/>
      <div className={cn("relative w-full md:max-w-[640px] rounded-t-[26px] md:rounded-[26px] border p-6 md:p-8 anim-in max-h-[85vh] overflow-y-auto",
        dark ? "border-[#262730] bg-[#17181d]" : "border-[#e4dacc] bg-[#fffdf8]"
      )}>
        <div className="flex justify-between items-start mb-5">
          <div>
            <h3 className="fraunces text-[26px]" style={{fontWeight:400}}>Reminder log</h3>
            <div className={cn("text-[12.5px]", dark?"text-[#9696a2]":"text-[#766d62]")}>
              Every reminder triggered from your account, newest first.
            </div>
          </div>
          <button onClick={onClose}
            className={cn("text-[11px] mono px-2 py-1 rounded-full border",
              dark?"border-[#2b2c36] text-[#9a9aa6]":"border-[#ddd3c2] text-[#73685b]")}>esc</button>
        </div>

        {reminders.length === 0 ? (
          <div className={cn("p-8 rounded-2xl border border-dashed text-center text-[13px]",
            dark?"border-[#2c2d36] text-[#9696a2]":"border-[#e2d6c3] text-[#857a6c]"
          )}>
            No reminders yet. They'll appear here when fired automatically or sent manually.
          </div>
        ) : (
          <>
            <div className="space-y-2">
              {reminders.map(r => {
                const t = tasks.find(x=>x.id===r.taskId);
                const stillPending = t && !t.completed;
                return (
                  <div key={r.id} className={cn("p-3 rounded-xl border flex items-center gap-3",
                    dark ? "border-[#262730] bg-[#15161b]" : "border-[#e9dfcf] bg-[#fbf6ec]")}>
                    <div className={cn("w-[8px] h-[8px] rounded-full")} style={{
                      background: r.type==="auto" ? "#b8922d" : "#5b8450"
                    }}/>
                    <div className="flex-1 min-w-0">
                      <div className="text-[13px] truncate" style={{fontWeight:500, color: dark?"#e6e3dd":"#312c26"}}>
                        {r.taskTitle}
                      </div>
                      <div className={cn("text-[11px] mono", dark?"text-[#8d8d99]":"text-[#82776c]")}>
                        {r.type} · to {r.email} · {new Date(r.firedAt).toLocaleString("en-US",{month:"short",day:"numeric",hour:"2-digit",minute:"2-digit"})}
                      </div>
                    </div>
                    {stillPending && t && (
                      <button onClick={()=>onResend(t.id)}
                        className={cn("text-[11px] mono px-3 py-1.5 rounded-full transition",
                          dark?"bg-[#23242a] text-[#d4d4d9] hover:bg-[#2d2f39]":"bg-[#1f1d19] text-[#f7f3ea] hover:bg-[#34302a]"
                        )}>resend</button>
                    )}
                    {t?.completed && (
                      <span className="mono text-[10.5px] px-2 py-1 rounded-full"
                        style={{background: dark?"#152117":"#eef6e4", color: dark?"#8dc56f":"#3b6d2a"}}>
                        completed ✓
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
            <button onClick={onClear}
              className={cn("mt-5 w-full h-[40px] rounded-full text-[12.5px] mono border transition",
                dark?"border-[#2a2b36] text-[#b94f3b] hover:bg-[#2a1414]":"border-[#ddd4c5] text-[#b23d25] hover:bg-[#fff1ec]"
              )}>Clear log</button>
          </>
        )}
      </div>
    </div>
  );
}

/* ---- Toast ---- */
function ToastBanner({dark, title, body, kind}:{
  dark:boolean, title:string, body:string, kind?:"info"|"warn"
}){
  return (
    <div className="fixed bottom-6 right-6 z-[60] anim-in">
      <div className={cn("min-w-[260px] max-w-[340px] rounded-2xl border p-4 shadow-xl",
        dark ? "bg-[#17181d] border-[#262730]" : "bg-[#fffdf8] border-[#e4dacc]"
      )}>
        <div className="flex items-start gap-3">
          <div className="w-[8px] h-[8px] rounded-full mt-1.5"
            style={{background: kind==="warn" ? "#b8922d" : "#5b8450"}}/>
          <div className="flex-1">
            <div className="text-[13px]" style={{fontWeight:500}}>{title}</div>
            <div className={cn("text-[12px] mono mt-0.5", dark?"text-[#9696a2]":"text-[#766d62]")}>{body}</div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* =============================================================
   SMALL COMPONENTS
============================================================= */
function Brand({dark}:{dark:boolean}){
  return (
    <div className="flex items-center gap-4">
      <div className="h-9 w-9 rounded-[12px] flex items-center justify-center"
        style={{ background: dark ? "#1d2717" : "#e6eddb", border: "1px solid "+(dark?"#2d3c21":"#cad8b6") }}>
        <span className="fraunces text-[18px] font-[500] italic"
<<<<<<< HEAD
          style={{ color: dark ? "#b8d594" : "#31481f" }}>T</span>
      </div>
      <div className="min-w-0">
        <div className="fraunces text-[19px] sm:text-[20px] leading-[24px] truncate" style={{ fontWeight: 500 }}>{SITE_NAME}</div>
        <div className={cn("text-[10px] sm:text-[11px] -mt-0.5 truncate hidden min-[480px]:block", dark ? "text-[#8d8d96]" : "text-[#847b71]")}>
          {SITE_TAGLINE}
=======
          style={{ color: dark ? "#b8d594" : "#31481f" }}>C</span>
      </div>
      <div>
        <div className="fraunces text-[20px] leading-[26px]" style={{ fontWeight: 500 }}>Clarity</div>
        <div className={cn("text-[11px] -mt-0.5", dark ? "text-[#8d8d96]" : "text-[#847b71]")}>
          Task Integrity Console
>>>>>>> 8c56284a1f930d4962543b8e9f6abaada9f050a4
        </div>
      </div>
    </div>
  );
}

function UserMenu({user, dark, onLogout, onClearAll, taskCount}:{
  user:User, dark:boolean, onLogout:()=>void, onClearAll:()=>void, taskCount:number
}) {
  const [open, setOpen] = useState(false);
  const initials = user.name.split(" ").map(p=>p[0]).slice(0,2).join("").toUpperCase();
  return (
    <div className="relative">
      <button onClick={()=>setOpen(!open)}
        className="w-9 h-9 rounded-full flex items-center justify-center text-[11px] mono"
        style={{ background: dark ? "#23242a" : "#e7dfd1", color: dark?"#d4d4d9":"#4e463b" }}>
        {initials}
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={()=>setOpen(false)}/>
          <div className={cn("absolute right-0 top-[44px] z-50 w-[240px] rounded-2xl border p-2 shadow-xl",
            dark ? "bg-[#17181d] border-[#262730]" : "bg-[#fffdf8] border-[#e4dacc]"
          )}>
            <div className="px-3 py-2.5">
              <div className="text-[13px]" style={{fontWeight:500}}>{user.name}</div>
              <div className={cn("text-[11.5px] mono", dark?"text-[#8d8d99]":"text-[#84766a]")}>{user.email}</div>
              <div className={cn("text-[10.5px] mono mt-1", dark?"text-[#6c6d78]":"text-[#9c9081]")}>{taskCount} tasks in your ledger</div>
            </div>
            <div className={cn("h-px my-1", dark?"bg-[#262730]":"bg-[#ebe2d2]")}/>
            <button onClick={()=>{setOpen(false); onClearAll();}}
              className={cn("w-full text-left px-3 py-2 rounded-lg text-[12.5px] transition",
                dark?"text-[#b94f3b] hover:bg-[#1f1213]":"text-[#b23d25] hover:bg-[#fff1ec]"
              )}>Clear all my tasks</button>
            <button onClick={()=>{setOpen(false); onLogout();}}
              className={cn("w-full text-left px-3 py-2 rounded-lg text-[12.5px] transition",
                dark?"hover:bg-[#1c1d23] text-[#d4d4d9]":"hover:bg-[#efe9de] text-[#3a3128]"
              )}>Log out →</button>
          </div>
        </>
      )}
    </div>
  );
}

function EmptyState({dark, onAdd}:{dark:boolean, onAdd:()=>void}) {
  return (
    <section className={cn("rounded-[26px] border p-10 md:p-16 text-center anim-in",
      dark ? "border-[#262730] bg-[#17181d]" : "border-[#e4dacc] bg-[#fffdf8]")}>
      <div className="inline-flex items-center justify-center w-14 h-14 rounded-full mb-5"
        style={{ background: dark?"#1d2717":"#e6eddb" }}>
        <span className="fraunces text-[26px] italic" style={{color: dark?"#b8d594":"#31481f"}}>+</span>
      </div>
<<<<<<< HEAD
      <h2 className="fraunces fluid-h2" style={{fontWeight:400}}>
=======
      <h2 className="fraunces text-[28px] md:text-[34px] leading-[1.1]" style={{fontWeight:400}}>
>>>>>>> 8c56284a1f930d4962543b8e9f6abaada9f050a4
        Your private ledger starts empty
      </h2>
      <p className={cn("mt-3 text-[14px] max-w-[520px] mx-auto", dark?"text-[#9e9ea9]":"text-[#6f6660]")}>
        Charts, KPIs and the table populate from tasks you log here. Nothing is pre-filled, and your records are stored only against your account.
      </p>
      <button onClick={onAdd}
        className={cn("mt-7 h-[44px] px-6 rounded-full text-[13px] mono transition",
          dark ? "bg-[#e9e6dd] text-[#1a1b20] hover:bg-white" : "bg-[#1f1d19] text-[#f7f3ea] hover:bg-[#34302a]"
        )}>+ Log your first task</button>

      <div className={cn("mt-10 grid sm:grid-cols-3 gap-4 text-left max-w-[760px] mx-auto",
        dark?"text-[#a4a4ae]":"text-[#6f6660]")}>
        {[
          ["1. Log a task", "Title, workstream, status, cycle time, and checks passed."],
          ["2. Watch it land", "KPI cards and charts react live — your data only."],
          ["3. Filter & sort", "Date range, status, priority. Always scoped to you."],
        ].map(([t,d])=>(
          <div key={t} className={cn("p-4 rounded-2xl border",
            dark?"border-[#262730]":"border-[#e9dfcf]")}>
            <div className="mono text-[10.5px] uppercase tracking-wider mb-1"
              style={{color: dark?"#8e8e99":"#84766a"}}>{t.split(".")[0]}</div>
            <div className="text-[13.5px]" style={{fontWeight:500, color: dark?"#e9e6dd":"#2c2a27"}}>{t.split(". ")[1]}</div>
            <div className="text-[12.5px] mt-1">{d}</div>
          </div>
        ))}
      </div>
    </section>
  );
}

function AddTaskModal({onClose, onSubmit, dark, defaultOwner}:{
  onClose:()=>void, onSubmit:(t:Omit<TaskRow,"id"|"integrity"|"createdAt">)=>void,
  dark:boolean, defaultOwner:string
}){
  const [date, setDate] = useState(fmt(new Date()));
  const [title, setTitle] = useState("");
  const [owner, setOwner] = useState(defaultOwner);
  const [workstream, setWorkstream] = useState<Workstream>("Engineering");
  const [priority, setPriority] = useState<Priority>("P2");
  const [status, setStatus] = useState<Status>("In Review");
  const [cycleMin, setCycleMin] = useState<number>(30);
  const [checksPassed, setChecksPassed] = useState<number>(5);
  const [checksTotal, setChecksTotal] = useState<number>(5);
  const [touches, setTouches] = useState<number>(1);
  // deadline + reminders
  const defaultDeadline = (() => {
    const d = new Date(); d.setDate(d.getDate()+1); d.setHours(17,0,0,0);
    // format for datetime-local input (YYYY-MM-DDTHH:MM)
    const pad = (n:number)=>String(n).padStart(2,"0");
    return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  })();
  const [deadline, setDeadline] = useState(defaultDeadline);
  const [completed, setCompleted] = useState(false);
  const [reminderEnabled, setReminderEnabled] = useState(true);
  const [reminderMinutesBefore, setReminderMinutesBefore] = useState(60);
  const [reminderEmail, setReminderEmail] = useState(DEFAULT_REMINDER_EMAIL);
  const [err, setErr] = useState("");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) { setErr("Title is required."); return; }
    if (!owner.trim()) { setErr("Owner is required."); return; }
    if (!deadline) { setErr("Deadline date & time is required."); return; }
    if (checksTotal <= 0) { setErr("Checks total must be > 0."); return; }
    if (checksPassed > checksTotal) { setErr("Passed checks can't exceed total."); return; }
    if (cycleMin < 0) { setErr("Cycle time must be ≥ 0."); return; }
    if (reminderEnabled && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(reminderEmail)) {
      setErr("Reminder email is invalid."); return;
    }
    onSubmit({
      date, title: title.trim(), owner: owner.trim(),
      workstream, priority, status,
      cycleMin, checksPassed, checksTotal, touches,
      deadline,
      completed,
      completedAt: completed ? Date.now() : undefined,
      reminderEnabled,
      reminderMinutesBefore,
      reminderEmail: reminderEmail.trim(),
      reminderSent: false,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center p-0 md:p-6">
      <div className="absolute inset-0 bg-black/45 backdrop-blur-sm" onClick={onClose}/>
      <form onSubmit={submit} className={cn(
        "relative w-full md:max-w-[640px] rounded-t-[26px] md:rounded-[26px] border p-6 md:p-8 anim-in max-h-[92vh] overflow-y-auto",
        dark ? "border-[#262730] bg-[#17181d]" : "border-[#e4dacc] bg-[#fffdf8]"
      )}>
        <div className="flex justify-between items-start mb-5">
          <div>
            <h3 className="fraunces text-[26px]" style={{fontWeight:400}}>Log a task</h3>
            <div className={cn("text-[12.5px]", dark?"text-[#9696a2]":"text-[#766d62]")}>
              Saved privately to your account ledger.
            </div>
          </div>
          <button type="button" onClick={onClose}
            className={cn("text-[11px] mono px-2 py-1 rounded-full border",
              dark?"border-[#2b2c36] text-[#9a9aa6]":"border-[#ddd3c2] text-[#73685b]")}>esc</button>
        </div>

<<<<<<< HEAD
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
=======
        <div className="grid grid-cols-2 gap-4">
>>>>>>> 8c56284a1f930d4962543b8e9f6abaada9f050a4
          <Field label="Date" dark={dark}>
            <input type="date" value={date} onChange={e=>setDate(e.target.value)} className={inputCls(dark)}/>
          </Field>
          <Field label="Owner" dark={dark}>
            <input value={owner} onChange={e=>setOwner(e.target.value)} className={inputCls(dark)}/>
          </Field>
          <div className="col-span-2">
            <Field label="Title" dark={dark}>
              <input value={title} onChange={e=>setTitle(e.target.value)} placeholder="e.g. Release gate review"
                className={inputCls(dark)}/>
            </Field>
          </div>
          <Field label="Workstream" dark={dark}>
            <select value={workstream} onChange={e=>setWorkstream(e.target.value as Workstream)} className={inputCls(dark)}>
              {WORKSTREAMS.map(w=> <option key={w}>{w}</option>)}
            </select>
          </Field>
          <Field label="Priority" dark={dark}>
            <select value={priority} onChange={e=>setPriority(e.target.value as Priority)} className={inputCls(dark)}>
              {PRIORITIES.map(p=> <option key={p}>{p}</option>)}
            </select>
          </Field>
          <Field label="Status" dark={dark}>
            <select value={status} onChange={e=>setStatus(e.target.value as Status)} className={inputCls(dark)}>
              {STATUSES.map(s=> <option key={s}>{s}</option>)}
            </select>
          </Field>
          <Field label="Cycle (minutes)" dark={dark}>
            <input type="number" min={0} value={cycleMin} onChange={e=>setCycleMin(parseInt(e.target.value||"0"))} className={inputCls(dark)}/>
          </Field>
          <Field label="Checks passed" dark={dark}>
            <input type="number" min={0} value={checksPassed} onChange={e=>setChecksPassed(parseInt(e.target.value||"0"))} className={inputCls(dark)}/>
          </Field>
          <Field label="Checks total" dark={dark}>
            <input type="number" min={1} value={checksTotal} onChange={e=>setChecksTotal(parseInt(e.target.value||"1"))} className={inputCls(dark)}/>
          </Field>
          <Field label="Touches" dark={dark}>
            <input type="number" min={1} value={touches} onChange={e=>setTouches(parseInt(e.target.value||"1"))} className={inputCls(dark)}/>
          </Field>
          <div className={cn("col-span-2 mt-1 rounded-xl border p-3 text-[12px] flex items-center justify-between",
            dark?"border-[#262730] bg-[#15161b] text-[#a4a4ae]":"border-[#e9dfcf] bg-[#fbf6ec] text-[#73695d]"
          )}>
            <span>Integrity will compute as:</span>
            <span className="mono" style={{color: dark?"#e9e6dd":"#2c2a27"}}>
              {checksTotal>0 ? Math.round((checksPassed/checksTotal)*100) : 0}%
            </span>
          </div>

          {/* Deadline section */}
          <div className={cn("col-span-2 mt-2 rounded-2xl border p-4",
            dark ? "border-[#262730] bg-[#15161b]" : "border-[#e9dfcf] bg-[#fbf6ec]")}>
            <div className="flex items-center justify-between mb-3">
              <div>
                <div className="fraunces text-[16px]" style={{fontWeight:500}}>Deadline & client SLA</div>
                <div className={cn("text-[11.5px] mt-0.5", dark?"text-[#9696a2]":"text-[#857a6c]")}>
                  Used to compute pending / overdue / completed.
                </div>
              </div>
              <label className="flex items-center gap-2 text-[12px] mono cursor-pointer">
                <input type="checkbox" checked={completed} onChange={e=>setCompleted(e.target.checked)}
                  className="w-[15px] h-[15px] accent-[#5b8450]"/>
                mark completed
              </label>
            </div>
            <Field label="Deadline (date & time)" dark={dark}>
              <input type="datetime-local" value={deadline} onChange={e=>setDeadline(e.target.value)}
                className={inputCls(dark)}/>
            </Field>
          </div>

          {/* Reminder section */}
          <div className={cn("col-span-2 rounded-2xl border p-4",
            dark ? "border-[#262730] bg-[#15161b]" : "border-[#e9dfcf] bg-[#fbf6ec]")}>
            <div className="flex items-center justify-between mb-3">
              <div>
                <div className="fraunces text-[16px]" style={{fontWeight:500}}>Email reminder</div>
                <div className={cn("text-[11.5px] mt-0.5", dark?"text-[#9696a2]":"text-[#857a6c]")}>
                  Fires automatically before the deadline if the task is still pending.
                </div>
              </div>
              <label className="flex items-center gap-2 text-[12px] mono cursor-pointer">
                <input type="checkbox" checked={reminderEnabled} onChange={e=>setReminderEnabled(e.target.checked)}
                  className="w-[15px] h-[15px] accent-[#5b8450]"/>
                enabled
              </label>
            </div>
            <div className={cn("grid grid-cols-2 gap-3 transition", !reminderEnabled && "opacity-50 pointer-events-none")}>
              <Field label="Trigger before" dark={dark}>
                <select value={reminderMinutesBefore}
                  onChange={e=>setReminderMinutesBefore(parseInt(e.target.value))}
                  className={inputCls(dark)}>
                  <option value={5}>5 minutes before</option>
                  <option value={15}>15 minutes before</option>
                  <option value={30}>30 minutes before</option>
                  <option value={60}>1 hour before</option>
                  <option value={180}>3 hours before</option>
                  <option value={1440}>1 day before</option>
                  <option value={2880}>2 days before</option>
                </select>
              </Field>
              <Field label="Send to" dark={dark}>
                <input type="email" value={reminderEmail} onChange={e=>setReminderEmail(e.target.value)}
                  className={inputCls(dark)}/>
              </Field>
            </div>
            <div className={cn("text-[11px] mono mt-2", dark?"text-[#7c7d8a]":"text-[#9c9081]")}>
              ↳ default recipient: {DEFAULT_REMINDER_EMAIL}
            </div>
          </div>
        </div>

        {err && (
          <div className={cn("text-[12.5px] mt-3 px-3 py-2 rounded-lg border",
            dark?"border-[#5a2a2a] bg-[#2a1414] text-[#f0a39a]":"border-[#f2c1a7] bg-[#fff1ec] text-[#a64b22]")}>
            {err}
          </div>
        )}

        <div className="flex gap-3 mt-6">
          <button type="button" onClick={onClose}
            className={cn("flex-1 h-[42px] rounded-full text-[13px] mono border transition",
              dark?"border-[#2a2b36] text-[#b9b9c3] hover:bg-[#1c1d23]"
                  :"border-[#ddd4c5] text-[#5a5247] hover:bg-[#efe9de]"
            )}>Cancel</button>
          <button type="submit"
            className={cn("flex-1 h-[42px] rounded-full text-[13px] mono transition",
              dark?"bg-[#e9e6dd] text-[#1a1b20] hover:bg-white"
                  :"bg-[#1f1d19] text-[#f7f3ea] hover:bg-[#34302a]"
            )}>Save task →</button>
        </div>
      </form>
    </div>
  );
}

function ChartEmpty({dark, h, label}:{dark:boolean, h:number, label:string}){
  return (
    <div className="flex items-center justify-center rounded-2xl border border-dashed"
      style={{height: h, borderColor: dark?"#2c2d36":"#e2d6c3"}}>
      <div className="text-center">
        <div className={cn("text-[12.5px] mono mb-1", dark?"text-[#7c7d8a]":"text-[#9c9081]")}>—</div>
        <div className={cn("text-[12.5px]", dark?"text-[#9696a2]":"text-[#857a6c]")}>{label}</div>
      </div>
    </div>
  );
}

function KpiCard({ dark, label, value, sub, delta, tone, spark, invertSpark=false }: {
  dark:boolean, label:string, value:string, sub:string, delta:number,
  tone: "green"|"amber"|"red"|"neutral",
  spark: number[], invertSpark?:boolean
}) {
  const toneCol = tone==="green" ? "#5c9152" : tone==="amber" ? "#b8922d" : tone==="red" ? "#b94f3b" : dark ? "#a6a6b4" : "#5a5450";
  const deltaPos = delta >= 0;
  const sparkPath = (() => {
    if(spark.length < 2) return "";
    const w = 108, h = 34;
    const max = Math.max(...spark) || 1;
    const min = Math.min(...spark);
    const range = (max-min) || 1;
    return spark.map((v,i)=> {
      const x = (i/(spark.length-1))*w;
      const y = h - ((v-min)/range)*(h-6) - 3;
      return `${i===0? "M":"L"}${x.toFixed(1)},${y.toFixed(1)}`;
    }).join(" ");
  })();

  return (
    <div className={cn(
      "rounded-[24px] border p-[20px] md:p-[22px] relative overflow-hidden transition anim-in",
      dark ? "border-[#262730] bg-[#18191f]" : "border-[#e1d7c6] bg-[#fffdf8]"
    )}>
      <div className="flex justify-between items-start">
        <div className={cn("text-[11.5px] mono uppercase tracking-wider", dark?"text-[#8e8e99]":"text-[#84766a]")}>{label}</div>
        <div className="text-[11px] mono px-[9px] py-[3px] rounded-full"
          style={{
            background: deltaPos ? (dark ? "#19291a" : "#e9f3dd") : (dark ? "#2a1a15" : "#fae3db"),
            color: deltaPos ? toneCol : "#b95a3f",
            border: `1px solid ${deltaPos ? (dark ? "#263d24" : "#c6ddb0") : (dark ? "#472820" : "#f2c5b8")}`
          }}>
          {deltaPos ? "▲" : "▼"} {Math.abs(delta)}%
        </div>
      </div>

<<<<<<< HEAD
      <div className="fraunces text-[28px] sm:text-[32px] xl:text-[36px] leading-[1.1] mt-[18px]" style={{ fontWeight: 400 }}>{value}</div>
=======
      <div className="fraunces text-[34px] leading-[40px] mt-[18px]" style={{ fontWeight: 400 }}>{value}</div>
>>>>>>> 8c56284a1f930d4962543b8e9f6abaada9f050a4
      <div className={cn("text-[12.6px] mt-1", dark?"text-[#a1a1ae]":"text-[#70675c]")}>{sub}</div>

      <div className="mt-4 h-[36px] flex items-center">
        {sparkPath ? (
          <svg width="110" height="36" viewBox="0 0 110 36" className="opacity-95">
            <path d={sparkPath} fill="none"
              stroke={invertSpark ? (tone==="red" ? "#b64f3b" : "#b8a24a") : toneCol}
              strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        ) : (
          <div className={cn("text-[10.5px] mono", dark?"text-[#6c6d78]":"text-[#9c9081]")}>awaiting data…</div>
        )}
        <div className="ml-auto text-[10.5px] mono" style={{ color: toneCol }}>
          {tone==="green" ? "stable" : tone==="amber" ? "watch" : tone==="red" ? "triage" : "tracked"}
        </div>
      </div>
    </div>
  );
}

function LegendDot({ color, label }: { color:string; label:string }) {
  return <div className="flex items-center gap-[7px]">
    <span style={{width:8,height:8,borderRadius:999,background:color}}/>
    <span style={{fontSize:11.5, color:"#878787"}}>{label}</span>
  </div>;
}

function StatusBadge({ s, dark }: { s: Status, dark: boolean }) {
  const styles: Record<Status, { bg:string; fg:string; br:string; label:string }> = {
    Clean: { bg: dark ? "#152117" : "#eef6e4", fg: dark ? "#8dc56f" : "#3b6d2a", br: dark ? "#274027" : "#c3dfa8", label: "clean" },
    Rework: { bg: dark ? "#2b1813" : "#fff0e8", fg: dark ? "#e68b5c" : "#a64b22", br: dark ? "#5d3526" : "#f2c1a7", label: "rework" },
    "In Review": { bg: dark ? "#231f10" : "#fff7da", fg: dark ? "#dcba4a" : "#8a6b15", br: dark ? "#4a3d17" : "#ebd48b", label: "in review" },
    Escalated: { bg: dark ? "#301616" : "#ffeaea", fg: dark ? "#e56b5f" : "#b62e2e", br: dark ? "#5a2a2a" : "#f2b9b9", label: "escalated" },
    Blocked: { bg: dark ? "#1e1e24" : "#f1ece4", fg: dark ? "#c8c8d4" : "#5d5144", br: dark ? "#393941" : "#d9cec0", label: "blocked" },
  };
  const st = styles[s];
  return <span className="mono text-[10.5px] px-[9px] py-[3.5px] rounded-full border" style={{ background: st.bg, color: st.fg, borderColor: st.br }}>{st.label}</span>;
}

function CustomTooltip({ active, payload, label, dark }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: dark ? "rgba(20,21,26,0.985)" : "rgba(254,251,246,0.993)",
      border: `1px solid ${dark ? "#2b2d36" : "#d8cfc0"}`,
      borderRadius: 14,
      padding: "10px 13px",
      boxShadow: "0 10px 32px rgba(0,0,0,0.16)",
      fontFamily: "Inter, system-ui",
      fontSize: 12,
      color: dark ? "#e4e1d9" : "#2d2822"
    }}>
      {label && <div style={{ fontFamily:"JetBrains Mono", fontSize:11, opacity:.82, marginBottom:4 }}>{label}</div>}
      {payload.map((p:any,i:number)=>(
        <div key={i} style={{display:"flex",gap:8,alignItems:"center",padding:"2px 0"}}>
          <span style={{width:8,height:8,borderRadius:6, background:p.color || p.fill || p.stroke }} />
          <span style={{ opacity:.85 }}>{p.name || p.dataKey}: </span>
          <b style={{ fontFamily:"JetBrains Mono", fontWeight:500 }}>{typeof p.value==="number" ? p.value.toLocaleString() : p.value}</b>
        </div>
      ))}
    </div>
  );
}

/* ---------- shared cls helpers ---------- */
const cardCls = (dark:boolean, extra="") => cn(
  "rounded-[26px] border p-5 md:p-7 anim-in",
  dark ? "border-[#25262d] bg-[#17181d]/85" : "border-[#e4dacc] bg-[#fffdf8]",
  extra
);
const selectCls = (dark:boolean) => cn(
  "text-[12.5px] mono px-3 py-[7px] rounded-full border bg-transparent cursor-pointer outline-none",
  dark ? "border-[#2a2b33] text-[#d7d7dc] bg-[#191a1f]" : "border-[#ddd3c2] text-[#3c3530]"
);
