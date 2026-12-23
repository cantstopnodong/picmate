const makeCanvas=(w=1200,h=800)=>Object.assign(document.createElement('canvas'),{width:w,height:h})
// Soft studio light, drawn once without loading any external imagery.
const studio=makeCanvas()
{
 const c=studio.getContext('2d')
 const light=c.createLinearGradient(0,0,1200,660)
 for(const [at,tone] of [[0,'#686563'],[.2,'#96928d'],[.29,'#bbb5ac'],[.37,'#d8d3cb'],[.46,'#c5bfb6'],[.51,'#aba69e'],[.58,'#b4b0ab'],[.74,'#898785'],[1,'#565555']])light.addColorStop(at,tone)
 c.fillStyle=light;c.fillRect(0,0,1200,800)
 const shade=c.createLinearGradient(0,0,0,800)
 shade.addColorStop(0,'#28221c18');shade.addColorStop(.42,'#211c1700');shade.addColorStop(1,'#241f1e5c')
 c.fillStyle=shade;c.fillRect(0,0,1200,800)
 const pixels=c.getImageData(0,0,1200,800)
 for(let i=0;i<pixels.data.length;i+=4){
 const noise=(Math.random()-.5)*10
 for(let j=0;j<3;j++)pixels.data[i+j]+=noise
 }
 c.putImageData(pixels,0,0)
}
function drawStudio(c){c.drawImage(studio,0,0)}
