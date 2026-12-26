import * as T from 'three';
const screenTex=null,clamp=T.MathUtils.clamp;export function software(canvas,camera){
 const ctx=canvas.getContext('2d',{alpha:false}),clip=new T.Matrix4(),vp=new T.Matrix4(),nm=new T.Matrix3(),frustum=new T.Frustum();
 let W,H,img,pixels,zbuf,cacheZ,cacheRGB,last='',ao,soft,SS;
 let careRendering=false;
 let vertices=new Float32Array(150000),depth=new Float32Array(18000);
 // Les très grands plans du sol et des murs peuvent traverser la caméra
 // pendant une inspection. Découper à la profondeur du plan proche avant
 // la division perspective, comme WebGL. Un triangle produit au plus un quad.
 function clipNear(v,a,b,c,out,near){
  let base=out;
  for(let i=0;i<3;i++){
   const j=i===0?a:i===1?b:c,k=i===0?b:i===1?c:a;
   const from=depth[j>>3],to=depth[k>>3];
   if(from>=near){for(let q=0;q<8;q++)v[out++]=v[j+q]}
   if((from>=near)===(to>=near))continue;
   const t=(near-from)/(to-from),u=(1-t)*Math.max(near,from)/near,w=t*Math.max(near,to)/near;
   v[out++]=u*v[j]+w*v[k];v[out++]=u*v[j+1]+w*v[k+1];v[out++]=1/near;
   for(let q=3;q<6;q++)v[out++]=(1-t)*v[j+q]+t*v[k+q];
   v[out++]=u*v[j+6]+w*v[k+6];v[out++]=u*v[j+7]+w*v[k+7];
  }
  return (out-base)/8;
 }
 function setSize(w,h){let ratio=Math.min(1.48,Math.sqrt(970000/(w*h)));W=canvas.width=2*Math.ceil(w*ratio/2);H=canvas.height=2*Math.ceil(h*ratio/2);SS=W/w;
 img=ctx.createImageData(W,H);pixels=new Uint32Array(img.data.buffer);zbuf=new Float32Array(W*H);cacheZ=new Float32Array(W*H);cacheRGB=new Uint32Array(W*H);ao=new Uint8Array(W*H);soft=new Uint8Array(W*H);last=''}
 function draw(o){
 if(!o.isMesh||!frustum.intersectsObject(o))return;
 let mat=o.material,geom=o.geometry,idx=geom.index?.array,attrs=geom.attributes,coords=attrs.position.array,norm=attrs.normal.array,uv=attrs.uv?.array,n=coords.length;
 const scratch=n/3*8,near=camera.near;
 if(scratch+32>vertices.length){vertices=new Float32Array(scratch+32);depth=new Float32Array(n/3)}
 if(n/3>depth.length)depth=new Float32Array(n/3);
 let v=vertices,M=clip.multiplyMatrices(vp,o.matrixWorld).elements,N=nm.getNormalMatrix(o.matrixWorld).elements;
 let base=mat.color.clone().convertLinearToSRGB(),R=base.r*255,G=base.g*255,B=base.b*255;
 const colors=geom.userData.rgb,winding=o.matrixWorld.determinant()<0?-1:1;
 let tex=mat.map,arr=null,tw=0,th=0;
 if(tex){let src=tex.image;tw=src.width;th=src.height;arr=tex.userData.bytes;
 if(!arr||mat===screenTex)arr=tex.userData.bytes=src.getContext('2d').getImageData(0,0,tw,th).data}
 for(let i=0,j=0,u=0;i<n;i+=3,j+=8,u+=2){
 let x=coords[i],y=coords[i+1],z=coords[i+2],d=M[3]*x+M[7]*y+M[11]*z+M[15],inv=1/Math.max(near,d);depth[i/3]=d;
 v[j]=(1+inv*(M[0]*x+M[4]*y+M[8]*z+M[12]))*.5*W;v[j+1]=(1-inv*(M[1]*x+M[5]*y+M[9]*z+M[13]))*.5*H;v[j+2]=inv;
 if(tex){v[j+6]=uv[u]*(tw-1)*inv;v[j+7]=(1-uv[u+1])*(th-1)*inv;continue}
 x=norm[i];y=norm[i+1];z=norm[i+2];let a=N[0]*x+N[3]*y+N[6]*z,b=N[1]*x+N[4]*y+N[7]*z,c=N[2]*x+N[5]*y+N[8]*z;let s=1/Math.sqrt(a*a+b*b+c*c);a*=s;b*=s;c*=s;
 let l=Math.max(0,-a*.565+b*.697+c*.439),f=Math.max(0,.84*a+.18*b-.51*c);
 let bright=.805+b*.088+l*.274+f*.092,glow=24*f**4,ff=careRendering?0:clamp((d-10)*.056,0,.7),bri=bright*(1-ff);
 if(colors){R=colors[i];G=colors[i+1];B=colors[i+2]}
 v[j+3]=Math.min(255,R*(bri-.053*(1-l))+glow+ff*222+l*12);
 v[j+4]=Math.min(255,G*bri+glow+ff*244+4);
 v[j+5]=Math.min(255,B*(bri+.079*(1-l))+glow+ff*255+7);
 }
 // Les matériaux posés progressivement partagent la plage de triangles WebGL.
 const start=geom.drawRange.start,limit=geom.drawRange.count;
 let count=Math.min(idx?idx.length:n/3,start+limit),extra=false;
 for(let h=start;h<count||extra;){
 let a,b,c;
 if(extra){a=scratch;b=a+16;c=a+24;extra=false}
 else{
  a=(idx?idx[h]:h)*8;b=(idx?idx[h+1]:h+1)*8;c=(idx?idx[h+2]:h+2)*8;h+=3;
  if(depth[a>>3]<near||depth[b>>3]<near||depth[c>>3]<near){
   const len=clipNear(v,a,b,c,scratch,near);
   if(len<3)continue;
   a=scratch;b=a+8;c=a+16;extra=len===4;
  }
 }
 let x0=v[a],y0=v[a+1],x1=v[b],y1=v[b+1],x2=v[c],y2=v[c+1];
 let ab=x1-x0,ac=x2-x0,bc=y1-y0,ca=y2-y0,A=ab*ca-bc*ac;
 if(Math.abs(A)<.001||mat.side!==T.DoubleSide&&A*winding>=-.001)continue;
 let xL=Math.max(0,Math.ceil(Math.min(x0,x1,x2))),xR=Math.min(W-1,Math.floor(Math.max(x0,x1,x2))),yT=Math.max(0,Math.ceil(Math.min(y0,y1,y2))),yB=Math.min(H-1,Math.floor(Math.max(y0,y1,y2)));
 if(yB<yT||xR<xL)continue;
 let dx1=ca/A,dx2=-bc/A,dy1=-ac/A,dy2=ab/A;
 for(let y=yT;y<=yB;y++){
 let u=(xL-x0)*dx1+(y-y0)*dy1,k=(xL-x0)*dx2+(y-y0)*dy2;
 for(let x=xL,p=y*W+xL;x<=xR;x++,p++,u+=dx1,k+=dx2){
 if(u<-.00001||k<-.00001||u+k>1.00001)continue;
 let w=1-u-k,Z=w*v[a+2]+u*v[b+2]+k*v[c+2];if(Z<=zbuf[p])continue;
 if(tex){let j=((Math.round((v[a+7]*w+v[b+7]*u+v[c+7]*k)/Z)*tw)+Math.round((v[a+6]*w+v[b+6]*u+v[c+6]*k)/Z))*4;
 if(mat.transparent){let mix=1-arr[j+3]*mat.opacity*.003;let rgb=pixels[p];pixels[p]=255<<24|((rgb&255)*mix)|((((rgb>>8)&255)*mix)<<8)|((((rgb>>16)&255)*(.16+.84*mix))<<16);continue}
 pixels[p]=255<<24|arr[j]|(arr[j+1]<<8)|(arr[j+2]<<16);
 }else pixels[p]=255<<24|(v[a+3]*w+v[b+3]*u+v[c+3]*k)|((v[a+4]*w+v[b+4]*u+v[c+4]*k)<<8)|((v[a+5]*w+v[b+5]*u+v[c+5]*k)<<16);
 zbuf[p]=Z;
 }}}
 }
 // Ambient occlusion about silhouettes, contacts and folds
 function occlude(x0,y0,x1,y1){
 let taps=[2,W*3,4*W+3,4*W-6,9,-10*W+4,7*W+11,15*W-10,-20*W+1,22*W+16,27*W-18,30];
 for(let y=y0;y<y1;y+=2)for(let x=x0,i=y*W+x0;x<x1;x+=2,i+=2){
 let z=zbuf[i],occ=0;
 for(let t=0;t<12;t++){let d=taps[t],j=zbuf[i+d]-z,k=zbuf[i-d]-z,lim=.002+.00095*t;
 if(j>.00012&&j<lim&&j+k>.00013)occ+=1-j/lim;if(k>.00012&&k<lim&&k+j>.00013)occ+=1-k/lim}
 ao[i]=Math.min(91,occ*7)
 }
 for(let y=y0;y<y1;y+=2)for(let x=x0,i=y*W+x0;x<x1;x+=2,i+=2)soft[i]=((ao[i-4]||0)+(ao[i-2]||0)+ao[i]+(ao[i+2]||0)+(ao[i+4]||0))/5;
 for(let y=y0;y<y1;y+=2)for(let x=x0,i=y*W+x0;x<x1;x+=2,i+=2){let occ=((soft[i-4*W]||0)+(soft[i-2*W]||0)+soft[i]+(soft[i+2*W]||0)+(soft[i+4*W]||0))*.000784;
 if(occ<.003)continue;
 for(let j=0;j<4;j++){let p=i+(j&1)+(j>1?W:0),rgb=pixels[p];pixels[p]=255<<24|((rgb&255)*(1-occ))|((((rgb>>8)&255)*(1-occ*.96))<<8)|((((rgb>>16)&255)*(1-occ*.8))<<16)}
 }}
 function render(scene,cam){
 scene.updateMatrixWorld();vp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);frustum.setFromProjectionMatrix(vp);
 careRendering=!!scene.userData.care;
 if(careRendering){
   const shade=[];
   pixels.fill(0xff463716);zbuf.fill(0);
   scene.traverseVisible(o=>o.isMesh&&o.material.transparent?shade.push(o):draw(o));shade.forEach(draw);
   occlude(0,0,W-1,H-1);ctx.putImageData(img,0,0);last='';return
 }
 }
 return {setSize,render}
}