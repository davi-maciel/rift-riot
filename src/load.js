'use strict'
;((R)=>{
  const paths={logo:'logo.png',title:'title.webp'}
  R.asset=path=>globalThis.RiftFiles?.[path]||'assets/'+path
  paths.effects='effects.png'
  paths.signatures='signatures.png'
  paths.hypers='hypers.png'
  paths.cutin='cutin.png'
  // Only the archived Orbit Break A/B viewer loads the old stage artwork.
  R.archivePaths?.(paths)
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
  R.load=async function({covers=true}={}){
    if(R.Sets?.cinema&&location.protocol==='file:'&&!globalThis.RiftFiles?.['effects.png']){
      await new Promise(done=>{
        const script=document.createElement('script')
        script.src='assets/cast.js';script.onload=script.onerror=done
        document.head.append(script)
      })
    }
    if(R.archivePaths&&location.protocol==='file:'&&!globalThis.RiftFiles?.['orbit/dustlane.webp']){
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
      img.src=globalThis.RiftCast?.[path]||globalThis.RiftSky?.[path]||R.asset(path)
      await img.decode()
      images[key]=img
      // Retain the decoded pixels of the large, infrequently drawn scenery.
      // Otherwise a browser can evict them and synchronously decode a whole
      // panorama during the first frame of a transition or a super.
      // The Orbit Break tunnel and liner first enter several seconds into
      // the gate crossing. Keep these bitmaps ready along with the panoramas.
      if(R.archivePaths&&globalThis.createImageBitmap&&(path.startsWith('world/')||path.startsWith('stages/')||path.startsWith('orbit/'))){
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
    if(covers)R.Sets?.covers(images)
    return images
  }
})(globalThis.Riot)
