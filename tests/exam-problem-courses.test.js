'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const courses=require('../docs/course-context.js');
const code=fs.readFileSync(require.resolve('../docs/exam-problem-ui.js'),'utf8');
const escape=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

function readerHarness({advanced=true,key='legacy-1',manifest,details=[],saved=[],family,bodyOk=true}={}) {
  const registry=courses.createContext(advanced?'?course=advanced-algorithms':''),course=registry.current();
  const events=[],handlers={},storage=new Map();
  const meta={id:key,title:'Synthetic question',lead:'Synthetic introduction',pageStatus:advanced?'sample':undefined,viewVersion:'test-v1',startSection:'tools',notice:'<img src=x onerror=alert(1)>',sections:[['tools','כלים'],['basic','תרגיל'],['exam','שאלה']]};
  manifest||={schemaVersion:1,courseId:course.id,offeringId:course.offeringId,pages:[meta]};
  family||={id:key,legacyId:1,title:'Synthetic question',themeLabel:'Synthetic topic',rank:1,score:70,contentStatus:'needs-review',pageStatus:advanced?'sample':undefined,lessonUrl:'#exam-problem/'+key};
  const viewPrefix=advanced?`erdos:${course.id}:${course.offeringId}:exam-problem:view:v1:`:'erdos:exam-problem:view:v1:';
  const storageKey=viewPrefix+key+':test-v1';storage.set(storageKey,JSON.stringify(saved));
  const article={dataset:{problemId:key},querySelectorAll:()=>details.filter(detail=>detail.open)};
  details.forEach(detail=>{detail.dataset={};detail.isConnected=true;detail.closest=()=>article;});
  let resolveReady;const ready=new Promise(resolve=>{resolveReady=resolve;});
  const selectedCatalogue={load:async()=>{events.push('selected-catalogue');},family:id=>id===key?family:undefined};
  const context={
    window:{StudyCourses:registry,StudyCourseSetup:advanced?selectedCatalogue:undefined},
    location:{hash:'#exam-problem/'+key},state:{revision:0},currentPage:()=> 'exam-problem',render:resolveReady,
    document:{addEventListener:(type,handler)=>{handlers[type]=handler;},querySelector:()=>({}),querySelectorAll:selector=>selector==='.problem-body details'?details:[]},
    sessionStorage:{getItem:key=>storage.get(key)??null,setItem:(key,value)=>storage.set(key,value)},
    StudyMath:{text:escape,render:()=>{}},StudyExamDashboardEngine:{getLearned:()=>false},
    StudyExamDashboard:advanced?{load:()=>assert.fail('must not load ranked catalogue'),family:()=>assert.fail('must not read ranked catalogue')}:selectedCatalogue,
    StudyReference:{load:async()=>{assert.equal(advanced,false,'must not load another course glossary');events.push('glossary');},help:()=>{assert.equal(advanced,false);return '<p>Reference help</p>';},enhance:()=>{assert.equal(advanced,false);}},
    fetch:async url=>{events.push(url);return url.includes('.json')?{ok:true,json:async()=>manifest}:{ok:bodyOk,text:async()=>'<section id="problem-tools"><h2>Synthetic tools</h2></section>'};}
  };
  vm.createContext(context);vm.runInContext(code,context);
  const ui=context.window.StudyExamProblems;
  return {ui,context,events,handlers,storage,storageKey,details,meta,manifest,async open(){ui.reader();await ready;return ui.reader();}};
}

test('sample reader uses only selected-course assets and makes no academic or learning claims',async()=>{
  const h=readerHarness(),before=JSON.stringify(h.context.state),html=await h.open();h.ui.afterRender();
  assert.ok(h.events.some(event=>event.startsWith('./courses/advanced-algorithms/exam-problem-pages.json?')));
  assert.ok(h.events.some(event=>event.startsWith('./courses/advanced-algorithms/exam-problems/legacy-1.html?')));
  assert.equal(h.events.some(event=>event.startsWith('./data/')||event.startsWith('./exam-problems/')),false);
  assert.match(html,/class="exam-problem problem-template"/);assert.match(html,/דף לדוגמה/);
  assert.match(html,/data-problem-jump="problem-tools"/);
  assert.doesNotMatch(html,/נקודות עדיפות|בדירוג|undefined|data-problem-learned|Reference help/);
  assert.match(html,/&lt;img src=x onerror=alert\(1\)&gt;/);assert.doesNotMatch(html,/<img/);
  assert.equal(JSON.stringify(h.context.state),before);
});

