// 场景复用 Jobs 组件官网的几何构造。每个示例展示可观察的输入、输出和状态。
(function(T) {
const {RoundedBoxGeometry}=T
const ink='#182951', ice='#d8e8ff', paper='#f7fbff', mint='#33d7bc', gold='#ffc252', red='#ef5549'
const colors=['#2857dc','#00877b','#7051be', '#bf451f']
const pi=Math.PI

// 每次切换释放上一组几何体和文字纹理。
function clear(group) {
  group.traverse(node=>{
    node.geometry?.dispose()
    node.material?.map?.dispose()
    node.material?.dispose()
  })
  group.clear()
}

function model(group, {kind,states}, index, accent) {
  const active=states[index].display
  const fraction=index/(states.length-1)
  function mesh(shape,color,x,y,z,parent=group) {
    const material=new T.MeshStandardMaterial({color,metalness:.09,roughness:.39})
    const item=new T.Mesh(shape,material)
    item.position.set(x,y,z)
    parent.add(item)
    return item
  }
  function box(x,y,z,w,h,d,c,r=.12,parent) {
    return mesh(new RoundedBoxGeometry(w,h,d,3,r),c,x,y,z,parent)
  }
  function dot(x,y,z,r,c,d=.2) {
    const item=mesh(new T.CylinderGeometry(r,r,d,72),c,x,y,z)
    item.rotation.x=pi/2
    return item
  }
  function line(x1,y1,x2,y2,z,c,width=.12) {
    const item=box((x1+x2)/2,(y1+y2)/2,z,Math.hypot(x2-x1,y2-y1)+width,width,width,c)
    item.rotation.z=Math.atan2(y2-y1,x2-x1)
  }
  function arc(x,y,z,r,color,start=0,angle=2*pi,width=.08) {
    const item=mesh(new T.TorusGeometry(r,width,12,96,angle),color,x,y,z)
    item.rotation.z=start
    return item
  }
  function label(text,x,y,z,size=.58,c='#ffffff',limit=5,parent=group) {
    text=window.jobsTranslate?.(text) ?? text
    const canvas=document.createElement('canvas')
    const ctx=canvas.getContext('2d')
    const font='600 112px -apple-system, "PingFang SC", system-ui, sans-serif'
    ctx.font=font
    canvas.width=Math.ceil(ctx.measureText(text).width)+24
    canvas.height=160
    ctx.font=font
    ctx.textBaseline='middle'
    ctx.fillStyle=c
    ctx.fillText(text,12,82)
    const texture=new T.CanvasTexture(canvas)
    texture.colorSpace=T.SRGBColorSpace
    texture.anisotropy=4
    const scale=Math.min(limit/canvas.width,size/112)
    const plane=new T.Mesh(new T.PlaneGeometry(canvas.width*scale,160*scale),
      new T.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false}))
    parent.add(plane)
    plane.position.set(x,y,z)
    return plane
  }
  function panel(w=6.5,h=4.55,c=paper) {
    box(0,0,-.1,w,h,.5,c,.23)
  }
  function lines(x,y,w,n=3) {
    for(let i=0;i<n;i++)box(x-(i%2)*w*.1,y-i*.48,.27,w*(1-(i%2)*.2),.16,.13,i?ice:ink)
  }
  function triangle(x,y,z,size,c,angle=0) {
    const shape=new T.Shape()
    shape.moveTo(size,0)
    shape.lineTo(-size*.56,size*.86)
    shape.lineTo(-size*.56,-size*.86)
    shape.closePath()
    mesh(new T.ExtrudeGeometry(shape,{depth:.09,bevelEnabled:false}),c,x,y,z).rotation.z=angle
  }
  switch(kind){
    case 'database':
      for(let n=0;n<3;n++){
        const y=n*1.21-1.32
        mesh(new T.CylinderGeometry(2.15,2.15,1.06,100),[ink,accent,ice][n],0,y,0)
        dot(-.68,y,2.12,.09,index===n?gold:mint)
        dot(-.36,y,2.2,.09,mint)
      }
      box(1.76,-.61,2.32,3.52,1.04,.23,paper)
      label(active,1.76,-.61,2.46,.47,ink,3.21)
      break
    case 'step': case 'transform':
      panel(7,2.62,ink)
      if(kind==='step')for(const x of [-2.32,2.32]){
        box(x,0,.4,1.56,1.6,.5,accent,.24)
        label(x<0?'−':'+',x,0,.68,1)
      }
      label(active,0,0,.46,1.11,'white',5.97)
      if(kind==='transform'){
        states.forEach((v,i)=>{
          const x=(i-(states.length-1)/2)*2.2
          box(x,-1.93,.1,2.01,.88,.34,i===index?accent:ice)
          label(v.display,x,-1.93,.31,.37,i===index?'white':ink,1.82)
        })
      }
      break
    case 'timer': case 'clock': {
      const clock=kind==='clock'
      const pct=fraction
      dot(0,0,0,2.39,ink,.52)
      arc(0,0,.34,2.09,'#485c89',0,2*pi,.116)
      if(!clock&&pct>0)arc(0,0,.35,2.09,mint,pi/2-pct*2*pi,pct*2*pi,.135)
      for(let i=0;i<60;i++){
        const a=i*pi/30
        const r=i%5===0?1.57:1.73
        line(r*Math.cos(a),r*Math.sin(a),1.8*Math.cos(a),1.8*Math.sin(a),.38,ice,.035)
      }
      if(clock){
        const time=active.split(':').map(Number)

        for(const [r,n] of [[.8,(time[0]||0)*5+(time[1]||0)/12],[1.38,time[1]||0]]){
          line(0,0,r*Math.sin(n*pi/30),r*Math.cos(n*pi/30),.48,mint)
        }
      }else dot(2.09*Math.sin(pct*2*pi),2.09*Math.cos(pct*2*pi),.56,.18,gold)
      label(active,0,clock?-.83:0,.69,clock?.38:.79,'white',3)
      break
    }
    case 'transfer':{
      const n=states.length
      const gap=Math.min(2.49,6/(n-1))
      const x=i=>(i-(n-1)/2)*gap
      line(x(0),0,x(n-1),0,0,ink,.18)
      if(index)line(x(0),0,x(index),0,.08,mint,.2)
      states.forEach((s,i)=>{
        dot(x(i),0,.23,i===index?.68:.47,i===index?accent:ink,.54)
        label(String(i+1),x(i),0,.54,.48)
        box(x(i),-1.26,.24,gap-.08,.76,.24,ice)
        label(s.display,x(i),-1.26,.45,.4,ink,gap-.16)
      })
      box(x(index),1.35,0,1.37,.84,.48,mint)
      line(x(index)-.53,1.62,x(index),1.26,.26,ink,.055)
      line(x(index)+.53,1.62,x(index),1.26,.26,ink,.055)
      break
    }
    case 'grid':{
      panel(5.56,4.78)
      for(let i=0;i<9;i++){
        if(index===1&&i===8)continue
        const x=(i%3-1)*1.62,y=(1-Math.floor(i/3))*1.07-.47
        box(x,y,.28,1.46,.93,.24,colors[i%4])
        if(index!==2&&i%2){
          triangle(x,y,.45,.33,paper)
          continue
        }
        dot(x-.36,y+.16,.41,.108,gold,.04)
        triangle(x+.12,y-.09,.42,.32,paper,pi/2)
      }
      label(active,0,1.62,.31,.56,ink)
      break
    }
    case 'linked': case 'tabs':{
      panel()
      if(kind==='linked'){
        states.forEach((s,i)=>{
          box(-1.99,1.24-i*1.24,.41,2.04,.97,.33,index===i?accent:ice)
          label(s.display,-1.99,1.24-i*1.24,.61,.49,index===i?'white':ink)
        })
        states[index].result.split(' · ').forEach((item,i)=>{
          dot(.03,.78-i*1.56,.39,.32,colors[(index+i)%3])
          label(item,1.52,.78-i*1.56,.4,.56,ink)
        })
      }else{
        const count=states.length
        const y=1.51
        states.forEach((s,i)=>{
          const x=(i-(count-1)/2)*5.98/count
          label(s.display,x,y,.33,.48,i===index?accent:ink)
          if(index===i)box(x,y-.42,.33,1.22,.091,.12,accent)
        })
        dot(-1.96,-.59,.31,.67,colors[index])
        lines(.99,-.11,3.13)
      }
      break
    }
    case 'portraits':
      for(let i=2;i>=0;i--){
        const x=i===0?0:i===1?2.08:-2.08
        dot(x,i?-.44:.26,i?-.26:.17,i?1.22:1.85,colors[(i+index)%3],.41)
        label(states[(i+index)%3].display,x,i?-.44:.26,i?-.031:.41,i?.69:1.49)
      }
      break
    case 'windows':
      for(let i=2;i>=0;i--){
        const x=(1-i)*.52,y=(i-1)*.57,z=-i*.43
        box(x,y,z,5.69,3.4,.41,i?ice:accent,.21)
        if(!i){
          dot(x-2.03,y+.93,z+.26,.31,gold)
          label(active,x,y,z+.26,.71)
          for(let n=0;n<4;n++)box(x-1.79+n*1.18,y-1,z+.25,.74,.12,.08,ice)
        }
      }
      break
    case 'swipe': {
      panel()
      const names=['系统消息','活动通知','好友申请']
      for(let i=0;i<3;i++){
        const y=1.31-i*1.31,x=index===1&&i===0?-1.15:0
        if(x){
          box(2.25,y,.32,1.18,1,.24,red)
          label('删除',2.25,y,.46,.39)
        }
        if(index===2&&i===0){
          label('确认删除？',0,y,.58,.5,red)
          continue
        }
        if(index===3&&i===2)break
        box(x/2,y,.52,x?4.42:5.61,1.09,.38,i?ice:accent)
        label(names[i+(index===3?1:0)],x/2,y,.74,.47,i?ink:paper)
      }
      break
    }
    case 'floating': {
      panel()
      lines(-.55,1.53,3.7,4)
      dot(-2.3,-1.42,.43,.49,'#8d4fd9')
      label('↕',-2.3,-1.42,.57,.56)
      dot(2.3,-1.42,.43,.49,'#db6b10')
      label('3',2.3,-1.42,.57,.56)
      if(index!==2){
        const x=index===1?-2.26:2.26
        dot(x,.68,.65,.83,'#225cdb')
        label('09:41',x,.68,.77,.42)
      }
      break
    }
    case 'palette': {
      const dark=index===1
      panel(6.34,4.58,dark?ink:paper)
      label(active,0,1.39,.25,.63,dark?paper:ink)
      for(let i=0;i<3;i++){
        box(-1.75+i*1.75,-.2,.42,1.53,1.3,.34,(dark?[mint,ice,gold]:[accent,ink,red])[i])
      }
      label('主题预览',0,-1.62,.26,.5,dark?ice:ink)
      break
    }
    case 'network': {
      panel(7,4.3,ink)
      for(const side of [-1,1]){
        dot(side*2.36,.38,.5,.72,side<0?accent:'#057561')
        label(side<0?'App':'回显',side*2.36,.38,.65,.45)
      }
      line(-1.55,.38,1.55,.38,.29,ice)
      if(index!==0) {
        box(index===1?1:-1,.38,.52,.86,.71,.36,mint)
        triangle(index===1?1:-1,.38,.73,.19,ink,index===1?0:pi)
      }
      label(active,0,-1.19,.2,.58)
      break
    }
    default:throw Error('未实现的模型 '+kind)
  }
}
function logo(stage) {
  const canvas=stage.querySelector('canvas')
  const fallback=stage.querySelector('.fallback')
  const readout=stage.querySelector('output')
  const action=stage.querySelector('.act')
  const demo=JSON.parse(stage.dataset.demo)
  if(demo.door)return authDoor(stage,demo,T)
  const n=demo.states.length
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  const scene=new T.Scene()
  const group=new T.Group()
  const camera=new T.OrthographicCamera(-4,4,3,-3,.1,50)
  camera.position.z=16
  const sun=new T.DirectionalLight(0xfffbf5,2.35)
  sun.position.set(-4,7,6)
  const fill=new T.DirectionalLight(0xc1daff,1.2)
  fill.position.set(4,-3,3)
  scene.add(group,sun,fill,new T.HemisphereLight(0xffffff,0xb8ceff,1.65))
  let renderer,frame,gesture,visible=true
  let index=0,target=0,tilt=0
  function draw(){
    frame=0
    if(!visible||!renderer)return
    const base=demo.kind==='database'?.32:.12
    const side=-.18
    group.rotation.x=base
    group.rotation.y=side+tilt

    renderer.render(scene,camera)
    if(!gesture&&Math.abs(tilt)>.001){
      tilt*=.8
      schedule()
    }
  }
  function schedule(){
    if(!frame&&visible&&renderer)frame=requestAnimationFrame(draw)
  }
  function update(value){
    const last=index
    target=value
    index=((Math.round(value)%n)+n)%n
    const state=demo.states[index]
    fallback.textContent=state.display
    readout.textContent=state.result
    action.textContent=state.action
    stage.dataset.state=index
    if(renderer&&last!==index){
      clear(group)
      model(group,demo,index,stage.dataset.color)
      tilt=reduced.matches?0:.16*Math.sign(index-last)
    }
    schedule()
  }
  const clamp=i=>Math.max(0,Math.min(n-1,i))
  const move=amount=>update(Math.round(target)+amount)
  const hints={step:'点按 − 或 + 调整',linked:'点选左侧分类',tabs:'点选栏目或滑动',swipe:'向左滑动列表行',floating:'向左滑动改变吸边位置'}
  stage.querySelector('.prev').onclick=()=>move(-1)
  stage.querySelector('.next').onclick=action.onclick=()=>move(1)
  canvas.onkeydown=e=>{
    if(e.key==='Home')update(0)
    else if(['Enter',' ','ArrowDown','ArrowRight'].includes(e.key))move(1)
    else if(['ArrowUp','ArrowLeft'].includes(e.key))move(-1)
    else return
    e.preventDefault()
  }
  canvas.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return
    gesture={x:e.clientX,y:e.clientY}
    canvas.setPointerCapture(e.pointerId)
  }
  canvas.onpointermove=e=>{
    if(!gesture||!e.isPrimary||reduced.matches)return
    tilt=Math.max(-.4,Math.min(.4,(e.clientX-gesture.x)/260))
    schedule()
  }
  canvas.onpointerup=e=>{
    if(!gesture||!e.isPrimary)return
    const dx=gesture.x-e.clientX,dy=gesture.y-e.clientY
    gesture=null
    const delta=Math.abs(dx)>Math.abs(dy)?dx:dy
    if(Math.abs(delta)>8)return move(Math.sign(delta))
    const rect=canvas.getBoundingClientRect()
    const x=((e.clientX-rect.left)/rect.width*2-1)*camera.right
    const y=(1-(e.clientY-rect.top)/rect.height*2)*camera.top
    switch(demo.kind){
      case 'step':return update(clamp(index+Math.sign(x)))
      case 'linked':if(x<0)return update(clamp(1-Math.round(y/1.24)));break
      case 'tabs':if(y>.85)return update(clamp(Math.floor((x/6+.5)*n)));break
      case 'transform':if(y<-1.3)return update(clamp(1+Math.round(x/2.2)));break
    }
    move(1)
  }
  canvas.onlostpointercapture=()=>{if(gesture){gesture=null;schedule()}}
  function resize(){
    const ratio=canvas.clientWidth/Math.max(1,canvas.clientHeight)
    const h=Math.max(2.94,4.18/ratio)
    Object.assign(camera,{top:h,bottom:-h,left:-h*ratio,right:h*ratio})
    camera.updateProjectionMatrix()
    renderer.setSize(canvas.clientWidth,canvas.clientHeight,false)
    schedule()
  }
  function available(ok){
    stage.classList.toggle('active',ok)
    stage.querySelector('.readout small').textContent=ok?(hints[demo.kind]||'点按模型或拖动切换'):'使用按钮切换示例'
  }
  update(0)
  const gl=canvas.getContext('webgl2',{alpha:true,antialias:true})
  if(!gl){available(false);return}
  renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true})
  renderer.setPixelRatio(Math.min(devicePixelRatio,2))
  model(group,demo,0,stage.dataset.color)
  window.addEventListener('jobs-site-language',()=>{
    clear(group)
    model(group,demo,index,stage.dataset.color)
    schedule()
  })
  canvas.addEventListener('webglcontextlost',()=>available(false))
  canvas.addEventListener('webglcontextrestored',()=>{available(true);resize()})
  new ResizeObserver(resize).observe(canvas)
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;schedule()}).observe(canvas)
  available(true)
  resize()
}
logo(document.querySelector('.stage'))
})(window.CatalogThree)
