// Optional movable practical for inspecting surface response. This exists
// only on the live desk. Blinded comparisons always use the authored rigs.
'use strict'
;((R)=>{
  R.lightDesk=({enter,refresh})=>{
    const stage=document.querySelector('#stage')
    const panel=document.createElement('div')
    panel.id='desk'
    panel.innerHTML=`<button id="lamp" title="Try a movable light in Cinema (T)" aria-pressed="false">
      <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/></svg>
      <span>Add light</span></button>
      <div id="bulbs" role="group" aria-label="Light colour"></div>
      <button id="depth" aria-pressed="false" title="Switch between front and back light (R2)">Front</button>
      <label title="Light intensity"><span>Power</span><input id="power" type="range" aria-label="Light intensity" min="1" max="100" value="58"></label>
      <span id="guide"><span>Drag to light the scene</span><span>Move with left stick</span></span>`
    document.querySelector('.notes').prepend(panel)
    // Use the same input-specific footer as the transport. Keep the blind
    // voting controls in place when the desk is closed.
    function shortcuts(id,button,controls){
      const row=document.querySelector(id)
      const transport=document.createElement('span')
      transport.className='transportKeys'
      transport.append(...row.childNodes)
      row.append(transport)
      transport.insertAdjacentHTML('beforeend',`<span class="lampKey"><kbd>${button}</kbd> Add light</span>`)
      row.insertAdjacentHTML('beforeend',`<span class="lampKeys"><kbd>${button}</kbd> Remove light ${controls}</span>`)
    }
    shortcuts('#keys','T','<kbd>WASD</kbd> Move <kbd>[ ]</kbd> Colour <kbd>R</kbd> Front / back <kbd>− +</kbd> Power')
    shortcuts('#pad','L2','<kbd>Left stick</kbd> Move <kbd>L1 R1</kbd> Colour <kbd>R2</kbd> Front / back <kbd>Right stick ↕</kbd> Power')
    const lamp=panel.querySelector('#lamp'),power=panel.querySelector('#power'),depth=panel.querySelector('#depth')
    const rig={x:292,y:194,z:-61,tint:0xff862a,range:298,strength:2.32}
    let active=null,finger=null,hue=0,queue=0
    const schedule=()=>{
      if(!queue)queue=requestAnimationFrame(()=>{queue=0;refresh()})
    }
    const colors={Sunset:0xff862a,Glacier:0x00dfff,Orchid:0xb045ff,Cherry:0xff114c,Lime:0xabff14,Daylight:0xfff6e4}
    const bulbs=Object.entries(colors).map(([name,color],i)=>{
      const button=document.createElement('button')
      button.title=name
      button.style.setProperty('--dye','#'+color.toString(16).padStart(6,'0'))
      button.setAttribute('aria-label',name)
      button.setAttribute('aria-pressed',String(!i))
      button.onclick=()=>{
        hue=i;rig.tint=color
        for(const b of bulbs)b.setAttribute('aria-pressed',String(b===button))
        schedule()
      }
      panel.querySelector('#bulbs').append(button)
      return button
    })
    function brighten(value){
      // Keep sub-percent stick movement between display frames.
      rig.strength=Math.max(.04,Math.min(4,value))
      power.value=Math.round(rig.strength*25)
      schedule()
    }
    power.oninput=()=>brighten(Number(power.value)*.04)
    const tint=d=>bulbs[(hue+d+bulbs.length)%bulbs.length].click()
    depth.onclick=()=>{
      const back=rig.z<0
      rig.z=back?80:-61
      depth.setAttribute('aria-pressed',String(back))
      depth.textContent=back?'Back':'Front'
      schedule()
    }
    function show(on){
      lamp.setAttribute('aria-pressed',String(on))
      lamp.querySelector('span').textContent=on?'Remove light':'Add light'
      lamp.title=on?'Remove the test light (T)':'Try a movable light in Cinema (T)'
      document.querySelector('main').classList.toggle('relight',on)
      schedule()
    }
    function close(){
      if(!active)return
      active.workLight=null;active=null;finger=null
      show(false)
    }
    function toggle(){
      if(active)return close()
      active=enter()
      if(active){active.workLight=rig;show(true)}
    }
    lamp.onclick=toggle
    function place(x,y){
      rig.x=Math.max(0,Math.min(x,640))
      rig.y=Math.max(0,Math.min(y,360))
      schedule()
    }
    function drag(e){
      if(finger!==e.pointerId)return
      const r=stage.getBoundingClientRect()
      place((e.clientX-r.left)*640/r.width,(e.clientY-r.top)*360/r.height)
    }
    stage.addEventListener('pointerdown',e=>{
      if(!active||e.button)return
      finger=e.pointerId;stage.setPointerCapture(finger)
      drag(e)
    })
    stage.addEventListener('pointermove',drag)
    stage.addEventListener('lostpointercapture',()=>{finger=null})
    window.addEventListener('keydown',e=>{
      if(!active||e.ctrlKey||e.altKey||e.metaKey||e.target.tagName==='SELECT')return
      const key=e.key.toLowerCase()
      if(['a','s','w','d'].includes(key)){
        const n=e.shiftKey?24:7
        place(rig.x+(key==='d'?n:key==='a'?-n:0),rig.y+(key==='s'?n:key==='w'?-n:0))
        e.preventDefault()
      }else if(key==='-'||key==='='||key==='+'){
        brighten(rig.strength+(key==='-'?-.16:.16))
        e.preventDefault()
      }else if(!e.repeat){
        if(key==='escape')close()
        else if(key==='r')depth.click()
        else if(key==='['||key===']')tint(key==='['?-1:1)
      }
    })
    function controller(pad,down,dt){
      if(down(6))toggle()
      if(!active)return
      if(down(4)||down(5))tint(down(4)?-1:1)
      if(down(7))depth.click()
      const [x,y]=pad.axes
      if(Math.hypot(x,y)>.15)place(rig.x+dt*x*.48,rig.y+dt*y*.48)
      if(Math.abs(pad.axes[3])>.18)brighten(rig.strength-dt*pad.axes[3]*.0028)
    }
    return {close,toggle,controller}
  }
})(globalThis.Riot)
