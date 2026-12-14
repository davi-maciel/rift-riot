'use strict'
;((R)=>{
  const paths={dustlane:'orbit/dustlane.webp',pelagos:'orbit/pelagos.webp',logo:'logo.png',title:'title.webp'}
  for(const id of ['crown','relay','tempest','keel','passage'])paths[id]='orbit/'+id+'.webp'
  R.asset=path=>globalThis.RiftFiles?.[path]||'assets/'+path
  paths.effects='effects.png'
  paths.signatures='signatures.png'
  paths.cutin='cutin.png'
  for(const name of ['skywhale','flukes','shark','fox','tide','reefDance','abyssDance','visitors','crew'])paths[name]='creatures/'+name+'.png'
  R.places.forEach(name=>paths[name]='world/'+name+'.webp')
  R.stages.forEach((_,i)=>paths['stage'+i]='stages/'+i+'.webp')
  R.fighters.forEach(({name},i)=>{
    paths['walk'+i]='travel/'+name.toLowerCase()+'.png'
    if(i===3||i===5)paths['spirit'+i]='spirits/'+name.toLowerCase()+'.png'
    paths['face'+i]='fighters/face'+i+'.webp'
    paths['sprite'+i]='fighters/'+name.toLowerCase()+'.png'
    paths['stance'+i]='stances/'+name.toLowerCase()+'.png'
  })
  function colorize(img,color,filter){
    const canvas=document.createElement('canvas')
    canvas.width=img.width;canvas.height=img.height
    const c=canvas.getContext('2d')
    if(filter)c.filter=filter
    c.drawImage(img,0,0)
    if(color){
      c.globalCompositeOperation='source-in'
      c.fillStyle=color;c.fillRect(0,0,img.width,img.height)
    }
    return canvas
  }
  R.load=async function(){
    if(location.protocol==='file:'&&!globalThis.RiftFiles?.['orbit/dustlane.webp']){
      await new Promise(done=>{
        const script=document.createElement('script')
        script.src='assets/orbit/local.js';script.onload=script.onerror=done
        document.head.append(script)
      })
    }
    const items=Object.entries(paths),images={}
    let n=0
    await Promise.all(['ImpactFace','Block','Tech','Condensed'].map(name=>document.fonts.load('16px '+name)))
    await Promise.all(items.map(async ([key,path])=>{
      const img=new Image()
      img.src=globalThis.RiftSky?.[path]||R.asset(path)
      await img.decode()
      images[key]=img
      // Retain the decoded pixels of the large, infrequently drawn scenery.
      // Otherwise a browser can evict them and synchronously decode a whole
      // panorama during the first frame of a transition or a super.
      // The Orbit Break tunnel and liner first enter several seconds into
      // the gate crossing. Keep these bitmaps ready along with the panoramas.
      if(globalThis.createImageBitmap&&(path.startsWith('world/')||path.startsWith('stages/')||path.startsWith('orbit/'))){
        try{images[key]=await createImageBitmap(img)}catch{/* The decoded image also works. */}
      }
      document.querySelector('#loader i').style.width=(++n/items.length*100)+'%'
    }))
    R.fighters.forEach((f,i)=>{
      for(const sheet of ['sprite','stance','walk']){
        const img=images[sheet+i]
        images['white'+sheet+i]=colorize(img,'#fff')
        images['echo'+sheet+i]=colorize(img,f.color)
        images['alt'+sheet+i]=colorize(img,null,'hue-rotate(147deg)')
      }
    })
    return images
  }
})(globalThis.Riot)
