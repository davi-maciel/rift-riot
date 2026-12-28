// Geometry shared by the eight arenas. Everything built here is a solid
// mesh, a procedural surface or a light, including the small moving parts.
'use strict'
;((R)=>{
  const {sin,cos,sqrt,hypot,PI,min,max,abs,floor}=Math,tau=2*PI
  const {fade,hash}=R
  const mod=(x,n)=>(x%n+n)%n
  const mix=(a,b,t)=>a+(b-a)*t
  const smooth=(a,b,x)=>{const u=fade((x-a)/(b-a));return u*u*(3-2*u)}
  // Integrate a smooth acceleration ramp on both ends of a traverse.
  // The middle runs at a constant velocity. This keeps long tracking
  // moves from racing through the frame between two nearly still poses.
  const glide=(a,b,x,shoulder=.23)=>{
    const u=fade((x-a)/(b-a)),d=min(u,1-u)
    if(d>=shoulder)return (u-shoulder*.5)/(1-shoulder)
    const t=d/shoulder,v=d*t*t*(1-.5*t)/(1-shoulder)
    return u<.5?v:1-v
  }
  const tint=(a,b,t)=>{
    t=fade(t)
    return Math.round(mix(a>>16,b>>16,t))*65536+Math.round(mix(a>>8&255,b>>8&255,t))*256+Math.round(mix(a&255,b&255,t))
  }
  const shade=(col,k)=>k>1?tint(col,0xffffff,k-1):tint(0,col,k)
  const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]]
  const norm=v=>{const l=hypot(...v)||1;return [v[0]/l,v[1]/l,v[2]/l]}
  const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
  const normal=(a,b,c)=>norm(cross(sub(b,a),sub(c,a)))
  const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
  const models=new Map()
  class Model{
    constructor(name){
      if(models.has(name))throw Error('Duplicate mesh name '+name)
      this.name=name;this.verts=[];this.faces=[];models.set(name,this)
    }
    vert(p,n,u=0,v=0){
      const k=this.verts.length/8
      this.verts.push(...p,...n,u,v)
      return k
    }
    tri(a,b,c){this.faces.push(a,b,c)}
    face(pts,n){
      const dir=n||normal(pts[0],pts[1],pts[2]),start=this.verts.length/8
      pts.forEach((p,i)=>this.vert(p,dir,i===1||i===2?1:0,i>1?1:0))
      const reverse=n&&dot(n,normal(pts[0],pts[1],pts[2]))<0
      for(let i=2;i<pts.length;i++){
        if(reverse)this.tri(start,start+i,start+i-1)
        else this.tri(start,start+i-1,start+i)
      }
    }
    grid(nx,ny,fn,flip=false,flat=false,poles=false){
      const rows=[]
      for(let j=0;j<=ny;j++){
        const row=[]
        for(let i=0;i<=nx;i++)row.push(fn(i/nx,j/ny,i,j))
        rows.push(row)
      }
      // Periodic patches have two UV vertices at their seam. Take the
      // derivative across it, so a moving key light doesn't reveal a crease.
      const same=(a,b)=>abs(a[0]-b[0])+abs(a[1]-b[1])+abs(a[2]-b[2])<1e-7
      const closed=nx>2&&!flat&&rows.every(r=>same(r[0][0],r[nx][0]))
      const closedV=ny>2&&!flat&&rows[0].every((p,i)=>same(p[0],rows[ny][i][0]))
      const longitudinal=(i,j)=>sub(rows[j][i===nx&&closed?1:min(nx,i+1)][0],
        rows[j][!i&&closed?nx-1:max(0,i-1)][0])
      const lateral=(i,j)=>sub(rows[j===ny&&closedV?1:min(ny,j+1)][i][0],
        rows[!j&&closedV?ny-1:max(0,j-1)][i][0])
      const start=this.verts.length/8
      for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
        const v=rows[j][i],p=v[0]
        if(!flat){
          let n=v[1]
          if(!n){
            let a=longitudinal(i,j),b=lateral(i,j)
            // At a folded leaf tip or a triangular sail apex one derivative
            // vanishes. Borrow its direction from the next strip inwards.
            if(dot(a,a)<1e-14)a=longitudinal(i,j===ny?j-1:j+1)
            if(dot(b,b)<1e-14)b=lateral(i===nx?i-1:i+1,j)
            n=norm(flip?cross(b,a):cross(a,b))
          }
          this.vert(p,n,v[2]??i/nx,v[3]??j/ny)
        }
        if(i&&j){
          if(flat){
            const quad=[rows[j-1][i-1][0],rows[j-1][i][0],p,rows[j][i-1][0]]
            if(flip)quad.reverse()
            // The first and last rings of a sphere meet at a point.
            // Omit the zero-area triangle in each polar quad.
            if(!poles||j!==(flip?ny:1))this.face(quad.slice(0,3))
            if(!poles||j!==(flip?1:ny))this.face([quad[0],quad[2],quad[3]])
          }else{
            const d=start+j*(nx+1)+i,a=d-nx-2,b=a+1,c=d-1
            // Leave the topology alone for the zero-radius templates
            // (tubes and tori) whose normals are explicitly supplied.
            const fold=!v[1]||poles==='start'
            if(!(poles&&j===1)&&!(fold&&i===nx&&same(rows[j-1][i][0],p))){
              if(flip)this.tri(a,d,b)
              else this.tri(a,b,d)
            }
            if(!(poles===true&&j===ny)&&!(fold&&i===1&&same(rows[j-1][i-1][0],rows[j][i-1][0]))){
              if(flip)this.tri(a,c,d)
              else this.tri(a,d,c)
            }
          }
        }
      }
      return this
    }
    pack(){
      if(this.vertices)return this
      const v=this.vertices=new Float32Array(this.verts)
      this.indices=this.verts.length/8>65535?new Uint32Array(this.faces):new Uint16Array(this.faces)
      this.verts=this.faces=null
      // The fallback projects a coarse proxy of each solid. Keep the same
      // silhouette, pivot and scale when the graphics context is unavailable.
      const lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity]
      for(let i=0;i<v.length;i+=8)for(let j=0;j<3;j++){
        lo[j]=min(lo[j],v[i+j]);hi[j]=max(hi[j],v[i+j])
      }
      this.bounds=[lo,hi]
      return this
    }
  }
  // Hard faces and narrow chamfers let lights rake across industrial edges.
  function crate(name,e){
    const g=new Model(name),s=.5-e
    const p=(d,x,y,z)=>d===0?[z,x,y]:d===1?[y,z,x]:[x,y,z]
    for(let d=0;d<3;d++)for(const i of [-1,1]){
      g.face([[-s,-s],[s,-s],[s,s],[-s,s]].map(([x,y])=>p(d,x,y,.5*i)),p(d,0,0,i))
      if(!e)continue
      for(const j of [-1,1])g.face([p(d,-s,i*.5,j*s),p(d,s,i*.5,j*s),
        p(d,s,i*s,j*.5),p(d,-s,i*s,j*.5)],norm(p(d,0,i,j)))
    }
    if(e)for(const a of [-1,1])for(const b of [-1,1])for(const c of [-1,1])
      g.face([[a*.5,b*s,c*s],[a*s,b*.5,c*s],[a*s,b*s,c*.5]],norm([a,b,c]))
  }
  crate('box',0);crate('cut',.075)
  function orb(name,u,v,power=1,rock=0,flat=false){
    const exp=x=>Math.sign(x)*Math.pow(abs(x),power)
    new Model(name).grid(u,v,(x,y)=>{
      const a=x*tau,b=(y-.5)*PI,m=cos(b)
      const n=[cos(a)*m,sin(b),sin(a)*m]
      const s=1+rock*(.29*sin(n[0]*4.7+1.1)+.35*sin(n[1]*5.8-n[2]*3)+.26*cos(n[2]*7-n[0]*3))
      return [n.map(t=>s*exp(t)),rock?null:norm(n.map(t=>Math.sign(t)*Math.pow(abs(t),2-power)))]
    },true,flat,true)
  }
  orb('bead',8,4);orb('oval',12,7);orb('orb',18,11);orb('sphere',32,18)
  orb('pod',18,12,.63);orb('rock',13,8,.81,.34,true);orb('bush',11,7,1,.19,true)
  orb('pebble',8,5,.78,.46,true);orb('jewel',7,4,1,0,true)
  // Cylinder axis is local Z. Radii taper from the near cap to the far one.
  function cylinder(name,n,k=1){
    const g=new Model(name)
    // Keep normals split at the rim, and share vertices within each of
    // the three surfaces. A stage can contain over a thousand small rods.
    const front=g.vert([0,0,-.5],[0,0,-1]),back=g.vert([0,0,.5],[0,0,1])
    for(let i=0;i<=n;i++){
      const a=i*tau/n,x=cos(a),y=sin(a),v=norm([x,y,1-k])
      const p=[x,y,-.5],q=[k*x,k*y,.5]
      const base=g.vert(p,v,i/n,0)
      g.vert(q,v,i/n,1);g.vert(p,[0,0,-1],.5+.5*x,.5+.5*y);g.vert(q,[0,0,1],.5+.5*x,.5+.5*y)
      if(!i)continue
      g.tri(base-4,base,base+1);g.tri(base+1,base-3,base-4)
      g.tri(front,base+2,base-2)
      if(k)g.tri(back,base-1,base+3)
    }
  }
  cylinder('bar',7);cylinder('drum',20);cylinder('hub',40);cylinder('tip',11,.005)
  cylinder('bell',16,.58);cylinder('taper',9,.33)
  for(const [name,n,sides] of [['torus',44,8],['hoop',20,6],['loop',14,5]]){
    new Model(name).grid(n,sides,(u,v)=>{
      const a=u*tau,b=v*tau
      // Set the minor radius in the vertex shader for each instance.
      return [[cos(a),sin(a),0],[cos(a)*cos(b),sin(a)*cos(b),sin(b)],u,v]
    })
  }
  // A loft is a series of elliptical sections perpendicular to the local X
  // axis. Store a smooth tangent frame all the way to the tail.
  function loft(name,rings,n=24,power=1){
    const exp=x=>Math.sign(x)*Math.pow(abs(x),power)
    const g=new Model(name)
    g.outline=rings.map(([x,y,r,,z=0])=>[x,y-r,z]).concat(rings.slice().reverse().map(([x,y,r,,z=0])=>[x,y+r,z]))
    return g.grid(n,rings.length-1,(u,v,i,j)=>{
      const [x,y,ry,rz,z=0]=rings[j],k=u*tau
      const pa=rings[max(0,j-1)],pb=rings[min(rings.length-1,j+1)]
      const m=exp(cos(k)),l=exp(sin(k)),dx=pb[0]-pa[0]
      const t=[dx,pb[1]-pa[1]+(pb[2]-pa[2])*m,(pb[4]||0)-(pa[4]||0)+(pb[3]-pa[3])*l]
      const ss=a=>Math.sign(a)*abs(a)**(2-power)
      const ny=ss(cos(k))*rz,nz=ss(sin(k))*ry
      return [[x,y+ry*m,z+rz*l],norm([-(ny*t[1]+nz*t[2])/(dx||.001),ny,nz]),v,u]
    })
  }
  // Extrude an ordered convex outline. Scale with the normal drawing tools.
  function prism(name,points,taper=1){
    const g=new Model(name),face=points.map(([x,y])=>[x,y,-.5]),back=points.map(([x,y])=>[x*taper,y*taper,.5])
    g.outline=points
    g.face(face,[0,0,-1]);g.face(back,[0,0,1])
    const c=[0,1].map(i=>points.reduce((n,p)=>n+p[i],0)/points.length)
    for(let i=0;i<face.length;i++){
      const j=(i+1)%face.length,a=face[i],b=face[j],n=normal(a,b,back[j])
      if(n[0]*(a[0]-c[0])+n[1]*(a[1]-c[1])<0)for(let k=0;k<3;k++)n[k]*=-1
      g.face([a,b,back[j],back[i]],n)
    }
    return g
  }
  prism('wing',[[-.5,-.5],[.48,-.23],[.5,.09],[-.38,.5]],.75)
  prism('fin',[[-.5,.5],[-.31,-.5],[-.17,-.49],[.5,.5]],.82)
  prism('diamond',[[0,-.5],[.5,0],[0,.5],[-.5,0]],.88)
  prism('prow',[[-.49,-.5],[.57,-.5],[.47,.32],[.32,.5],[-.32,.5],[-.42,.34]],.94)
  prism('keystone',[[-.5,-.5],[.5,-.5],[.36,.5],[-.36,.5]])
  const blank=new Model('light')
  blank.face([[-1,-1,0],[1,-1,0],[1,1,0],[-1,1,0]],[0,0,-1])
  const identity=()=>[1,0,0,0,0,1,0,0,0,0,1,0]
  const point=(a,x,y,z)=>[a[0]*x+a[1]*y+a[2]*z+a[3],a[4]*x+a[5]*y+a[6]*z+a[7],a[8]*x+a[9]*y+a[10]*z+a[11]]
  // Row-major affine matrices. Children inherit rotation, scale and pivots.
  function transform(out,i,m,x,y,z,sx,sy,sz,rx,ry,rz){
    if(rx||ry||rz){
      const a=cos(rx),b=sin(rx),c=cos(ry),d=sin(ry),e=cos(rz),f=sin(rz)
      const xx=e*c,xy=e*d*b-f*a,xz=e*d*a+f*b,yx=f*c,yy=f*d*b+e*a,yz=f*d*a-e*b,zx=-d,zy=c*b,zz=c*a
      for(let j=0;j<12;j+=4){
        const u=m[j],v=m[j+1],w=m[j+2]
        out[i+j]=(u*xx+v*yx+w*zx)*sx
        out[i+j+1]=(u*xy+v*yy+w*zy)*sy
        out[i+j+2]=(u*xz+v*yz+w*zz)*sz
        out[i+j+3]=u*x+v*y+w*z+m[j+3]
      }
    }else{
      for(let j=0;j<12;j+=4){
        out[i+j]=m[j]*sx;out[i+j+1]=m[j+1]*sy;out[i+j+2]=m[j+2]*sz
        out[i+j+3]=m[j]*x+m[j+1]*y+m[j+2]*z+m[j+3]
      }
    }
    return out
  }
  const stride=20
  class Batch{
    constructor(name,pass){
      this.model=models.get(name)?.pack()
      if(!this.model)throw Error('Missing stage geometry '+name)
      this.pass=pass;this.count=0;this.data=new Float32Array(stride*32)
    }
    next(){
      const index=this.count++*stride
      if(index>=this.data.length){
        const a=new Float32Array(index*2);a.set(this.data);this.data=a
      }
      return index
    }
  }
  const origin=identity()
  const focal=580,axis=146
  const MAT={PAINT:0,METAL:1,GOLD:2,LAMP:3,GLASS:4,WOOD:5,ROCK:6,LEAF:7,
    TILE:8,CITY:9,SCALE:10,SKIN:11,ROOF:12,LEATHER:13,BRICK:14,ICE:15,
    DECK:16,GRATE:17,COIL:18,SIGN:19,SEA:20,LAGOON:21,CASCADE:22,ENGINE:23,
    STRIPE:24,MOON:25,ORBIT:26,SCREEN:27,CABIN:28,PLANK:29,FOAM:30,GEM:31,
    NACRE:32,MEMBRANE:33,MANTLE:34,ARM:35,IRIS:36,ENAMEL:37,MEDUSA:38,CUP:39,
    SHARK:40,REEF:41,RAY:42,HULL:43,VANES:44,ALLOY:45,CABLE:46,WHALE:47,
    SILK:48,WING:49,SAIL:50,COPPER:51,FUR:52,BRUSH:53,KOI:54,JADE:55,PAPER:56,BLOOM:57,SLATE:58,
    BASALT:59,INLAY:60,FROND:61,PLUME:62,PRISM:63,LACQUER:64,STREAM:65,SALOON:66,PENNANT:67,
    RUBBER:68,WINDSCREEN:69,VELVET:70,MARBLE:71,MURANO:72,EYESPOT:73,GILT:74,
    ZODIAC:75,CERAMIC:76,PHOTON:77,SOLAR:78,LENS:79,TITANIUM:80,PLASMA:81,REGOLITH:82,SUIT:83,FLIGHT:84,INSULATION:85,CANOPY:86,TRACTOR:87,ARCADE:88}
  // At x=320, y=146 the optical axis points into the stage, Z positive
  // away from the viewer. Stage units at the fighting plane are game pixels.
  class BatchList{
    constructor(){
      // Cache by pass and name to avoid constructing a key for every
      // instance. The ordered map still determines the submission order.
      this.cache=new Map()
      this.passes=Array.from({length:4},()=>new Map())
      this.m=origin
      this.pass=0
      this.phase=0;this.rig=0;this.strength=1
    }
    begin(w){
      this.w=w;this.pass=0;this.m=origin;this.rig=0;this.phase=0;this.strength=1
      for(const b of this.cache.values())b.count=0
    }
    batch(name,pass=this.pass){
      const table=this.passes[pass]
      let b=table.get(name)
      if(!b){
        b=new Batch(name,pass)
        table.set(name,b);this.cache.set(name+pass,b)
      }
      return b
    }
    // Place a group by screen-space anchor and true camera depth. The
    // parallax slider belongs to the group's centre, independent of zoom.
    at(x,y,z,fn,size=1,rx=0,ry=0,rz=0,pan=.83,air=.83){
      const {w}=this,k=1+z/focal
      const m=this.m
      this.m=transform(new Array(12),0,origin,320+(x-320)*k-w.pan*pan,axis+(y-axis)*k+w.air*air,z,
        k*size,k*size,k*size,rx,ry,rz)
      fn(this)
      this.m=m
    }
    plane(fn){
      const w=this.w,{floor:f}=w,m=this.m,p=this.pass
      this.pass=2
      this.m=transform(new Array(12),0,origin,f.left-w.ox,f.y-w.oy,0,f.zoom,f.zoom,f.zoom,0,0,0)
      // The deck is the only rig whose basis includes the fight zoom.
      // Tag it separately from water and streets in the same render pass.
      this.bone(-1,0,fn)
      this.m=m;this.pass=p
    }
    group(x,y,z,fn,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx){
      const m=this.m
      this.m=transform(new Array(12),0,m,x,y,z,sx,sy,sz,rx,ry,rz)
      fn(this);this.m=m
    }
    bone(type,phase,fn){
      const r=this.rig,t=this.phase
      this.rig=type;this.phase=phase;fn(this);this.phase=t;this.rig=r
    }
    layer(n,fn){const k=this.pass;this.pass=n;fn(this);this.pass=k}
    radiance(value,fn){
      const prev=this.strength
      this.strength*=value;fn(this);this.strength=prev
    }
    put(name,x,y,z,sx,sy,sz,col,kind=0,rx=0,ry=0,rz=0,detail=0,extra=0){
      const b=this.batch(name),i=b.next(),a=b.data
      transform(a,i,this.m,x,y,z,sx,sy,sz,rx,ry,rz)
      a[i+12]=(col>>16&255)/255;a[i+13]=(col>>8&255)/255;a[i+14]=(col&255)/255;a[i+15]=kind
      a[i+16]=detail;a[i+17]=extra;a[i+18]=this.rig;a[i+19]=this.phase
    }
    box(x,y,z,w,h,d,c,m=0,rz=0,ry=0,rx=0,k=0){this.put('box',x,y,z,w,h,d,c,m,rx,ry,rz,k)}
    cut(x,y,z,w,h,d,c,m=0,rz=0,ry=0,rx=0,k=0){this.put('cut',x,y,z,w,h,d,c,m,rx,ry,rz,k)}
    ball(x,y,z,w,h,d,c,m=0,rz=0,ry=0,rx=0,k=0){
      // Use local part size so an animated parent never changes its mesh
      // in the middle of a pan. Keep large silhouettes round.
      const r=max(abs(w),abs(h),abs(d))
      this.put(r<=4.4?'bead':r<=10.1?'oval':'orb',x,y,z,w,h,d,c,m,rx,ry,rz,k)
    }
    dot(x,y,z,r,c,m=0,k=0){this.put('bead',x,y,z,r,r,r,c,m,0,0,0,k)}
    disc(x,y,z,r,d,c,m=0,rx=0,ry=0,k=0){this.put(r>19?'hub':'drum',x,y,z,r,r,d,c,m,rx,ry,0,k)}
    ring(x,y,z,r,t,c,m=1,rx=0,ry=0,rz=0,k=0){
      this.put(r>10?'torus':r>5.3?'hoop':'loop',x,y,z,r,r,r,c,m,rx,ry,rz,k,t/r)
    }
    rod(a,b,r,c,m=0,type='bar',k=0){
      const u=b[0]-a[0],v=b[1]-a[1],w=b[2]-a[2],len=hypot(u,v,w)
      if(len<.003)return
      this.put(type,a[0]+u*.5,a[1]+v*.5,a[2]+w*.5,r,r,len,c,m,-Math.asin(max(-1,min(1,v/len))),Math.atan2(u,w),0,k)
    }
    line(points,width,c,m=0,type='bar'){
      for(let j=1;j<points.length;j++)this.rod(points[j-1],points[j],width,c,m,type)
    }
    // Camera-facing light volumes. These are analytic functions evaluated
    // in the fragment shader and have no sprite atlas.
    light(x,y,z,rx,ry,c,intensity=1,angle=0,shape=0,k=0){
      if(intensity*this.strength<=.002)return
      const m=this.m,pz=m[8]*x+m[9]*y+m[10]*z+m[11]
      if(pz< -focal+20)return
      const px=m[0]*x+m[1]*y+m[2]*z+m[3],py=m[4]*x+m[5]*y+m[6]*z+m[7]
      const scale=hypot(m[0],m[4],m[8])
      const b=this.batch('light',this.pass===2?3:1),i=b.next(),a=b.data
      // Most particles face the camera without any rotation. Emit
      // their diagonal matrices directly, keeping the same 3D pivot.
      if(angle)transform(a,i,origin,px,py,pz,scale*rx,scale*ry,1,0,0,angle)
      else{
        a[i]=scale*rx;a[i+1]=0;a[i+2]=0;a[i+3]=px
        a[i+4]=0;a[i+5]=scale*ry;a[i+6]=0;a[i+7]=py
        a[i+8]=0;a[i+9]=0;a[i+10]=1;a[i+11]=pz
      }
      a[i+12]=(c>>16&255)/255;a[i+13]=(c>>8&255)/255;a[i+14]=(c&255)/255;a[i+15]=shape
      a[i+16]=intensity*this.strength;a[i+17]=k;a[i+18]=0;a[i+19]=0
    }
    glow(x,y,z,r,c,n=1){this.light(x,y,z,r,r,c,n)}
    flare(x,y,z,r,c,n=1){
      this.glow(x,y,z,r,c,n)
      this.light(x,y,z,r*1.4,r*.092,c,n*.71)
    }
    text(text,x,y,z,h,c,kind=3,align=0){
      const w=6*h/7,ox=x-(text.length-1)*w*(align+1)*.5
      for(let i=0;i<text.length;i++){
        const path=letters[text[i].toUpperCase()]
        if(!path)continue
        for(const section of path.split(' ')){
          const vertex=j=>[ox+i*w+(parseInt(section[2*j],10)-2)*h/7,y+(parseInt(section[2*j+1],10)-3)*h/7,z]
          for(let j=1;j<section.length/2;j++)this.rod(vertex(j-1),vertex(j),h*.067,c,kind)
        }
      }
    }
  }
  // Single-line lettering for lit signs, emblems and vehicle hull numbers.
  const letters={
    A:'060210304246 0444',B:'00063645433403 0030414233',C:'401001051646',
    D:'00062645412000',E:'40000646 0333',F:'400006 0333',G:'401001051636454323',
    H:'0006 4046 0343',I:'0040 2026 0646',J:'00404536160504',K:'0006 400346',
    L:'000646',M:'0600234046',N:'06004640',O:'011030414536160501',P:'06003041423303',
    Q:'011030414536160501 2446',R:'06003041423303 2346',S:'40100102133344453606',
    T:'0040 2026',U:'000516364540',V:'0003264340',W:'0006234640',X:'0046 4006',
    Y:'002340 2326',Z:'00400646','0':'011030414536160501 0541','1':'022026 0646',
    '2':'0110304142030646','3':'003041423323 3344453606','4':'000444 3036',
    '5':'4000033344453606','6':'40100105163645443303','7':'004016','8':'011030414233130201 133344453616050413',
    '9':'43130201103041453606','-':'0343','+':'0343 2125','/':'4006','!':'2024 2526'
  }
  Object.assign(R,{smooth,mix,tau,mod})
  R.Sets={MAT,Model,models,loft,prism,BatchList,stride,hash,tint,shade,smooth,glide,mix,tau,mod,
    origin,transform,point,norm,cross,axis,focal,scenes:[],skies:[],lightings:[]}
})(globalThis.Riot)
