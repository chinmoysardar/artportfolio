const $=s=>document.querySelector(s),main=$('main'),modal=$('dialog'),body=document.body
const alt={
 h:'Figure among green palms|Person hanging from a riverside tree|Swimmer reaching across green water|Face at the water surface|Bent figure beneath bare branches|Surf after dark|Grass in fading light|Blue-lit figure facing the sea|Breaking wave in blue light|Waves in darkness|Deep blue horizon',
 s:'Reading in lamplight|Yellow shawl beside a vehicle|Figure beneath a parasol|Children beside a wall|Woman seated in a vehicle|Two silhouettes and a red balloon|Figure under glowing arches|A gathering outside blue shutters|Face in a shaft of light|Children playing in front of shutters|Colour festival|People gathered near a wall|Children by water|Two boys in white|Walking down a sunlit alley|Passenger at a green bus door|Framed portrait in a patterned room|Cyclist in an alley|Red scarf against brick|Figures framed by an archway|Children playing in a crowd|People dancing outdoors',
 p:'Orange flower|Shadow on a palm leaf|Textured bark|Intertwined tree roots|Spotted green leaf|Branches meeting overhead|Bare tree against sky|Fine branches against blue|Trees in shade|Light on a tree hollow|Blurred forest|Sunlight through a grove|Tree at the water’s edge|Family beside a shelter|Eroded road|Coastal settlement|Woman beside water|Inside a home|Boat by a tree|Family at work|Livestock near water|Carrying water|Home by a river|Red flowers against blue|Yellow truck|Figure behind blue fabric|Yellow shawl and reflection|Rows of seats in evening light|Geometric building facade|Lit windows|Passenger at a window|Red-lit figure|Beam of blue light|Silhouette beneath arch|Passenger in a bus doorway|Light on water|Red balloon between silhouettes|Blurred violet figure|Car in fog|Woman framed in a vehicle',
 m:'The River Circle poster|Child running through shallows|Figure under fishing net|Child with a bucket|Profile in soft light|Two figures in the river|SENtier poster|Man wearing glasses|Man lying on a bed|Man beside a door|Two men in conversation|Man walking outdoors|Street scene',
 r:'Palm pulp|Palm fritters|Bowl of palm pulp|Single patishapta|Rolled patishapta|Palm kheer|Kheer with luchi|Luchi and kheer|Fruit chutney|Serving chutney|Bowl of chutney',
 w:'Visual composition workshop poster|LOOP workshop poster',a:'Black and white portrait of Chinmoy Sardar by a window'
}
const desc=id=>alt[id[0]].split('|')[+id.slice(1)]
const src=(id,small=false)=>'images/'+(id==='a0'?'window-light':id)+(small?(id==='a0'?'-small':'s'):'')+'.jpg'+(id==='a0'?'?v=620b7d8':'')
// Phones get lighter copies of the large photographs. The viewer always opens the original.
const phone=Math.min(screen.width,screen.height)<=560
const light=new Set('h0 h3 h5 h6 h8 h9 h10 p32 s18 m3 r8 p29 m1 m8 r1 r4 r6 r9'.split(' '))
const large=id=>phone&&light.has(id)?`images/${id}m.jpg`:src(id)
const seq=(c,start,n)=>Array.from({length:n},(_,i)=>c+(start+i))
const kalabagi=seq('h',0,11)
const home=kalabagi.filter((_,i)=>![2,3,5,8].includes(i+1))
const pad=n=>String(n).padStart(2,'0')
const icon=d=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`
const play=icon('M7 4L20 12L7 20Z'),pause=icon('M9 4V20M15 4V20')
const arrows=`<button class="circle" data-step="-1" aria-label="Previous photograph">${icon('M15 5l-7 7 7 7')}</button><button class="circle" data-step="1" aria-label="Next photograph">${icon('M9 5l7 7-7 7')}</button>`
const photo=id=>`<button class="photo" data-photo="${id}"><img loading="lazy" width="${sizes[id][0]}" height="${sizes[id][1]}" src="${src(id,true)}" alt="${desc(id)}"></button>`
// Keep the viewer sequence independent of the mobile column layout.
const seriesWall=ids=>ids===kalabagi
 ? `<div class="wall kalabagi"><div class="first-set">${ids.slice(0,6).map(photo).join('')}</div>${photo(ids[6])}<div class="last-set">${ids.slice(7).map(photo).join('')}</div></div>`
 : wall(ids)
// The photograph at the door to each section, and the order they are read in.
const plates={about:'p32',streets:'s18',projects:'h8',motion:'m3',recipes:'r8',workshops:'p29',gallery:'h5'}
const focus={streets:[.62,.5],motion:[.68,.5]}
const order=['about','streets','projects','motion','recipes','workshops']
const names={about:'About Chinmoy Sardar',gallery:'Photo Index',projects:'Selected Projects'}
const titleOf=key=>names[key]||key[0].toUpperCase()+key.slice(1)
const plate=(id,where,little=false)=>({src:little?src(id,true):large(id),small:src(id,true),ratio:sizes[id][0]/sizes[id][1],where})
// The home photographs keep the crop the stylesheet gives them.
function crop(id){
 const box=document.createElement('div'),im=new Image()
 box.className='stage';box.hidden=true;im.dataset.id=id;box.append(im);body.append(box)
 const where=getComputedStyle(im).objectPosition.split(' ').map(x=>parseFloat(x)/100)
 box.remove();return where
}
const door=key=>`<a class="door" href="#${key}"><img loading="lazy" src="${large(plates[key])}" alt=""${focus[key]?` style="object-position:${focus[key].map(x=>x*100+'%').join(' ')}"`:''}><span><small>Next</small><strong>${titleOf(key)}</strong></span></a>`
const wall=ids=>`<div class="wall">${ids.map(photo).join('')}</div>`
let index=0,timer,playing=!Motion.calm.matches,group=[],pos=0,revision=0
function schedule(){
 clearTimeout(timer)
 if(!$('.hero'))return
 $('#toggle').innerHTML=playing?pause:play
 $('#toggle').ariaLabel=playing?'Pause slideshow':'Play slideshow'
 Motion.poster.refresh()
 if(playing&&!modal.open&&!body.classList.contains('open')&&!document.hidden)timer=setTimeout(()=>slide(1),14000)
}
async function slide(step){
 index=(index+step+home.length)%home.length
 const token=++revision,id=home[index],im=new Image()
 im.alt=desc(id);im.dataset.id=id;im.src=large(id)
 await im.decode().catch(()=>{})
 if(token!==revision||!$('.stage'))return
 const old=$('.stage img.active')
 $('.stage').append(im)
 im.offsetWidth
 im.className='active'
 if(old){old.className='';setTimeout(()=>old.remove(),1200)}
 Motion.poster.show(im,id)
 $('#number').textContent=pad(index+1)
 $('.track b').style.width=(index+1)*100/home.length+'%'
 schedule()
}
function hero(){
 main.innerHTML=`<section class="hero" aria-label="Featured photography"><div class="stage"></div><div class="intro"><span class="eyebrow">Photographer &amp; Home Cook</span><h1>Chinmoy Sardar</h1></div>
 <div class="controls"><div class="counter"><span id="number"></span><div class="track"><b></b></div>${pad(home.length)}<button id="toggle"></button></div>
 <div class="pair">${arrows}<button class="zoom" aria-label="View full photograph">${icon('M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15')}</button></div></div></section>`
 Motion.poster.attach($('.stage'),()=>playing&&!modal.open&&!body.classList.contains('open')&&!document.hidden)
 return slide(0)
}
// The frame on the page that the open photograph belongs to.
const frameOf=id=>$('.hero')?(id===home[index]?$('.stage'):null):main.querySelector(`[data-photo="${id}"]`)
const ratioOf=id=>sizes[id][0]/sizes[id][1]
let shutting=false
async function shut(){
 if(!modal.open||shutting)return
 shutting=true
 const id=group[pos],im=$('.frame img:last-child')
 const done=im&&await Motion.shrink(modal,im,frameOf(id),ratioOf(id))
 modal.close();done?.();shutting=false
}
function view(step=0,from){
 pos=(pos+step+group.length)%group.length
 const id=group[pos],title=id[0]==='p'?titles[+id.slice(1)-12]:''
 const cut=arrows.indexOf('</button>')+9
 if(!$('.frame'))$('#viewer').innerHTML=`<div class="frame"></div><div class="pair">${arrows.slice(0,cut)}<span aria-live="polite"></span>${arrows.slice(cut)}</div>`
 // Start from the thumbnail that is already loaded, then sharpen.
 const im=new Image(),full=new Image(),old=$('.frame img:last-child')
 im.alt=desc(id);im.src=src(id,true);full.src=src(id)
 full.decode().then(()=>im.src=full.src,()=>im.src=src(id))
 $('.frame').append(im)
 $('#viewer span').textContent=title||pad(pos+1)+' / '+pad(group.length)
 if(!modal.open){modal.showModal();Motion.grow(modal,im,from,ratioOf(id))}
 else if(old)Motion.turn(old,im,step)
 schedule()
}
const kalabagiText=`In 2009, Cyclone Aila struck Kalabagi, a village in the Khulna district of Bangladesh. In the years that followed, the river took the land where a boy’s home once stood.