test('foreign course manifests and unregistered question routes never fetch lesson bodies',async()=>{
  for(const manifest of [
    {courseId:'random-algorithms',offeringId:'2026-s3',pages:[{id:'legacy-1'}]},
    {pages:[{id:'legacy-1'}]},
    {courseId:'advanced-algorithms',offeringId:'wrong-offering',pages:[{id:'legacy-1'}]},
    {courseId:'advanced-algorithms',offeringId:'exam-prep',pages:[{id:'different-question'}]}
  ]) {
    const h=readerHarness({manifest}),html=await h.open();
    assert.match(html,/data-problem-retry/);
    assert.equal(h.events.some(event=>event.includes('.html')),false);
    assert.equal(h.events.includes('selected-catalogue'),false);
  }
});

test('an unregistered sample link cannot be used to bypass catalogue availability',async()=>{
  const h=readerHarness({family:{id:'legacy-1',lessonUrl:null,contentStatus:'needs-review'}}),html=await h.open();
  assert.match(html,/דף הדוגמה הזה עדיין אינו זמין/);
  assert.equal(h.events.some(event=>event.includes('.html')),false);
});

test('sample disclosure state follows stable IDs after content is inserted or reordered',async()=>{
  const details=[{id:'new-hint'},{id:'exam-solution'},{id:'prep-solution'}];
  const h=readerHarness({details,saved:['prep-solution']}),before=JSON.stringify(h.context.state);
  await h.open();h.ui.afterRender();
  assert.deepEqual(details.map(detail=>detail.open),[false,false,true]);
  details[1].open=true;h.handlers.toggle({target:details[1]});
  assert.deepEqual(JSON.parse(h.storage.get(h.storageKey)),['exam-solution','prep-solution']);
  assert.equal(JSON.stringify(h.context.state),before);
  assert.equal([...h.storage.keys()].some(key=>key.startsWith('erdos:exam-problem:view:')),false);
});

test('legacy reader keeps its ranked presentation, glossary, study action and numeric disclosure state',async()=>{
  const details=[{id:''},{id:''}],h=readerHarness({advanced:false,key:'synthetic-lesson',details,saved:[1]});
  const html=await h.open();h.ui.afterRender();
  assert.ok(h.events.some(event=>event.startsWith('./data/exam-problem-pages.json?')));
  assert.ok(h.events.some(event=>event.startsWith('./exam-problems/synthetic-lesson.html?')));
  assert.match(html,/נקודות עדיפות/);assert.match(html,/data-problem-learned="synthetic-lesson"/);
  assert.match(html,/Reference help/);assert.doesNotMatch(html,/class="exam-problem problem-template"/);
  assert.deepEqual(details.map(detail=>detail.open),[false,true]);
  h.handlers.toggle({target:details[1]});assert.deepEqual(JSON.parse(h.storage.get(h.storageKey)),[1]);
});

test('missing sample body shows an honest recoverable load error',async()=>{
  const h=readerHarness({bodyOk:false}),html=await h.open();
  assert.match(html,/דף הלימוד לא נטען/);assert.match(html,/data-problem-retry/);
  assert.doesNotMatch(html,/סוף דף הדוגמה/);
});

test('verbatim import preserves the supplied title and adds no teaching introduction or completion claim',async()=>{
  const h=readerHarness();
  Object.assign(h.meta,{title:'Supplied title — unchanged',lead:'',instruction:'',notice:'',contentMode:'verbatim'});
  const html=await h.open();
  assert.match(html,/Supplied title — unchanged/);
  assert.match(html,/problem-verbatim/);
  assert.doesNotMatch(html,/problem-lead|problem-instruction|problem-preview-notice|הדוגמה כוללת הסבר|data-problem-learned/);
  assert.match(html,/data-problem-jump="problem-tools"/);
  assert.match(html,/חזרה למפה/);
});
