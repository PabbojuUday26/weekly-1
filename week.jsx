import { useState, useEffect, useCallback } from "react";

// ── Constants ─────────────────────────────────────────────────────────────────
const DAYS = ["mon","tue","wed","thu","fri","sat","sun"];
const DAY_LABELS = { mon:"Mon", tue:"Tue", wed:"Wed", thu:"Thu", fri:"Fri", sat:"Sat", sun:"Sun" };
const DAY_FULL   = { mon:"Monday", tue:"Tuesday", wed:"Wednesday", thu:"Thursday", fri:"Friday", sat:"Saturday", sun:"Sunday" };
const DAY_COLORS = { mon:"#b5afff", tue:"#7dc4ff", wed:"#5fe0b0", thu:"#f5c97a", fri:"#ff9f9f", sat:"#c084fc", sun:"#c084fc" };

const WEEKDAY_TASKS = [
  { cls:"prayer",  name:"Fellowship",      time:"5:30–6:00 am" },
  { cls:"dsa",     name:"DSA study",        time:"6:00–8:30 am" },
  { cls:"break",   name:"Routine + travel", time:"8:30–9:45 am" },
  { cls:"college", name:"Classes",          time:"10:00 am–1 pm" },
  { cls:"sf",      name:"SF Training",      time:"1:00–3:00 pm" },
  { cls:"sf",      name:"SF Practice",      time:"3:00–5:00 pm" },
  { cls:"break",   name:"Travel + rest",    time:"5:00–6:00 pm" },
  { cls:"eng",     name:"Dev / English",    time:"6:00–8:00 pm" },
];
const WEEKEND_TASKS = [
  { cls:"prayer", name:"Fellowship",    time:"7:00–7:30 am" },
  { cls:"dsa",    name:"DSA deep",      time:"7:30–10:30 am" },
  { cls:"break",  name:"Break",         time:"10:30–11:00 am" },
  { cls:"eng",    name:"Dev / English", time:"11:00 am–1:00 pm" },
  { cls:"break",  name:"Lunch + rest",  time:"1:00–2:00 pm" },
  { cls:"dsa",    name:"DSA revision",  time:"2:00–4:00 pm" },
  { cls:"eng",    name:"Dev / English", time:"4:00–5:30 pm" },
];
const WD_SECTIONS = ["Morning","Morning","Morning","College","College","College","Evening","Evening"];
const WE_SECTIONS = ["Morning","Morning","Morning","Afternoon","Afternoon","Afternoon","Evening"];

const CLS_OPTIONS = [
  { value:"prayer",  label:"Fellowship", color:"#7f77dd" },
  { value:"dsa",     label:"DSA",        color:"#1d9e75" },
  { value:"college", label:"College",    color:"#555575" },
  { value:"sf",      label:"Salesforce", color:"#378add" },
  { value:"eng",     label:"Dev/Eng",    color:"#ba7517" },
  { value:"break",   label:"Break",      color:"#3a3a55" },
];

const S = {
  prayer: { bg:"rgba(83,74,183,.18)",   border:"rgba(83,74,183,.3)",   cb:"#7f77dd", title:"#b5afff", time:"#7a74cc" },
  dsa:    { bg:"rgba(29,158,117,.13)",  border:"rgba(29,158,117,.25)", cb:"#1d9e75", title:"#5fe0b0", time:"#3a9e78" },
  college:{ bg:"rgba(100,100,130,.1)",  border:"rgba(100,100,130,.2)", cb:"#555575", title:"#9090b8", time:"#55556a" },
  sf:     { bg:"rgba(55,138,221,.13)",  border:"rgba(55,138,221,.25)", cb:"#378add", title:"#7dc4ff", time:"#3a7ab5" },
  eng:    { bg:"rgba(186,117,23,.13)",  border:"rgba(186,117,23,.25)", cb:"#ba7517", title:"#f5c97a", time:"#9a6a20" },
  break:  { bg:"rgba(20,20,36,.5)",     border:"rgba(40,40,60,.4)",    cb:"#2a2a42", title:"#35354e", time:"#2a2a3e" },
};

// ── Storage ───────────────────────────────────────────────────────────────────
const todayStr = () => new Date().toISOString().slice(0,10);
const weekId   = () => {
  const d = new Date(), day = d.getDay();
  const m = new Date(d); m.setDate(d.getDate() - (day===0?6:day-1));
  return m.toISOString().slice(0,10);
};
const ls = {
  get: (k,def) => { try { const v=localStorage.getItem(k); return v?JSON.parse(v):def; } catch { return def; } },
  set: (k,v)   => { try { localStorage.setItem(k,JSON.stringify(v)); } catch {} },
};

