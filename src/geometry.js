// Profiled solids, socket frames and skinned, curved limbs. All coordinates
// here are local to the parent; a rotated or reflected parent carries the
// skin, attached parts and their light sources through one transform.
'use strict'
;((S)=>{
  const {min,max,abs,hypot,sin,cos,floor,PI}=Math
  const {Model,loft,norm,cross,tau,mix,BatchList}=S
  const between=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)]
  const slope=(a,b)=>a*b<=0?0:2*a*b/(a+b)
  // Cubic Hermite interpolation. Monotone slopes on cross-sections keep
  // end rings from pinching through a pole or doubling back at a shoulder.
  function spline(knots,n=4,monotone=false,out=[]){
    const end=knots.length-1,dims=knots[0].length
    for(let i=0;i<end;i++){
      const a=knots[max(i-1,0)],b=knots[i],c=knots[i+1],d=knots[min(i+2,end)]
      for(let j=0;j<n;j++){
        const u=j/n,v=1-u,h=u*u*(3-2*u),p=u*v*v,q=u*u*v
        const k=i*n+j,m=out[k]||(out[k]=[])
        for(let r=0;r<dims;r++){
          const l=b[r]-a[r],s=c[r]-b[r],t=d[r]-c[r],shape=monotone||r===3
          const start=i===0?s:shape?slope(l,s):.5*(l+s)
          const stop=i===end-1?s:shape?slope(s,t):.5*(s+t)
          m[r]=b[r]+s*h+p*start-q*stop
        }
      }
    }
    const last=out[end*n]||(out[end*n]=[])
    for(let j=0;j<dims;j++)last[j]=knots[end][j]
    out.length=end*n+1
    return out
  }
  function form(name,sections,sides=24,power=1,steps=3){
    return loft(name,spline(sections.map(([x,y,r,w,z=0])=>[x,y,r,w,z]),steps,true),sides,power)
  }
  // Airfoil sections are (span, chord center, half chord, thickness,
  // camber). Anchor the leading and trailing edge in the same strip as
  // the top and underside, even when the wing is only a few pixels wide.
  function foil(name,sections,up=false,n=16,steps=3){
    const path=spline(sections.map(([z,x,r,h,y=0])=>[z,x,r,h,y]),steps,true)
    const g=new Model(name)
    g.outline=[1,-1].flatMap(d=>(d>0?path:path.slice().reverse()).map(([z,x,r,h,y])=>
      up?[x+d*r,z,y]:[x+d*r,y,z]))
    return g.grid(n,path.length-1,(u,v,i,j)=>{
      const [z,x,r,h,y]=path[j],a=u*tau,c=cos(a),b=sin(a)
      const mid=y+b*h*(.87+.26*c)-.18*h*(1.-c*c)
      return [up?[x+r*c,z,mid]:[x+r*c,mid,z],null,v,u]
    })
  }
  // Evaluate a section of a loft in the same frame used to make its
  // surface. Handy for gills, trim, portholes and other flush mounts.
  function section(rows,x,angle,power=1,extra=0){
    let i=1
    while(i<rows.length-1&&x>rows[i][0])i++
    const a=rows[i-1],b=rows[i],k=max(0,min(1,(x-a[0])/(b[0]-a[0])))
    const exp=v=>Math.sign(v)*abs(v)**power
    return [x,mix(a[1],b[1],k)+(mix(a[2],b[2],k)+extra)*exp(cos(angle)),
      mix(a[4]||0,b[4]||0,k)+(mix(a[3],b[3],k)+extra)*exp(sin(angle))]
  }
  // Turn a profile (depth, radius) around Z. The curve can double back to
  // make a hollow bell, a raised lip with a recessed center or a wheel rim.
  function lathe(name,profile,n=24){
    const g=new Model(name),end=profile.length-1
    g.profile=profile
    g.extent=profile.reduce((acc,[z,r])=>max(acc,hypot(z,r)),1)
    // Bisect unit tangents. A short bevel next to a long wall should
    // turn the highlight by the same amount as a long bevel would.
    const loop=profile[0].every((p,i)=>p===profile[end][i])
    const tangent=profile.slice(1).map(([z,r],i)=>{
      const dz=z-profile[i][0],dr=r-profile[i][1],len=hypot(dz,dr)||1
      return [dz/len,dr/len]
    })
    return g.grid(n,end,(u,v,i,j)=>{
      const [z,r]=profile[j],a=u*tau
      const [az,ar]=tangent[j-1]||tangent[loop?end-1:0]
      const [bz,br]=tangent[j]||tangent[loop?0:end-1]
      const x=cos(a),y=sin(a)
      return [[x*r,y*r,z],norm([(az+bz)*x,(az+bz)*y,-ar-br]),u,v]
    })
  }

  // At a fractured edge the opposite slope must not share the same
  // shading normal. Split just the corners beyond the crease angle,
  // retaining the UVs and the surface's smooth areas.
  function crease(g,angle){
    const {faces:f,verts:v}=g,limit=cos(angle)
    for(let i=0;i<f.length;i+=3){
      const a=f[i]*8,b=f[i+1]*8,c=f[i+2]*8
      const x=v[b]-v[a],y=v[b+1]-v[a+1],z=v[b+2]-v[a+2]
      const u=v[c]-v[a],r=v[c+1]-v[a+1],s=v[c+2]-v[a+2]
      const nx=y*s-z*r,ny=z*u-x*s,nz=x*r-y*u,d=hypot(nx,ny,nz)
      for(let j=i;j<i+3;j++){
        const k=f[j]*8
        if(d&&nx*v[k+3]+ny*v[k+4]+nz*v[k+5]<limit*d){
          f[j]=g.vert([v[k],v[k+1],v[k+2]],[nx/d,ny/d,nz/d],v[k+6],v[k+7])
        }
      }
    }
    return g
  }

  // Local X is the tangent. Negative Z points out through the surface.
  // This lets a cup, scale or mounting stay seated even on a tight curl.
  BatchList.prototype.mount=function(p,along,normal,fn){
    const m=this.m,a=new Array(12),z=normal.map(x=>-x)
    const y=norm(cross(z,along)),x=cross(y,z)
    for(let j=0;j<12;j+=4){
      const u=m[j],v=m[j+1],w=m[j+2]
      a[j]=u*x[0]+v*x[1]+w*x[2]
      a[j+1]=u*y[0]+v*y[1]+w*y[2]
      a[j+2]=u*z[0]+v*z[1]+w*z[2]
      a[j+3]=u*p[0]+v*p[1]+w*p[2]+m[j+3]
    }
    this.m=a;fn(this);this.m=m
  }
  class Curve{
    constructor(sides,n){
      this.count=n;this.sides=sides
      this.cos=[];this.sin=[]
      for(let i=0;i<=sides;i++){
        this.cos.push(cos(tau*i/sides));this.sin.push(sin(tau*i/sides))
      }
      this.p=[];this.axes=[]
      this.outline=Array.from({length:(n+1)*2},()=>[0,0,0])
    }
    skin(g,points,steps,twist=0){
      const p=spline(points,steps,false,this.p),{count:n,sides,axes,outline}=this
      let reach=0
      const v=g.vertices
      let k=0,fx=0,fy=0,fz=-1
      for(let i=0;i<=n;i++){
        const a=p[max(0,i-1)],b=p[min(n,i+1)]
        const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],l=hypot(dx,dy,dz)||1
        const tx=dx/l,ty=dy/l,tz=dz/l,dr=(b[3]-a[3])/l
        // Parallel transport prevents the normal from flipping at a bend.
        if(i===0&&abs(tz)>.96){fz=0;fy=1}
        const d=tx*fx+ty*fy+tz*fz
        fx-=d*tx;fy-=d*ty;fz-=d*tz
        const il=1/(hypot(fx,fy,fz)||1)
        fx*=il;fy*=il;fz*=il
        const sx=ty*fz-tz*fy,sy=tz*fx-tx*fz,sz=tx*fy-ty*fx
        const u=i/n,rot=typeof twist==='function'?twist(u):twist
        const c=cos(rot),s=sin(rot)
        const x=fx*c+sx*s,y=fy*c+sy*s,z=fz*c+sz*s
        const X=sx*c-fx*s,Y=sy*c-fy*s,Z=sz*c-fz*s
        const h=axes[i]||(axes[i]=[])
        h[0]=tx;h[1]=ty;h[2]=tz;h[3]=x;h[4]=y;h[5]=z;h[6]=X;h[7]=Y;h[8]=Z;h[9]=dr
        const [px,py,pz,r]=p[i],nl=1/hypot(1,dr)
        for(let j=0;j<=sides;j++){
          const m=this.cos[j],b=this.sin[j],nx=x*m+X*b,ny=y*m+Y*b,nz=z*m+Z*b
          v[k++]=px+r*nx;v[k++]=py+r*ny;v[k++]=pz+r*nz
          v[k++]=(nx-tx*dr)*nl;v[k++]=(ny-ty*dr)*nl;v[k++]=(nz-tz*dr)*nl
          v[k++]=u;v[k++]=j/sides
        }
        const rl=r/(hypot(tx,ty)||1),left=outline[i],right=outline[2*n+1-i]
        left[0]=px-ty*rl;left[1]=py+tx*rl;left[2]=pz
        right[0]=px+ty*rl;right[1]=py-tx*rl;right[2]=pz
        reach=max(reach,abs(px)+r,abs(py)+r,abs(pz)+r)
      }
      g.bounds=[[-reach,-reach,-reach],[reach,reach,reach]]
      g.outline=outline;g.extent=reach
      return this
    }
    seat(u,rad=0,scale=1){
      const n=this.count,k=min(n,max(0,u*n)),i=min(n-1,floor(k)),t=k-i
      const a=this.axes[i],b=this.axes[i+1],p=this.p[i],q=this.p[i+1]
      const tangent=norm(between(a,b,t)),c=cos(rad),s=sin(rad)
      const center=between(p,q,t),r=mix(p[3],q[3],t),dr=mix(a[9],b[9],t)
      const dir=norm(tangent.map((_,j)=>mix(a[3+j],b[3+j],t)*c+mix(a[6+j],b[6+j],t)*s))
      const pos=center.map((v,j)=>v+dir[j]*r*scale)
      return {pos,tangent,r,normal:norm(dir.map((v,j)=>v-tangent[j]*dr))}
    }
    attach(s,u,angle,fn,embed=1){
      const {pos,tangent,normal,r}=this.seat(u,angle,embed)
      s.mount(pos,tangent,normal,()=>fn(r))
    }
  }
  function sweep(name,knots,sides=12,steps=4,twist=0){
    const n=steps*(knots.length-1)
    const g=new Model(name).grid(sides,n,()=>[[0,0,0],[0,0,1]]).pack()
    g.curve=new Curve(sides,n).skin(g,knots,steps,twist)
    return g
  }
  // A static index buffer per limb. The pose, silhouette and vertex data
  // belong to the world so two simultaneous cameras never share a pose.
  BatchList.prototype.tube=function(name,knots,c,m,sides=12,steps=4,id=0,twist=0){
    let g=S.models.get(name)
    if(!g){g=sweep(name,knots,sides,steps,twist);g.dynamic=true}
    const b=this.batch(name)
    if(b.count||!g.dynamic||g.curve.count!==(knots.length-1)*steps||g.curve.sides!==sides)
      throw Error('Inconsistent curve binding '+name)
    if(b.model===g)b.model={...g,vertices:new Float32Array(g.vertices.length),curve:new Curve(sides,g.curve.count)}
    const curve=b.model.curve.skin(b.model,knots,steps,twist)
    this.put(name,0,0,0,1,1,1,c,m,0,0,0,id)
    return curve
  }
  // A ribbed swimming membrane follows two curved boundary rails. Its
  // scalloped perimeter and rays stay in the same UV coordinates.
  function web(name,base,edge,ribs,depth=1){
    const g=new Model(name),m=base.length-1,n=m*6
    const a=spline(base,6),b=spline(edge,6)
    const sample=(i,u,v)=>{
      const [x,y,z]=a[i],t=v*(1-.04*(1-cos(tau*u*ribs))*v**3)
      const camber=depth*(sin(PI*t)*.83+.17*cos(tau*u*ribs))*sin(PI*u)
      return [mix(x,b[i][0],t),mix(y,b[i][1],t),mix(z,b[i][2],t)+camber]
    }
    g.grid(n,10,(u,v,i)=>[sample(i,u,v)])
    g.outline=a.concat(b.slice().reverse())
  }
  // A relief with a flat table, cut arris and vertical skirt. Keep the
  // outline on the widest ring so the software camera sees the same cut.
  function relief(name,outline,inset=.14,depth=.21,back=1,radial=false){
    const g=new Model(name),n=outline.length
    g.outline=outline
    const center=[0,1].map(j=>outline.reduce((sum,p)=>sum+p[j],0)/n)
    const rows=[[1-inset,-.5],[1,-.5+depth],[back,.5]].map(([r,z])=>
      outline.map(([x,y])=>[mix(center[0],x,r),mix(center[1],y,r),z]))
    // Star-shaped emblems can have concave cuts between the rays.
    // Triangulate from an interior point to keep those cutouts open.
    if(radial){
      for(const j of [0,2])for(let i=0;i<n;i++){
        g.face([[...center,rows[j][i][2]],rows[j][i],rows[j][(i+1)%n]],[0,0,j-1])
      }
    }else{
      g.face(rows[0],[0,0,-1]);g.face(rows[2],[0,0,1])
    }
    for(let j=0;j<2;j++)for(let i=0;i<n;i++){
      const k=(i+1)%n,q=[rows[j][i],rows[j][k],rows[j+1][k],rows[j+1][i]]
      if((q[0][0]-center[0])*(q[1][1]-center[1])<(q[1][0]-center[0])*(q[0][1]-center[1]))q.reverse()
      g.face(q)
    }
    return g
  }
  relief('lozenge',[[0,-.5],[.5,0],[0,.5],[-.5,0]],.21,.29,.93)
  // Shared by the river dragon and the angler. Local x=1 is the root.
  form('fang',[[0,1.15,.003,.003],[.14,.78,.28,.21],[.43,.25,.65,.51],[.72,0,.9,.73],[1,0,1,.86]],14,.84,2)
  Object.assign(S,{spline,form,lathe,sweep,foil,section,web,relief,crease})
})(globalThis.Riot.Sets)
