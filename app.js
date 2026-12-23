const $=s=>document.querySelector(s), stage=$('#stage'),ctx=stage.getContext('2d'),video=$('video')
const icons={
 back:'M20 12H4m7-7-7 7 7 7',
 help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 4 3l-1 1v1M12 17h.01',
 people:'M15 21v-2q0-5-7-5t-7 5v2M12 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M19 7v8m-4-4h8',
 video:'M4 5h10q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V7q0-2 2-2M16 10l6-4v12l-6-4',
 magic:'M3 18L15 6l3 3L6 21zM12 9l3 3M6 2v6M3 5h6M19 14v6m-3-3h6M19 2v4m-2-2h4',
 flip:'M12 2v3m0 4v6m0 4v3M8 6v12H2zM16 6v12h6z',
 time:'M21 14a9 9 0 1 1-18 0 9 9 0 1 1 18 0M10 2h4M12 9v5l3 1M19 7l2-2',
 camera:'M3 6h4l2-3h6l2 3h4q2 0 2 2v11q0 2-2 2H3q-2 0-2-2V8q0-2 2-2M16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
 reset:'M3 4v6h6M3 10a9 9 0 1 1 1 7',
 save:'M12 2v13m-5-5 5 5 5-5M3 15v5q0 2 2 2h14q2 0 2-2v-5'}
