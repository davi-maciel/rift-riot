// Treat each contiguous opaque figure as a cel, even when it crosses
// a grid line. Return row-major bounding boxes and a per-pixel label.
module.exports = function silhouettes(data,w,h,grid,rows=grid) {
  const pixels = w*h, label = new Int32Array(pixels), stack = new Int32Array(pixels)
  const regions = []
  for(let i=0;i<pixels;++i) {
    if (label[i] || data[i*4+3]<112) continue
    const id=regions.length+1
    let n=1, left=w, top=h, right=0, bottom=0, count=0
    stack[0]=i; label[i]=id
    while(n){
      const p=stack[--n], x=p%w, y=p/w|0
      count++
      if(x<left)left=x
      if(x>right)right=x
      if(y<top)top=y
      if(y>bottom)bottom=y
      for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
        const q=p+dy*w+dx
        if(x+dx>=0&&x+dx<w&&q>=0&&q<pixels&&!label[q]&&data[q*4+3]>=112){
          label[q]=id; stack[n++]=q
        }
      }
    }
    regions.push({id,left,top,width:right-left+1,height:bottom-top+1,count})
  }
  const main=regions.sort((a,b)=>b.count-a.count).slice(0,grid*rows).sort((a,b)=>a.top+a.height*.55-b.top-b.height*.55)
  const sorted=[]
  for(let y=0;y<rows;y++)sorted.push(...main.slice(y*grid,(y+1)*grid).sort((a,b)=>a.left-b.left))
  return {sorted,label}
}
