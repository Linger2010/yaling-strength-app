import {exerciseImages} from './exercise-images.js';
import {groups,months,title} from './model.js';
const main=document.querySelector('#main'),sync=document.querySelector('#sync'),nav=document.querySelector('#nav'),refresh=document.querySelector('#refresh');let data=null,tab='workout',selectedDate='',selectedExercise='',busy=false,seconds=0,timer=null;const checks=new Map(),expandedDays=new Map();
function el(tag,txt,cls){const n=document.createElement(tag);if(txt!==undefined)n.textContent=txt;if(cls)n.className=cls;return n;}
function add(p,tag,txt,cls){const n=el(tag,txt,cls);p.append(n);return n;}
function card(p){return add(p,'section',undefined,'card');}
function button(p,text,fn){const b=add(p,'button',text);b.onclick=fn;return b;}
function markdown(p,text,withChecks=false){let section=p;for(const line of String(text||'').split('\n')){const l=line.trim();if(!l)continue;if(/^\|/.test(l)){const c=l.slice(1,-1).split('|').map(x=>x.trim());if(/^[-: ]+$/.test(c[0])||/^(Block|Date|Exercise)$/i.test(c[0]))continue;const b=card(p);add(b,'h3',c.slice(0,2).join(' · '));if(c.length>2)add(b,'p',c.slice(2).filter(Boolean).join(' · '));continue;}if(/^#{1,6}\s/.test(l)){section=card(p);add(section,'h3',l.replace(/^#+\s*/,''));}else{const clean=l.replace(/\[([^\]]+)\]\([^)]+\)/g,'$1').replace(/\*\*/g,'').replace(/^[-*]\s/,'');if(withChecks&&/^[-*]\s/.test(l)){const label=add(section,'label',undefined,'check'),input=el('input');input.type='checkbox';const key=l;input.checked=checks.get(key)||false;input.onchange=()=>checks.set(key,input.checked);label.append(input,el('span',clean));}else if(section.classList.contains('coach-content')){for(const sentence of clean.split(/(?<=[.!?])\s+(?=[A-Z])/))add(section,'p',sentence);}else add(section,'p',clean);}}}
function workoutPlan(p,text){
 let day=null,section=p,dayKey='',blockKey='',index=0,blockRest='';
 function renderExerciseNote(body,type,value){const labels={historical:'Previous performance',focus:'Technique',occupied:'If the equipment is occupied',heavy:'If it is too heavy',fallback:'Alternatives & modifications',progress:'Progression'};const wrap=add(body,type==='fallback'?'details':'div',undefined,'exercise-note exercise-'+type);add(wrap,type==='fallback'?'summary':'h5',labels[type]);add(wrap,'p',value);}
 function dose(body,value){const m=value.match(/^(\d+)\s*[×x]\s*([^,;]+),\s*(.+)$/i);if(!m){add(body,'p',value,'exercise-dose');return;}const grid=add(body,'div',undefined,'dose-grid');for(const [label,val] of [['Sets',m[1]],['Reps / time',m[2]],['Load / guidance',m[3]]]){const cell=add(grid,'div',undefined,'dose-cell');add(cell,'span',label,'dose-label');if(label==='Load / guidance'){const pieces=val.split(/;\s*(?=trial|no |fallback|start|adjust|use |if |machine|progress)/i);add(cell,'strong',pieces.shift(),'dose-value');if(pieces.length)renderExerciseNote(body,'progress',pieces.join('; '));}else add(cell,'strong',val,'dose-value');}}
 function flushRest(){if(blockRest){add(section,'p',blockRest,'block-rest');blockRest='';}}
 for(const raw of String(text||'').split('\n')){
  const l=raw.trim();if(!l)continue;
  const heading=l.match(/^(#{1,6})\s+(.+)$/);
  if(heading){
   flushRest();
   const level=heading[1].length,name=heading[2];
   if(level===1){add(p,'h2',name,'workout-week');day=null;section=p;dayKey='';blockKey='';}
   else if(level===2){
    const panel=add(p,'details',undefined,'card workout-day workout-day-toggle');
    const summary=add(panel,'summary',undefined,'workout-day-summary');
    const split=name.split(' · ');const date=split.shift();
    add(summary,'span',date,'workout-day-date');
    if(split.length)add(summary,'span',split.join(' · '),'workout-day-subtitle');
    day=add(panel,'div',undefined,'workout-day-content');
    const key=name;panel.open=expandedDays.get(key)??false;
    panel.addEventListener('toggle',()=>expandedDays.set(key,panel.open));
    section=day;dayKey=name;blockKey='';
   }
   else{if(!day){day=card(p);day.classList.add('workout-day');}section=add(day,'section',undefined,'workout-block');if(/^(Warm-up|Cooldown)/i.test(name))section.classList.add('workout-prep');if(/^Coaching notes/i.test(name)){section.classList.add('workout-notes');const fold=add(section,'details');add(fold,'summary',name);section=add(fold,'div',undefined,'coach-content');}else add(section,'h4',name);blockKey=name;}
   continue;
  }
  if(/^\|/.test(l)){markdown(section,l);continue;}
  const clean=l.replace(/\[([^\]]+)\]\([^)]+\)/g,'$1').replace(/\*\*/g,'').replace(/^[-*]\s/,'');
  if(/^[-*]\s/.test(l)){
   if(/^Rest:\s*/i.test(clean)&&/^Block\s/i.test(blockKey)){blockRest=clean;continue;}
   const exercise=clean.match(/^(.+?)\s+—\s+(.+)$/);
   const key=JSON.stringify([dayKey,blockKey,index++,l]);
   const input=el('input');input.type='checkbox';input.checked=checks.get(key)||false;input.onchange=()=>checks.set(key,input.checked);
   if(!exercise){const label=add(section,'label',undefined,'check');label.append(input,el('span',clean));continue;}
   const name=exercise[1],details=exercise[2],row=add(section,'div',undefined,'exercise-row');
   const src=exerciseImages[name.replace(/^[A-Z]\d+\.\s*/i,'').toLowerCase()];
   if(src){const img=add(row,'img',undefined,'exercise-thumb');img.src=src;img.alt=name+' reference illustration';img.loading='lazy';img.decoding='async';img.addEventListener('error',()=>img.remove());}
   const body=add(row,'div',undefined,'exercise-copy'),head=add(body,'label',undefined,'exercise-title');
   head.append(input,el('span',name));
   const normalized=details.replace(/;\s*(?=(?:Focus|Historical|If occupied|If too heavy|Fallback):)/gi,'. ');const parts=normalized.match(/^(.+?)(?:;\s*rest\s+(.+?))?(?:\.\s+(.+))?$/i);
   if(parts){
    dose(body,parts[1]);
    if(parts[2]){
     const rest=parts[2].trim();
     if(/^Block\s/i.test(blockKey)){
      if(!/^transition\b/i.test(rest)){
       const duration=rest.match(/^(\d+(?:[–-]\d+)?)\s*(?:s|sec|seconds)\b/i);
       if(duration)blockRest='Rest: '+duration[1]+' seconds '+(/superset|tri-set/i.test(blockKey)?'after each round':'after each set');
       else blockRest='Rest: '+rest;
      }
     }else add(body,'p','Rest: '+rest,'exercise-rest');
    }
    if(parts[3]){
     const parsedNotes=[];
     const notes=parts[3].split(/(?=\b(?:Focus|Historical|If occupied|If too heavy|Fallback):\s*)/i).filter(s=>s.trim());
     for(const note of notes){
      const m=note.trim().match(/^(Focus|Historical|If occupied|If too heavy|Fallback):\s*(.*)$/i);
      const type=m?m[1].toLowerCase().replace('if occupied','occupied').replace('if too heavy','heavy'):'focus';
      const value=m?m[2]:note.trim();
      const item={type,value};
      parsedNotes.push(item);
     }
     for(const item of parsedNotes.sort((a,b)=>({historical:0,focus:1,occupied:2,heavy:3,fallback:4}[a.type]-{historical:0,focus:1,occupied:2,heavy:3,fallback:4}[b.type]))) renderExerciseNote(body,item.type,item.value);
    }
   }else add(body,'p',details,'exercise-dose');
  }
  else if(/^Focus:\s*/i.test(clean)){const para=add(section,'p',undefined,'day-focus');add(para,'strong','Focus: ');para.append(document.createTextNode(clean.replace(/^Focus:\s*/i,'')));}
  else add(section,'p',clean);
 }
 flushRest();
}
function record(p,r){const b=card(p);add(b,'h3',r.exercise);add(b,'div',r.status==='skipped'?'Skipped':r.actual||r.load||'Load not recorded','load');add(b,'p',(r.date||'')+' · '+(r.sets_reps||''),'muted');if(r.actual&&r.actual!==r.load)add(b,'p','Original target: '+r.load);if(r.rest)add(b,'p','Rest: '+r.rest);if(r.notes)add(b,'p',r.notes);return b;}
function session(p,s){add(p,'h2',title(s));add(p,'p',s.date+' · '+s.status,'muted');const details=(s.details||'').split('\n').filter(l=>!l.startsWith('|')&&!/^###/.test(l)).join('\n');markdown(p,details);for(const r of data.records.filter(r=>r.date===s.date))record(p,r);}
function render(){if(!data)return;main.replaceChildren();nav.hidden=false;refresh.hidden=false;for(const b of nav.querySelectorAll('button')){b.classList.toggle('active',b.dataset.tab===tab);b.setAttribute('aria-current',b.dataset.tab===tab?'page':'false');}
if(tab==='workout'){add(main,'h2','Current workout');workoutPlan(main,data.current);const credit=add(main,'p','Reference illustrations: AI-generated, not independently form-verified. Follow the written coaching cues.','muted exercise-credit');const source=add(credit,'a',' Image source (CC0).');source.href='https://github.com/MarvinNazari/exercise-images';source.target='_blank';source.rel='noopener noreferrer';const t=card(main);add(t,'div','Rest timer','label');const display=add(t,'div',String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0'),'timer');for(const n of [60,90,120])button(t,n+' sec',()=>{seconds=n;clearInterval(timer);const tick=()=>{const d=document.querySelector('.timer');if(d)d.textContent=String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0');};tick();timer=setInterval(()=>{seconds=Math.max(0,seconds-1);tick();if(!seconds)clearInterval(timer);},1000);});button(t,'Stop',()=>{clearInterval(timer);seconds=0;display.textContent='00:00';});const s=[...data.sessions].sort((a,b)=>b.date.localeCompare(a.date))[0];if(s){add(main,'h2','Last completed session');session(main,s);}}
if(tab==='history'){add(main,'h2','Training history');add(main,'p',data.sessions.length+' recorded sessions','muted');if(selectedDate){button(main,'Back to all workouts',()=>{selectedDate='';render();});const s=data.sessions.find(s=>s.date===selectedDate);if(s)session(main,s);}else for(const s of [...data.sessions].sort((a,b)=>b.date.localeCompare(a.date))){const b=button(main,s.date+' · '+title(s),()=>{selectedDate=s.date;render();});b.className='full';}}
if(tab==='progress'){add(main,'h2','Your progress');const g=groups(data.records),grid=add(main,'div',undefined,'grid');for(const [label,n] of [['Completed workouts',data.sessions.filter(s=>s.status==='completed').length],['Completed exercise entries',data.records.filter(r=>r.status==='completed').length]]){const c=card(grid);add(c,'div',String(n),'stat');add(c,'div',label,'muted');}const b=card(main);add(b,'h3','Monthly frequency');const m=months(data.sessions),max=Math.max(1,...m.map(x=>x[1]));for(const [month,n] of m){const row=add(b,'div',undefined,'barrow');add(row,'span',month);const track=add(row,'div',undefined,'track');const bar=add(track,'div',undefined,'bar');bar.style.width=(n/max*100)+'%';add(row,'span',String(n));}add(b,'p','Only recorded sessions are counted.','muted');add(main,'h3','Complete exercise timeline');const sel=add(main,'select');sel.setAttribute('aria-label','Choose exercise');sel.append(new Option('Choose an exercise',''));for(const [k,v] of g)sel.append(new Option(k+' ('+v.length+')',k));sel.value=selectedExercise;sel.onchange=()=>{selectedExercise=sel.value;render();};const rows=g.find(x=>x[0]===selectedExercise)?.[1]||[];if(rows.length){add(main,'p','Original load ranges and reported results are preserved.','muted');for(const r of [...rows].sort((a,b)=>a.date.localeCompare(b.date)))record(main,r);}}
if(tab==='more'){add(main,'h2','Training schedule');markdown(main,data.schedule);add(main,'h2','Training status');markdown(main,data.status);add(main,'h2','Equipment');markdown(main,data.equipment);}}
async function load(){if(busy)return;busy=true;try{const q=data?'?revision='+encodeURIComponent(data.revision):'';const r=await fetch('/api/data'+q,{cache:'no-store',credentials:'same-origin'});const d=await r.json();if(!r.ok)throw Error(d.error||'Sync failed');if(!d.unchanged){if(data&&data.current!==d.current)checks.clear();data=d;render();}sync.textContent='Synced '+new Date(d.checkedAt).toLocaleTimeString()+' · '+d.revision.slice(0,7);}catch(e){sync.textContent='Not synced · '+(data?'Showing last loaded data. ':'')+e.message;if(!data){main.replaceChildren();button(main,'Retry',load);}}finally{busy=false;}}
nav.addEventListener('click',e=>{const b=e.target.closest('button[data-tab]');if(b){tab=b.dataset.tab;render();}});refresh.onclick=load;document.addEventListener('visibilitychange',()=>{if(!document.hidden)load();});window.addEventListener('focus',load);setInterval(()=>{if(data&&!document.hidden&&tab==='workout')load();},15000);load();
