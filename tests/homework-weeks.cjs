const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync(require('node:path').join(__dirname,'../index.html'),'utf8'),ctx={};vm.createContext(ctx);
for(const name of ['renderHomeworkEntry','examQuestionNumber','parseHomeworkWrongNumbers']){let a=html.indexOf('function '+name+'('),b=html.indexOf('\n}',a)+2;vm.runInContext(html.slice(a,b),ctx);}
const loadFn=n=>{const a=html.indexOf('function '+n+'(');if(a<0)throw Error('missing '+n);const line=html.slice(a,html.indexOf('\n',a)).trim();const one=(line.match(/\{/g)||[]).length===(line.match(/\}/g)||[]).length;vm.runInContext(one?line:html.slice(a,html.indexOf('\n}',a)+2),ctx);};
["sHomeworkAllowsWrongOnly","sHomeworkNumbersOnly"].forEach(loadFn);
ctx.renderSExamListCards=xs=>xs.map(x=>x.name).join('|');
const out=ctx.renderHomeworkEntry([{name:'치동 3주차',clinic_week:'9월 2주차',created_at:'2026-09-12'},{name:'치동 4주차',clinic_week:'9월 4주차',created_at:'2026-09-19'},{name:'치동 1주차',clinic_week:'10월 1주차',created_at:'2026-10-01'}],[]);
assert.ok(out.indexOf('10월 1주차')<out.indexOf('9월 4주차'));assert.ok(out.indexOf('9월 4주차')<out.indexOf('9월 3주차'));assert.equal((out.match(/ open/g)||[]).length,1);assert.ok(ctx.renderHomeworkEntry([],[]).includes('없어요'));
const e={total_q:4,questions:[{num:51},{num:87},{num:'B1'},{num:'B18'}]};assert.equal(ctx.examQuestionNumber(e,2),'B1');assert.equal(JSON.stringify(ctx.parseHomeworkWrongNumbers('51, b1 B18 51',e)),'[0,2,3]');assert.throws(()=>ctx.parseHomeworkWrongNumbers('1',e));assert.equal(ctx.examQuestionNumber({questions:[{num:'<img>'}]},0),1);
console.log('PASS: week ordering, latest expanded, empty list, numeric and B question numbers');
for(const name of ['qaPreparedSolutions','qaProblemNumbers']){let a=html.indexOf('function '+name+'('),b=html.indexOf('\n}',a)+2;vm.runInContext(html.slice(a,b),ctx);}
assert.equal(JSON.stringify(ctx.qaProblemNumbers({prob_count:2,sol_text:'QA_SOLUTIONS_V1\n'+JSON.stringify({numbers:[87,'B1']})})),'[87,"B1"]');
assert.equal(JSON.stringify(ctx.qaProblemNumbers({prob_count:2,sol_text:''})),'[1,2]');
assert.equal(JSON.stringify(ctx.qaProblemNumbers({prob_count:2,sol_text:'QA_SOLUTIONS_V1\n'+JSON.stringify({numbers:['B1','B1']})})),'[1,2]');
console.log('PASS: QnA original labels and legacy fallback');

loadFn('isClosedFinalHomework');
const winter=n=>({name:'겨울방학 '+n+'주차 모의고사',clinic_week:'겨울방학 '+n+'주차',created_at:'2026-12-22'});
const december=ctx.renderHomeworkEntry([winter(10),winter(1)],[]);
assert.match(december,/open[^>]*><summary[^>]*>12월 모고 입력 · 겨울방학 1주차/);
for(const name of ['기말대비 1주차','파이널 2차'])assert.ok(ctx.isClosedFinalHomework({name,created_at:'2026-11-22'}));
assert.ok(!ctx.isClosedFinalHomework(winter(1)));
const prep=ctx.renderHomeworkEntry([
 {name:'기존 6주차',clinic_week:'6주차',created_at:'2026-10-01'},
 {name:'한백고 기말대비 1주차',clinic_week:'기말대비 1주차',created_at:'2026-10-24'},
 {name:'치동고 기말대비 1주차',clinic_week:'기말대비 1주차',created_at:'2026-10-25'}
],[]);
assert.ok(prep.includes('기말대비 1주차 과제 · 2개'));
assert.ok(!prep.includes('10월 1주차 과제'));
assert.ok(prep.indexOf('기말대비 1주차 과제')<prep.indexOf('10월 6주차 과제'));
console.log('PASS: exam preparation labels preserved and separated from calendar weeks');