function label(id,str){let el=$(id)
 if(id==='#shoot'){
 el.setAttribute('aria-label',str)
 el.textContent=str==='사진 저장'?str:''
 return
 }
 el.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.6"><path d="'+icons[el.dataset.i]+'"/></svg>'+str}
document.querySelectorAll('[data-i]').forEach(e=>label('#'+e.id,e.innerHTML))
let toastId
function toast(s){clearTimeout(toastId);$('#toast').textContent=s;toastId=setTimeout(()=>$('#toast').textContent='',4000)}
const dlg=$('dialog')
function modal(title,body){$('h2').textContent=title;$('article').innerHTML=body;dlg.showModal()}
$('#close').onclick=()=>dlg.close()
let invitation=null,otherLoading=false
let shots=[],seconds=3,running=false,runId=0,date
function resetDate(){date=new Date().toLocaleDateString('sv-SE').replaceAll('-','.')}
resetDate()
const formats=[
 {name:'클래식 네컷',desc:'세로 1 × 4',w:1340,h:3710,x:70,y:70,cw:1200,ch:800,g:60,cols:1,n:4},
 {name:'프로필 네컷',desc:'세로 2 × 2',w:1500,h:2250,x:60,y:236,cw:680,ch:916,g:20,cols:2,n:4},
 {name:'포토 엽서',desc:'가로 3 × 2',w:2700,h:1800,x:70,y:70,cw:650,ch:820,g:20,cols:3,n:6}
]
const paperColors=['#fffdfa','#efb3b0','#99c4dc','#c7b9d7','#353537','#a3a3a5']
const colorNames=['아이보리','로즈','스카이','라벤더','블랙','그레이']
const defaultTint=0
let format=0,tint=defaultTint,total=4,draft=0
const splitOffset=()=>format?155:300
const takeText=()=>total===6?'여섯 컷 촬영':'네 컷 촬영'
function rect(f,i){
 return [f.x+i%f.cols*(f.cw+f.g),f.y+Math.floor(i/f.cols)*(f.ch+f.g),f.cw,f.ch]
}
function printFrame(index,color,scale,photosReady=false){
 const f=formats[index],paper=makeCanvas(Math.round(f.w*scale),Math.round(f.h*scale)),c=paper.getContext('2d')
 c.scale(paper.width/f.w,paper.height/f.h)
 c.fillStyle=paperColors[color];c.fillRect(0,0,f.w,f.h)
 const ink=color===4?'#fffaf3':color===0?'#332e2d':'#423d41'
 function type(str,x,y,size,font='Georgia',tone=ink){
  if(!photosReady&&str!=='♥')return
 c.fillStyle=tone;c.textAlign='center';c.textBaseline='middle';c.font=size+'px '+font;c.fillText(str,x,y)
 }
 const tile=photosReady?makeCanvas(scale===1?1200:540,scale===1?800:360):null
 for(let i=0;i<f.n;i++){
 const [x,y,w,h]=rect(f,i)
 if(tile){
 paint(tile,i)
 const sw=tile.height*w/h
 c.drawImage(tile,(tile.width-sw)/2,0,sw,tile.height,x,y,w,h)
 }else{
 const grad=c.createLinearGradient(x,y,x+w,y+h)
 grad.addColorStop(0,'#c0bbb5');grad.addColorStop(.48,'#e4ded6');grad.addColorStop(1,'#a79f99')
 c.fillStyle=grad;c.fillRect(x,y,w,h)
 type('0'+(i+1),x+w/2,y+h/2,Math.round(w*.15),'Georgia','#fffdf9')
 }
 }
 if(photosReady&&story.city){drawStamp(c,index,ink);if(index===1)type("P I C M A T E     /     "+date,750,2166,38,"Arial");return paper}
 if(index===0){
 c.save()
 c.fillStyle=color===4?'#fffaf3':'#242421'
 c.textAlign='center';c.textBaseline='middle'
 c.font='italic 115px Georgia, "Times New Roman", serif'
 c.letterSpacing='-7px'
 c.fillText('Picmate',f.w/2,3590)
 c.restore()
 }else if(index===1){
 type('♥',750,122,134,'Georgia',color===0?'#ba929b':'white')
 type('P I C M A T E     /     '+date,750,2166,38,'Arial')
 }else{
 c.save();c.translate(2375,900);c.rotate(-Math.PI/2)
 type('Picmate',0,-44,144)
 type('PHOTO   No. 06     ·     '+date,0,98,38,'monospace');c.restore()
 for(const y of [110,1690]){c.fillStyle=ink;c.fillRect(2180,y,445,4);c.fillRect(2570,y-48,4,100)}
 }
 return paper
}
function showChoices(){
 const choice=$('#choices');choice.replaceChildren()
 formats.forEach((f,i)=>{
 const b=document.createElement('button')
 b.setAttribute('aria-pressed',String(i===draft))
 b.setAttribute('aria-label',f.name+' '+f.desc)
 b.innerHTML='<div class="sample"></div>'
 const sample=b.firstChild
 sample.append(printFrame(i,defaultTint,.22))
 b.onclick=()=>{draft=i;showChoices()}
 choice.append(b)
 })
}
function selectFrame(index,color){
 if(!Number.isInteger(index)||!formats[index]||!Number.isInteger(color)||!paperColors[color]||running||shots.length)return
 format=index;tint=color;total=formats[index].n
 document.body.classList.remove('choosing')
 document.body.dataset.layout=index
 $('#changeFrame').hidden=guest
 $('#stage').style.setProperty('--ratio',formats[index].cw/formats[index].ch)
 placement.x=index?-145:-245
 refresh();readyUI()
 if(!guest)send('format',[format,tint])
}
function picker(){
 draft=format;showChoices()
 document.body.classList.add('choosing')
 window.scrollTo(0,0)
}
$('#continue').onclick=()=>selectFrame(draft,defaultTint)
// Temporary shortcut for testing the editor without camera access.
const showEditorShortcut=true
if(showEditorShortcut){
 const shortcut=document.createElement('button')
 shortcut.id='quickEdit'
 shortcut.textContent='사진 편집 바로가기'
 shortcut.onclick=()=>{
 selectFrame(draft,defaultTint)
 resetDate()
 const sample=makeCanvas(),c=sample.getContext('2d')
 shots=Array.from({length:total},(_,i)=>{
 drawStudio(c)
 c.fillStyle=['#e3927444','#90b6cf55','#dabc8655','#aa8eb955','#76968855','#bd838355'][i]
 c.fillRect(0,0,sample.width,sample.height)
 return sample.toDataURL('image/jpeg',.94)
 })
 refresh()
 }
 $('#continue').after(shortcut)
}
$('#changeFrame').onclick=()=>{if(!guest&&confirm('현재 사진을 지우고 프레임을 다시 고를까요?')){action('reset');picker()}}



function refresh(){
 const complete=shots.length===total
 const grid=$('#results')
 grid.hidden=!complete
 if(!complete){grid.replaceChildren();$('#shoot').disabled=false}
 else if(!document.body.classList.contains('complete'))openEditor()
 document.body.classList.toggle('complete',complete)
 if(complete&&stream)cameraOff()
 document.body.classList.toggle('running',running)
 $('#counter').textContent='0'+Math.min(total,shots.length+1)+' / 0'+total
 $('#save').disabled=shots.length!==total
 label('#shoot',running?'촬영 중지':shots.length===total?'사진 저장':takeText())
 $('#timer').disabled=running
 if(otherLoading&&!complete)readyUI()
}
refresh()
async function save(){
 if(originals.length!==total)return
 const out=printFrame(format,tint,1,true)
 out.toBlob(blob=>{const a=document.createElement('a');a.download='Picmate-'+date+'.png';a.href=URL.createObjectURL(blob);a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)})
}
$('#save').onclick=save
function setTime(t){seconds=t;label('#timer',t+'s');$('#timer').setAttribute('aria-label','타이머 '+t+'초')}
$('#timer').onclick=()=>{setTime(({3:5,5:10,10:1,1:3})[seconds]);send('timer',seconds)}
function stop(clear){
 running=false;runId++;frozen=false;awaiting=null;$('#count').textContent=''
 if(clear){story.frames=[];story.at=story.end=0;retouch.reset();latest='';layers.length=0;originals=[];shots=[];resetDate()}
 refresh()
}
function addShot(url){

 if(!shots.length)story.at=Date.now()
 shots.push(url);if(shots.length===total)running=false
 refresh()
}
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms))
let preparing=false
function readyUI(){
 const loading=(!!stream||!!(invitation&&photos.length))&&!guest&&mode==='인물 자동 인식'&&!maskReady
 if(preparing!==loading){preparing=loading;send('loading',loading)}
 const blocked=loading||(guest&&otherLoading)
 if(shots.length===total)return
 $('#shoot').disabled=blocked&&!running&&shots.length<total
 if($('#shoot').disabled)label('#shoot','배경 준비 중…')
 else if(!running&&shots.length<total)label('#shoot',takeText())
}
let frozen=false,awaiting=null,offset=0,best=Infinity,serial=0
function clock(){return performance.timeOrigin+performance.now()}
async function countdown(at,id){
 story.end=at;story.frames.length=shots.length
 while(id===runId){
 const left=at-clock()
 if(left<=0)break
 $('#count').textContent=Math.min(seconds,Math.ceil(left/1000))
 await wait(Math.min(80,left))
 }
 if(id!==runId)return null
 $('#count').textContent=''
 const snap=makeCanvas()
 const source=currentSource()
 if(source)cover(snap.getContext('2d'),source,guest&&isFlipped())
 $('#flash').animate([{opacity:1},{opacity:0}],300)
 return source?snap:false
}
async function guestCapture({at,key}){
 const id=runId
 const snap=await countdown(at,id)
 if(id!==runId||snap===null)return
 const bytes=snap?await (await new Promise(resolve=>snap.toBlob(resolve,'image/jpeg',.94))).arrayBuffer():null
 if(id===runId)send('still',{key,bytes})
}
async function start(){
 if(document.body.classList.contains("choosing")||running||shots.length>=total||preparing)return
 running=true;const id=++runId
 refresh();send('start')
 if(conn){
 best=Infinity
 for(let i=0;i<4;i++){
 send('ping',clock());await wait(90)
 if(id!==runId)return
 }
 if(best===Infinity)await wait(900)
 if(id!==runId)return
 if(best===Infinity){action('stop');toast('시간을 맞추지 못했어요. 다시 촬영해 주세요.');return}
 }
 while(shots.length<total){
 const at=clock()+seconds*1000,key=++serial
 const partner=conn?new Promise(resolve=>{awaiting={key,resolve}}):Promise.resolve(null)
 send('plan',{at:at+offset,key})
 const snap=await countdown(at,id)
 if(id!==runId)return
 frozen=true
 if(snap&&(invitation||!photos.length)&&mode==='인물 자동 인식'){
 while(busy&&id===runId)await wait(10)
 if(id!==runId)return
 await segment(snap)
 }else if(snap&&(invitation||!photos.length)&&mode!=='원본 영상')chroma(snap)
 if(id!==runId)return
 const bytes=await Promise.race([partner,wait(8000).then(()=>undefined)])
 if(id!==runId)return
 if(bytes===undefined){action('stop');toast('친구의 사진이 도착하지 않았어요. 다시 눌러 주세요.');return}
 const back=bytes?await createImageBitmap(new Blob([bytes],{type:'image/jpeg'})):null
 if(id!==runId){back?.close();return}
 const out=makeCanvas(),c=out.getContext('2d')
 if(invitation)drawPartner(c)
 else if(back){cover(c,back);back.close()}
 else drawStudio(c)
 if(snap&&(invitation||!photos.length)&&maskReady){
 const mask=makeCanvas(960,640)
 mask.getContext('2d').drawImage(cut,0,0)
 layers[shots.length]={mask,x:placement.x,front:'me',flip:isFlipped(),paired:!!back||!!invitation}
 }
 if(snap){
 if((photos.length&&!invitation)||mode==='원본 영상'){
 if(back){c.beginPath();c.rect(side===2?600:0,0,600,800);c.clip();c.translate(side===2?splitOffset():-splitOffset(),0)}
 cover(c,snap,isFlipped())
 }else if(maskReady){person(c)}
 else{action('stop');return}
 }
 const shot=out.toDataURL('image/jpeg',.95)
 frozen=false;awaiting=null
 addShot(shot);send('shot',shot)
 await wait(550);if(id!==runId)return
 }
}
function action(cmd){
 if(guest){send('request',cmd);return}
 if(cmd==='start'){start();return}
 stop(cmd==='reset');send(cmd)
}
$('#shoot').onclick=()=>running?action('stop'):shots.length===total?save():action('start')
$('#reset').onclick=()=>action('reset')
$('#back').onclick=()=>{
 if((shots.length||running)&&!confirm('촬영을 중단하고 프레임 선택으로 돌아갈까요? 지금까지 찍은 사진은 지워져요.'))return
 if(invitation||conn||room){location.replace(location.pathname+location.search);return}
 stop(true)
 cameraOff()
 picker()
}

