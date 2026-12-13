'use strict'
;((R)=>{
  const paths={logo:'logo.png',title:'title.webp'}
  R.asset=path=>globalThis.RiftFiles?.[path]||'assets/'+path
  for(let i=0;i<3;i++)paths['fx'+i]='fx'+i+'.png'
  R.places.forEach(name=>paths[name]='world/'+name+'.webp')
  R.stages.forEach((_,i)=>paths['stage'+i]='stages/'+i+'.webp')
  R.fighters.forEach(({name},i)=>{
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
    const items=Object.entries(paths),images={}
    let n=0
    await Promise.all(['ImpactFace','Block','Tech','Condensed'].map(name=>document.fonts.load('16px '+name)))
    await Promise.all(items.map(async ([key,path])=>{
      const img=new Image()
      img.src=R.asset(path)
      await img.decode()
      images[key]=img
      // Retain the decoded pixels of the large, infrequently drawn scenery.
      // Otherwise a browser can evict them and synchronously decode a whole
      // panorama during the first frame of a transition or a super.
      if(globalThis.createImageBitmap&&(path.startsWith('world/')||path.startsWith('stages/'))){
        try{images[key]=await createImageBitmap(img)}catch{/* The decoded image also works. */}
      }
      document.querySelector('#loader i').style.width=(++n/items.length*100)+'%'
    }))
    R.fighters.forEach((f,i)=>{
      for(const sheet of ['sprite','stance']){
        const img=images[sheet+i]
        images['white'+sheet+i]=colorize(img,'#fff')
        images['echo'+sheet+i]=colorize(img,f.color)
        images['alt'+sheet+i]=colorize(img,null,'hue-rotate(147deg)')
      }
    })
    return images
  }
})(globalThis.Riot)
