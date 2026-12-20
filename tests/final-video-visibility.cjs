const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync('index.html','utf8');
for(const m of html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g))if(m[1].trim())new vm.Script(m[1]);
const ids=JSON.parse(fs.readFileSync('archived-final-video-ids.json'));
assert.equal(ids.length,62);assert.equal(new Set(ids).size,62);
const kept=['v1797152298197','v1797152407478','v1797152482044','v1797758084615','v1797758149515','v1797758211841','v1797758376028','v1797758409044'];
const ctx={session:{id:'s1',role:'student'},db:{videos:[],access:ids.map(video_id=>({student_id:'s1',video_id,access_kind:'review',granted_at:'2026-12-20T00:00:00Z'}))},isAccessExpired:()=>false};
vm.createContext(ctx);
vm.runInContext(html.slice(html.indexOf('const archivedMidtermVideoIds='),html.indexOf('function reviewVideoVisible')),ctx);
vm.runInContext(html.match(/function makeupVideos\(\)\{[^\n]+/)[0],ctx);
for(const category of ['review','clinic','makeup']){
  ctx.db.videos=ids.map(id=>({id,category})).concat(kept.map(id=>({id,category})),[{id:'future-upload',category}]);
  for(const id of ids)assert.equal(ctx.studentVideoInScope({id}),false,'existing grants must not reopen finals');
  const list=category==='review'?'reviewVideos':category==='clinic'?'clinicVideos':'makeupVideos';
  assert.deepEqual(Array.from(ctx[list](),v=>v.id),[...kept,'future-upload']);
  ctx.session.role='teacher';assert.equal(ctx[list]().length,ids.length+kept.length+1);ctx.session.role='student';
}
assert.match(html,/if\(!v\|\|!studentVideoInScope\(v\)/,'new request gate');
assert.match(html,/session.role==='student'&&!studentVideoInScope\(v\)/,'playback gate');
assert.match(html,/isArchivedFinalVideo\(v\)\?'<span class="badge none">기말대비 · 학생에게 숨김/);
console.log('PASS: 62 finals closed, existing grants blocked, 8 retained videos and future uploads available, teacher history retained.');
