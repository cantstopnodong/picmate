const $=s=>document.querySelector(s), stage=$('#stage'),ctx=stage.getContext('2d'),video=$('video')
const icons={
 help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 4 3l-1 1v1M12 17h.01',
 people:'M15 21v-2q0-5-7-5t-7 5v2M12 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M19 7v8m-4-4h8',
 video:'M4 5h10q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V7q0-2 2-2M16 10l6-4v12l-6-4',
 magic:'M3 18L15 6l3 3L6 21zM12 9l3 3M6 2v6M3 5h6M19 14v6m-3-3h6M19 2v4m-2-2h4',
 flip:'M12 2v3m0 4v6m0 4v3M8 6v12H2zM16 6v12h6z',
 time:'M21 14a9 9 0 1 1-18 0 9 9 0 1 1 18 0M10 2h4M12 9v5l3 1M19 7l2-2',
 camera:'M3 6h4l2-3h6l2 3h4q2 0 2 2v11q0 2-2 2H3q-2 0-2-2V8q0-2 2-2M16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
 reset:'M3 4v6h6M3 10a9 9 0 1 1 1 7',
 save:'M12 2v13m-5-5 5 5 5-5M3 15v5q0 2 2 2h14q2 0 2-2v-5'}
function label(id,str){let el=$(id);el.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.6"><path d="'+icons[el.dataset.i]+'"/></svg>'+str}
document.querySelectorAll('[data-i]').forEach(e=>label('#'+e.id,e.innerHTML))
let toastId
function toast(s){clearTimeout(toastId);$('#toast').textContent=s;toastId=setTimeout(()=>$('#toast').textContent='',4000)}
const dlg=$('dialog')
function modal(title,body){$('h2').textContent=title;$('article').innerHTML=body;dlg.showModal()}
$('#close').onclick=()=>dlg.close()
$('#help').onclick=()=>modal('우리 둘의 네 컷',`<p>① 카메라를 켜거나 사진을 1~4장 불러오세요. 아무것도 선택하지 않으면 기본 배경으로 시험 촬영해요. 타이머를 누르면 각 컷의 대기 시간이 바뀌어요.</p>
<p>② 친구 초대 → 초대 링크 복사를 눌러 친구에게 보내세요. 친구가 링크를 열면 같은 방에 들어와요.</p>
<p>③ 방장은 왼쪽에 배경을 지운 모습으로, 친구는 배경과 함께 화면 전체에 나와요. 친구는 화면 오른쪽에 서 주세요.</p>
<p>④ 한 명만 네 컷 촬영을 누르면 자동으로 네 번 찍어요. 촬영 후 사진 저장을 누르세요.</p>카메라 영상과 선택한 사진은 상대와 공유돼요. 마이크는 직접 켤 때만 전송돼요. 방장은 인물을 드래그하고 배경 설정에서 크기를 조절할 수 있어요.`)
let otherLoading=false
let shots=[],seconds=3,running=false,runId=0,date
function resetDate(){date=new Date().toLocaleDateString('sv-SE').replaceAll('-','.')}
resetDate()
function refresh(){
 const complete=shots.length===4
 const grid=$('#results')
 grid.hidden=!complete
 grid.replaceChildren()
 if(complete)shots.forEach((src,i)=>{const im=new Image();im.src=src;im.alt=(i+1)+'번째 사진';grid.append(im)})
 document.body.classList.toggle('complete',complete)
 const cam=$('#cam')
 if(complete)$('.controls>div').append(cam)
 else if(cam.parentElement!==$('.screen'))$('.screen').append(cam)
 document.body.classList.toggle('running',running)
 $('#counter').textContent='0'+Math.min(4,shots.length+1)+' / 04'
 $('#save').disabled=shots.length!==4
 label('#shoot',running?'촬영 중지':shots.length===4?'사진 저장':'네 컷 촬영')
 $('#timer').disabled=running
 if(otherLoading)readyUI()
}
refresh()
async function save(){
 const out=makeCanvas(1360,3760),c=out.getContext('2d')
 c.fillStyle='#faf9f6';c.fillRect(0,0,out.width,out.height)
 const images=[...document.querySelectorAll('#results img')]
 await Promise.all(images.map(i=>i.decode()))
 images.forEach((im,i)=>c.drawImage(im,80,80+i*860,1200,800))
 c.fillStyle='#242320';c.font='italic 116px Georgia';c.fillText('Picmate',80,3650)
 c.font='48px monospace';c.textAlign='right';c.fillText(date,1280,3650)
 out.toBlob(blob=>{const a=document.createElement('a');a.download='Picmate-'+date+'.png';a.href=URL.createObjectURL(blob);a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)})
}
$('#save').onclick=save
function setTime(t){seconds=t;label('#timer',t+'초')}
$('#timer').onclick=()=>{setTime(({3:5,5:10,10:1,1:3})[seconds]);send('timer',seconds)}
function stop(clear){
 running=false;runId++;frozen=false;awaiting=null;$('#count').textContent=''
 if(clear){shots=[];resetDate()}
 refresh()
}
function addShot(url){

 shots.push(url);if(shots.length===4)running=false
 refresh()
}
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms))
let preparing=false
function readyUI(){
 const loading=!!stream&&!guest&&mode==='인물 자동 인식'&&!maskReady
 if(preparing!==loading){preparing=loading;send('loading',loading)}
 const blocked=loading||(guest&&otherLoading)
 $('#shoot').disabled=blocked&&!running&&shots.length<4
 if($('#shoot').disabled)label('#shoot','배경 준비 중…')
 else if(!running&&shots.length<4)label('#shoot','네 컷 촬영')
}
let frozen=false,awaiting=null,offset=0,best=Infinity,serial=0
function clock(){return performance.timeOrigin+performance.now()}
async function countdown(at,id){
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
 if(running||shots.length>=4||preparing)return
 if(!stream&&!photos.length&&!conn)toast("기본 배경으로 시험 촬영합니다.")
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
 while(shots.length<4){
 const at=clock()+seconds*1000,key=++serial
 const partner=conn?new Promise(resolve=>{awaiting={key,resolve}}):Promise.resolve(null)
 send('plan',{at:at+offset,key})
 const snap=await countdown(at,id)
 if(id!==runId)return
 frozen=true
 if(snap&&!photos.length&&mode==='인물 자동 인식'){
 while(busy&&id===runId)await wait(10)
 if(id!==runId)return
 await segment(snap)
 }else if(snap&&!photos.length&&mode!=='원본 영상')chroma(snap)
 if(id!==runId)return
 const bytes=await Promise.race([partner,wait(8000).then(()=>undefined)])
 if(id!==runId)return
 if(bytes===undefined){action('stop');toast('친구의 사진이 도착하지 않았어요. 다시 눌러 주세요.');return}
 const back=bytes?await createImageBitmap(new Blob([bytes],{type:'image/jpeg'})):null
 if(id!==runId){back?.close();return}
 const out=makeCanvas(),c=out.getContext('2d')
 if(back){cover(c,back);back.close()}
 else drawStudio(c)
 if(snap){
 if(photos.length||mode==='원본 영상'){
 if(back){c.beginPath();c.rect(side===2?600:0,0,600,800);c.clip();c.translate(side===2?300:-300,0)}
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
$('#shoot').onclick=()=>running?action('stop'):shots.length===4?save():action('start')
$('#reset').onclick=()=>action('reset')

let stream,mirrored=true,mode='인물 자동 인식',model,maskReady=false,busy=false,epoch=0,side=0
let photos=[],photoFlip=false
const currentSource=()=>stream&&video.readyState>=2?video:photos.length?photos[shots.length%photos.length]:null
const isFlipped=()=>photos.length?photoFlip:mirrored
function clearPhotos(){
 photos=[];photoFlip=false;statusUI()
}
$('#import').onclick=()=>{
 if(photos.length){clearPhotos();return}
 $('#files').click()
}
$('#files').onchange=async e=>{
 const files=Array.from(e.target.files).slice(0,4)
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
 if(running||stream||shots.length===4)return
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
 video.srcObject=stream;await video.play();photos=[];stream.getVideoTracks()[0].onended=cameraOff;statusUI()
 }catch{cameraOff();toast('카메라 없이도 네 컷 촬영을 누르거나 사진을 불러올 수 있어요.')}
 finally{$('#cam').disabled=false}
}
$('#flip').onclick=()=>{if(photos.length)photoFlip=!photoFlip;else mirrored=!mirrored;statusUI()}
$('#bg').onclick=()=>{
 modal('내 배경 설정',`<label>배경 제거 방식<select id="method"><option>인물 자동 인식</option><option>초록색 크로마키</option><option>파란색 크로마키</option><option>원본 영상</option></select></label>
 <label>내 위치<select id="side"><option>왼쪽</option><option>가운데</option><option>오른쪽</option></select></label>
 <label>인물 크기<input id="zoom" type="range" min="0.5" max="2" step="0.05" value="${placement.zoom}"></label><p>인물을 드래그해 위치를 조절하세요. 자동 인식은 녹색 천 없이 사용할 수 있어요. 원본 영상은 친구와 나란히 표시돼요.</p><button class="dark" id="apply">적용</button>`)
 $('#method').value=mode;$('#side').selectedIndex=side
 $('#apply').onclick=()=>{mode=$('#method').value;if(side!==$('#side').selectedIndex){side=$('#side').selectedIndex;placement.x=[-245,0,245][side];placement.y=0}placement.zoom=Number($('#zoom').value);maskReady=false;epoch++;dlg.close();statusUI()}
}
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
 cc.globalCompositeOperation='source-in';cover(cc,r.image);cc.globalCompositeOperation='source-over'
 if(!maskReady){maskReady=true;readyUI()}
 })
 await model.send({image:input})
 }catch{
 if(version===epoch){cameraOff();toast('자동 인식 로딩 실패 · 로컬 서버에서 열거나 배경 설정에서 색상 키를 선택해 주세요.')}
 model=null
 }finally{busy=false}
}
function chroma(input=video){
 cover(cc,input)
 let frame=cc.getImageData(0,0,960,640),d=frame.data,a=mode.startsWith('초록')?1:2
 for(let i=0;i<d.length;i+=4){
 const other=Math.max(d[i],d[i+3-a]),diff=d[i+a]-other
 d[i+3]=255-(diff-22)*6
 if(diff>22)d[i+a]=other+22
 }
 cc.putImageData(frame,0,0);maskReady=true
}
let guest=false,conn,peer,room='',remote=null,transport,session=0,connecting=false,lastFrame=0,pending=false
function statusUI(){
 readyUI()
 label('#cam',stream?'카메라 끄기':'카메라 켜기')
 document.body.classList.toggle('live',!!stream)
 document.body.classList.toggle('paired',!!conn)
 document.body.classList.toggle('uploaded',!!photos.length)
 $('#import').textContent=photos.length?'사진 지우기':'사진 불러오기'
 $('#flip').classList.toggle('on',photos.length?photoFlip:!mirrored)
 $('#bg').disabled=guest||!!photos.length
 label('#bg',guest||photos.length?'배경 유지':mode==='원본 영상'?'원본':mode==='인물 자동 인식'?'배경 제거':'크로마키')
 label('#invite',conn?'함께 촬영 중':room?'방 정보':'친구 초대')
 $('#badge').textContent=conn?'친구와 연결됨':stream?'카메라 켜짐':photos.length?'사진 '+photos.length+'장':'시험 촬영'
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
 cover(c,cut,mirrored)
 c.restore()
}
stage.onpointerdown=e=>{
 if(!stream||guest||mode==='원본 영상'||running)return
 stage.setPointerCapture(e.pointerId)
 drag={x:e.clientX,y:e.clientY,...{origin:{...placement}}}
}
stage.onpointermove=e=>{
 if(!drag)return
 const k=1200/stage.clientWidth
 placement.x=Math.max(-550,Math.min(550,drag.origin.x+(e.clientX-drag.x)*k))
 placement.y=Math.max(-360,Math.min(360,drag.origin.y+(e.clientY-drag.y)*k))
}
stage.onlostpointercapture=()=>drag=null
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
 if(frozen||shots.length===4)return
 const live=currentSource()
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
 ctx.save();if(preview){ctx.beginPath();ctx.rect(side===2?600:0,0,600,800);ctx.clip();ctx.translate(side===2?300:-300,0)}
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
function loop(now){if(now-prev>=30){render();prev=now}requestAnimationFrame(loop)}
requestAnimationFrame(loop)
let sequence=0
async function receive({type,data}){
 if(type==='rtc'&&call){
 const s=call
 s.chain=s.chain.then(()=>signal(s,data)).catch(()=>{if(call===s)closeCall()})
 return
 }
 if(type==='present'&&call){call.present=!!data;return}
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
 if(guest&&location.hash)history.replaceState(null,'',location.pathname)
 otherLoading=false;session++;sequence++;room='';guest=false;connecting=false;pending=false
 const old=conn;conn=null;old?.close();transport?.close();transport=null
 peer?.destroy();peer=null;remote?.close();remote=null
 stop(false);statusUI()
}
function connected(link){
 if(conn){link.close();return}
 conn=link;beginCall().catch(closeCall);connecting=false;stop(true);dlg.close();statusUI();toast('연결 완료! 한 명만 촬영을 눌러 주세요.')
 if(!guest){send('reset');send('loading',preparing);send('timer',seconds)}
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
 '<p>한 명만 네 컷 촬영을 누르세요. 촬영이 끝날 때까지 화면을 열어 두세요.</p>':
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
 const key='picmate-v3-'+room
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
$('#invite').onclick=()=>{
 if(room){showRoom();return}
 openRoom()
}
const inviteCode=location.hash.match(/^#room=([A-F0-9]{32})$/)
if(inviteCode)openRoom(inviteCode[1])
window.addEventListener('pagehide',()=>{leave();cameraOff()})