let stream,mirrored=true,mode='인물 자동 인식',model,maskReady=false,busy=false,epoch=0,side=0
let photos=[],photoFlip=false
const currentSource=()=>stream&&video.readyState>=2?video:photos.length?photos[shots.length%photos.length]:null
const isFlipped=()=>photos.length?photoFlip:mirrored
function clearPhotos(){
 if(invitation){epoch++;maskReady=false;lastPhoto=null}
 photos=[];photoFlip=false;statusUI()
}
$('#import').onclick=()=>{
 if(photos.length){clearPhotos();return}
 $('#files').click()
}
$('#files').onchange=async e=>{
 const files=Array.from(e.target.files).slice(0,total)
 e.target.value=''
 if(!files.length||running)return
 const selected=[]
 $('#import').disabled=true
 try{
 for(const file of files){
 const image=new Image(),url=URL.createObjectURL(file)
 try{
 image.src=url;await image.decode()
 const frame=makeCanvas(),c=frame.getContext('2d')
 drawStudio(c);cover(c,image);selected.push(frame)
 }finally{URL.revokeObjectURL(url)}
 }
 if(running||stream||shots.length===total)return
 if(invitation){epoch++;maskReady=false;lastPhoto=null}
 photos=selected;photoFlip=false;statusUI()
 toast('사진 '+photos.length+'장을 순서대로 사용해요.'+(conn?' 친구와 공유돼요.':''))
 }catch{toast('사진을 열 수 없어요. JPG나 PNG로 다시 선택해 주세요.')}
 finally{$('#import').disabled=false}
}
const cut=makeCanvas(960,640),cc=cut.getContext('2d',{willReadFrequently:true})
function cover(c,im,flip=false,w=c.canvas.width,h=c.canvas.height){
 const iw=im.videoWidth||im.width,ih=im.videoHeight||im.height,k=Math.max(w/iw,h/ih)
 c.save();if(flip){c.translate(w,0);c.scale(-1,1)}
 c.drawImage(im,(w-iw*k)/2,(h-ih*k)/2,iw*k,ih*k);c.restore()
}
function cameraOff(){
 if(running)action('stop')
 epoch++;stream?.getTracks().forEach(t=>t.stop());stream=null;video.srcObject=null;maskReady=false;statusUI()
}
$('#cam').onclick=async()=>{
 if(stream){cameraOff();return}
 if(running)return
 $('#cam').disabled=true
 try{
 stream=await navigator.mediaDevices.getUserMedia({audio:false,video:{width:{ideal:1280},height:{ideal:854},facingMode:'user'}})
 video.srcObject=stream;await video.play();if(invitation){epoch++;maskReady=false;lastPhoto=null}photos=[];stream.getVideoTracks()[0].onended=cameraOff;statusUI()
 }catch{cameraOff();toast('카메라 없이도 촬영 버튼을 누르거나 사진을 불러올 수 있어요.')}
 finally{$('#cam').disabled=false}
}
// Feather only coverage, leaving the source image sharp. Replicate border
// pixels so the bottom of a cropped subject stays opaque.
const softenMatte=(()=>{
 const width=960,height=640,row=width*4
 const horizontal=new Uint16Array(width*height)
 return pixels=>{
  for(let y=0;y<height;y++){
   const start=y*row+3,end=start+row-4
   for(let x=0,j=start;x<width;x++,j+=4){
    horizontal[y*width+x]=pixels[Math.max(start,j-8)]+pixels[Math.max(start,j-4)]+pixels[j]+pixels[Math.min(end,j+4)]+pixels[Math.min(end,j+8)]
   }
  }
  for(let y=0;y<height;y++){
   const a=Math.max(0,y-2)*width,b=Math.max(0,y-1)*width,m=y*width
   const d=Math.min(height-1,y+1)*width,e=Math.min(height-1,y+2)*width
   for(let x=0,j=m*4+3;x<width;x++,j+=4){
    const alpha=(horizontal[a+x]+horizontal[b+x]+horizontal[m+x]+horizontal[d+x]+horizontal[e+x])/25
    // Favor the inside of the boundary to limit background color spill.
    pixels[j]=alpha>pixels[j]?pixels[j]+(alpha-pixels[j])*.65:alpha
   }
  }
 }
})()
async function segment(input=video){
 if(busy)return
 busy=true;const version=epoch
 try{
 if(!model){
 model=new SelfieSegmentation({locateFile:file=>(location.protocol==='file:'?'https://cdn.jsdelivr.net/npm/@mediapipe/selfie_segmentation@0.1.1675465747/':'vendor/')+file})
 model.setOptions({modelSelection:1})
 }
 model.onResults(r=>{
 if(version!==epoch)return
 cc.clearRect(0,0,960,640);cover(cc,r.segmentationMask)
 const matte=cc.getImageData(0,0,960,640)
 softenMatte(matte.data)
 cc.putImageData(matte,0,0)
 cc.globalCompositeOperation='source-in';cover(cc,r.image);cc.globalCompositeOperation='source-over'
 lastPhoto=input;if(!maskReady){maskReady=true;readyUI()}
 })
 await model.send({image:input})
 }catch{
 if(version===epoch){if(invitation)clearPhotos();cameraOff();toast('인물 인식에 실패했어요. 다시 시도해 주세요.')}
 model=null
 }finally{busy=false}
}
function chroma(input=video,context=cc,method=mode){
 cover(context,input)
 let frame=context.getImageData(0,0,960,640),d=frame.data,a=method.startsWith('초록')?1:2
 for(let i=0;i<d.length;i+=4){
 const other=Math.max(d[i],d[i+3-a]),diff=d[i+a]-other
 d[i+3]=255-(diff-22)*6
 if(diff>22)d[i+a]=other+22
 }
 softenMatte(d)
 context.putImageData(frame,0,0);if(context===cc)maskReady=true
}
let guest=false,conn,peer,room='',remote=null,transport,session=0,connecting=false,lastFrame=0,pending=false
function statusUI(){
 readyUI()
 $('#cam').hidden=!!stream
 document.body.classList.toggle('live',!!stream)
 document.body.classList.toggle('paired',!!conn)
 document.body.classList.toggle('uploaded',!!photos.length)
 $('#import').textContent=photos.length?'사진 지우기':'사진 불러오기'
 $('#badge').textContent=invitation?'이어 찍기':conn?'친구와 연결됨':stream?'카메라 켜짐':photos.length?'사진 '+photos.length+'장':''
}
function send(type,data=null){
 if(conn?.open)conn.send({type,data})
}
const small=makeCanvas(900,600),sc=small.getContext('2d')
let call, mic, placement={x:-245,y:0,zoom:1}, drag
function person(c){
 c.save()
 c.translate(600+placement.x,400+placement.y)
 c.scale(placement.zoom,placement.zoom)
 c.translate(-600,-400)
 cover(c,cut,isFlipped())
 c.restore()
}
function mute(){
 mic?.stop();mic=null
 $('#mic').textContent='마이크 켜기'
}
$('#mic').onclick=async()=>{
 const link=call
 if(!link)return
 if(mic){mute();return}
 try{
 const [track]=(await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true},video:false})).getAudioTracks()
 if(link!==call){track.stop();return}
 mic=track;track.onended=mute
 await link.audio.sender.replaceTrack(track)
 $('#mic').textContent='마이크 끄기'
 }catch{mute();toast('마이크 권한을 확인해 주세요.')}
}
function closeCall(){
 mute();$('#mic').hidden=true;$('#listen').hidden=true
 if(!call)return
 const old=call;call=null
 old.pc.close();old.out.getTracks().forEach(t=>t.stop())
 old.video.srcObject=null;old.sound.srcObject=null
}
async function signal(s,msg){
 const pc=s.pc
 if(msg.ice){
 if(!pc.remoteDescription)s.queue.push(msg.ice)
 else await pc.addIceCandidate(msg.ice)
 return
 }
 if(msg.type!==(guest?'offer':'answer'))return
 await pc.setRemoteDescription(msg)
 for(const item of s.queue)await pc.addIceCandidate(item)
 s.queue=[]
 if(guest){
 s.audio=pc.getTransceivers().find(t=>t.receiver.track.kind==='audio')
 s.audio.direction='sendrecv'
 await pc.setLocalDescription(await pc.createAnswer())
 if(call===s)send('rtc',pc.localDescription.toJSON())
 }
}
async function beginCall(){
 if(!stage.captureStream||!window.RTCPeerConnection)return
 const pc=new RTCPeerConnection({iceServers:[{urls:'stun:stun.l.google.com:19302'}]})
 const out=(guest?small:stage).captureStream(30)
 const s=call={pc,out,video:document.createElement('video'),sound:new Audio(),queue:[],chain:Promise.resolve(),present:false}
 s.video.muted=true;s.video.playsInline=true
 pc.addTrack(out.getVideoTracks()[0],out)
 if(!guest)s.audio=pc.addTransceiver('audio',{direction:'sendrecv'})
 pc.onicecandidate=e=>{if(call===s&&e.candidate)send('rtc',{ice:e.candidate.toJSON()})}
 pc.ontrack=({track})=>{
 const el=track.kind==='video'?s.video:s.sound
 el.srcObject=new MediaStream([track])
 const play=()=>el.play().catch(()=>{if(call===s&&el===s.sound)$('#listen').hidden=false})
 track.onunmute=play;play()
 }
 $('#listen').onclick=async()=>{await s.sound.play();$('#listen').hidden=true}
 pc.onconnectionstatechange=()=>{
 if(call!==s)return
 const ok=pc.connectionState==='connected'
 $('#mic').hidden=!ok
 if(!ok)mute()
 $('#badge').textContent=ok?'LIVE · 연결됨':'친구와 연결됨'
 }
 if(!guest){
 await pc.setLocalDescription(await pc.createOffer())
 if(call===s)send('rtc',pc.localDescription.toJSON())
 }
}
function streaming(){
 return call?.pc.connectionState==='connected'&&call.video.readyState>=2
}