// ── Icons ─────────────────────────────────────────────────────────────────────
const CheckIcon  = () => <svg viewBox="0 0 10 8" width="8" height="8" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><polyline points="1,4 4,7 9,1"/></svg>;
const PencilIcon = () => <svg viewBox="0 0 12 12" width="9" height="9" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M8 2l2 2-6 6H2V8z"/><path d="M7 3l2 2"/></svg>;
const PlusIcon   = () => <svg viewBox="0 0 12 12" width="9" height="9" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><line x1="6" y1="2" x2="6" y2="10"/><line x1="2" y1="6" x2="10" y2="6"/></svg>;
const TrashIcon  = () => <svg viewBox="0 0 12 12" width="9" height="9" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="2,3 10,3"/><path d="M4,3V2h4v1"/><path d="M3,3l.6 7h4.8L9,3"/></svg>;

// ── Clock ─────────────────────────────────────────────────────────────────────
function Clock() {
  const [now, setNow] = useState(new Date());
  useEffect(() => { const t=setInterval(()=>setNow(new Date()),1000); return ()=>clearInterval(t); },[]);
  const pad = n => String(n).padStart(2,"0");
  const WDAYS  = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
  const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  return (
    <div style={{textAlign:"right"}}>
      <div style={{fontSize:26,fontWeight:900,color:"#fff",letterSpacing:"-1px",fontVariantNumeric:"tabular-nums",fontFamily:"'Space Mono',monospace"}}>
        {pad(now.getHours())}:{pad(now.getMinutes())}:{pad(now.getSeconds())}
      </div>
      <div style={{fontSize:11,color:"#5a5a80",marginTop:2}}>
        {WDAYS[now.getDay()]}, {MONTHS[now.getMonth()]} {now.getDate()}, {now.getFullYear()}
      </div>
    </div>
  );
}

// ── TaskItem ──────────────────────────────────────────────────────────────────
function TaskItem({ task, index, done, onToggle, onDelete }) {
  const [hov, setHov] = useState(false);
  const s = S[task.cls] || S.break;
  return (
    <div
      onMouseEnter={()=>setHov(true)} onMouseLeave={()=>setHov(false)}
      style={{display:"flex",alignItems:"flex-start",gap:6,padding:"7px 8px",borderRadius:7,marginBottom:3,
        border:`1px solid ${s.border}`,background:s.bg,opacity:done?.4:1,transition:"opacity .2s",position:"relative"}}>
      <div onClick={()=>onToggle(index)} style={{cursor:"pointer",width:13,height:13,borderRadius:3,flexShrink:0,marginTop:1,
        border:done?"1.5px solid transparent":`1.5px solid ${s.cb}`,background:done?s.cb:"transparent",
        display:"flex",alignItems:"center",justifyContent:"center",transition:"background .2s"}}>
        {done && <CheckIcon/>}
      </div>
      <div onClick={()=>onToggle(index)} style={{flex:1,minWidth:0,cursor:"pointer"}}>
        <div style={{fontSize:10,fontWeight:600,color:s.title,lineHeight:1.3,whiteSpace:"nowrap",overflow:"hidden",
          textOverflow:"ellipsis",textDecoration:done?"line-through":"none"}}>{task.name}</div>
        <div style={{fontSize:8,color:s.time,marginTop:1,fontWeight:500,opacity:.8}}>{task.time}</div>
      </div>
      <button onClick={e=>{e.stopPropagation();onDelete(index);}}
        style={{opacity:hov?.8:0,transition:"opacity .15s",background:"transparent",border:"none",cursor:"pointer",
          padding:2,color:"rgba(255,80,80,.55)",display:"flex",alignItems:"center",flexShrink:0}}>
        <TrashIcon/>
      </button>
    </div>
  );
}

