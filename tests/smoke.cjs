const fs=require('fs'),path=require('path'),dir=fs.mkdtempSync(path.join(require('os').tmpdir(),'notes107-'));
fs.cpSync('na-pozniej-android/app/src/main/assets',dir,{recursive:true});
const page=path.join(dir,'index.html');
fs.writeFileSync(page,fs.readFileSync(page,'utf8').replace('<head>','<head><script src="fixture.js"></script>').replace('</body>','<script defer src="test.js"></script></body>'));
fs.writeFileSync(path.join(dir,'fixture.js'),`let data={notes:[1,2,3,4].map(id=>({id,title:"Test "+id,category:"Zadania",text:"Ala i kot. ".repeat(20),font:"Bezszeryfowa",size:"16 px"}))};
window.confirm=()=>true;window.NotebookAndroid={cancelPreview:()=>{},privateView:()=>{},pinMaterial:s=>btoa(s),load:()=>JSON.stringify(data),save:j=>{data=JSON.parse(j);return true},canNotify:()=>true,canScheduleExactly:()=>true};
window.onerror=(msg,url,line)=>document.title='ERROR '+msg+' '+line;`);
function test(){
const q=s=>document.querySelector(s),click=s=>q(s).click(),check=(x,m)=>{if(!x)throw Error(m)};
function drag(sel,index,dy,cancel=false){
const b=document.querySelectorAll(sel)[index],y=b.getBoundingClientRect().top+20;
const old=window.setTimeout;let hold;
window.setTimeout=(fn,ms)=>{if(ms===400)hold=fn;else return old(fn,ms)};
b.setPointerCapture=()=>{};
function fire(type,delta){b.dispatchEvent(new PointerEvent(type,{bubbles:true,isPrimary:true,pointerId:7,pointerType:'touch',clientY:y+delta}))}
fire('pointerdown',0);window.setTimeout=old;check(!!hold,'timer');hold();check(q('.lifted'),'lift');fire('pointermove',dy);fire(cancel?'pointercancel':'pointerup',dy);check(!q('.lifted'),'release')}
const tour=q('.np-tour'),demo=s=>tour.querySelector(s),tap=s=>demo(s).click(),fit=()=>check(tour.scrollWidth<=tour.clientWidth+1,'overflow');
check(tour.open,'first launch');fit()
const go=()=>tap('.demo-actions .demo-main')
const body=demo('.np-editable');body.textContent='Pierwsza myśl';body.dispatchEvent(new Event('input',{bubbles:true}));go();
tap('[aria-controls=np-look]');const m=demo('[name=mode]');m.value='paper';m.dispatchEvent(new Event('change',{bubbles:true}));tap('.np-papers button');fit()
tap('[aria-controls=np-format]');fit();check(demo('.np-tools button'),'tools');go();
const name=demo('.demo-name input');name.value='Weekend';name.dispatchEvent(new Event('input'));
const f1=demo('.task-text');f1.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter'}));const f2=demo('.tour-line:nth-child(2) .task-text');check(document.activeElement===f2,'enter');
f2.value='Zakup próbny';f2.dispatchEvent(new Event('input'));check(!demo('.demo-main').hidden&&!demo('.tour-tag'),'next');fit();drag('.tour-line button',0,58);check(demo('.task-text').value==='Zakup próbny','drag');go();fit()
check(demo('.tour-tag')&&demo('.tour-context').textContent==='Weekend'&&demo('strong').textContent==='Zakup próbny','focus');
tap('.demo-focus button:last-child');const mini=demo('.demo-focus input');mini.value='Zrób krok';tap('.demo-focus button:last-child');check(demo('.tour-finish').offsetHeight>=56,'cta');tap('.demo-actions button:nth-child(2)');go();check(demo('strong').textContent==='Zrób krok','resume');
for(let i=0;i<3;i++)tap('.demo-focus button')
check(demo('.np-editable').textContent==='Pierwsza myśl','retained');tap('.demo-actions button:nth-child(2)');check(!tour.open&&data.tourSeen&&!JSON.stringify(data).includes('Zakup próbny')&&!JSON.stringify(data).includes('Pierwsza myśl'),'finish');
click('[data-action=settings]');click('[data-tour]');check(tour.open,'replay');tap('header button');check(!tour.open,'skip');window.notebookBack();
document.documentElement.style.width='320px';
const select=(key,value)=>{const a=q('[name='+key+']');a.value=value;a.dispatchEvent(new Event('change',{bubbles:true}))};
const fits=()=>check(q('.np-phone').scrollWidth<=321,'overflow '+q('.np-phone').scrollWidth);
click('[data-action=saved]');fits();click('.np-note');
const detail=q('[data-view=detail]'),pinch=(kind,x)=>detail.dispatchEvent(new TouchEvent(kind,{touches:[new Touch({identifier:1,target:detail,clientX:0}),new Touch({identifier:2,target:detail,clientX:x})]}));pinch('touchstart',100);pinch('touchmove',200);check(q('.np-detail-text').style.fontSize==='32px','zoom');window.notebookBack();
click('[data-action=sequence-open]');click('.shelf-view .np-save');const f=q('.taskbox textarea');const br=String.fromCharCode(10),type=v=>{f.value=v;f.dispatchEvent(new Event('input'))};
type('Jeden'+br+'Dwa');fits();
const panel=q('.focus-panel'),paper=q('.task-paper'),rect=e=>e.getBoundingClientRect();
check(rect(panel).top-rect(paper).bottom>=24,'paper gap');
check(rect(panel.children[1]).top-rect(panel.children[0]).bottom>=13,'top gap');
check(rect(panel.children[2]).top-rect(panel.children[1]).bottom>=13,'bottom gap');
check(panel.scrollWidth<=panel.clientWidth+1,'panel overflow');check(data.tasks.todo.length===2,'enter');
type(['Jeden','Dwa','Długie zadanie '.repeat(8),'Cztery'].join(br));fits();
check(data.tasks.todo.length===4&&q('.taskline:nth-child(3)').offsetHeight>48,'wrap');
check(f.scrollHeight<=f.clientHeight+1,'clipping '+f.scrollHeight+' '+f.clientHeight);
drag('.taskline button',0,80,true);check(f.value.startsWith('Jeden'),'cancel');
drag('.taskline button',3,-900);check(data.tasks.todo[0].text==='Cztery','long move');
drag('.taskline button',0,900);check(data.tasks.todo[3].text==='Cztery','restore');
click('.taskline:nth-child(4) input');type('Nowe'+br+f.value);
check(data.tasks.done[0].text==='Cztery','checked');
click('.taskline button');click('.rowops button:nth-child(3)');
click('.taskbox .np-save');check(q('[data-current-title]').textContent==='Jeden','focus');click('.step-tools button');q('.step-tools input').value='Kubki';click('.step-tools button');check(q('[data-current-title]').textContent==='Kubki','mini');click('.pause-tools button');click('.paused button');click('[data-complete]');check(q('[data-current-title]').textContent==='Jeden','restore');click('[data-complete]');check(data.tasks.done.length===2,'done');click('[data-action=sequence-pause]');check(q('.taskbox textarea').value.startsWith('Dwa'),'resume');q('.booktitle').value='Moje sprawy';q('.booktitle').dispatchEvent(new Event('input'));click('.taskbox .bookshelf');check(data.books.length===1&&!data.tasks.todo.length,'save');click('.bookname');check(q('.taskbox textarea').value.startsWith('Dwa'),'open');q('.booktitle').value='Nowa nazwa';q('.booktitle').dispatchEvent(new Event('input'));click('.taskbox .bookshelf');check(data.books.length===1&&data.books[0].name==='Nowa nazwa','rename');
click('.taskbox .np-save');const second=q('.taskbox textarea');second.value='Druga';second.dispatchEvent(new Event('input'));q('.booktitle').value='Zakupy';q('.booktitle').dispatchEvent(new Event('input'));click('.taskbox .bookshelf');check(data.books.length===2,'second');click('.bookname');click('.taskbox .bookshelf');click('.bookrow:last-of-type .bookname');check(q('.taskbox textarea').value.startsWith('Dwa'),'switch');click('.taskbox .np-save');click('[data-action=sequence-pause]');click('.taskbox .bookshelf');click('.bookname');check(q('.taskbox textarea').value==='Druga','return');window.notebookBack();click('.bookrow:last-of-type .rowops button:nth-child(2)');
function pin(s){document.querySelectorAll('dialog input').forEach(x=>x.value=s);click('dialog button')}
function waitFor(fn,next){const timer=setInterval(()=>{try{document.body.offsetHeight;if(fn()){clearInterval(timer);next()}}catch(e){clearInterval(timer);document.title='FAIL '+e.message}},4)}
pin('123456')
waitFor(()=>q('.lockedbook'),()=>{
check(!JSON.stringify(data).includes('Nowa nazwa')&&!JSON.stringify(data).includes('Dwa'),'plain');
click('.lockedbook');pin('1111');
waitFor(()=>q('dialog p')?.textContent.includes('Sprawdź'),()=>{
pin('123456');waitFor(()=>q('dialog textarea'),()=>{
const t=q('dialog textarea');t.focus();check(getComputedStyle(t).outlineStyle==='none','outline');
check(t.value.includes('Dwa'),'decrypt');drag('dialog .taskline button',1,-500);check(!t.value.startsWith('Dwa'),'private reorder');t.value='SekretLista';t.dispatchEvent(new Event('input',{bubbles:true}));click('dialog .bookshelf');
waitFor(()=>!q('dialog[open]'),()=>{
check(!JSON.stringify(data).includes('SekretLista'),'leak');click('.lockedbook');pin('123456');
waitFor(()=>q('dialog textarea'),()=>{
check(q('dialog textarea').value==='SekretLista','reopen');window.closePrivateNote();
click('[data-action=saved]');q('.np-note').dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,cancelable:true}));
Array.from(document.querySelectorAll('dialog button')).find(b=>b.textContent==='Ukryj').click();pin('123456');
waitFor(()=>!q('dialog[open]'),()=>{
click('.np-note');waitFor(()=>q('dialog input'),()=>{pin('123456');
waitFor(()=>q('dialog .np-editable'),()=>{
const f=q('dialog .np-editable');f.textContent='SekretNota';f.dispatchEvent(new Event('input',{bubbles:true}));click('dialog .np-save');
waitFor(()=>!q('dialog[open]'),()=>{
check(!JSON.stringify(data).includes('SekretNota'),'note leak');click('.np-note');pin('123456');
waitFor(()=>q('dialog .np-editable'),()=>{
check(q('dialog .np-editable').textContent==='SekretNota','reopen note');window.closePrivateNote();
check(!q('.np-editable').textContent.includes('SekretNota'),'restore');document.title='PASS EDIT'
})})})})})})})})})})

}
fs.writeFileSync(path.join(dir,'test.js'),'try{('+test+')()}catch(e){document.title=e.stack.slice(0,200).split(String.fromCharCode(10)).join(" ")}');
const r=require('child_process').spawnSync(process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe',['--window-size=320,640','--headless','--disable-gpu','--user-data-dir='+dir+'/profile','--virtual-time-budget=1200000','--dump-dom',require('url').pathToFileURL(page).href],{encoding:'utf8'}); console.log(r.stdout?.match(/<title>.*?<[/]title>/)?.[0],r.stdout?.match(/<dialog[\s\S]*?<\/dialog>/)?.[0].slice(0,400));







if (!r.stdout?.includes('<title>PASS EDIT</title>')) process.exitCode=1;