function transmit(){
 if(conn&&guest&&call){
 const source=currentSource()
 if(source)cover(sc,source,isFlipped())
 else drawStudio(sc)
 if(call.sent!==!!source){call.sent=!!source;send('present',!!source)}
 }
 if(streaming())return
 if(!conn||pending||performance.now()-lastFrame<95)return
 lastFrame=performance.now();const id=session
 if(guest){
 if(currentSource())cover(sc,currentSource(),isFlipped())
 else{send('demo');return}
 }else sc.drawImage(stage,0,0,900,600)
 pending=true
 small.toBlob(async blob=>{
 const data=await blob.arrayBuffer()
 if(id===session){pending=false;if((conn?.dataChannel?.bufferedAmount||0)<120000)send('frame',data)}
 },'image/jpeg',.78)
}
function render(){
 if(frozen||shots.length===total)return
 const live=currentSource()
 if(invitation){
 drawPartner(ctx)
 if(live){
 if(!photos.length||lastPhoto!==live)segment(live)
 if(maskReady&&(!photos.length||lastPhoto===live))person(ctx)
 }
 return
 }
 const preview=streaming()?(guest||call.present?call.video:null):remote
 if(guest){
 if(preview)cover(ctx,preview)
 else if(live)cover(ctx,live,isFlipped())
 else drawStudio(ctx)
 }else{
 if(preview){cover(ctx,preview)}
 else drawStudio(ctx)
 if(live){
 if(photos.length||mode==='원본 영상'){
 ctx.save();if(preview){ctx.beginPath();ctx.rect(side===2?600:0,0,600,800);ctx.clip();ctx.translate(side===2?splitOffset():-splitOffset(),0)}
 cover(ctx,live,isFlipped());ctx.restore()
 }else{
 if(mode==='인물 자동 인식')segment();else chroma()
 if(maskReady){person(ctx)}
 }
 }
 }
 transmit()
}
let prev=0
function loop(now){if(now-prev>=30){render();sampleStory();prev=now}requestAnimationFrame(loop)}
requestAnimationFrame(loop)
let sequence=0
async function receive({type,data}){
 if(type==='rtc'&&call){
 const s=call
 s.chain=s.chain.then(()=>signal(s,data)).catch(()=>{if(call===s)closeCall()})
 return
 }
 if(type==='present'&&call){call.present=!!data;return}
 if(type==='format'&&guest&&Array.isArray(data)){selectFrame(...data);return}
 if(type==='loading'&&guest){otherLoading=!!data;readyUI();return}
 if(type==='ping'&&guest){send('pong',[data,clock()]);return}
 if(type==='pong'&&!guest){
 const now=clock(),rtt=now-data[0]
 if(rtt<best){best=rtt;offset=data[1]-(now+data[0])/2}
 return
 }
 if(type==='plan'&&guest&&running){guestCapture(data);return}
 if(type==='still'&&!guest&&awaiting?.key===data.key){awaiting.resolve(data.bytes);return}
 if(type==='frame'){
 let n=++sequence
 const img=await createImageBitmap(new Blob([data],{type:'image/jpeg'}))
 if(n!==sequence){img.close();return}
 remote?.close();remote=img
 }else if(type==='demo'&&!guest){sequence++;remote?.close();remote=null}
 else if(type==='timer'&&[1,3,5,10].includes(data))setTime(data)
 else if(type==='request'&&!guest&&['start','stop','reset'].includes(data))action(data)
 else if(guest){
 if(type==='start'){runId++;running=true;refresh()}
 if(type==='stop'||type==='reset')stop(type==='reset')
 
 if(type==='shot'){ $('#count').textContent='';addShot(data) }
 }
}
function leave(){closeCall()
 $('#changeFrame').hidden=false
 if(guest&&location.hash)history.replaceState(null,'',location.pathname)
 otherLoading=false;session++;sequence++;room='';guest=false;connecting=false;pending=false
 const old=conn;conn=null;old?.close();transport?.close();transport=null
 peer?.destroy();peer=null;remote?.close();remote=null
 stop(false);statusUI()
}
function connected(link){
 if(conn){link.close();return}
 conn=link;beginCall().catch(closeCall);connecting=false;stop(true);dlg.close();statusUI();toast('연결 완료! 한 명만 촬영을 눌러 주세요.')
 if(!guest){send('reset');send('format',[format,tint]);send('loading',preparing);send('timer',seconds)}
}
function lost(){leave();toast('연결이 종료됐어요. 사진은 저장할 수 있어요.')}
function bind(link,id){
 link.on('open',()=>{if(id===session)connected(link)})
 link.on('data',msg=>{if(conn===link)receive(msg)})
 for(let ev of ['close','error'])link.on(ev,()=>{if(conn===link)lost()})
}
const home=location.protocol==='https:'?location.origin+location.pathname:'https://picmate-fourcuts.daringray512.chatgpt.site/'
function showRoom(){
 const url=home+'#room='+room
 modal(conn?'친구와 연결됨':guest?'방에 접속 중':'친구 초대',conn?
 '<p>한 명만 촬영 버튼을 누르세요. 촬영이 끝날 때까지 화면을 열어 두세요.</p>':
 guest?'<p id="state">친구에게 연결하고 있어요…</p>':
 `<p>아래 링크를 친구 한 명에게 보내세요. 친구가 들어오면 영상과 사진이 공유돼요.</p><input readonly aria-label="초대 링크" id="code" value="${url}">
 <button class="dark" id="copy">초대 링크 복사</button><p id="state">친구를 기다리고 있어요.</p>`)
 $('article').insertAdjacentHTML('beforeend','<button id="leave">방 나가기</button>')
 if($('#copy'))$('#copy').onclick=async()=>{try{await navigator.clipboard.writeText(url);$('#copy').textContent='복사 완료'}catch{$('#code').select()}}
 $('#leave').onclick=()=>{leave();dlg.close()}
}
function openRoom(code){
 leave();const id=session
 guest=!!code;connecting=true
 room=code||Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,'0')).join('').toUpperCase()
 showRoom();statusUI()
 const key='picmate-v4-'+room
 // Same-browser tabs can connect even when the public signaling service is unavailable.
 if(window.BroadcastChannel){
 const bus=transport=new BroadcastChannel(key),token=crypto.randomUUID(),local={open:true,send:msg=>bus.postMessage({msg,to:local.other,from:token}),close:()=>bus.postMessage({bye:true,to:local.other,from:token})}
 bus.onmessage=({data:m})=>{
 if(m.hello&&!guest&&!conn){
 local.other=m.from;bus.postMessage({welcome:true,to:m.from,from:token});connected(local)
 }else if(m.to===token){
 if(m.welcome&&guest&&!conn){local.other=m.from;connected(local)}
 else if(conn===local&&local.other===m.from){if(m.bye)lost();else if(m.msg)receive(m.msg)}
 }
 }
 if(guest)bus.postMessage({hello:true,from:token})
 }
 if(guest)setTimeout(()=>{if(id===session&&!conn){leave();dlg.close();toast('연결 실패 · 초대 링크와 두 기기의 인터넷 연결을 확인해 주세요.')}},16000)
 setTimeout(()=>{
 if(id!==session||conn)return
 const failed=()=>{if(id===session&&!conn&&$('#state'))$('#state').textContent='인터넷 연결을 확인해 주세요. 같은 브라우저의 다른 탭에서도 테스트할 수 있어요.'}
 if(!window.Peer){failed();return}
 const client=peer=new Peer(guest?undefined:key,{debug:0})
 client.on('error',failed)
 client.on('open',()=>{
 if(id!==session||conn)return
 if(guest)bind(client.connect(key,{reliable:true}),id)
 else if($('#state'))$('#state').textContent='친구를 기다리고 있어요.'
 })
 client.on('connection',link=>{if(!guest&&!conn&&id===session)bind(link,id);else link.close()})
 },guest?400:0)
}
const inviteCode=location.hash.match(/^#room=([A-F0-9]{32})$/)

window.addEventListener('pagehide',()=>{leave();cameraOff()})













const layers=[]
let originals=[],filterIndex=0
const filters=[
 {name:'원본'},
 {name:'밝게',gain:1.08,lift:14},
 {name:'흑백(밝은 버전)',gain:1.06,lift:22,mono:true},
 {name:'흑백(어두운 버전)',gain:.87,lift:-9,mono:true}
]
function category(panel){
 for(const tab of document.querySelectorAll('.categories button')){
 const id=tab.getAttribute('aria-controls')
 tab.setAttribute('aria-pressed',String(id===panel))
 $('#'+id).hidden=id!==panel
 }
}
function syncEditor(){
 for(const [id,value] of [['#tone',filterIndex],['#papers',tint]]){
 for(const button of $(id).children)button.setAttribute('aria-pressed',String(+button.dataset.value===value))
 }
}
function editorSetup(){
 $('#toneTab').onclick=()=>category('tone')
 $('#beautyTab').onclick=()=>category('beauty')
 $('#paperTab').onclick=()=>category('papers')
 function option(id,i,name,color){
 const b=document.createElement('button')
 b.dataset.value=i
 if(color){b.style.setProperty('--paper',color);b.setAttribute('aria-label',name)}
 else b.textContent=name
 b.onclick=()=>{
 if(color)tint=i
 else filterIndex=i
 latest='';syncEditor();preview()
 }
 $(id).append(b)
 }
 filters.forEach((f,i)=>option('#tone',i,f.name))
 for(const i of [0,5,4,1,2,3])option('#papers',i,colorNames[i],paperColors[i])
}
async function openEditor(){
 const group=shots
 filterIndex=0;category('tone');retouch.reset();originals=[]
 $('#shoot').disabled=true
 const images=await Promise.all(group.map(async src=>{const im=new Image();im.src=src;await im.decode();return im}))
 if(group!==shots)return
 originals=images
 $('#later').hidden=!!invitation||!!conn||guest||layers.some(l=>l?.paired)
 syncEditor();preview();$('#shoot').disabled=false
}
function preview(){
 if(originals.length!==total||shots.length!==total)return
 const sheet=printFrame(format,tint,.48,true)
 bindSheet(sheet)
 $('#results').replaceChildren(sheet)
}
function hasPair(i){return !!(layers[i]?.mask&&invitation?.[i]?.image)}
function drawLayer(c,i,who){
 if(who==='friend')c.drawImage(invitation[i].image,0,0,1200,800)
 else{
 const l=layers[i]
 c.save();c.translate(l.x,0)
 cover(c,l.mask,l.flip,1200,800);c.restore()
 }
}
function composite(i,front){
 const canvas=makeCanvas(),c=canvas.getContext('2d')
 drawStudio(c)
 drawLayer(c,i,front==='me'?'friend':'me')
 drawLayer(c,i,front)
 return canvas
}
function bindSheet(sheet){
 const enabled=layers.some((l,i)=>hasPair(i))
 $('#layerHint').hidden=!enabled
 if(!enabled)return
 sheet.className='layerSheet'
 sheet.onclick=e=>{
 const f=formats[format],r=sheet.getBoundingClientRect()
 const x=(e.clientX-r.left)*f.w/r.width,y=(e.clientY-r.top)*f.h/r.height
 for(let i=0;i<total;i++){
 const [u,v,w,h]=rect(f,i)
 if(x>=u&&x<u+w&&y>=v&&y<v+h){
 if(hasPair(i))editOrder(i)
 else toast('이 컷에는 한 장만 있어요.')
 break
 }
 }
 }
}
function editOrder(i){
 if(!hasPair(i)||$('#shoot').disabled)return
 const dialog=$('#orderDialog'),view=$('#layerView'),hint=$('#orderStatus')
 const names={me:'나',friend:'친구'},sources={}
 const f=formats[format],width=800*f.cw/f.ch,offset=(1200-width)/2
 const layer=layers[i],initial=layer.front
 let front=initial,gesture=null
 $('#orderTitle').textContent=(i+1)+'컷 · 레이어 순서'
 view.width=Math.round(width);view.height=800
 for(const who of ['me','friend']){
 const flat=makeCanvas(),c=flat.getContext('2d',{willReadFrequently:true})
 drawLayer(c,i,who);sources[who]=c
 const tile=$('#layer-'+who+' canvas')
 tile.getContext('2d').drawImage(flat,0,0,tile.width,tile.height)
 }
 function redraw(){
 const before=originals[i],rendered=makeCanvas()
 originals[i]=composite(i,front)
 try{paint(rendered,i)}finally{originals[i]=before}
 view.getContext('2d').drawImage(rendered,-offset,0)
 for(const who of ['me','friend']){
 const b=$('#layer-'+who)
 b.setAttribute('aria-pressed',String(front===who))
 b.querySelector('span').textContent=names[who]+' · '+(who===front?'앞':'뒤')
 }
 }
 function hit(e){
 const r=view.getBoundingClientRect(),x=Math.floor(offset+(e.clientX-r.left)*width/r.width),y=Math.floor((e.clientY-r.top)*800/r.height)
 return [front,front==='me'?'friend':'me'].find(w=>sources[w].getImageData(x,y,1,1).data[3]>45)
 }
 function finish(cancel=false){
 const g=gesture
 if(!g)return
 clearTimeout(g.timer);gesture=null
 if(cancel&&front!==g.before){front=g.before;redraw()}
 dialog.removeAttribute('data-held')
 if(g.held)hint.textContent=names[front]+' 레이어가 앞에 있어요.'
 }
 function move(y){
 const g=gesture
 if(!g?.held)return
 const dy=y-g.y
 const next=Math.abs(dy)<24?g.before:dy<0?g.who:g.who==='me'?'friend':'me'
 if(next!==front){front=next;redraw()}
 hint.textContent=names[g.who]+(Math.abs(dy)<24?' 선택됨 · 위로 밀면 앞, 아래로 밀면 뒤':dy<0?' ↑ 앞으로':' ↓ 뒤로')
 }
 for(const el of [view,$('#layer-me'),$('#layer-friend')]){
 el.oncontextmenu=e=>e.preventDefault()
 el.onpointerdown=e=>{
 if(gesture||e.button!==0||!e.isPrimary)return
 const who=el===view?hit(e):el.dataset.who
 if(!who){hint.textContent='인물이나 아래 레이어를 꾹 눌러 주세요.';return}
 el.setPointerCapture(e.pointerId)
 const g=gesture={id:e.pointerId,before:front,who,y:e.clientY,last:e.clientY}
 g.timer=setTimeout(()=>{
 g.held=true;dialog.dataset.held=who
 move(g.last)
 },320)
 }
 el.onpointermove=e=>{
 if(gesture?.id!==e.pointerId)return
 gesture.last=e.clientY;move(e.clientY)
 }
 el.onpointerup=e=>{if(gesture?.id===e.pointerId){move(e.clientY);finish()}}
 el.onpointercancel=el.onlostpointercapture=e=>{if(gesture?.id===e.pointerId)finish(true)}
 if(el!==view)el.onclick=e=>{
 if(e.detail===0){front=el.dataset.who;redraw();hint.textContent=names[front]+' 레이어가 앞에 있어요.'}
 }
 }
 $('#layerCancel').onclick=()=>dialog.close()
 $('#layerApply').onclick=()=>{
 finish()
 if(front!==initial&&layers[i]===layer){
 layer.front=front;originals[i]=composite(i,front)
 latest='';retouch.invalidate();preview()
 }
 dialog.close()
 }
 dialog.onclose=()=>{
 finish(true)
 for(const el of [view,$('#layer-me'),$('#layer-friend')]){
 el.onpointerdown=el.onpointermove=el.onpointerup=el.onpointercancel=el.onlostpointercapture=el.onclick=null
 }
 $('#layerApply').onclick=null;dialog.onclose=null
 }
 hint.textContent='인물을 꾹 누르고 위로 밀면 앞, 아래로 밀면 뒤로 가요.'
 redraw();dialog.showModal()
}

function paint(canvas,i,transparent=false){
 const l=layers[i],c=canvas.getContext('2d',{willReadFrequently:true})
 c.save()
 c.scale(canvas.width/1200,canvas.height/800)
 if(transparent&&l?.mask){
 c.translate(placement.x,0)
 cover(c,l.mask,l.flip,1200,800)
 }else c.drawImage(originals[i],0,0,1200,800)
 c.restore()
 retouch.apply(c,i)
 if(!filterIndex)return
 const {gain,lift,mono}=filters[filterIndex]
 const frame=c.getImageData(0,0,canvas.width,canvas.height),p=frame.data
 for(let j=0;j<p.length;j+=4){
 if(mono){
 const gray=.299*p[j]+.587*p[j+1]+.114*p[j+2]
 p[j]=p[j+1]=p[j+2]=gray*gain+lift
 }else{
 for(let channel=j;channel<j+3;channel++)p[channel]=p[channel]*gain+lift
 }
 }
 c.putImageData(frame,0,0)
}
const retouch=(()=>{
 const settings=['피부 보정 · 블러','피부 보정 · 여드름 스팟 제거','눈 키우기','얼굴 브이라인']
 const on=settings.map(()=>false),buttons=[],ranges=[]
 const strength=settings.map(()=>.5)
 let redraw=0
 function display(i){
 const {row,input,value}=ranges[i]
 row.hidden=!on[i]
 input.value=Math.round(strength[i]*100)
 value.textContent=input.value+'%'
 input.setAttribute('aria-valuetext',value.textContent)
 }
 let cache=null,queue=Promise.resolve(),detector,found
 function reset(){
 cancelAnimationFrame(redraw);cache=null;on.fill(false);strength.fill(.5);ranges.forEach((_,i)=>display(i))
 for(const button of buttons)button.setAttribute('aria-checked','false')
 $('#beautyStatus').textContent=''
 $('#later').disabled=false
 }
 async function detect(images,job){
 if(!detector){
 detector=new FaceMesh({locateFile:file=>typeof asset==='function'?asset(file):'vendor/'+file})
 detector.setOptions({maxNumFaces:4,refineLandmarks:false,minDetectionConfidence:.45,minTrackingConfidence:.5})
 detector.onResults(r=>{found=r.multiFaceLandmarks||[]})
 }
 const input=makeCanvas(720,480),c=input.getContext('2d')
 for(const im of images){
 if(job!==cache)return
 // Each shot is independent. Do not carry tracking over to the next pose.
 await detector.reset()
 c.drawImage(im,0,0,720,480)
 found=[]
 await detector.send({image:input})
 job.faces.push(found.map(face=>face.map(({x,y})=>[x,y])))
 }
 }
 function sync(){
 const active=on.some(Boolean),pending=active&&!cache?.ready
 $('#shoot').disabled=pending
 $('#later').disabled=pending
 const missed=cache?.ready?cache.faces.filter(f=>!f.length).length:0
 $('#beautyStatus').textContent=pending?'얼굴을 찾고 있어요…':!active||!missed?'':missed===total?'얼굴이 보이는 사진에서 적용돼요.':missed+'컷은 얼굴이 인식되지 않아 원본을 유지해요.'
 preview()
 }
 function toggle(i){
 if(originals.length!==total)return
 latest=''
 on[i]=!on[i]
 buttons[i].setAttribute('aria-checked',String(on[i]));display(i)
 ensureFaces()
 }
 function ensureFaces(){
 if(!cache){
 const job=cache={faces:[],ready:false},images=originals
 queue=queue.then(async()=>{
 try{
 await detect(images,job)
 if(cache===job){job.ready=true;sync()}
 }catch(err){
 console.error(err);detector=null
 if(cache===job){reset();sync();$('#beautyStatus').textContent='보정을 불러오지 못했어요. 다시 눌러 주세요.'}
 }
 })
 }
 sync()
 }
 settings.forEach((label,i)=>{
 const b=document.createElement('button')
 b.type='button';b.setAttribute('role','switch');b.setAttribute('aria-checked','false')
 b.textContent=label;b.onclick=()=>toggle(i)
 const row=document.createElement('div'),input=document.createElement('input'),value=document.createElement('output')
 row.className='intensity';row.id='intensity-'+i
 b.setAttribute('aria-controls',row.id)
 input.type='range';input.min=0;input.max=100;input.step=1
 input.id='strength-'+i;input.setAttribute('aria-label',label+' 강도')
 value.setAttribute('for',input.id)
 input.oninput=()=>{
 strength[i]=input.valueAsNumber/100
 latest='';display(i)
 cancelAnimationFrame(redraw)
 redraw=requestAnimationFrame(preview)
 }
 row.append(input,value);ranges.push({row,input,value})
 $('#switches').append(b,row);buttons.push(b);display(i)
 })
 const bound=x=>Math.min(1,Math.max(0,x))
 function skinMask(points,w,h,size){
 const surface=makeCanvas(w,h),c=surface.getContext('2d')
 function trace(ids){
 c.beginPath()
 for(const id of ids)c.lineTo(...points[id])
 c.closePath();c.fill();c.stroke()
 }
 c.lineWidth=1;c.lineJoin='round'
 trace([10,338,297,332,284,251,389,356,454,323,361,288,397,365,379,378,400,377,152,148,176,149,150,136,172,58,132,93,234,127,162,21,54,103,67,109])
 c.globalCompositeOperation='destination-out'
 c.lineWidth=Math.max(2,size*.05)
 for(const ids of [[33,160,158,133,153,144],[362,385,387,263,373,380],[70,105,107,55,52,46],[336,334,300,276,282,285],[61,40,37,0,267,270,291,321,314,17,84,91],[98,2,327,1]])trace(ids)
 const mask=c.getImageData(0,0,w,h).data
 surface.width=0
 return mask
 }
 // Sliding box mean in two passes, independent of blur radius.
 function smooth(src,w,h,r){
 const tmp=new Uint8ClampedArray(src.length),out=new Uint8ClampedArray(src.length)
 function pass(from,to,count,length,step,jump){
 for(let row=0;row<count;row++)for(let k=0;k<3;k++){
 const base=row*jump+k
 let sum=0
 for(let x=-r;x<length;x++){
 if(x+r<length)sum+=from[base+(x+r)*step]
 if(x>r)sum-=from[base+(x-r-1)*step]
 if(x>=0)to[base+x*step]=sum/(1+Math.min(x,r)+Math.min(length-1-x,r))
 }
 }
 }
 pass(src,tmp,h,w,4,w*4);pass(tmp,out,w,h,w*4,4)
 return out
 }
 function applyFace(c,face){
 const W=c.canvas.width,H=c.canvas.height
 const coords=face.map(([x,y])=>[x*W,y*H])
 const distance=(a,b)=>Math.hypot(coords[a][0]-coords[b][0],coords[a][1]-coords[b][1])
 const size=distance(234,454)
 if(size<24)return
 const margin=size*.23,xs=coords.map(p=>p[0]),ys=coords.map(p=>p[1])
 const left=Math.max(0,Math.floor(Math.min(...xs)-margin)),top=Math.max(0,Math.floor(Math.min(...ys)-margin))
 const w=Math.min(W,Math.ceil(Math.max(...xs)+margin))-left,h=Math.min(H,Math.ceil(Math.max(...ys)+margin))-top
 if(w<2||h<2)return
 const pts=coords.map(([x,y])=>[x-left,y-top])
 const frame=c.getImageData(left,top,w,h),pixels=frame.data
 if(on[0]||on[1]){
 const mask=skinMask(pts,w,h,size),r=Math.max(2,Math.round(size*.021))
 const avg=smooth(pixels,w,h,r)
 for(let y=r;y<h-r;y++)for(let x=r;x<w-r;x++){
 const j=(y*w+x)*4
 if(!mask[j+3]||pixels[j+3]<245)continue
 const dr=pixels[j]-avg[j],dg=pixels[j+1]-avg[j+1],db=pixels[j+2]-avg[j+2]
 const edge=Math.max(Math.abs(dr),Math.abs(dg),Math.abs(db))
 const blur=on[0] ? strength[0]*.96*bound((40-edge)/30) : 0
 let spot=0
 if(on[1]&&edge>6){
 const redness=dr-(dg+db)*.5,dark=-(dr+dg+db)/3
 const ring=Math.max(...[j-4*r,j+4*r,j-4*w*r,j+4*w*r].map(m=>Math.abs(pixels[m+1]-avg[j+1])))
 spot=strength[1]*bound(Math.max((redness-5)/14,(dark-10)/17))*bound((44-ring)/26)
 }
 const blend=Math.max(blur,spot)
 pixels[j]-=dr*blend;pixels[j+1]-=dg*blend;pixels[j+2]-=db*blend
 }
 }
 if(on[2]||on[3]){
 const src=pixels.slice()
 function warp(cx,cy,r,dx,dy,eye){
 for(let y=Math.max(0,Math.floor(cy-r));y<Math.min(h,cy+r);y++)for(let x=Math.max(0,Math.floor(cx-r));x<Math.min(w,cx+r);x++){
 const u=x-cx,v=y-cy,q=1-(u*u+v*v)/(r*r)
 if(q<=0)continue
 const weight=q*q*2*strength[eye?2:3]
 const sx=x+weight*(eye?-.16*u:dx),sy=y+weight*(eye?-.16*v:dy)
 if(sx<0||sx>=w-1||sy<0||sy>=h-1)continue
 const a=Math.floor(sx),b=Math.floor(sy),fx=sx-a,fy=sy-b
 const j=(y*w+x)*4,m=(b*w+a)*4,n=m+w*4
 for(let k=0;k<4;k++)pixels[j+k]=(1-fy)*((1-fx)*src[m+k]+fx*src[m+k+4])+fy*((1-fx)*src[n+k]+fx*src[n+k+4])
 }
 }
 if(on[2]&&strength[2])for(const [a,b] of [[33,133],[362,263]])warp((pts[a][0]+pts[b][0])/2,(pts[a][1]+pts[b][1])/2,Math.min(size*.216,distance(a,b)*1.04),0,0,true)
 if(on[3]&&strength[3])for(const id of [172,397]){
 const [x,y]=pts[id]
 warp(x,y,size*.32,(x-pts[17][0])*.067,(y-pts[17][1])*.04,false)
 }
 }
 c.putImageData(frame,left,top)
 }
 return {reset,invalidate(){cache=null;if(on.some(Boolean))ensureFaces()},apply(c,i){
 if(cache?.ready&&on.some(Boolean))for(const face of cache.faces[i])applyFace(c,face)
 }}
})()

editorSetup()
setupStory()
const relay='https://picmate-invite.daringray512.chatgpt.site/'
const published='https://cantstopnodong.github.io/picmate/'
const encodeKey=bytes=>btoa(String.fromCharCode(...bytes)).replaceAll('+','-').replaceAll('/','_').replaceAll('=','')
const laterPattern=/^#join=(\d{13}-[a-f0-9-]{36})\.([\w-]{43})$/
let latest=''
let lastPhoto=null
function drawPartner(c){
 drawStudio(c)
 c.drawImage(invitation[shots.length].image,0,0,1200,800)
}
function shareFrame(i,width){
 const canvas=makeCanvas(width,width*2/3),c=canvas.getContext('2d')
 const split=!layers[i]?.mask
 if(split){
 const tmp=makeCanvas(width,width*2/3)
 paint(tmp,i)
 c.beginPath();c.rect(0,0,width/2,canvas.height);c.clip()
 c.drawImage(tmp,-splitOffset()*width/1200,0)
 }else paint(canvas,i,true)
 const src=canvas.toDataURL('image/webp',.89)
 return {src,split}
}
const sendPost=(id,bytes)=>fetch(relay+id,{method:'POST',body:new Blob([bytes],{type:'text/plain'}),credentials:'omit',referrerPolicy:'no-referrer'})
function showLink(link){
 const id=new URL(link).hash.match(laterPattern)[1]
 modal('친구에게 링크 보내기','<p>친구가 링크를 열면 같은 프레임으로 이어 찍을 수 있어요. 지금 이 창은 닫아도 됩니다.</p><input readonly id="laterURL" aria-label="이어 찍기 링크"><button id="copyLater" class="dark">링크 복사</button><p id="expire"></p><button id="revoke">링크 삭제</button>')
 $('#laterURL').value=link
 $('#expire').textContent='사용 기한 · '+new Date(Number(id.slice(0,13))).toLocaleString('ko-KR')
 $('#copyLater').onclick=async e=>{const b=e.currentTarget;try{await navigator.clipboard.writeText(link);b.textContent='복사 완료'}catch{$('#laterURL').select()}}
 $('#revoke').onclick=async()=>{
 try{
 if((await sendPost(id,'')).status!==410)throw Error()
 latest='';dlg.close();toast('링크를 삭제했어요.')
 }catch{$('#expire').textContent='삭제하지 못했어요. 다시 시도해 주세요.'}
 }
}
$('#later').onclick=()=>{
 if(latest)return showLink(latest)
 modal('공유하고 같이 찍기',(story.city?'<p>도시·촬영 시각·날씨가 함께 공유돼요. 영상은 포함되지 않아요.</p>':'')+'<p>지금 보정한 사진을 암호화해 임시 저장합니다. 링크를 가진 사람은 24시간 동안 사진을 보고 저장할 수 있어요.</p><p>카메라로 찍은 인물은 배경을 지워 겹치고, 불러온 사진은 왼쪽에 배치해요. 친구가 찍은 결과는 친구 기기에만 남아요.</p><button class="dark" id="makeLink">사진 공유 링크 만들기</button><p id="progress"></p>')
 $('#makeLink').onclick=async e=>{
 const b=e.currentTarget,msg=$('#progress')
 b.disabled=true;msg.textContent='사진을 준비하고 있어요…'
 try{
 let data
 for(const width of [1200,900,600]){
 data=new TextEncoder().encode(JSON.stringify({format,tint,place:story.city?{id:story.city[6],time:story.at,weather:story.weather}:null,frames:shots.map((_,i)=>shareFrame(i,width))}))
 if(data.length<5900000)break
 }
 const secret=crypto.getRandomValues(new Uint8Array(32)),iv=crypto.getRandomValues(new Uint8Array(12))
 const key=await crypto.subtle.importKey('raw',secret,'AES-GCM',false,['encrypt'])
 const encrypted=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,data)
 const res=await sendPost('create',new Blob([iv,encrypted]))
 const id=(await res.text()).trim()
 if(!res.ok||!/^\d{13}-[a-f0-9-]{36}$/.test(id))throw Error()
 latest=published+'#join='+id+'.'+encodeKey(secret)
 if(msg.isConnected&&dlg.open)showLink(latest)
 else toast('링크가 준비됐어요. 공유하고 같이 찍기를 다시 눌러 주세요.')
 }catch{msg.textContent='링크를 만들지 못했어요. 연결 상태를 확인하고 다시 시도해 주세요.';b.disabled=false}
 }
}
async function loadInvitation(match){
 if(!match)return invalidLink()
 modal('친구와 이어 찍기','사진을 불러오고 있어요…')
 try{
 const res=await fetch(relay+match[1],{cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer'})
 if(!res.ok)throw Error()
 const data=new Uint8Array(await res.arrayBuffer())
 const secret=Uint8Array.from(atob(match[2].replaceAll('-','+').replaceAll('_','/')+'='),c=>c.charCodeAt(0))
 const key=await crypto.subtle.importKey('raw',secret,'AES-GCM',false,['decrypt'])
 const decoded=await crypto.subtle.decrypt({name:'AES-GCM',iv:data.slice(0,12)},key,data.slice(12))
 const pack=JSON.parse(new TextDecoder().decode(decoded))
 if(!Number.isInteger(pack.format)||formats[pack.format]?.n!==pack.frames.length||!Number.isInteger(pack.tint)||!paperColors[pack.tint])throw Error()
 invitation=await Promise.all(pack.frames.map(async f=>{
 if(!/^data:image\/(webp|png);base64,/.test(f.src))throw Error()
 const image=new Image();image.src=f.src;await image.decode()
 return {image,split:!!f.split}
 }))
 readStamp(pack.place)
 selectFrame(pack.format,pack.tint)
 placement.x=Math.abs(placement.x)
 document.body.classList.add('joining')
 $('#changeFrame').hidden=true
 dlg.close();statusUI()
 modal('친구와 이어 찍기','<p>'+(story.friend?'거리 스탬프를 켜면 두 도시의 거리를 남길 수 있어요. ':'')+'친구가 먼저 찍은 '+total+'장에 맞춰 포즈를 취해 주세요. 배경은 자동으로 지워지고 내 모습은 오른쪽에 배치돼요. 촬영 결과는 내 기기에만 저장돼요.</p><button class="dark" id="joinNow">이어 찍기</button>')
 $('#joinNow').onclick=()=>dlg.close()
 }catch{invalidLink()}
}
function invalidLink(){
 modal('사진을 열 수 없어요','<p>링크가 만료되었거나 삭제됐을 수 있어요. 인터넷 연결과 링크를 확인해 주세요.</p><button id="homeBtn">새로 찍기</button>')
 $('#homeBtn').onclick=()=>location.replace(published)
}


if(location.hash.startsWith('#join='))loadInvitation(location.hash.match(laterPattern))
else if(inviteCode)openRoom(inviteCode[1]);else picker()












