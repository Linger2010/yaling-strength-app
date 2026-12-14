export function normalize(s){let k=s.toLowerCase().replace(/dumbbells?/g,'db').replace(/[()]/g,'').replace(/\s+/g,' ').trim();if(k==='seated shoulder press')k='seated db shoulder press';return k;}
export function groups(records){const map=new Map();for(const r of records){if(r.status!=='completed')continue;const k=normalize(r.exercise);if(!map.has(k))map.set(k,[]);map.get(k).push(r);}return [...map.entries()].sort((a,b)=>a[0].localeCompare(b[0]));}
export function months(sessions){const m={};for(const s of sessions){if(s.status!=='completed')continue;const k=s.date.slice(0,7);m[k]=(m[k]||0)+1;}return Object.entries(m).sort();}
export function title(s){return (s.details||'').split('\n')[0].replace(/^#+\s*/,'').replace(/^\d{4}-\d\d-\d\d\s*\([^)]*\)\s*·\s*/,'')||s.date;}
