// The opening tide, the moving home photographs, and the quiet fades everywhere else.
// Everything here is decoration. With reduced motion, or without WebGL, the site works without it.
const Motion=(()=>{
const calm=matchMedia('(prefers-reduced-motion: reduce)')
const clamp=x=>Math.min(1,Math.max(0,x))
const inOut=x=>x<.5?4*x**3:1-(2-2*x)**3/2
const out='cubic-bezier(.16,1,.3,1)'
const wait=ms=>new Promise(r=>setTimeout(r,ms))
const lerp=(a,b,k)=>a.map((x,i)=>x+(b[i]-x)*k)
const box=el=>{const r=el.getBoundingClientRect();return[r.left,r.top,r.width,r.height]}
const position=el=>getComputedStyle(el).objectPosition.split(' ').map(x=>parseFloat(x)/100)
// Where a photograph really lies when it covers a frame.
const cover=([x,y,w,h],ratio,[px,py]=[.5,.5])=>{
 const W=Math.max(w,h*ratio),H=W/ratio
 return[x+(w-W)*px,y+(h-H)*py,W,H]
}

/* ---------- Tide: the opening ---------- */

const tide=document.createElement('div')
tide.id='tide';tide.ariaHidden='true'
document.body.append(tide)
let run=0
const screenBox=()=>[0,0,tide.clientWidth,tide.clientHeight]
const tween=(ms,token,draw)=>new Promise(done=>{
 let start
 const frame=now=>{
  if(token!==run)return done(false)
  start??=now
  const k=clamp((now-start)/ms)
  draw(k,now/1000)
  k<1?requestAnimationFrame(frame):done(true)
 }
 requestAnimationFrame(frame)
})
// Clip a layer to the water below a moving shoreline. 0 is out, 1 covers the screen.
function shore(layer,level,time,shift){
 const [, ,w,h]=screenBox(),a=Math.min(h*.06,w*.1,58),y=(1-level)*(h+2*a)-a,span=Math.max(w*.8,520),points=[]
 for(let i=0;i<=44;i++){
  const x=w*i/44,u=x/span*6.283
  points.push(`${x.toFixed(1)}px ${(y+a*(.66*Math.sin(u+time*1.9+shift)+.34*Math.sin(u*2.3-time*1.4+shift*2))).toFixed(1)}px`)
 }
 layer.style.clipPath=`polygon(${points},${w}px ${h+2}px,0px ${h+2}px)`
}
const sheet=name=>{const el=document.createElement('div');el.className='sheet '+name;el.style.clipPath='inset(100% 0 0)';return el}
function plate(photo,where=[.5,.5]){
 const el=sheet('plate'),im=new Image(),shade=document.createElement('i')
 im.alt='';im.src=photo.small
 const full=new Image();full.src=photo.src
 el.ready=full.decode().then(()=>{im.src=full.src},()=>{})
 el.append(im,shade)
 el.image=im;el.shade=shade;el.ratio=photo.ratio
 // Move the photograph between two frames without distorting it.
 el.frame=(a,b,k,pa=where,pb=where)=>{
  const [,,w,h]=screenBox(),r=lerp(cover(a,el.ratio,pa),cover(b,el.ratio,pb),k),c=lerp(a,b,k)
  Object.assign(im.style,{width:r[2]+'px',height:r[3]+'px',transform:`translate(${r[0]}px,${r[1]}px)`})
  return`inset(${c[1]}px ${w-c[0]-c[2]}px ${h-c[1]-c[3]}px ${c[0]}px)`
 }
 el.frame(screenBox(),screenBox(),0)
 return el
}
// A white copy of a heading, laid exactly over it, so the water seems to change its colour.
function lettering(layer,heading,at=box(heading)){
 layer.querySelector('b')?.remove()
 const b=document.createElement('b'),s=getComputedStyle(heading)
 b.textContent=heading.textContent
 for(const p of['fontFamily','fontSize','fontWeight','lineHeight','letterSpacing'])b.style[p]=s[p]
 Object.assign(b.style,{left:at[0]+'px',top:at[1]+'px',width:at[2]+2+'px'})
 layer.append(b)
 return b
}
// Several shorelines, each starting a little after the last. starts: when, in ms.
const layered=(layers,k,time,starts,span,draw=shore)=>layers.forEach((l,i)=>draw(l,inOut(clamp((k*span-starts[i])/(span-Math.max(...starts)))),time,starts[i]/160))
// Photograph shrinks into the home frame while the name turns from white to ink.
async function settle(top,group,token){
 for(const layer of[...group.children])if(layer!==top)layer.remove()
 const stage=document.querySelector('.stage'),im=stage?.querySelector('img.active')
 if(!im)return tween(400,token,k=>group.style.opacity=1-k)
 const where=position(im);top.ratio=im.naturalWidth/im.naturalHeight||top.ratio
 return tween(1150,token,k=>{
  const e=inOut(k)
  top.style.clipPath=top.frame(screenBox(),box(stage),e,where,where)
  top.shade.style.opacity=1-clamp(k*1.4)
 })
}
function begin(layers){
 const group=document.createElement('div')
 group.append(...layers);tide.append(group);tide.classList.add('on')
 return group
}
function finish(group,token){
 group.remove()
 if(token===run){tide.replaceChildren();tide.classList.remove('on')}
}
// Between sections: a short fade, nothing more. swap renders the next page.
async function change(swap,arrive){
 const token=++run,page=document.querySelector('main')
 tide.replaceChildren();tide.classList.remove('on')
 const leaving=page.animate([{opacity:1},{opacity:0}],{duration:160,easing:'ease-out',fill:'forwards'})
 await Promise.race([leaving.finished.catch(()=>{}),wait(260)])
 if(token!==run)return leaving.cancel()
 await Promise.race([swap(),wait(1500)])
 leaving.cancel()
 if(token!==run)return
 page.animate([{opacity:0},{opacity:1}],{duration:420,easing:'ease-out'})
 arrive()
}
// The opening: the series from night to day, each photograph rising over the last.
async function opening(photos,ready,arrive){
 const token=++run,layers=photos.map(p=>plate(p,p.where)),group=begin(layers),top=layers.at(-1)
 const skip=()=>{if(token===run){run++;tide.replaceChildren();tide.classList.remove('on');arrive()}off()}
 const off=()=>['pointerdown','keydown','wheel'].forEach(e=>removeEventListener(e,skip))
 ;['pointerdown','keydown','wheel'].forEach(e=>addEventListener(e,skip,{passive:true}))
 try{
  const name=document.querySelector('.hero h1')
  const words=layers.map(l=>lettering(l,name))
  layers[0].style.clipPath='none'
  words[0].animate([{opacity:0,transform:'translateY(24px)'},{opacity:1,transform:'none'}],{duration:900,easing:out})
  layers[0].image.animate([{opacity:0},{opacity:1}],{duration:900,easing:'ease-out'})
  await Promise.race([Promise.all([ready,wait(850),...layers.map(l=>l.ready)]),wait(3500)])
  const rest=layers.slice(1)
  await tween(2000,token,(k,s)=>{
   layered(rest,k,s,[0,480,960],2000)
   layers.forEach((l,i)=>l===top||(l.image.style.translate=`0 ${-6*clamp(k*2.4-i*.5)}%`))
  })
  await settle(top,group,token)
 }catch(error){console.error(error)}
 finally{off();if(token===run){finish(group,token);arrive()}}
}

/* ---------- Motion poster: water and leaves that move, on the photographs that have them ---------- */

// Photographs not listed here stay completely still.
// still: ellipse around a person, never moved. wind, water, horizon, light: how the rest moves.
const life={
 h0:{still:[.625,.76,.115,.33],k:[.0075,0,1,.34]},
 h3:{still:[.45,.45,.09,.16],k:[0,.0062,-.2,.55]},
 h8:{still:[0,0,0,0],k:[0,.0075,-.1,.4]}
}
const rest={still:[0,0,0,0],k:[0,0,1,0]}
const vertex='attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x+1.,1.-a.y)*.5;gl_Position=vec4(a,0.,1.);}'
const fragment=`precision highp float;
varying vec2 v;uniform sampler2D A,B;uniform vec4 fa,fb,sa,sb,ka,kb;uniform vec3 m;uniform float t,p,ratio,u;
vec3 live(sampler2D tex,vec2 q,vec4 s,vec4 k){
 float quiet=s.z>0.?smoothstep(1.,1.7,length((q-s.xy)/s.zw)):1.;
 vec2 e=smoothstep(0.,.06,q)*smoothstep(0.,.06,1.-q);
 float free=quiet*e.x*e.y*u;
 float gust=.6+.4*sin(t*.34+q.x*2.6);
 float w=sin(t*1.15+q.x*8.+q.y*5.)+.5*sin(t*1.9+q.x*17.-q.y*11.)+.25*sin(t*3.1+q.y*24.);
 vec2 d=vec2(w,w*.4)*gust*k.x*mix(1.15,.2,q.y);
 float depth=clamp((q.y-k.z)/(1.-k.z+.0001),0.,1.),sea=smoothstep(0.,.12,depth)*k.y;
 float row=2.2/(depth+.22);
 d.x+=sin(row*9.-t*1.3+sin(q.x*7.+t*.45)*1.4)*sea*(.35+depth);
 d.y+=(sin(q.x*15.+row*5.+t*1.05)+.5*sin(q.x*31.-t*1.6+row*8.))*sea*.5*(.3+depth);
 vec2 g=(v-m.xy)*vec2(ratio,1.);float l=length(g);
 if(k.y>0.)d+=g/(l+.02)*sin(l*48.-t*7.)*exp(-l*8.)*m.z*.006;
 vec3 c=texture2D(tex,q+d*free).rgb;
 float n=sin(q.x*7.+t*.55+sin(q.y*5.-t*.4)*2.)*sin(q.y*6.-t*.47+q.x*3.);
 return c*(1.+k.w*n*free*smoothstep(.04,.5,dot(c,vec3(.3,.59,.11))));
}
void main(){
 if(p>=1.){gl_FragColor=vec4(live(B,v*fb.xy+fb.zw,sb,kb),1.);return;}
 gl_FragColor=vec4(mix(live(A,v*fa.xy+fa.zw,sa,ka),live(B,v*fb.xy+fb.zw,sb,kb),p),1.);
}`
const poster=(()=>{
 let canvas,gl,at={},now=null,before=null,p=1,clock=0,last=0,awake=false,breath=0,dirty=false,looping=false,dead=false
 const pointer=[.5,.5,0]
 let alive=()=>true
 function setup(){
  canvas=document.createElement('canvas');canvas.ariaHidden='true'
  gl=canvas.getContext('webgl',{alpha:false,antialias:false,powerPreference:'low-power'})
  if(!gl)return false
  const program=gl.createProgram()
  for(const [type,code] of[[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
   const s=gl.createShader(type);gl.shaderSource(s,code);gl.compileShader(s);gl.attachShader(program,s)
   if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){console.warn(gl.getShaderInfoLog(s));return false}
  }
  gl.linkProgram(program)
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))return false
  gl.useProgram(program)
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW)
  const a=gl.getAttribLocation(program,'a');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0)
  for(const n of['A','B','fa','fb','sa','sb','ka','kb','m','t','p','ratio','u'])at[n]=gl.getUniformLocation(program,n)
  gl.uniform1i(at.A,0);gl.uniform1i(at.B,1)
  canvas.addEventListener('webglcontextlost',()=>{dead=true;canvas.parentElement?.classList.remove('live');canvas.remove()})
  new ResizeObserver(()=>{dirty=true;start()}).observe(canvas)
  return true
 }
 function texture(source){
  const x=gl.createTexture()
  gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,x)
  for(const [k,val] of[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,k,val)
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,source)
  return x
 }
 // Same crop as object-fit: cover in the stylesheet.
 function crop(pic,w,h){
  const [x,y,W,H]=cover([0,0,w,h],pic.ratio,pic.where)
  return[w/W,h/H,-x/W,-y/H]
 }
 function draw(){
  const w=canvas.clientWidth,h=canvas.clientHeight
  if(!w||!h)return
  const q=Math.min(devicePixelRatio||1,Math.sqrt(2.4e6/(w*h))),W=Math.round(w*q),H=Math.round(h*q)
  if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H;gl.viewport(0,0,W,H)}
  for(const pic of[before,now])if(pic&&pic.img.isConnected)pic.where=position(pic.img)
  const a=before||now
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,a.texture)
  gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,now.texture)
  gl.uniform4fv(at.fa,crop(a,w,h));gl.uniform4fv(at.fb,crop(now,w,h))
  gl.uniform4fv(at.sa,a.life.still);gl.uniform4fv(at.sb,now.life.still)
  gl.uniform4fv(at.ka,a.life.k);gl.uniform4fv(at.kb,now.life.k)
  gl.uniform3fv(at.m,pointer);gl.uniform1f(at.t,clock);gl.uniform1f(at.p,p>=1?1:inOut(p))
  gl.uniform1f(at.ratio,w/h);gl.uniform1f(at.u,breath)
  gl.drawArrays(gl.TRIANGLES,0,3)
 }
 function frame(time){
  looping=false
  if(dead||!now||!canvas.isConnected)return
  const dt=Math.min(.05,last?(time-last)/1000:0),moving=awake&&now.moves&&alive()
  last=time
  if(moving){clock+=dt;breath=Math.min(1,breath+dt/2.2)}
  if(p<1){
   if(!moving)clock+=dt
   p=Math.min(1,p+dt/1.1)
   if(p>=1&&before){gl.deleteTexture(before.texture);before=null}
   dirty=true
  }
  pointer[2]*=Math.exp(-dt*1.6)
  if(moving||dirty){dirty=false;draw()}
  if(moving||p<1)start()
  else last=0
 }
 function start(){if(!looping&&canvas&&!dead){looping=true;requestAnimationFrame(frame)}}
 return{
  attach(stage,isAlive){
   if(calm.matches||dead)return
   if(!canvas&&!setup()){dead=true;return}
   alive=isAlive;awake=false;breath=0
   for(const pic of[now,before])if(pic)gl.deleteTexture(pic.texture)
   now=before=null;p=1;last=0
   stage.onpointermove=e=>{
    const [x,y,w,h]=box(stage)
    pointer[2]=Math.min(1,pointer[2]+Math.hypot(e.movementX,e.movementY)/260)
    pointer[0]=(e.clientX-x)/w;pointer[1]=(e.clientY-y)/h
   }
  },
  async show(img,id){
   if(dead||!canvas||calm.matches)return
   const stage=img.parentElement
   // Phones may cap textures below the size of the largest photographs.
   const wide=Math.min(img.naturalWidth,2048,gl.getParameter(gl.MAX_TEXTURE_SIZE))
   const source=await createImageBitmap(img,{resizeWidth:wide,resizeHeight:Math.round(wide*img.naturalHeight/img.naturalWidth),resizeQuality:'high'}).catch(()=>img)
   if(!img.isConnected||!img.classList.contains('active'))return
   try{
    const pic={img,texture:texture(source),ratio:img.naturalWidth/img.naturalHeight,where:position(img),life:life[id]||rest,moves:id in life}
    source.close?.()
    if(before)gl.deleteTexture(before.texture)
    before=now;now=pic;p=before?0:1
    draw()
    if(!canvas.isConnected||canvas.parentElement!==stage)stage.append(canvas)
    stage.classList.add('live')
    dirty=true;start()
   }catch(error){console.warn(error);dead=true;stage.classList.remove('live');canvas.remove()}
  },
  wake(){awake=true;last=0;start()},
  refresh(){last=0;start()}
 }
})()