// ── DayColumn ─────────────────────────────────────────────────────────────────
function DayColumn({ day, tasks, checked, onToggle, onEdit, onDelete, onAddTask }) {
  const isWE = ["sat","sun"].includes(day);
  const sections = isWE ? WE_SECTIONS : WD_SECTIONS;
  const pct = tasks.length ? Math.round((checked.length/tasks.length)*100) : 0;
  const [addHov, setAddHov] = useState(false);
  let lastSec = "";

  return (
    <div style={{minWidth:0}}>
      <div style={{textAlign:"center",padding:"8px 4px 8px",marginBottom:6,borderBottom:"1px solid #1e1e30"}}>
        <div style={{display:"flex",alignItems:"center",justifyContent:"center",gap:4,marginBottom:3}}>
          <div style={{fontSize:11,fontWeight:800,letterSpacing:".06em",textTransform:"uppercase",color:DAY_COLORS[day]}}>{DAY_LABELS[day]}</div>
          <button onClick={()=>onEdit(day)} title="Edit tasks"
            style={{width:14,height:14,borderRadius:3,background:"rgba(255,255,255,.06)",border:"none",cursor:"pointer",
              display:"flex",alignItems:"center",justifyContent:"center",padding:0,color:"rgba(255,255,255,.3)"}}>
            <PencilIcon/>
          </button>
        </div>
        {isWE && <div style={{display:"inline-block",fontSize:7,fontWeight:700,padding:"2px 5px",borderRadius:3,
          marginBottom:4,background:"rgba(83,74,183,.2)",color:"#7f77dd",letterSpacing:".06em",textTransform:"uppercase"}}>Weekend</div>}
        <div style={{height:2,borderRadius:2,background:"#1a1a2e",overflow:"hidden",marginTop:isWE?0:4}}>
          <div style={{height:"100%",borderRadius:2,background:"linear-gradient(90deg,#7f77dd,#1d9e75)",
            width:`${pct}%`,transition:"width .4s"}}/>
        </div>
        <div style={{fontSize:8,color:"#3a3a55",marginTop:2}}>{pct}%</div>
      </div>

      {tasks.map((task,i) => {
        const sec = sections[i] || (i >= sections.length ? "Extra" : "");
        const showLabel = sec !== lastSec;
        if(showLabel) lastSec = sec;
        return (
          <div key={`${day}-${i}-${task.name}`}>
            {showLabel && <div style={{fontSize:7,fontWeight:700,letterSpacing:".1em",textTransform:"uppercase",
              color:"#2a2a45",margin:"7px 0 4px",paddingLeft:2}}>{sec}</div>}
            <TaskItem task={task} index={i} done={checked.includes(i)} onToggle={onToggle} onDelete={onDelete}/>
          </div>
        );
      })}

      <button
        onClick={()=>onAddTask(day)}
        onMouseEnter={()=>setAddHov(true)} onMouseLeave={()=>setAddHov(false)}
        style={{width:"100%",marginTop:6,padding:"6px 8px",borderRadius:7,
          border:`1px dashed ${addHov?"#7f77dd":"#2a2a40"}`,background:"transparent",cursor:"pointer",
          display:"flex",alignItems:"center",justifyContent:"center",gap:5,
          color:addHov?"#7f77dd":"#3a3a55",fontSize:9,fontWeight:600,letterSpacing:".04em",
          transition:"border-color .2s,color .2s",fontFamily:"inherit"}}>
        <PlusIcon/> Add task
      </button>
    </div>
  );
}

// ── DayChart — each task as individual bar ────────────────────────────────────
function DayChart({ taskDefs, checkedMap }) {
  const todayIdx = new Date().getDay();
  const todayDay = ["sun","mon","tue","wed","thu","fri","sat"][todayIdx];
  const tasks    = taskDefs[todayDay]   || [];
  const checked  = checkedMap[todayDay] || [];

  if(!tasks.length) return (
    <div style={{color:"#2a2a45",fontSize:10,padding:"20px 0",textAlign:"center"}}>No tasks today</div>
  );

  const display = tasks.slice(0,14);
  const doneCnt = checked.length;
  const totalCnt = tasks.length;
  const pct = totalCnt ? Math.round((doneCnt/totalCnt)*100) : 0;

  return (
    <div>
      {/* Bars row */}
      <div style={{display:"flex",alignItems:"flex-end",gap:3,height:68,marginBottom:5}}>
        {display.map((task,i) => {
          const done = checked.includes(i);
          const s = S[task.cls] || S.break;
          return (
            <div key={i} style={{flex:1,display:"flex",flexDirection:"column",alignItems:"center",gap:2,height:"100%"}}>
              <div style={{flex:1,width:"100%",background:"#1a1a2e",borderRadius:3,overflow:"hidden",
                display:"flex",flexDirection:"column",justifyContent:"flex-end",minHeight:4}}>
                <div style={{width:"100%",borderRadius:3,transition:"height .5s cubic-bezier(.34,1.56,.64,1)",
                  background:done?s.cb:s.border,height:done?"100%":"10%"}}/>
              </div>
              <div style={{width:6,height:6,borderRadius:"50%",background:done?s.cb:"#2a2a40",
                border:done?"none":`1px solid ${s.border}`,flexShrink:0}}/>
            </div>
          );
        })}
      </div>

      {/* Task name labels below bars */}
      <div style={{display:"flex",gap:3,marginBottom:8}}>
        {display.map((task,i) => {
          const done = checked.includes(i);
          const s = S[task.cls] || S.break;
          const short = task.name.length > 5 ? task.name.slice(0,4)+"…" : task.name;
          return (
            <div key={i} style={{flex:1,textAlign:"center"}} title={task.name}>
              <div style={{fontSize:7,color:done?s.title:"#2a2a45",fontWeight:done?700:400,
                whiteSpace:"nowrap",overflow:"hidden",textOverflow:"clip"}}>{short}</div>
            </div>
          );
        })}
      </div>

      {/* Summary row */}
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",
        paddingTop:6,borderTop:"1px solid #1a1a28"}}>
        <div style={{fontSize:9,color:"#3a3a55"}}>
          <span style={{color:"#5fe0b0",fontWeight:700}}>{doneCnt}</span>
          <span style={{color:"#2a2a45"}}> / {totalCnt} done</span>
        </div>
        <div style={{display:"flex",alignItems:"center",gap:6}}>
          <div style={{width:60,height:2,background:"#1a1a2e",borderRadius:2,overflow:"hidden"}}>
            <div style={{height:"100%",background:"linear-gradient(90deg,#7f77dd,#1d9e75)",
              width:`${pct}%`,borderRadius:2,transition:"width .4s"}}/>
          </div>
          <span style={{fontSize:9,color:"#5a5a80",fontWeight:700}}>{pct}%</span>
        </div>
      </div>
    </div>
  );
}

