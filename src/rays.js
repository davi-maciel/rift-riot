// Orbital skies are evaluated along camera rays at the game's display density.
// The galaxy, clouds, night lights and gas belts each move at their own rate.
'use strict'
;((R)=>{
  // Camera at infinity, radii in Schwarzschild units. Build once per page,
  // including when the driver has to restore the GL resources after a loss.
  // Reference for the orbital equation and disk crossing angles, sections
  // 3.2–3.3 of https://ebruneton.github.io/black_hole_shader/paper.pdf
  let rays
  R.lightPaths=()=>{
    if(rays)return rays
    const width=960,height=512,data=new Uint8Array(2*width*height)
    const step=2*Math.PI/(height-1),critical=1.5*Math.sqrt(3)
    const acc=u=>u*(1.5*u-1)
    for(let i=0;i<width;i++){
      // Quadratic spacing puts the extra samples close to the shadow.
      const k=3*i/(width-1)-1,r=1+k*Math.abs(k)
      let u=0,v=1/(critical*Math.max(.001,r))
      for(let j=0;j<height;j++){
        // Two normalized bytes retain precision under bilinear filtering,
        // without an extension for float-texture filtering.
        const index=2*(j*width+i),word=Math.round(u*65535)
        data[index]=word>>8;data[index+1]=word&255
        if(u>=1||j>0&&u===0)continue
        // Fourth-order Runge–Kutta on inverse radius u and du/dφ.
        const a=acc(u),b=acc(u+step*v*.5),v2=v+step*a*.5
        const c=acc(u+step*v2*.5),v3=v+step*b*.5
        const d=acc(u+step*v3),v4=v+step*c
        u=Math.max(0,Math.min(1,u+step*(v+2*v2+2*v3+v4)/6))
        v+=step*(a+2*b+2*c+d)/6
      }
    }
    return rays={width,height,data}
  }
})(globalThis.Riot)
