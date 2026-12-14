const key='thrive-daily-free-v1';
export const choices={mood:['Low','Okay','Good'],sleep:['Poorly','Fairly well','Well'],energy:['Low','Steady','High']};
export function dayKey(d=new Date()){return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');}
export function lastSeven(d=new Date()){return Array.from({length:7},(_,i)=>new Date(d.getFullYear(),d.getMonth(),d.getDate()-i,12));}
export function clean(entries){
 const result=Object.create(null);
 if(entries&&typeof entries==='object')for(const [k,v] of Object.entries(entries)){
  if(/^\d{4}-\d{2}-\d{2}$/.test(k)&&v&&Object.entries(choices).every(([name,vals])=>vals.includes(v[name])))result[k]={mood:v.mood,sleep:v.sleep,energy:v.energy};
 }
 return result;
}
export function stage(n){return n===0?'🪴':n<3?'🌱':n<7?'🌿':'🌻';}
if(typeof document!=='undefined'){
 const get=id=>document.getElementById(id),form=get('checkin-form'),status=get('save-status');
 let entries=Object.create(null);
 try{entries=clean(JSON.parse(localStorage.getItem(key)||'{}'));}catch{status.textContent='Saved history is unavailable in this browser.';}
 const long=new Intl.DateTimeFormat('en-US',{dateStyle:'full'}), short=new Intl.DateTimeFormat('en-US',{weekday:'short',month:'short',day:'numeric'});
 function draw(loadForm=false){
  const now=new Date(),today=dayKey(now), entry=entries[today],days=Object.keys(entries).length;
  get('today').textContent=long.format(now);get('submit').textContent=entry?'Update today’s check-in':'Save today’s check-in';
  get('plant').textContent=stage(days);get('garden-count').textContent=days+' '+(days===1?'day':'days')+' cared for';
  get('garden-note').textContent=days?'Your plant grows when you show up, whatever kind of day it is.':'Your first check-in plants a seed.';
  get('history').replaceChildren(...lastSeven(now).map(d=>{
   const li=document.createElement('li'), label=document.createElement('strong'), value=document.createElement('span'), row=entries[dayKey(d)];
   label.textContent=dayKey(d)===today?'Today':short.format(d);
   value.textContent=row?'Mood: '+row.mood+' · Sleep: '+row.sleep+' · Energy: '+row.energy:'No check-in';
   li.append(label,value);return li;
  }));
  get('remove').disabled=!days;
  if(loadForm){form.reset();if(entry)for(const n of Object.keys(choices))form.elements[n].value=entry[n];}
 }
 form.addEventListener('submit',e=>{
  e.preventDefault();const today=dayKey(),had=!!entries[today],data=Object.fromEntries(new FormData(form));
  const fresh=clean({...entries,[today]:data});if(!fresh[today]){status.textContent='Choose one answer for each question.';return;}
  try{localStorage.setItem(key,JSON.stringify(fresh));entries=fresh;draw();status.textContent=had?'Today’s check-in was updated.':'Check-in saved. You showed up for yourself today.';}catch{status.textContent='This browser could not save your check-in. Nothing was sent or stored by the app.';}
 });
 get('remove').addEventListener('click',()=>{if(!confirm('Delete all Thrive Daily check-in history in this browser? This can’t be undone.'))return;
  try{localStorage.removeItem(key);entries=Object.create(null);draw(true);status.textContent='Check-in history deleted from this browser.';}catch{status.textContent='Could not clear stored data. You can also clear this site’s data in your browser settings.';}
 });
 draw(true);
}
