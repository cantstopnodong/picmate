const story={frames:[],at:0,end:0,city:null,weather:'',friend:null,record:false}
function distanceKm(a,b){
 const r=Math.PI/180
 const h=Math.sin((a[1]-b[1])*r/2)**2+Math.cos(a[1]*r)*Math.cos(b[1]*r)*Math.sin((a[2]-b[2])*r/2)**2
 return 12742*Math.asin(Math.sqrt(Math.min(1,h)))
}
function readStamp(p){
 const city=storyCities.find(c=>c[6]===p?.id)
 if(city)story.friend={city,at:Number.isSafeInteger(p.time)&&p.time>0&&p.time<1e13?p.time:null,weather:typeof p.weather==='string'&&/^[가-힣]+ -?\d{1,3}°C$/.test(p.weather)?p.weather:''}
}
function stampText(){
 const pair=story.friend?[story.friend,story]:[story]
 const title=story.friend?Math.round(distanceKm(story.city,story.friend.city))+' km':''
 const details=pair.map(s=>{
 if(!s.at&&s===story.friend)return ''
 let time=new Date(s.at||Date.now()).toLocaleTimeString('ko-KR',{timeZone:s.city[3],hourCycle:'h23',hour:'2-digit',minute:'2-digit'})
 return time+'  '+s.weather
 }).filter(Boolean).join('     /     ')
 return [title,details]
}
function drawStamp(c,index,ink){
 c.save()
 if(index===2){c.translate(2375,900);c.rotate(-Math.PI/2)}
 else c.translate(index?750:670,index?118:3580)
 c.textAlign='center';c.textBaseline='middle';c.fillStyle=ink
 const [title,details]=stampText()
 if(index!==1){c.font='italic 62px Georgia';c.fillText('Picmate',0,index?-142:-72)}
 c.font='bold 55px sans-serif';c.fillText(title,0,index===1?-38:6,1200)
 c.font='43px sans-serif';c.fillText(details,0,title?(index===1?39:78):(index===1?0:46),1200)
 c.restore()
}
function cityDialog(){
 modal('거리 스탬프',`<small>두 사람 모두 도시를 선택하면 도시 중심 간 직선거리와 각자의 현지 촬영 시각, 날씨가 표시돼요. 도시명은 사진과 영상에 나오지 않아요. 선택한 도시와 시각, 도시 선택 시점의 날씨가 초대 링크에 포함돼요. 날씨 조회에는 도시 중심 좌표만 사용해요.</small>
 <button id="near" class="dark">현재 위치로 도시 찾기</button>
 <input type="search" id="placeQuery" placeholder="도시 검색 · 서울, Busan" aria-label="도시 검색">
 <div id="cityList"></div><button id="noStamp">스탬프 끄기</button>
 <small>도시 <a href="https://www.geonames.org/" target="_blank">GeoNames</a> · 날씨 <a href="https://open-meteo.com/" target="_blank">Open-Meteo</a> · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank">CC BY 4.0</a></small>`)
 const list=$('#cityList'),query=$('#placeQuery')
 function show(cities){
 list.replaceChildren()
 for(const city of cities){
 const b=document.createElement('button')
 b.textContent=city[0]+' · '+city[4]+' ('+city[5]+')'
 b.onclick=()=>chooseCity(city,list)
 list.append(b)
 }
 if(!cities.length)list.textContent='영문 이름이나 가까운 도시를 검색해 주세요.'
 }
 query.oninput=()=>{
 const q=query.value.trim().toLowerCase()
 show(storyCities.filter(c=>q?(c[0]+' '+c[4]).toLowerCase().includes(q):c[5]==='KR').slice(0,30))
 }
 query.oninput()
 $('#noStamp').onclick=()=>chooseCity(null,list)
 $('#near').onclick=()=>{
 const fail=()=>{if(list.isConnected)list.textContent='위치를 확인할 수 없어요. 도시를 검색해 주세요.'}
 if(!navigator.geolocation)return fail()
 list.textContent='가까운 도시를 찾고 있어요…'
 navigator.geolocation.getCurrentPosition(({coords})=>{
 if(!list.isConnected||query.disabled||query.value)return
 const pos=[null,coords.latitude,coords.longitude]
 show([...storyCities].sort((a,b)=>distanceKm(a,pos)-distanceKm(b,pos)).slice(0,3))
 },fail,{timeout:8000})
 }
}
async function chooseCity(city,list){
 let weather=''
 if(city){
 list.textContent='날씨 확인 중…';$("#placeQuery").disabled=true;$("#near").disabled=true
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),4500)
 try{
 const res=await fetch('https://api.open-meteo.com/v1/forecast?latitude='+city[1]+'&longitude='+city[2]+'&current=temperature_2m,weather_code',{signal:controller.signal,referrerPolicy:'no-referrer'})
 const {temperature_2m:t,weather_code:w}=(await res.json()).current
 if(Number.isFinite(t)&&Number.isFinite(w))weather=(w===0?'맑음':w<=2?'구름':w===3?'흐림':w<=48?'안개':w>=95?'뇌우':w>=71&&w<=77||w>=85?'눈':'비')+' '+Math.round(t)+'°C'
 }catch{}finally{clearTimeout(timer)}
 }
 if(!list.isConnected||!dlg.open)return
 story.city=city;story.weather=weather;latest=''
 document.querySelectorAll('.stamp').forEach(b=>{b.textContent=city?(stampText()[0]||'거리 스탬프 켬'):'거리 스탬프';b.setAttribute('aria-pressed',!!city)})
 dlg.close();preview()
 if(city&&!weather)toast('날씨를 불러오지 못해 도시와 시각만 표시해요.')
}
function setupStory(){
 document.querySelectorAll('.stamp').forEach(b=>b.onclick=cityDialog)
 $('#motion').onclick=()=>{
 story.record=!story.record; if(!story.record)story.frames=[]
 $('#motion').setAttribute('aria-pressed',story.record)
 $('#motion').textContent='촬영 영상 · GIF '+(story.record?'켬':'끔')
 if(story.record)toast('각 컷 직전 최대 2초를 소리 없이 담아요.')
 }
 $('#film').onclick=()=>exportStory(false)
 $('#gif').onclick=()=>exportStory(true)
}
function sampleStory(){
 if(!running||!story.record||shots.length>=total)return
 const now=clock(),left=story.end-now
 if(left<0||left>2000||now-story.last<118)return
 story.last=now
 const frames=story.frames[shots.length]??=[]
 if(frames.length>=16)return
 const tile=makeCanvas(720,480)
 tile.getContext('2d').drawImage(stage,0,0,720,480)
 frames.push(tile.toDataURL('image/jpeg',.84))
}
function storySlide(canvas,image,i){
 const c=canvas.getContext('2d'),f=formats[format]
 c.save();c.scale(canvas.width/720,canvas.height/1280)
 c.fillStyle=paperColors[tint];c.fillRect(0,0,720,1280)
 const sw=image.height*f.cw/f.ch,h=656*f.ch/f.cw
 c.drawImage(image,(image.width-sw)/2,0,sw,image.height,32,640-h/2,656,h)
 c.fillStyle=tint===4?'white':'#282625';c.textAlign='center';c.textBaseline='middle'
 c.font='italic 68px Georgia';c.fillText('Picmate',360,550-h/2)
 const [a,b]=story.city?stampText():[date,'']
 c.font='bold 30px sans-serif';c.fillText(a,360,700+h/2,640)
 c.font='24px sans-serif';c.fillText(b,360,744+h/2,640)
 for(let k=0;k<total;k++){
 c.globalAlpha=k===i?1:.23;c.fillRect(360-total*24+k*48,1218,39,4)
 }
 c.restore()
}
async function storyWriter(canvas,gif){
 const {width,height}=canvas,T=clipTools
 if(gif){
 const enc=T.GIFEncoder(),c=canvas.getContext('2d',{willReadFrequently:true})
 return {async frame(n){
 const pixels=c.getImageData(0,0,width,height).data,palette=T.quantize(pixels,128)
 enc.writeFrame(T.applyPalette(pixels,palette),width,height,{palette,delay:n*125,repeat:0})
 await wait(0)
 },finish(){enc.finish();return new Blob([enc.bytes()],{type:'image/gif'})}}
 }
 const cfg={codec:'avc1.42001f',width,height,framerate:8,bitrate:3500000,avc:{format:'avc'}}
 if(window.VideoEncoder&&(await VideoEncoder.isConfigSupported(cfg).catch(()=>null))?.supported){
 const target=new T.ArrayBufferTarget()
 const mux=new T.Muxer({target,video:{codec:'avc',width,height},fastStart:'in-memory'})
 let t=0,err
 const enc=new VideoEncoder({output:(chunk,m)=>mux.addVideoChunk(chunk,m),error:e=>err=e})
 enc.configure(cfg)
 return {async frame(n){
 for(let k=0;k<n;k++){
 if(err)throw err
 const frame=new VideoFrame(canvas,{timestamp:t*125000,duration:125000})
 enc.encode(frame,{keyFrame:t%16===0});frame.close();t++
 if(enc.encodeQueueSize>5)await enc.flush()
 }
 },async finish(){await enc.flush();enc.close();mux.finalize();return new Blob([target.buffer],{type:'video/mp4'})},
 cancel(){if(enc.state!=='closed')enc.close()}}
 }
 const mimeType=['video/mp4','video/webm'].find(m=>MediaRecorder.isTypeSupported(m))
 if(!mimeType)throw Error()
 const stream=canvas.captureStream(8),rec=new MediaRecorder(stream,{mimeType}),chunks=[]
 rec.ondataavailable=e=>chunks.push(e.data)
 const done=new Promise(resolve=>rec.onstop=()=>resolve(new Blob(chunks,{type:mimeType})))
 rec.start()
 return {frame:n=>wait(n*125),finish(){rec.stop();return done},cancel(){stream.getTracks().forEach(t=>t.stop())}}
}
async function exportStory(gif){
 if(originals.length!==total||$('#shoot').disabled)return toast('사진 처리가 끝나면 다시 눌러 주세요.')
 const moving=story.frames.some(f=>f?.length)
 modal((moving?'촬영 ':'사진 ')+(gif?'GIF':'영상'),'<p id="encoding">저장 준비 중…</p>')
 const msg=$('#encoding'),canvas=gif?makeCanvas(270,480):makeCanvas(720,1280)
 const active=()=>dlg.open&&msg.isConnected
 let writer
 try{
 writer=await storyWriter(canvas,gif)
 for(let i=0;i<total;i++){
 if(!active())return
 msg.textContent=(i+1)+' / '+total+' 컷 만드는 중…'
 const frames=story.frames[i]||[],step=gif?2:1
 for(let j=0;j<frames.length;j+=step){
 if(!active())return
 const image=new Image();image.src=frames[j];await image.decode()
 storySlide(canvas,image,i);await writer.frame(Math.min(step,frames.length-j))
 }
 const still=makeCanvas();paint(still,i);storySlide(canvas,still,i)
 await writer.frame(frames.length?6:12)
 }
 const file=await writer.finish()
 if(!active())return
 const url=URL.createObjectURL(file),ext=file.type.split('/')[1]
 dlg.addEventListener('close',()=>setTimeout(()=>URL.revokeObjectURL(url),60000),{once:true})
 const preview=document.createElement(gif?'img':'video')
 preview.src=url;preview.className='storyPreview'
 if(!gif){preview.controls=true;preview.loop=true;preview.muted=true;preview.playsInline=true}
 const link=document.createElement('a')
 link.href=url;link.download='Picmate.'+ext;link.textContent=ext.toUpperCase()+' 저장';link.className='storyDownload'
 msg.replaceChildren(preview,link)
 const files=[new File([file],link.download,{type:file.type})]
 if(navigator.canShare?.({files})){
 const share=document.createElement('button');share.textContent='공유하기'
 share.onclick=()=>navigator.share({files}).catch(e=>{if(e.name!=='AbortError')toast('파일을 저장한 뒤 공유해 주세요.')})
 msg.append(share)
 }
 }catch(e){console.error(e);if(active())msg.textContent=gif?'GIF 생성에 실패했어요. 다시 시도해 주세요.':'이 기기에서 영상을 만들 수 없어요. GIF로 저장해 주세요.'}
 finally{writer?.cancel?.()}
}



