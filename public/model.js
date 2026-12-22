// Equivalent names, matching the aliases in the training repository's generate-exercise-progression.mjs.
const aliases=new Map([['seated shoulder press','seated db shoulder press'],['db bench press','flat db bench press'],['deadbug','dead bug'],['med ball chest pass to wall','medicine ball chest pass'],['suitcase db march','suitcase march']]);
export function normalize(s){const k=s.toLowerCase().replace(/dumbbells?/g,'db').replace(/[()]/g,'').replace(/\s+/g,' ').trim();return aliases.get(k)??k;}
export function groups(records){const map=new Map();for(const r of records){if(r.status!=='completed')continue;const k=normalize(r.exercise);if(!map.has(k))map.set(k,[]);map.get(k).push(r);}return [...map.entries()].sort((a,b)=>a[0].localeCompare(b[0]));}
export function months(sessions){const m={};for(const s of sessions){if(s.status!=='completed')continue;const k=s.date.slice(0,7);m[k]=(m[k]||0)+1;}return Object.entries(m).sort();}
export function lastCompleted(sessions){return sessions.filter(s=>s.status==='completed').sort((a,b)=>b.date.localeCompare(a.date))[0];}
export function title(s){return (s.details||'').split('\n')[0].replace(/^#+\s*/,'').replace(/^\d{4}-\d\d-\d\d\s*\([^)]*\)\s*·\s*/,'')||s.date;}
