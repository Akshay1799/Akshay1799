import {readFile,writeFile} from 'node:fs/promises';
const user='Akshay1799';
const file=new URL('./README.md',import.meta.url);
async function get(url){
  const r=await fetch(url);
  if(!r.ok) throw Error('GitHub returned '+r.status);
  return r.text();
}
const offline=process.argv.includes('--local');
const graph=await (offline?readFile('../contrib','utf8'):get('https://github.com/users/'+user+'/contributions'));
const total=graph.match(/([\d,]+)\s+contributions\s+in the last year/i)?.[1];
const date=[...graph.matchAll(/data-date="([\d-]+)"/g)].map(m=>m[1]).sort().at(-1);
const counts=new Map();
for(let page=1;;page++){
 const repos=JSON.parse(await (offline?readFile('../repos.json','utf8'):get('https://api.github.com/users/'+user+'/repos?per_page=100&page='+page)));
 for(const r of repos) if(!r.private&&!r.fork&&r.language) counts.set(r.language,(counts.get(r.language)||0)+1);
 if(repos.length<100||offline)break;
}
if(!total||!date||!counts.size) throw Error('Incomplete data. README unchanged.');
const languages=[...counts].sort((a,b)=>b[1]-a[1]).map(([l,n])=>l+' **'+n+'**').join(' · ');
const stats='**'+total+' contributions** in the year ending '+date+' · [View activity](https://github.com/'+user+'#year-link-'+date.slice(0,4)+')\n\nPublic repositories by primary language, excluding forks\n\n'+languages;
const old=await readFile(file,'utf8');
await writeFile(file,old.replace(/<!-- stats -->[\s\S]*?<!-- end -->/,'<!-- stats -->\n'+stats+'\n<!-- end -->'));