// ── WeekChart — line graph, updates live ──────────────────────────────────────
function WeekChart({ weekData }) {
  const vals   = DAYS.map(d => weekData[d] || 0);
  const labels = ["M","T","W","T","F","S","S"];
  const todayDI = new Date().getDay();
  const todayI  = todayDI===0?6:todayDI-1;
  const W=300,H=80,pL=20,pR=10,pT=14,pB=22;
  const iW=W-pL-pR, iH=H-pT-pB;
  const pts = vals.map((v,i)=>[pL+(i/(DAYS.length-1))*iW, pT+iH-(v/100)*iH]);
  const line = pts.map((p,i)=>`${i===0?"M":"L"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");
  const area = line+` L${pts[pts.length-1][0].toFixed(1)},${(H-pB).toFixed(1)} L${pts[0][0].toFixed(1)},${(H-pB).toFixed(1)} Z`;

  const weekDone  = DAYS.reduce((s,d)=>s+(weekData[d]||0),0);
  const weekAvg   = Math.round(weekDone / DAYS.length);

  return (
    <div>
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" style={{width:"100%",height:72}}>
        <defs>
          <linearGradient id="ag2" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#7f77dd" stopOpacity=".32"/>
            <stop offset="100%" stopColor="#1d9e75" stopOpacity=".04"/>
          </linearGradient>
          <linearGradient id="lg2" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#7f77dd"/>
            <stop offset="100%" stopColor="#1d9e75"/>
          </linearGradient>
        </defs>
        <path d={area} fill="url(#ag2)"/>
        <path d={line} fill="none" stroke="url(#lg2)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        {pts.map(([x,y],i) => (
          <g key={i}>
            {(vals[i]>0||i===todayI)&&(
              <circle cx={x} cy={y} r={i===todayI?4:2.5}
                fill={i===todayI?"#7f77dd":"#1d9e75"} opacity={i===todayI?1:.75}/>
            )}
            {vals[i]>0&&(
              <text x={x} y={y-6} textAnchor="middle" fill="#5a5a80" fontSize="7" fontFamily="inherit">{vals[i]}%</text>
            )}
            <text x={x} y={H-6} textAnchor="middle"
              fill={i===todayI?DAY_COLORS[DAYS[i]]:"#2a2a45"}
              fontSize="8" fontFamily="inherit" fontWeight={i===todayI?"700":"400"}>{labels[i]}</text>
          </g>
        ))}
      </svg>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",
        paddingTop:6,borderTop:"1px solid #1a1a28",marginTop:2}}>
        <div style={{fontSize:9,color:"#3a3a55"}}>Week avg: <span style={{color:"#b5afff",fontWeight:700}}>{weekAvg}%</span></div>
        <div style={{fontSize:9,color:"#2a2a45"}}>Resets Monday</div>
      </div>
    </div>
  );
}

// ── EditModal ─────────────────────────────────────────────────────────────────
function EditModal({ day, tasks, onSave, onClose }) {
  const isWE = ["sat","sun"].includes(day);
  const sections = isWE ? WE_SECTIONS : WD_SECTIONS;
  const [draft, setDraft] = useState(()=>tasks.map(t=>({...t})));
  const [newTask, setNewTask] = useState({name:"",time:"",cls:"dsa"});

  const update  = (i,f,v) => setDraft(d=>d.map((t,idx)=>idx===i?{...t,[f]:v}:t));
  const remove  = (i)     => setDraft(d=>d.filter((_,idx)=>idx!==i));
  const addTask = () => {
    if(!newTask.name.trim()) return;
    setDraft(d=>[...d,{cls:newTask.cls,name:newTask.name.trim(),time:newTask.time.trim()||"—"}]);
    setNewTask({name:"",time:"",cls:"dsa"});
  };

  const Inp = ({val,onChange,ph,w="100%"}) => (
    <input value={val} onChange={e=>onChange(e.target.value)} placeholder={ph}
      style={{background:"#0d0d18",border:"1px solid #2a2a40",borderRadius:6,padding:"5px 8px",
        fontSize:11,color:"#fff",fontFamily:"inherit",outline:"none",width:w}}/>
  );

  return (
    <div onClick={e=>e.target===e.currentTarget&&onClose()}
      style={{position:"fixed",inset:0,background:"rgba(0,0,0,.78)",zIndex:100,
        display:"flex",alignItems:"center",justifyContent:"center",padding:16}}>
      <div style={{background:"#13131f",border:"1px solid #2a2a40",borderRadius:14,padding:20,
        width:370,maxHeight:"88vh",overflowY:"auto"}}>
        <div style={{fontSize:14,fontWeight:700,color:"#fff",marginBottom:3}}>Edit {DAY_FULL[day]}</div>
        <div style={{fontSize:11,color:"#4a4a6a",marginBottom:14}}>Rename, reorder, delete, or add tasks</div>

        {draft.map((t,i) => (
          <div key={i} style={{marginBottom:8,padding:"9px 10px",borderRadius:8,
            background:"rgba(255,255,255,.03)",border:"1px solid #1e1e30"}}>
            <div style={{display:"flex",alignItems:"center",marginBottom:6}}>
              <div style={{fontSize:8,color:"#4a4a6a",fontWeight:700,letterSpacing:".06em",
                textTransform:"uppercase",flex:1}}>{sections[i]||"Extra"} · Task {i+1}</div>
              <button onClick={()=>remove(i)}
                style={{background:"transparent",border:"none",cursor:"pointer",
                  color:"rgba(255,80,80,.45)",padding:2,display:"flex",alignItems:"center"}}>
                <TrashIcon/>
              </button>
            </div>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:6,marginBottom:7}}>
              <Inp val={t.name} onChange={v=>update(i,"name",v)} ph="Task name"/>
              <Inp val={t.time} onChange={v=>update(i,"time",v)} ph="e.g. 6:00–8:00 am"/>
            </div>
            <div style={{display:"flex",flexWrap:"wrap",gap:4}}>
              {CLS_OPTIONS.map(opt=>(
                <button key={opt.value} onClick={()=>update(i,"cls",opt.value)}
                  style={{padding:"2px 8px",borderRadius:4,
                    border:`1px solid ${t.cls===opt.value?opt.color:"#2a2a40"}`,
                    background:t.cls===opt.value?opt.color+"33":"transparent",
                    color:t.cls===opt.value?opt.color:"#4a4a6a",
                    fontSize:9,fontWeight:600,cursor:"pointer",fontFamily:"inherit",transition:"all .15s"}}>
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        ))}

        {/* Add new task inline */}
        <div style={{marginTop:12,padding:"10px",borderRadius:8,border:"1px dashed #2a2a40",
          background:"rgba(127,119,221,.04)"}}>
          <div style={{fontSize:9,fontWeight:700,color:"#7f77dd",letterSpacing:".08em",
            textTransform:"uppercase",marginBottom:8}}>+ New task</div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:6,marginBottom:7}}>
            <Inp val={newTask.name} onChange={v=>setNewTask(n=>({...n,name:v}))} ph="Task name"/>
            <Inp val={newTask.time} onChange={v=>setNewTask(n=>({...n,time:v}))} ph="Time range"/>
          </div>
          <div style={{display:"flex",flexWrap:"wrap",gap:4,marginBottom:8}}>
            {CLS_OPTIONS.map(opt=>(
              <button key={opt.value} onClick={()=>setNewTask(n=>({...n,cls:opt.value}))}
                style={{padding:"2px 8px",borderRadius:4,
                  border:`1px solid ${newTask.cls===opt.value?opt.color:"#2a2a40"}`,
                  background:newTask.cls===opt.value?opt.color+"33":"transparent",
                  color:newTask.cls===opt.value?opt.color:"#4a4a6a",
                  fontSize:9,fontWeight:600,cursor:"pointer",fontFamily:"inherit",transition:"all .15s"}}>
                {opt.label}
              </button>
            ))}
          </div>
          <button onClick={addTask}
            style={{width:"100%",padding:"7px",borderRadius:7,border:"1px solid #7f77dd",
              background:"rgba(127,119,221,.15)",color:"#b5afff",fontSize:11,fontWeight:700,
              cursor:"pointer",fontFamily:"inherit"}}>
            Add task
          </button>
        </div>

        <div style={{display:"flex",gap:8,marginTop:14}}>
          <button onClick={onClose}
            style={{background:"transparent",border:"1px solid #2a2a40",borderRadius:7,
              padding:"8px 14px",fontSize:12,color:"#5a5a80",cursor:"pointer",fontFamily:"inherit"}}>
            Cancel
          </button>
          <button onClick={()=>onSave(draft)}
            style={{flex:1,background:"#7f77dd",border:"none",borderRadius:7,padding:8,
              fontSize:12,fontWeight:700,color:"#fff",cursor:"pointer",fontFamily:"inherit"}}>
            Save changes
          </button>
        </div>
      </div>
    </div>
  );
}

// ── AddTaskModal (quick add from + button) ────────────────────────────────────
function AddTaskModal({ day, onSave, onClose }) {
  const [task, setTask] = useState({name:"",time:"",cls:"dsa"});
  const save = () => { if(!task.name.trim()) return; onSave({cls:task.cls,name:task.name.trim(),time:task.time.trim()||"—"}); };
  const Inp = ({val,onChange,ph}) => (
    <input value={val} onChange={e=>onChange(e.target.value)} placeholder={ph}
      style={{width:"100%",background:"#0d0d18",border:"1px solid #2a2a40",borderRadius:6,
        padding:"6px 9px",fontSize:11,color:"#fff",fontFamily:"inherit",outline:"none"}}/>
  );
  return (
    <div onClick={e=>e.target===e.currentTarget&&onClose()}
      style={{position:"fixed",inset:0,background:"rgba(0,0,0,.78)",zIndex:100,
        display:"flex",alignItems:"center",justifyContent:"center",padding:16}}>
      <div style={{background:"#13131f",border:"1px solid #2a2a40",borderRadius:14,padding:20,width:310}}>
        <div style={{fontSize:14,fontWeight:700,color:"#fff",marginBottom:3}}>Add task — {DAY_FULL[day]}</div>
        <div style={{fontSize:11,color:"#4a4a6a",marginBottom:14}}>Quick-add a new task to this day</div>
        <div style={{marginBottom:8}}><Inp val={task.name} onChange={v=>setTask(t=>({...t,name:v}))} ph="Task name"/></div>
        <div style={{marginBottom:10}}><Inp val={task.time} onChange={v=>setTask(t=>({...t,time:v}))} ph="Time (e.g. 9:00–10:00 am)"/></div>
        <div style={{display:"flex",flexWrap:"wrap",gap:4,marginBottom:14}}>
          {CLS_OPTIONS.map(opt=>(
            <button key={opt.value} onClick={()=>setTask(t=>({...t,cls:opt.value}))}
              style={{padding:"3px 9px",borderRadius:4,
                border:`1px solid ${task.cls===opt.value?opt.color:"#2a2a40"}`,
                background:task.cls===opt.value?opt.color+"33":"transparent",
                color:task.cls===opt.value?opt.color:"#4a4a6a",
                fontSize:9,fontWeight:600,cursor:"pointer",fontFamily:"inherit",transition:"all .15s"}}>
              {opt.label}
            </button>
          ))}
        </div>
        <div style={{display:"flex",gap:8}}>
          <button onClick={onClose}
            style={{background:"transparent",border:"1px solid #2a2a40",borderRadius:7,
              padding:"8px 14px",fontSize:12,color:"#5a5a80",cursor:"pointer",fontFamily:"inherit"}}>
            Cancel
          </button>
          <button onClick={save}
            style={{flex:1,background:"#7f77dd",border:"none",borderRadius:7,padding:8,
              fontSize:12,fontWeight:700,color:"#fff",cursor:"pointer",fontFamily:"inherit"}}>
            Add
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Main App ──────────────────────────────────────────────────────────────────
export default function App() {
  const [taskDefs, setTaskDefs] = useState(() => {
    const defs = {};
    DAYS.forEach(day => {
      const stored = ls.get("sched_tasks_"+day, null);
      defs[day] = stored || (["sat","sun"].includes(day)?WEEKEND_TASKS:WEEKDAY_TASKS).map(t=>({...t}));
    });
    return defs;
  });

  const [checkedMap, setCheckedMap] = useState(() => {
    const map = {};
    DAYS.forEach(day => { map[day] = ls.get("sched_checked_"+day+"_"+todayStr(), []); });
    return map;
  });

  const [weekData, setWeekData] = useState(() => ls.get("sched_week_"+weekId(), {}));
  const [editDay, setEditDay]   = useState(null);
  const [addDay,  setAddDay]    = useState(null);

  // Monday reset
  useEffect(() => {
    const lastWeek = ls.get("sched_last_week","");
    const cur = weekId();
    if(lastWeek!==cur){ ls.set("sched_last_week",cur); ls.set("sched_week_"+cur,{}); setWeekData({}); }
  },[]);

  const syncWeek = useCallback((newCM, newTD) => {
    const wd = {};
    DAYS.forEach(day => {
      const tasks   = newTD[day]  || [];
      const checked = newCM[day]  || [];
      wd[day] = tasks.length ? Math.round((checked.length/tasks.length)*100) : 0;
    });
    ls.set("sched_week_"+weekId(), wd);
    setWeekData({...wd});
  },[]);

  const handleToggle = useCallback((day, ti) => {
    setCheckedMap(prev => {
      const cur  = prev[day] || [];
      const next = cur.includes(ti) ? cur.filter(x=>x!==ti) : [...cur,ti];
      ls.set("sched_checked_"+day+"_"+todayStr(), next);
      const updated = {...prev,[day]:next};
      syncWeek(updated, taskDefs);
      return updated;
    });
  },[taskDefs, syncWeek]);

  const handleDelete = useCallback((day, ti) => {
    setTaskDefs(prev => {
      const newTasks  = prev[day].filter((_,i)=>i!==ti);
      const updatedTD = {...prev,[day]:newTasks};
      ls.set("sched_tasks_"+day, newTasks);
      setCheckedMap(cm => {
        const newChecked = (cm[day]||[]).filter(idx=>idx!==ti).map(idx=>idx>ti?idx-1:idx);
        ls.set("sched_checked_"+day+"_"+todayStr(), newChecked);
        const updatedCM = {...cm,[day]:newChecked};
        syncWeek(updatedCM, updatedTD);
        return updatedCM;
      });
      return updatedTD;
    });
  },[syncWeek]);

  const handleSaveEdit = useCallback((day, draft) => {
    const updatedTD = {...taskDefs,[day]:draft};
    ls.set("sched_tasks_"+day, draft);
    setTaskDefs(updatedTD);
    syncWeek(checkedMap, updatedTD);
    setEditDay(null);
  },[taskDefs, checkedMap, syncWeek]);

  const handleAddTask = useCallback((day, task) => {
    const newTasks  = [...(taskDefs[day]||[]), task];
    const updatedTD = {...taskDefs,[day]:newTasks};
    ls.set("sched_tasks_"+day, newTasks);
    setTaskDefs(updatedTD);
    syncWeek(checkedMap, updatedTD);
    setAddDay(null);
  },[taskDefs, checkedMap, syncWeek]);

  const totalTasks = DAYS.reduce((s,d)=>s+(taskDefs[d]||[]).length,0);
  const totalDone  = DAYS.reduce((s,d)=>s+(checkedMap[d]||[]).length,0);
  const totalPct   = totalTasks ? Math.round((totalDone/totalTasks)*100) : 0;

  return (
    <div style={{fontFamily:"'DM Sans','Inter',sans-serif",background:"#0d0d14",color:"#fff",minHeight:"100vh",padding:"22px 22px 44px"}}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,wght@0,400;0,500;0,700;0,900;1,400&family=Space+Mono:wght@400;700&display=swap');
        *{box-sizing:border-box;margin:0;padding:0}
        input:focus{outline:none;border-color:#7f77dd!important}
        ::-webkit-scrollbar{width:4px}
        ::-webkit-scrollbar-track{background:#0d0d14}
        ::-webkit-scrollbar-thumb{background:#2a2a40;border-radius:2px}
      `}</style>

      {/* Topbar */}
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:18,flexWrap:"wrap",gap:12}}>
        <div>
          <div style={{height:3,width:40,borderRadius:2,background:"linear-gradient(90deg,#7f77dd,#1d9e75)",marginBottom:7}}/>
          <div style={{fontSize:22,fontWeight:900,letterSpacing:"-1px",color:"#fff",marginBottom:3}}>My Weekly Schedule</div>
          <div style={{fontSize:11,color:"#3a3a60",letterSpacing:".04em"}}>Check off tasks · Track your progress · Stay faithful</div>
        </div>
        <Clock/>
      </div>

      {/* Legend */}
      <div style={{display:"flex",flexWrap:"wrap",gap:12,marginBottom:14,alignItems:"center"}}>
        {[["#7f77dd","Fellowship"],["#888780","College"],["#378add","Salesforce"],["#1d9e75","DSA"],["#ba7517","Dev/English"]].map(([c,l])=>(
          <span key={l} style={{display:"flex",alignItems:"center",gap:5,fontSize:10,color:"#5a5a80"}}>
            <span style={{width:6,height:6,borderRadius:"50%",background:c,display:"inline-block"}}/>{l}
          </span>
        ))}
        <span style={{marginLeft:"auto",fontSize:9,color:"#2a2a45"}}>
          ✎ edit · + add task · hover to delete
        </span>
      </div>

      {/* Day columns */}
      <div style={{display:"grid",gridTemplateColumns:"repeat(5,1fr) 2px repeat(2,1fr)",gap:"0 8px"}}>
        {DAYS.map((day,di)=>(
          <div key={day} style={{display:"contents"}}>
            {di===5 && <div style={{background:"#1e1e30",borderRadius:2,margin:"0 2px"}}/>}
            <DayColumn
              day={day}
              tasks={taskDefs[day]||[]}
              checked={checkedMap[day]||[]}
              onToggle={ti=>handleToggle(day,ti)}
              onEdit={setEditDay}
              onDelete={ti=>handleDelete(day,ti)}
              onAddTask={setAddDay}
            />
          </div>
        ))}
      </div>

      {/* Charts */}
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:14,marginTop:18}}>
        <div style={{background:"rgba(20,20,32,.8)",border:"1px solid #1e1e30",borderRadius:12,padding:"13px 15px"}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10}}>
            <div style={{fontSize:10,fontWeight:700,color:"#4a4a6a",letterSpacing:".08em",textTransform:"uppercase"}}>
              Day performance
            </div>
            <div style={{fontSize:8,color:"#3a3a55"}}>
              <span style={{color:DAY_COLORS[["sun","mon","tue","wed","thu","fri","sat"][new Date().getDay()]],fontWeight:700}}>
                {DAY_FULL[["sun","mon","tue","wed","thu","fri","sat"][new Date().getDay()]]}
              </span>
              {" · each task"}
            </div>
          </div>
          <DayChart taskDefs={taskDefs} checkedMap={checkedMap}/>
        </div>

        <div style={{background:"rgba(20,20,32,.8)",border:"1px solid #1e1e30",borderRadius:12,padding:"13px 15px"}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10}}>
            <div style={{fontSize:10,fontWeight:700,color:"#4a4a6a",letterSpacing:".08em",textTransform:"uppercase"}}>
              Week performance
            </div>
            <span style={{fontSize:8,color:"#2a2a45"}}>Mon–Sun · live</span>
          </div>
          <WeekChart weekData={weekData}/>
        </div>
      </div>

      {/* Footer */}
      <div style={{marginTop:14,paddingTop:12,borderTop:"1px solid #1a1a2a",display:"flex",
        justifyContent:"space-between",alignItems:"center",flexWrap:"wrap",gap:8}}>
        <div style={{fontSize:10,color:"#2e2e4a",fontStyle:"italic"}}>
          "Discipline is the bridge between goals and achievement."
        </div>
        <div style={{display:"flex",alignItems:"center",gap:8}}>
          <span style={{fontSize:10,color:"#4a4a6a"}}>{totalDone} / {totalTasks} tasks · {totalPct}%</span>
          <div style={{width:90,height:3,background:"#1a1a2e",borderRadius:2,overflow:"hidden"}}>
            <div style={{height:"100%",borderRadius:2,background:"linear-gradient(90deg,#7f77dd,#1d9e75)",
              width:`${totalPct}%`,transition:"width .4s"}}/>
          </div>
        </div>
      </div>

      {/* Modals */}
      {editDay && (
        <EditModal day={editDay} tasks={taskDefs[editDay]||[]}
          onSave={d=>handleSaveEdit(editDay,d)} onClose={()=>setEditDay(null)}/>
      )}
      {addDay && (
        <AddTaskModal day={addDay}
          onSave={t=>handleAddTask(addDay,t)} onClose={()=>setAddDay(null)}/>
      )}
    </div>
  );
}
