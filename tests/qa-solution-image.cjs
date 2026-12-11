const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync(require('node:path').join(__dirname,'../index.html'),'utf8');
const code=html.slice(html.indexOf('function qaPreparedSolutions(week)'),html.indexOf('function openQaModalFromHistory'));
function render(item){
  const area={style:{},innerHTML:''},pdf={replaceChildren(){},appendChild(){},hidden:false};
  const c={URL,location:{href:'https://example.com/'},escHtml:s=>String(s).replace(/[&<>"']/g,ch=>'&#'+ch.charCodeAt(0)+';'),document:{getElementById:id=>id==='qa-solution-area'?area:pdf,createElement:()=>({})}};
  vm.createContext(c);vm.runInContext(code,c);
  c.renderQaPreparedSolution({sol_text:'QA_SOLUTIONS_V1\n'+JSON.stringify({items:{'3':item}})},3);
  return area.innerHTML;
}
const withImg=render({answer:'②',explanation:'풀이',image:'https://x.supabase.co/a/03.png'});
assert.match(withImg,/<img src="https:\/\/x\.supabase\.co\/a\/03\.png"/);assert.doesNotMatch(withImg,/white-space:pre-wrap/);
const bad=render({answer:'②',explanation:'풀이',image:'javascript:alert(1)'});
assert.doesNotMatch(bad,/<img/);assert.match(bad,/풀이/);
console.log('PASS: QnA solution shows a handwritten image when given, text otherwise, and rejects non-http image URLs');