He tries to remember the smell of the fields, the warmth of the sun on his face, the sound of his family laughing around the hearth. Each detail grows harder to recall. He remembers the feeling of being home more clearly than the place itself.

Once there was a home traces the quieter loss that follows displacement in a changing climate. What happens when the place you long to return to begins to disappear from memory, too?`
const projects=[['Once there was a home','',kalabagiText,kalabagi],['Primordial Dance','আদিম নৃত্য','If you stay long enough, you may feel it\nnot seen, not known\njust a slow, patient mending.',seq('p',0,12)],['Salt Tears','নোনাজলের কান্না',copy[3],seq('p',12,11)],['The Suffering of Light','আলোকের অশ্রুধারা',copy[4],seq('p',23,17)]]
const dishes=[['Taal’er Bora','তালের বড়া','Fz2-Luj-7HQ',1,0,3],['Patishapta','পাটিসাপটা','-DcnhOaZB8w',4,3,2],['Taal’er Kheer o Luchi','তালের ক্ষীর ও লুচি','ocvZb0Jsou0',6,5,3],['Amra o Chaltar Tok','আমড়া ও চালতার টক','rUyi6EEBN6E',9,8,3]]
const cover=(id,video='')=>`<button class="cover" ${video?'data-video="'+video+'" aria-label="Play recipe video"':'data-photo="'+id+'"'}><img src="${large(id)}" alt="${desc(id)}">${video?'<span class="play">'+play+'</span>':''}</button>`
const strip=ids=>`<div class="strip">${ids.map(photo).join('')}</div>`
const pages={
 about:()=>`<div class="split">${photo('a0')}<div><h2>Artist Statement</h2>${copy.slice(0,3).map(x=>'<p>'+x+'</p>').join('')}</div></div>`,
 gallery:()=>wall(home),
 streets:()=>wall(seq('s',0,22)),
 projects:()=>projects.map(([en,bn,text,photos])=>`<article class="project${en==='The Suffering of Light'?' dusk':''}"><div class="story"><h2>${en}</h2>${bn?`<div class="sub" lang="bn">${bn}</div>`:''}<p>${text}</p></div>${seriesWall(photos)}</article>`).join(''),
 motion:()=>['The River Circle','SENtier'].map((name,i)=>`<article class="film"><div>${cover(i?'m8':'m1')}${strip(seq('m',i*6,6+i).filter(x=>x!==(i?'m8':'m1')))}</div><div><h2>${name}</h2><div class="sub">A film by Samarpan Biswas</div><p>${copy[i+5]}</p><a class="textlink" href="https://filmfreeway.com/${name.replaceAll(' ','')}" target="_blank" rel="noopener">View on FilmFreeway</a></div></article>`).join(''),
 recipes:()=>dishes.map(([en,bn,v,c,start,n],i)=>`<article class="recipe"><div><div class="screen">${cover('r'+c,v)}</div>${strip(seq('r',start,n))}<a class="textlink" href="https://www.youtube.com/watch?v=${v}" target="_blank" rel="noopener">Watch on YouTube</a></div><div><h2>${en}</h2><div lang="bn" class="sub">${bn}</div><div class="ingredients">${ingredients[i].map(x=>x.startsWith('Ingredients')?'<strong>'+x.replace(/ *:$/,'')+'</strong>':'<label><input type="checkbox">'+x.replace(/^[–•] /,'')+'</label>').join('')}</div></div></article>`).join(''),
 workshops:()=>[['In Search of Meaning','The Art of Visual Composition','22 October 2025','Art and Photography Club, University of Asia Pacific'],['LOOP','An Introductory Photography Workshop','15 January 2024','BUET Photographic Society, BUET']].map(([name,theme,date,org],i)=>`<article class="split">${photo('w'+i)}<div><span class="eyebrow">${date}</span><h2>${name}</h2><h3>${theme}</h3><p>Organised by ${org}</p></div></article>`).join('')
}
function menu(open){body.classList.toggle('open',open);$('#menu').ariaExpanded=String(open);schedule()}
let current
function render(key){
 clearTimeout(timer);revision++;menu(false)
 body.className=key==='home'?'home':''
 let ready
 if(key==='home')ready=hero()
 else{
  const next=key==='gallery'?'streets':order[(order.indexOf(key)+1)%order.length]
  main.innerHTML=`<section class="page"><h1>${titleOf(key)}</h1>${pages[key]()}${door(next)}<footer class="row">© 2026 Chinmoy Sardar<a href="#home">Home</a></footer></section>`
 }
 scrollTo({top:0,behavior:'instant'})
 $('header').classList.remove('away')
 follow()
 return ready
}
function route(){
 if(modal.open)modal.close()
 let key=location.hash.slice(1)
 if(!Object.hasOwn(pages,key))key='home'
 if(key===current)return menu(false)
 const first=!current
 current=key
 document.title=key==='home'?'Chinmoy Sardar — Photographer & Home Cook':titleOf(key)+' | Chinmoy Sardar'
 document.querySelectorAll('nav a').forEach(a=>a.hash==='#'+key?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'))
 const arrive=()=>key==='home'?Motion.poster.wake():Motion.reveal(main,true)
 if(first||Motion.calm.matches){
  const ready=render(key)
  if(first&&key==='home'&&!Motion.calm.matches&&!seen()){
   const little=innerWidth<=850
   Motion.opening([plate('h10',crop('h10')),plate('h8',undefined,little),plate('h3',undefined,little),plate(home[index],crop(home[index]))],ready,arrive)
  }else if(ready)ready.then(arrive)
  else arrive()
  return
 }
 Motion.change(()=>render(key),arrive)
}
// The opening plays once per visit.
function seen(){
 try{const was=sessionStorage.opened;sessionStorage.opened=1;return was}catch{return false}
}
function move(n){if(modal.open)view(n);else if($('.hero'))slide(n)}
document.onclick=e=>{
 const el=e.target.closest('button,a')
 if(!el)return
 if(el.id==='menu')menu(!body.classList.contains('open'))
 if(el.matches('.close'))shut()
 if(el.dataset.step)move(+el.dataset.step)
 if(el.id==='toggle'){playing=!playing;schedule()}
 if(el.matches('.zoom')){group=home;pos=index;view(0,$('.stage'))}
 if(el.dataset.photo){
 group=[...(el.closest('article')||main).querySelectorAll('[data-photo]')].map(x=>x.dataset.photo)
 pos=group.indexOf(el.dataset.photo);view(0,el)
 }
 if(el.dataset.video){
 document.querySelectorAll('iframe').forEach(frame=>frame.replaceWith(frame.original))
 const frame=document.createElement('iframe')
 frame.title=el.closest('article').querySelector('h2').textContent
 frame.allow='autoplay; encrypted-media; picture-in-picture; fullscreen'
 frame.allowFullscreen=true;frame.referrerPolicy='strict-origin-when-cross-origin'
 frame.src='https://www.youtube-nocookie.com/embed/'+el.dataset.video+'?autoplay=1&playsinline=1&rel=0'
 frame.original=el;el.replaceWith(frame)
 }
}
modal.oncancel=e=>{e.preventDefault();shut()}
modal.onclose=()=>{$('#viewer').replaceChildren();schedule()}
document.onvisibilitychange=schedule
document.onkeydown=e=>{
 if(e.key==='Escape')menu(false)
 if(body.classList.contains('open'))return
 if(e.key==='ArrowLeft'||e.key==='ArrowRight')move(e.key==='ArrowLeft'?-1:1)
}
let touch
document.ontouchstart=e=>touch=e.touches[0]
document.ontouchend=e=>{
 if(!touch||body.classList.contains('open'))return
 const x=e.changedTouches[0].clientX-touch.clientX,y=e.changedTouches[0].clientY-touch.clientY
 if(Math.abs(x)>60&&Math.abs(x)>Math.abs(y)*2)move(x<0?1:-1)
}
// What answers to the scroll: the room dims for the series about light, and the last photograph widens.
const themeColor=$('meta[name="theme-color"]')
function follow(){
 const dusk=$('.dusk')?.getBoundingClientRect(),last=$('.door'),h=innerHeight
 const dim=!!dusk&&dusk.top<h*.55
 document.documentElement.classList.toggle('dim',dim)
 themeColor.content=dim?'#0c1412':'#ffffff'
 if(last&&!Motion.calm.matches){
  const k=Math.min(1,Math.max(0,(h-last.getBoundingClientRect().top)/(h*.72)))
  last.style.setProperty('--k',(1-(1-k)**2).toFixed(4))
 }
}
addEventListener('resize',follow)
let depth=0
addEventListener('scroll',()=>{
 follow()
 if(Math.abs(scrollY-depth)<6)return
 $('header').classList.toggle('away',scrollY>depth&&scrollY>140)
 depth=scrollY
},{passive:true})
window.onhashchange=route
route()
