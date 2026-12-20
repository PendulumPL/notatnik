const PaperArt = (()=>{ const bases=['#fff9e7','#f7f1ff','#fcf8ed','#faf6e9','#f8fbff','#f4e7cd'];
function paint(canvas,id,mini){
const c=canvas.getContext('2d');canvas.width=mini?144:800;canvas.height=mini?120:940;
c.scale(canvas.width/400,canvas.height/(mini?180:470));if(mini)c.translate(0,-290);
let seed=412+id;const rand=()=>((seed=seed*16807%2147483647)/2147483647);
function rect(x,y,w,h,t){c.fillStyle=t;c.fillRect(x,y,w,h)}
function dot(x,y,r,t,h=r){c.fillStyle=t;c.beginPath();c.ellipse(x,y,r,h,0,0,Math.PI*2);c.fill()}
function poly(t,...p){c.fillStyle=t;c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath();c.fill()}
function line(t,w,...p){c.strokeStyle=t;c.lineWidth=w;c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.stroke()}
function fade(y,...stops){const g=c.createLinearGradient(0,y,0,470);stops.forEach((s,i)=>g.addColorStop(i/(stops.length-1),s));rect(0,y,400,470-y,g)}
function pine(x,y,h,t){rect(x-h*.018,y-h*.85,h*.036,h*.85,t);for(let i=0;i<6;i++){const a=y-h+i*h*.11,b=h*(.1+.024*i);poly(t,x,a,x-b,a+h*.31,x,a+h*.26,x+b,a+h*.31)}}
function stars(n){for(let i=0;i<n;i++){let x=rand()*400,y=365+rand()*81,r=1+rand()*4;poly('#fff8bf',x-r,y,x-.6,y-.6,x,y-r*1.6,x+.6,y-.6,x+r,y,x+.6,y+.6,x,y+r*1.6,x-.6,y+.6)}}
rect(0,0,400,470,bases[id]);
if(id===0){
fade(278,bases[id],'#fbe4ab','#a9c5a0');dot(276,371,25,'#fffbd8');
for(let j=0;j<3;j++){const t=['#a2bca0','#679b83','#346d61'][j];for(let x=0;x<406;x+=3){let y=388+j*21+Math.sin(x/46+j*2)*11;rect(x,y,4,480-y,t);if(rand()<.43)pine(x,y+5,9+rand()*26,t)}}
dot(220,474,210,'#83a558',57);poly('#ecc688',172,472,208,453,246,445,235,436,257,436,267,448,227,462,222,472);
rect(215,390,72,48,'#ecb977');rect(249,376,9,25,'#804b39');poly('#9e482d',204,400,235,367,273,367,298,400);poly('#ffe6ae',215,399,235,378,255,399,255,438,215,438);
poly('#613934',202,402,235,364,267,402,260,402,235,376,210,402);dot(235,414,9,'#744135');rect(226,414,18,24,'#744135');dot(240,424,1.4,'#ffec93');dot(235,394,5,'#a24a23');dot(235,394,3,'#fff693');rect(263,407,15,16,'#7a452a');rect(265,409,11,12,'#fff5a0');line('#734531',1,270,409,270,421);
for(let j=0;j<5;j++)dot(253+Math.sin(j)*4,371-6*j,4+j,'#fffbe581');
for(let x of [3,22,55,80,118,323,359,390,401])pine(x,459,49+rand()*62,'#1c534b');
dot(0,477,152,'#18483d',41);dot(400,473,133,'#164c42',33);stars(24);
for(let i=0;i<55;i++){let x=rand()*400;if(x<145||x>288){let y=450+rand()*20;line('#80a954',1,x,y,x+2,y-9);dot(x+2,y-9,1+rand()*2,i%2?'#ffcd79':'#fff6bb')}}
}else if(id===1){
fade(268,bases[id],'#e9d8fa','#9582c7','#43376f');dot(88,381,25,'#fff6c1');dot(98,374,24,'#af9bd7');stars(48);
for(let i=0;i<42;i++)dot(rand()*400,416+rand()*34,12+rand()*30,'#f4dbf8a6',7+rand()*14);
function tower(x,y,w){rect(x,y,w,454-y,'#53487e');rect(x,y,w*.3,454-y,'#8076b1');poly('#352957',x-4,y,x+w/2,y-w*1.6,x+w+4,y);for(let k=y+7;k<445;k+=14){rect(x+w*.45,k,3,7,'#ffedab');dot(x+w*.45+1.5,k,1.5,'#ffedab')}}
tower(236,389,23);tower(276,401,21);tower(213,411,16);tower(256,416,17);tower(302,424,12);rect(225,430,79,22,'#4a396f');dot(266,448,9,'#ffe7a9');line('#51406b',1,247,354,247,340);poly('#bf5286',247,340,267,345,247,350);
dot(266,485,106,'#38305d',38);for(let i=0;i<40;i++){const x=rand()*400;if(x<188||x>318)dot(x,464+rand()*15,14+rand()*24,'#72619f',20+rand()*12)}
stars(14);
}else if(id===2){
fade(289,bases[id],'#ffdfc8','#f39e82');dot(112,387,25,'#fff6c8');poly('#869f9f',0,365,45,380,62,378,112,402,0,402);poly('#607c85',400,349,365,378,341,374,275,402,400,402);
fade(400,'#7dbaba','#245974');for(let i=0;i<240;i++){let x=rand()*400,y=401+rand()*69;rect(x,y,rand()*17,.5+rand(),Math.abs(x-107)<rand()*42?'#ffecc5':'#e5ffff67')}
line('#4a4141',2,259,362,259,430);poly('#fff8dc',254,370,254,420,211,420);poly('#e27950',263,381,263,420,289,420);poly('#64382c',209,425,292,425,281,435,224,435);
for(let [x,y] of [[60,350],[83,341],[177,371]])line('#4a5364',1.6,x,y,x+6,y+4,x+14,y-1);
}else if(id===3){rect(364,0,1.3,470,'#c0617288');if(mini)for(let y=0;y<470;y+=34)rect(0,y,400,3,'#829cca99')}
else if(id===4&&mini){for(let i=0;i<480;i+=24){rect(0,i,400,2,'#83a9bf99');rect(i,0,2,470,'#83a9bf99')}}
if(id===5){for(let k=0;k<7000;k++){let x=rand()*400,y=rand()*470;line(k%2?'#fff9e75a':'#84561816',rand(),x,y,x+rand()*6-3,y+rand()*5-2)}}
const buf=c.getImageData(0,0,canvas.width,canvas.height),v=buf.data;
for(let i=0;i<v.length;i+=4){let a=(rand()-.5)*(id===5?25:14);for(let k=0;k<3;k++)v[i+k]+=a}c.putImageData(buf,0,0)
}

return {paint,bases}; })();