/* ---------- Photographs and words arriving as the page is read ---------- */

let watcher
function reveal(root,first){
 watcher?.disconnect()
 if(calm.matches||!('IntersectionObserver'in window))return
 const settling=first?performance.now()+350:0
 const show=async el=>{
  const im=el.querySelector('img'),r=el.getBoundingClientRect()
  const delay=performance.now()<settling?clamp(r.top/innerHeight)*180:clamp(r.left/innerWidth)*120
  if(im)await Promise.race([im.decode().catch(()=>{}),wait(2500)])
  el.classList.remove('wait')
  el.animate([{opacity:0,transform:'translateY(14px)'},{opacity:1,transform:'none'}],{duration:700,delay,easing:out,fill:'backwards'})
 }
 watcher=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){watcher.unobserve(e.target);show(e.target)}}),{rootMargin:'0px 0px -7% 0px'})
 root.querySelectorAll('.photo,.cover,article h2,article h3,article p,article .sub,article .eyebrow,.split h2,.split p,.ingredients,.textlink').forEach(el=>{el.classList.add('wait');watcher.observe(el)})
}

/* ---------- Viewer: a thumbnail grows into the photograph ---------- */

// Keyframe that lays the viewer image exactly over a frame on the page.
function over(im,frame,ratio){
 const [x,y,w,h]=box(im.parentElement),pic=frame.matches('.stage')?frame.querySelector('img.active'):frame.querySelector('img')||frame
 const W=Math.min(w,h*ratio),H=W/ratio,to=box(frame),c=cover(to,ratio,position(pic)),s=c[2]/W
 const mx=(w-W)/2,my=(h-H)/2,cut=n=>Math.max(0,n).toFixed(2)+'px'
 return{
  transform:`translate(${c[0]+c[2]/2-x-w/2}px,${c[1]+c[3]/2-y-h/2}px) scale(${s})`,
  clipPath:`inset(${cut(my+(to[1]-c[1])/s)} ${cut(mx+(c[0]+c[2]-to[0]-to[2])/s)} ${cut(my+(c[1]+c[3]-to[1]-to[3])/s)} ${cut(mx+(to[0]-c[0])/s)})`
 }
}
const flat={transform:'none',clipPath:'inset(0px 0px 0px 0px)'}
const lift=(dialog,back)=>{
 const o={duration:back?480:650,easing:'ease',fill:back?'forwards':'none'}
 const clear={backgroundColor:'transparent'},paper={backgroundColor:getComputedStyle(dialog).backgroundColor}
 const parts=[dialog.animate(back?[paper,clear]:[clear,paper],o)]
 dialog.querySelectorAll('.close,.pair').forEach(x=>parts.push(x.animate(back?[{opacity:1},{opacity:0}]:[{opacity:0},{opacity:0,offset:.5},{opacity:1}],{...o,duration:back?220:800})))
 return parts
}
function grow(dialog,im,frame,ratio){
 if(calm.matches)return
 lift(dialog)
 const from=frame&&over(im,frame,ratio)
 im.animate(from?[from,flat]:[{opacity:0},{opacity:1}],{duration:from?820:400,easing:'cubic-bezier(.7,0,.15,1)'})
}
async function shrink(dialog,im,frame,ratio){
 if(calm.matches)return
 const parts=lift(dialog,true)
 if(frame){
  frame.classList.remove('wait')
  const r=frame.getBoundingClientRect()
  if(r.bottom<40||r.top>innerHeight-40)frame.scrollIntoView({block:'center',behavior:'instant'})
 }
 const last=im.animate(frame?[flat,over(im,frame,ratio)]:[{opacity:1},{opacity:0}],{duration:frame?620:300,easing:'cubic-bezier(.7,0,.15,1)',fill:'forwards'})
 await Promise.race([last.finished.catch(()=>{}),wait(900)])
 return()=>parts.forEach(x=>x.cancel())
}
function turn(old,im,step){
 if(calm.matches)return old.remove()
 const o={duration:620,easing:out,fill:'forwards'}
 old.animate([{opacity:1,transform:'none'},{opacity:0,transform:`translateX(${step<0?5:-5}%)`}],{...o,duration:380}).finished.finally(()=>old.remove())
 im.animate([{opacity:0,transform:`translateX(${step<0?-5:5}%)`},{opacity:1,transform:'none'}],o).finished.then(a=>a.cancel(),()=>{})
}

return{calm,change,opening,poster,reveal,grow,shrink,turn}
})()
