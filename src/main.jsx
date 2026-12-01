import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { createClient } from '@supabase/supabase-js';
import { Gift, Snowflake, Sparkles, LockKeyhole, RotateCcw, PartyPopper, ChevronDown, Heart } from 'lucide-react';
import './style.css';

const participants = ['Thanveer','Arnab','Jeevan','Retish','Bhargav','Sowmya','Sailooshi','Lata','Meenaj','Kavya Kore','Susmitha','Zaid'];
const url = import.meta.env.VITE_SUPABASE_URL;
const anon = import.meta.env.VITE_SUPABASE_ANON_KEY;
const supabase = url && anon && !anon.includes('PASTE_') ? createClient(url, anon) : null;

function App(){
 const [name,setName]=useState(''); const [code,setCode]=useState(''); const [busy,setBusy]=useState(false); const [status,setStatus]=useState(''); const [recipient,setRecipient]=useState(''); const [phase,setPhase]=useState('entry'); const [adminOpen,setAdminOpen]=useState(false); const [adminKey,setAdminKey]=useState(''); const [adminBusy,setAdminBusy]=useState(false);
 const isConfig=supabase;
 const draw=async()=>{
  setStatus(''); if(!name||!code.trim()){setStatus('Choose your name and enter your personal access code.');return}
  if(!supabase){setStatus('Website configuration is missing. Add the Supabase URL and anon key in the deployment environment.');return}
  setBusy(true);setPhase('spinning');
  const {data,error}=await supabase.rpc('draw_secret_santa',{p_name:name,p_code:code.trim()});
  if(error){setBusy(false);setPhase('entry');setStatus(error.message.toLowerCase().includes('invalid')?'Name or access code is incorrect.':error.message);return}
  setRecipient(data);setTimeout(()=>{setBusy(false);setPhase('result')},2400);
 };
 const reset=async()=>{
  if(!adminKey.trim()){setStatus('Enter the organizer reset key.');return}
  if(!confirm('Reset this event? All saved assignments will be cleared.'))return;
  setAdminBusy(true);setStatus('');
  const {error}=await supabase.functions.invoke('admin-reset',{body:{admin_key:adminKey.trim()}});
  setAdminBusy(false);setStatus(error?'Reset failed. Verify the reset function and organizer key.':'Event reset successfully. Everyone can draw again.');
 };
 const restart=()=>{setPhase('entry');setRecipient('');setStatus('Your draw is saved. You cannot draw again for this event.');};
 return <div className="page"><div className="snow" aria-hidden="true">✦ · ❄ · ✧ · ❄ · ✦</div><main className="wrap">
  <header className="hero"><div className="ornaments"><span>🎄</span><span>🎁</span></div><div className="eyebrow">A little holiday magic</div><h1>Secret Santa</h1><p>One team. One surprise. One secret to keep.</p><div className="pill"><Sparkles size={13}/> TEAM 12 · PRIVATE DRAW</div></header>
  <section className="panel">
   {phase==='entry'&&<div className="entry fade"><div className="panel-heading"><div className="icon"><Gift size={21}/></div><div><h2>Ready to draw?</h2><p>Your surprise is waiting.</p></div></div>
    <div className="field"><label htmlFor="participant">Your name</label><select id="participant" value={name} onChange={e=>setName(e.target.value)}><option value="">Choose your name</option>{participants.map(n=><option key={n}>{n}</option>)}</select></div>
    <div className="field"><label htmlFor="access">Personal access code</label><div className="input-wrap"><LockKeyhole size={16}/><input id="access" type="password" autoComplete="off" placeholder="Enter your private code" value={code} onChange={e=>setCode(e.target.value)} onKeyDown={e=>e.key==='Enter'&&draw()}/></div></div>
    <button className="primary btn" onClick={draw} disabled={busy}><Gift size={17}/>{busy?'Preparing your draw…':'Spin & reveal my person'}</button>
    <div className="privacy"><LockKeyhole size={14}/><span>Your result is private. Each participant can draw once. Keep your access code and recipient secret.</span></div>
   </div>}
   {phase==='spinning'&&<div className="spin-view fade"><div className="spin-gift"><Gift size={52}/><Sparkles className="spark s1"/><Sparkles className="spark s2"/></div><div className="eyebrow">The magic is happening</div><h2 className="shuffle">Finding your person…</h2><p>Hold on to the suspense 🎄</p><div className="spinner"><span>❄</span><span>✦</span><span>❄</span></div></div>}
   {phase==='result'&&<div className="result fade"><div className="confetti">🎉 ✨ 🎄 ✨ 🎉</div><div className="eyebrow">YOUR SECRET SANTA ASSIGNMENT</div><div className="recipient-card"><div className="gift-big">🎁</div><p>You are gifting to</p><h2>{recipient}</h2></div><p className="keep">Keep it secret. Make it magical. 💫</p><button className="secondary btn" onClick={restart}>Done <Heart size={16}/></button></div>}
   {status&&<div className="status" role="status">{status}</div>}
   <div className="organizer"><button className="organizer-toggle" onClick={()=>setAdminOpen(v=>!v)}><span>Organizer · Reset this event</span><ChevronDown size={16} className={adminOpen?'rotate':''}/></button>{adminOpen&&<div className="admin-box"><label>Organizer reset key</label><input type="password" placeholder="Organizer key" value={adminKey} onChange={e=>setAdminKey(e.target.value)}/><button className="secondary btn" onClick={reset} disabled={adminBusy||!isConfig}><RotateCcw size={15}/>{adminBusy?'Resetting…':'Reset all draws'}</button><p>Only the organizer should use this. Reset clears every assignment for the next draw.</p></div>}</div>
  </section><footer><Snowflake size={13}/> Made for your team · Keep the surprise alive <Snowflake size={13}/></footer>
  {!isConfig&&<div className="config-note">Setup required: configure <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code> before deployment.</div>}
 </main></div>
}

createRoot(document.getElementById('root')).render(<App/>);
