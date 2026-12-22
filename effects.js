"use strict";
/*
 * L'atelier du temps — moteur v3.
 * Each region was traced against the bundled reproduction. All masks and
 * sprite coordinates below refer to the inspection dimensions, never the viewport.
 * Outside the regions, the original pixels are untouched.
 */
window.PaintEffects=(()=>{
  const TAU=Math.PI*2, clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n)),
    smooth=(a,b,x)=>{const u=clamp((x-a)/(b-a));return u*u*(3-2*u)},
    canvas=(w,h)=>Object.assign(document.createElement("canvas"),{width:w,height:h});
  const specs={
    water:{file:"rhone.jpg",w:1161,h:900,
      a:[[[0,532],[93,480],[235,441],[352,424],[552,427],[623,416],[790,426],[990,437],[1160,438],[1160,697],[1015,686],[898,666],[799,631],[717,640],[646,654],[595,650],[515,676],[445,706],[365,732],[288,769],[191,806],[77,839],[0,834]]],
      excludes:[[[434,604],[510,612],[563,620],[577,465],[596,467],[604,614],[684,619],[694,475],[714,473],[718,619],[797,627],[799,651],[696,664],[597,674],[493,691],[442,653]]],
      stars:[[60,165,21],[149,46,8],[300,150,29],[428,21,15],[444,105,30],[551,124,23],[639,150,29],[720,205,27],[786,113,24],[795,185,31],[913,117,11],[1061,178,24],[1127,207,18],[476,309,13],[770,304,16],[1001,270,19]],
      lamps:[[101,403,10],[198,395,18],[306,389,20],[435,391,16],[525,391,15],[641,399,11],[665,400,9],[735,408,11],[765,409,12],[796,410,12],[1030,416,10],[1081,413,12],[1124,416,14]],
    },
    wind:{file:"auvers.jpg",w:1200,h:576,
      a:[
        [[27,247],[106,229],[213,222],[330,218],[443,226],[580,242],[631,260],[607,303],[560,343],[516,385],[459,418],[374,450],[283,450],[225,412],[168,363],[106,326],[46,299]],
        [[680,273],[765,249],[851,227],[925,244],[1052,218],[1197,239],[1197,415],[1135,433],[1080,463],[990,485],[935,515],[848,528],[763,571],[683,565],[693,499],[719,466],[751,431],[772,368],[751,335]],
      ],
      b:[[[254,171],[270,151],[294,138],[322,142],[345,155],[366,181],[369,208],[339,217],[294,209],[270,195]],[[629,151],[643,123],[667,106],[693,103],[707,86],[750,97],[779,125],[823,153],[822,201],[781,217],[746,244],[710,236],[659,215],[627,191]],[[36,90],[71,54],[152,10],[207,24],[245,70],[195,107],[121,120]]],
      // x/y/width/height in the source-analysis view; independent wing pivots.
      birds:[
        // Foreground crows, manually enclosed around their painted brushstrokes.
        {box:[320,273,110,35],poly:[[326,285],[339,278],[356,278],[370,289],[382,290],[394,283],[406,282],[426,300],[411,301],[390,297],[375,306],[358,299],[345,291],[328,295]]},
        {box:[525,250,81,35],poly:[[530,271],[544,266],[553,262],[566,264],[574,269],[580,260],[592,254],[600,257],[603,266],[590,270],[578,279],[565,278],[551,275],[537,280]]},
        {box:[786,272,91,40],poly:[[791,280],[807,276],[820,282],[835,294],[845,288],[858,282],[869,284],[874,293],[860,299],[847,300],[838,309],[826,306],[813,298],[800,288]]},
        {box:[864,244,64,28],poly:[[867,251],[882,245],[895,251],[906,248],[924,250],[920,259],[904,268],[892,261],[879,263],[865,258]]},
        {box:[449,226,61,36],poly:[[452,246],[465,237],[476,235],[487,230],[498,230],[506,235],[500,242],[489,245],[479,255],[467,258],[459,254]]},
        {box:[299,156,65,41],poly:[[302,179],[317,174],[331,176],[338,164],[350,158],[361,158],[356,168],[345,171],[340,185],[327,194],[313,185],[303,188]]},
        {box:[497,189,56,31],poly:[[499,202],[512,193],[525,195],[536,205],[549,206],[551,213],[538,219],[526,209],[515,204],[504,209]]},
        {box:[766,179,50,29],poly:[[770,184],[784,188],[793,195],[803,183],[813,182],[814,192],[805,203],[794,205],[781,203],[768,194]]},
        {box:[779,160,49,21],poly:[[780,171],[790,164],[804,162],[819,166],[826,169],[819,176],[807,173],[797,170],[786,178]]},
        {box:[840,146,59,25],poly:[[843,156],[861,151],[876,153],[884,159],[898,160],[898,169],[883,168],[872,160],[861,163],[848,163]]},
        {box:[877,173,42,29],poly:[[880,190],[890,185],[899,189],[909,175],[916,175],[915,190],[907,200],[895,197],[881,195]]},
        {box:[942,150,52,29],poly:[[946,168],[956,161],[968,153],[980,158],[991,164],[991,173],[978,170],[969,163],[958,171],[949,175]]},
        {box:[978,159,47,29],poly:[[980,174],[990,169],[999,162],[1011,173],[1023,176],[1023,186],[1011,184],[999,174],[990,183]]},
        {box:[922,201,49,28],poly:[[924,207],[939,204],[949,212],[962,204],[970,209],[961,224],[949,226],[939,216],[926,216]]},
        {box:[849,211,61,29],poly:[[852,220],[864,217],[877,218],[889,211],[903,218],[908,225],[898,231],[886,223],[875,231],[861,235],[850,231]]}
      ]
    },
    garden:{file:"irises.jpg",w:1178,h:900,
      // Separate crowns and stems; the feathered bases anchor each stem in its soil.
      a:[
        [[169,192],[231,194],[265,224],[264,281],[244,325],[230,386],[231,483],[250,559],[226,554],[208,476],[203,370],[165,326],[152,275]],
        [[244,331],[285,308],[328,311],[365,347],[363,394],[334,425],[327,511],[302,524],[304,425],[259,397]],
        [[533,241],[607,239],[660,251],[706,301],[691,338],[629,357],[604,399],[597,504],[572,505],[576,399],[538,354]],
        [[689,69],[755,24],[829,28],[862,75],[847,134],[824,169],[790,196],[800,270],[831,380],[801,380],[771,278],[760,205],[698,170]],
        [[955,58],[992,18],[1091,20],[1122,46],[1152,117],[1152,166],[1114,198],[1055,197],[1040,253],[1034,321],[1008,324],[1016,226],[962,178],[949,117]],
        [[42,295],[98,272],[139,291],[159,342],[138,392],[108,431],[117,523],[89,517],[80,426],[32,391],[29,339]],
        [[437,575],[480,554],[539,585],[576,615],[622,639],[636,696],[611,736],[597,777],[577,773],[575,729],[522,696],[473,678],[441,646]],
        [[834,600],[873,582],[917,599],[965,589],[1002,620],[1013,677],[993,739],[952,759],[908,735],[865,718],[833,679]],
        [[991,737],[1052,712],[1116,737],[1156,778],[1156,859],[1101,876],[1031,868],[989,822]],
      ],
      b:[
        [[18,418],[59,463],[120,575],[182,659],[247,714],[222,750],[177,722],[101,666],[51,605]],
        [[336,493],[392,556],[457,626],[512,724],[527,791],[487,765],[430,696],[363,641],[310,567]],
        [[440,394],[506,421],[567,495],[624,586],[607,617],[553,550],[508,496],[456,467]],
        [[701,490],[747,513],[801,573],[818,652],[792,658],[751,583],[717,557]],
        [[896,380],[953,403],[1007,470],[1040,565],[1021,600],[991,540],[963,481],[919,443]]
      ]
    },
    brush:{file:"paris.jpg",w:723,h:900,eyes:[
      {poly:[[228,350],[244,343],[261,344],[277,352],[278,359],[265,367],[245,369],[231,363]],box:[224,339,58,33],lid:[229,329,46,12],line:[[231,357],[246,361],[262,359],[276,355]]},
      {poly:[[349,353],[365,347],[386,348],[401,353],[409,362],[395,371],[373,375],[352,367]],box:[345,344,68,35],lid:[351,334,57,12],line:[[351,362],[369,365],[389,366],[405,360]]}
    ]},
    lamplight:{file:"nuenen.jpg",w:1200,h:848,flame:[531,184,22,38],lights:[[543,193,78],[413,389,104],[691,343,112],[957,352,112],[554,617,185],[274,349,75]]}
  };
  function level(scene,key){const v=scene.layers?.[key];return v===false?0:typeof v==="number"?clamp(v,0,2):1}
  function path(ctx,poly,sx=1,sy=sx){ctx.beginPath();poly.forEach(([x,y],i)=>i?ctx.lineTo(x*sx,y*sy):ctx.moveTo(x*sx,y*sy));ctx.closePath()}
  function regionMask(w,h,sp,polys,excludes=[],feather=8){
    const c=canvas(w,h),g=c.getContext("2d");const sx=w/sp.w,sy=h/sp.h;
    g.fillStyle="#fff";g.filter="blur("+Math.max(1,feather*sx)+"px)";
    for(const p of polys||[]){path(g,p,sx,sy);g.fill()}
    g.globalCompositeOperation="destination-out";
    for(const p of excludes){path(g,p,sx,sy);g.fill()}
    return c;
  }
  function combinedMask(w,h,sp,masks){
    const c=canvas(w,h),g=c.getContext("2d");g.fillStyle="#000";g.fillRect(0,0,w,h);
    ["#f00","#0f0"].forEach((col,i)=>{
      if(!masks[i])return;
      const l=canvas(w,h),lg=l.getContext("2d");lg.fillStyle=col;lg.fillRect(0,0,w,h);lg.globalCompositeOperation="destination-in";lg.drawImage(masks[i],0,0);
      g.globalCompositeOperation="lighter";g.drawImage(l,0,0)
    });return c
  }
  // All deforming textures use continuous, two-dimensional displacement, bounded
  // by masks. No horizontal full-image bands or post-process over the whole scene.
  const VS=`attribute vec2 a; varying vec2 uv;
    void main(){gl_Position=vec4(a,0.,1.);uv=vec2((a.x+1.)*.5,(1.-a.y)*.5);}`;
  const FS=`#ifdef GL_FRAGMENT_PRECISION_HIGH
    precision highp float;
    #else
    precision mediump float;
    #endif
    uniform sampler2D art;uniform sampler2D mask;
    uniform vec2 size;uniform vec2 pointer;uniform float time;uniform float amount;
    uniform vec2 layers;uniform int mode;varying vec2 uv;
    void main(){
      vec2 m=texture2D(mask,uv).rg; vec2 p=uv; float t=time; float light=1.;
      if(mode==1){
        // Perspective-compressed capillary waves; sample the painted yellow and blue strokes.
        float depth=smoothstep(.43,.88,uv.y);
        float k=uv.y*mix(155.,103.,depth);
        float wave=sin(k+t*2.15+sin(uv.x*17.+t*.42)*1.1);
        float wave2=sin(uv.y*244.-uv.x*32.+t*2.55);
        float glint=sin(uv.y*308.+uv.x*52.-t*3.1);
        float nearMouse=exp(-length((uv-pointer)*vec2(1.0,1.3))*15.);
        float d=m.x*layers.x*amount*(.54+.46*depth);
        p.x+=d*(.0044*wave+.0016*wave2+.003*nearMouse*sin(uv.y*208.-t*3.));
        p.y+=d*(.0013*sin(uv.x*34.+uv.y*153.+t*1.6)+.00042*wave2);
        light+=d*(.155*wave+.105*wave2+.045*glint);
      }else if(mode==2){
        float wind=sin(uv.x*27.-t*1.38+uv.y*6.)*.66+sin(uv.x*56.+uv.y*22.-t*2.15)*.24;
        float growing=smoothstep(.38,1.,uv.y);
        float touch=exp(-length((uv-pointer)*vec2(1.,1.4))*14.);
        float w=m.x*amount*layers.x*(1.+.85*touch);
        p.x+=w*(.0029+.0068*growing)*wind;
        p.y+=w*.0019*sin(uv.x*32.+uv.y*29.-t*1.6);
        light+=w*.071*sin(uv.x*23.+uv.y*4.-t*1.4);
        float c=m.y*amount*layers.y;
        p+=c*vec2(.014*sin(t*.17+uv.y*2.),.006*sin(t*.23+uv.x*4.));
      }else if(mode==3){
        float gust=sin(t*1.25+uv.x*13.+uv.y*6.)*.68+sin(t*.72+uv.x*26.)*.32;
        float touch=exp(-length((uv-pointer)*vec2(1.,1.4))*13.);
        float c=amount*m.x*layers.x*(1.+.6*touch);
        float l=amount*m.y*layers.y*(1.+.7*touch);
        p.x+=.0078*c*gust+.0055*l*sin(t*1.35+uv.x*17.);
        p.y+=.0018*c*sin(t*1.25+uv.x*13.)+.002*l*cos(t*1.3+uv.y*13.);
      }
      vec3 color=texture2D(art,clamp(p,vec2(.001),vec2(.999))).rgb;
      if(mode==1){float yellow=smoothstep(.03,.25,color.r-color.b);color*=1.+(light-1.)*(.22+.78*yellow);color+=vec3(.11,.065,.016)*max(0.,light-1.)*yellow;}
      else color*=light;
      gl_FragColor=vec4(color,1.);
    }`;
  class Shader{
    constructor(w,h,source,mask,mode){
      this.c=canvas(w,h);const gl=this.c.getContext("webgl",{alpha:false,antialias:false,preserveDrawingBuffer:true,premultipliedAlpha:false});
      if(!gl)throw Error("WebGL absent");this.gl=gl;
      const shader=(type,s)=>{let a=gl.createShader(type);gl.shaderSource(a,s);gl.compileShader(a);if(!gl.getShaderParameter(a,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(a));return a};
      const ps=gl.createProgram();gl.attachShader(ps,shader(gl.VERTEX_SHADER,VS));gl.attachShader(ps,shader(gl.FRAGMENT_SHADER,FS));gl.linkProgram(ps);if(!gl.getProgramParameter(ps,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(ps));gl.useProgram(ps);this.ps=ps;
      let buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);const a=gl.getAttribLocation(ps,"a");gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
      const tex=(src,i,key)=>{gl.activeTexture(gl.TEXTURE0+i);const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);gl.uniform1i(gl.getUniformLocation(ps,key),i)};
      tex(source,0,"art");tex(mask,1,"mask");gl.uniform2f(gl.getUniformLocation(ps,"size"),w,h);gl.uniform1i(gl.getUniformLocation(ps,"mode"),mode);
      this.u=Object.fromEntries(["time","pointer","amount","layers"].map(k=>[k,gl.getUniformLocation(ps,k)]));gl.viewport(0,0,w,h);
    }
    draw(t,amount,layers,pointer){
      const g=this.gl;if(g.isContextLost())return null;
      g.uniform1f(this.u.time,t%300);g.uniform1f(this.u.amount,amount);g.uniform2f(this.u.layers,...layers);g.uniform2f(this.u.pointer,...pointer);g.drawArrays(g.TRIANGLE_STRIP,0,4);return this.c;
    }
  }
  function maskedPatch(source, sx,sy,sw,sh,polys,feather=2){
    const p=canvas(Math.ceil(sw),Math.ceil(sh)),g=p.getContext("2d");
    g.drawImage(source,sx,sy,sw,sh,0,0,p.width,p.height);
    const m=canvas(p.width,p.height),mg=m.getContext("2d");
    mg.fillStyle="#fff";mg.filter="blur("+feather+"px)";
    for(const poly of polys){path(mg,poly,1,1);mg.fill()}
    g.globalCompositeOperation="destination-in";g.drawImage(m,0,0);return p
  }
  // The crow sprites contain pixels from the actual painted birds. A local
  // colour-segmented matte removes their sky; a soft clone patch fills the gap.
  function birds(source,sp){
    const clean=canvas(source.width,source.height),g=clean.getContext("2d");g.drawImage(source,0,0);
    const correction=canvas(source.width,source.height),cg=correction.getContext("2d");
    const sx=source.width/sp.w,sy=source.height/sp.h,sgSource=source.getContext("2d");
    const list=[];
    for(const [i,spec] of sp.birds.entries()){
      const [x,y,w,h]=spec.box,bx=Math.round(x*sx),by=Math.round(y*sy),bw=Math.round(w*sx),bh=Math.round(h*sy);
      const sprite=canvas(bw,bh),sg=sprite.getContext("2d",{willReadFrequently:true});sg.drawImage(source,bx,by,bw,bh,0,0,bw,bh);
      const outline=canvas(bw,bh),og=outline.getContext("2d",{willReadFrequently:true});
      og.fillStyle="#fff";og.filter="blur(1px)";path(og,spec.poly.map(([a,b])=>[(a-x)*sx,(b-y)*sy]));og.fill();
      const bounds=og.getImageData(0,0,bw,bh).data;
      const d=sg.getImageData(0,0,bw,bh),a=d.data,original=new Uint8ClampedArray(a);
      let count=0;
      for(let j=0;j<a.length;j+=4){
        const lum=.22*a[j]+.61*a[j+1]+.17*a[j+2];
        // Saturated blue-black birds separate from the yellow/orange wheat.
        const warmth=a[j]-a[j+2],field=y>230;
        const gate=smooth(field?85:73,24,lum)*bounds[j+3]/255*(field?smooth(48,10,warmth):1);
        a[j+3]=Math.round(255*gate);if(gate>.6)count++
      }
      if(count<bw*bh*.025)continue;sg.putImageData(d,0,0);
      // Preserve the texture by clone-filling the actual silhouette, not the box.
      const erase=canvas(bw,bh),eg=erase.getContext("2d"),ed=eg.createImageData(bw,bh),matte=ed.data;
      const radius=Math.max(2,Math.round(2.4*sx));
      for(let py=0;py<bh;py++)for(let px=0;px<bw;px++){
        let best=0;
        for(let dy=-radius-1;dy<=radius+1;dy++)for(let dx=-radius-1;dx<=radius+1;dx++){
          const xx=px+dx,yy=py+dy;if(xx<0||yy<0||xx>=bw||yy>=bh)continue;
          const val=a[4*(yy*bw+xx)+3];
          best=Math.max(best,clamp((val-12)/33)*clamp((radius+1.6-Math.hypot(dx,dy))/1.8))
        }
        const k=4*(py*bw+px);matte[k]=matte[k+1]=matte[k+2]=255;matte[k+3]=best*255
      }
      eg.putImageData(ed,0,0);
      let bestScore=Infinity,bestShift=[0,-32*sy];
      // A regular neighbourhood search is less prone to repeat an adjacent bird.
      for(const dy of [-52,-36,-23,-10,10,23,36,52])for(const dx of [-75,-48,-26,0,26,48,75]){
        const ox=Math.round(bx+dx*sx),oy=Math.round(by+dy*sy);
        if(ox<0||oy<0||ox+bw>source.width||oy+bh>source.height)continue;
        if(y<225&&oy+bh>source.height*.42)continue;
        if(y>245&&oy<source.height*.405)continue;
        const sample=sgSource.getImageData(ox,oy,bw,bh).data;
        let score=0,n=0;
        for(let k=0;k<sample.length;k+=20){
          const alpha=matte[k+3]/255;
          if(alpha<.22){
            const r=sample[k]-original[k],b=sample[k+1]-original[k+1],c=sample[k+2]-original[k+2];
            score+=Math.abs(r)+Math.abs(b)+Math.abs(c);n++
          }else if(sample[k]+sample[k+1]+sample[k+2]<135){score+=120;n++}
        }
        score=score/Math.max(1,n)+Math.hypot(dx,dy)*.06;
        if(score<bestScore){bestScore=score;bestShift=[ox-bx,oy-by]}
      }
      const patch=canvas(bw,bh),pg=patch.getContext("2d");
      pg.drawImage(source,bx+bestShift[0],Math.max(0,by+bestShift[1]),bw,bh,0,0,bw,bh);
      pg.globalCompositeOperation="destination-in";pg.drawImage(erase,0,0);
      g.drawImage(patch,bx,by);cg.drawImage(patch,bx,by);
      list.push({sprite,x,y,w,h,i})
    }
    return {clean,correction,list}
  }
  function eyePatch(source,sp,eye){
    const sx=source.width/sp.w,sy=source.height/sp.h,[x,y,w,h]=eye.box;
    const p=canvas(Math.ceil(w*sx),Math.ceil(h*sy)),g=p.getContext("2d");
    const mask=regionMask(p.width,p.height,{w,h},[eye.poly.map(([a,b])=>[a-x,b-y])],[],1.6);
    return {eye,mask,patch:p,ctx:g,x,y,w,h,sx,sy}
  }
  function drawBlink(c,source,ep,blink){
    if(blink<.012)return;
    const {eye,patch:p,ctx:g,x,y,w,h,sx,sy,mask}=ep, [lx,ly,lw,lh]=eye.lid;
    const hh=p.height,ww=p.width,close=clamp(blink);
    g.globalCompositeOperation="source-over";g.clearRect(0,0,ww,hh);
    // Keep the eye itself fixed. The upper lid closes with its curved margin.
    const left=ww*.06,right=ww*.94,baseline=hh*(.25+.63*close);
    g.save();g.beginPath();g.moveTo(0,0);g.lineTo(ww,0);g.lineTo(ww,baseline-hh*.17);
    g.quadraticCurveTo(ww*.52,baseline+hh*.09,0,baseline-hh*.17);g.closePath();g.clip();
    g.drawImage(source,lx*sx,ly*sy,lw*sx,lh*sy,0,0,ww,hh);
    g.restore();
    // Slight crease, visible only during closure; no eyelid texture rectangle.
    if(close>.46){
      g.strokeStyle="rgba(89,65,40,"+((close-.46)*.84)+")";g.lineWidth=Math.max(.8,.95*sx);g.lineCap="round";
      g.beginPath();g.moveTo(left,baseline-hh*.15);g.quadraticCurveTo(ww*.52,baseline+hh*.045,right,baseline-hh*.15);g.stroke();
    }
    g.globalCompositeOperation="destination-in";g.drawImage(mask,0,0);g.globalCompositeOperation="source-over";
    c.globalAlpha*=clamp(close*6);c.drawImage(p,x,y,w,h);
  }
  const caches=new WeakMap();
  function prep(im,sp,mode){
    let per=caches.get(im);if(!per)caches.set(im,per=new Map());
    if(per.has(mode))return per.get(mode);
    const max=1600,ratio=Math.min(1,max/Math.max(im.width,im.height)),w=Math.round(im.width*ratio),h=Math.round(im.height*ratio);
    const source=canvas(w,h);source.getContext("2d",{willReadFrequently:true}).drawImage(im,0,0,w,h);
    const a=sp.a?regionMask(w,h,sp,sp.a,sp.excludes||[],mode==="water"?7:10):null;
    const b=sp.b?regionMask(w,h,sp,sp.b,[],9):null;
    const bird=mode==="wind"?birds(source,sp):null;
    const entry={source,a,b,bird,sp,mode,w,h,cacheTime:-1,holding:null,shader:null,cleanShader:null};
    if(a){const mask=combinedMask(w,h,sp,[a,b]);try{
      entry.shader=new Shader(w,h,source,mask,{water:1,wind:2,garden:3}[mode]);
      if(bird)entry.cleanShader=new Shader(w,h,bird.clean,mask,2);
    }catch(e){entry.shader=entry.cleanShader=null;console.warn("Mode 2D local",e.message)}}
    if(sp.eyes)entry.eyes=sp.eyes.map(e=>eyePatch(source,sp,e));
    if(mode==="lamplight"){
      const [x,y,fw,fh]=sp.flame, sx=w/sp.w,sy=h/sp.h;
      entry.flame=maskedPatch(source,x*sx,y*sy,fw*sx,fh*sy,[
        [[(8)*sx,2*sy],[11*sx,0],[15*sx,16*sy],[19*sx,26*sy],[14*sx,33*sy],[7*sx,35*sy],[3*sx,27*sy],[8*sx,18*sy]]
      ],Math.max(1,sx));
      entry.flameBackground=canvas(entry.flame.width,entry.flame.height);const fg=entry.flameBackground.getContext("2d");
      fg.drawImage(source,(x-23)*sx,y*sy,fw*sx,fh*sy,0,0,entry.flame.width,entry.flame.height);
      fg.globalCompositeOperation="destination-in";fg.drawImage(entry.flame,0,0);
    }
    if(a){
      entry.clip=canvas(w,h);const cg=entry.clip.getContext("2d");cg.drawImage(a,0,0);if(b)cg.drawImage(b,0,0);
      entry.composite=canvas(w,h);entry.compositeCtx=entry.composite.getContext("2d");
    }
    per.set(mode,entry);return entry
  }
  // Software path: precomputed flow phases, continuous bilinear sampling.
  // This is the same local water, cloud and plant motion even without WebGL.
  function makeCPU(e,source){
    const scale=Math.min(1,1100/Math.max(e.w,e.h)),w=Math.round(e.w*scale),h=Math.round(e.h*scale);
    const c=canvas(w,h),g=c.getContext("2d",{willReadFrequently:true});g.drawImage(source,0,0,w,h);
    const input=g.getImageData(0,0,w,h),output=g.createImageData(w,h);output.data.set(input.data);
    const readMask=mask=>{if(!mask)return new Uint8ClampedArray(w*h*4);const q=canvas(w,h),qg=q.getContext("2d",{willReadFrequently:true});qg.drawImage(mask,0,0,w,h);return qg.getImageData(0,0,w,h).data};
    const m=readMask(e.a),n=readMask(e.b);
    let count=0;for(let i=0;i<w*h;i++)if(m[4*i+3]>4||n[4*i+3]>4)count++;
    const data=new Float32Array(count*14);let at=0;
    for(let i=0;i<w*h;i++){const a=m[i*4+3]/255,b=n[i*4+3]/255;if(m[4*i+3]<=4&&n[4*i+3]<=4)continue;const x=i%w,y=Math.floor(i/w),u=x/w,v=y/h;
      let p,q,r,z,depth;
      if(e.mode==="water"){depth=smooth(.43,.88,v);p=v*(155-52*depth)+Math.sin(u*17)*1.1;q=v*244-u*32;r=u*34+v*153;z=v*308+u*52;}
      else if(e.mode==="wind"){depth=smooth(.38,1,v);p=u*27+v*6;q=u*56+v*22;r=u*32+v*29;z=u*23+v*4;}
      else{depth=1;p=u*13+v*6;q=u*26;r=u*17;z=v*13;}
      data.set([i,x,y,a,b,depth,Math.sin(p),Math.cos(p),Math.sin(q),Math.cos(q),Math.sin(r),Math.cos(r),Math.sin(z),Math.cos(z)],at);at+=14;
    }
    return {c,g,input,output,data,w,h,source}
  }
  function fallback(e,t,s,levels,source,pointer){
    let cpu=e.cpu;if(!cpu||cpu.source!==source)e.cpu=cpu=makeCPU(e,source);
    const {w,h,input,output,data,g,c}=cpu,src=input.data,dst=output.data;
    const mode=e.mode;
    const freq=mode==="water"?[2.15,2.55,1.6,-3.1]:mode==="wind"?[-1.38,-2.15,-1.6,-1.4]:[1.25,.72,1.35,1.3];
    const cs=freq.map(f=>Math.cos(t*f)),ss=freq.map(f=>Math.sin(t*f));
    const aScale=s*levels[0],bScale=s*levels[1],cloudX=Math.sin(t*.17)*.014*w,cloudY=Math.cos(t*.23)*.006*h;
    for(let k=0;k<data.length;k+=14){
      const i=data[k]|0,x=data[k+1],y=data[k+2],a=data[k+3]*aScale,b=data[k+4]*bScale,d=data[k+5];
      const p=data[k+6]*cs[0]+data[k+7]*ss[0],q=data[k+8]*cs[1]+data[k+9]*ss[1],r=data[k+10]*cs[2]+data[k+11]*ss[2],z=data[k+12]*cs[3]+data[k+13]*ss[3];
      let dx=0,dy=0,light=0;
      if(mode==="water"){
        const depth=.54+.46*d;dx=w*a*depth*(.0044*p+.0016*q);dy=h*a*depth*(.0013*r+.00042*q);light=a*depth*(.155*p+.105*q+.045*z);
        const mx=x/w-pointer[0],my=y/h-pointer[1];if(mx*mx+my*my<.025)dx+=w*a*.003*z*(1-(mx*mx+my*my)/.025);
      }else if(mode==="wind"){
        const dist=(x/w-pointer[0])**2+(y/h-pointer[1])**2,wind=1+.8*Math.max(0,1-dist/.015);
        dx=w*a*wind*(.0029+.0068*d)*(.66*p+.24*q)+b*cloudX;dy=h*a*wind*.0019*r+b*cloudY;light=a*.071*z;
      }else{const dist=(x/w-pointer[0])**2+(y/h-pointer[1])**2,wind=1+.6*Math.max(0,1-dist/.015);dx=w*wind*(.0078*a*(.68*p+.32*q)+.0055*b*r);dy=h*wind*(.0018*a*r+.002*b*z);}
      const xx=Math.max(0,Math.min(w-1.001,x+dx)),yy=Math.max(0,Math.min(h-1.001,y+dy)),ix=xx|0,iy=yy|0,fx=xx-ix,fy=yy-iy,at=(iy*w+ix)*4,off=i*4;
      const wa=(1-fx)*(1-fy),wb=fx*(1-fy),wc=(1-fx)*fy,wd=fx*fy;let gain=1+light;
      if(mode==="water")gain=1+light*(.25+.75*smooth(8,64,src[off]-src[off+2]));
      for(let ch=0;ch<3;ch++)dst[off+ch]=gain*(src[at+ch]*wa+src[at+4+ch]*wb+src[at+w*4+ch]*wc+src[at+w*4+4+ch]*wd);
    }
    g.putImageData(output,0,0);return c
  }
  function glow(c,x,y,r,color,strength){
    if(strength<=0)return;const gr=c.createRadialGradient(x,y,0,x,y,r);
    gr.addColorStop(0,`rgba(${color},${clamp(strength)})`);gr.addColorStop(.24,`rgba(${color},${clamp(strength*.49)})`);gr.addColorStop(1,`rgba(${color},0)`);
    c.fillStyle=gr;c.fillRect(x-r,y-r,r*2,r*2)
  }
  function birdFlight(c,e,t,s,level,pointer){
    if(!level||!e.bird)return;
    for(const b of e.bird.list){
      const f=b.i*2.713,large=smooth(25,90,b.w),gain=Math.min(1.6,s*level);
      const glide=.28+.72*smooth(-.28,.6,Math.sin(t*.52+f));
      const travel=gain*((12+large*38)*Math.sin(t*.25+f*.08)+7*Math.sin(t*.43+f));
      const lift=gain*((6+large*15)*Math.cos(t*.32+f*.13)+3*Math.sin(t*.81+f));
      const flap=Math.sin(t*TAU*(.82+(b.i%5)*.11)+f);
      const sprite=b.sprite,pivot=b.w*.51,n=Math.max(6,Math.round(b.w/5));
      c.save();c.translate(b.x+pivot+travel,b.y+b.h*.55+lift);
      c.rotate(.095*Math.cos(t*.7+f)*gain);
      // Each narrow textured section bends progressively away from the torso;
      // wing tips travel more than roots and remain joined to the original body.
      for(let k=0;k<n;k++){
        const s0=k*sprite.width/n,s1=(k+1)*sprite.width/n,
          q=(k+.5)/n,dist=Math.abs(q-.51)*2,tip=Math.pow(dist,1.38);
        const dy=tip*b.w*.19*flap*glide*gain;
        const shrink=1-.18*tip*Math.abs(flap)*gain;
        const dx=(q-.51)*b.w*(1-.055*glide*Math.abs(flap)*gain);
        const sliceW=b.w/n+.45;
        c.drawImage(sprite,s0,0,Math.min(sprite.width-s0,s1-s0+.35),sprite.height,
          dx-sliceW/2,-b.h*.55+dy,sliceW,b.h*shrink);
      }
      c.restore()
    }
  }
  function render(c,im,sc,t,p,s,pointer=[.5,.5]){
    const mode=sc.effect,sp=specs[mode];if(!sp||!s||!sc.image.endsWith("/"+sp.file)){c.drawImage(im,p.x,p.y,p.w,p.h);return}
    const e=prep(im,sp,mode),{w,h,x,y}=p;
    const old=c.globalAlpha;
    let base=im;
    if(e.a){
      const levels=mode==="water"?[level(sc,"ripples"),0]:mode==="wind"?[level(sc,"wheat"),level(sc,"clouds")]:[level(sc,"flowers"),level(sc,"leaves")];
      const flying=mode==="wind"&&level(sc,"birds")>0;
      const sh=flying?e.cleanShader:e.shader;
      const src=flying?e.bird.clean:e.source;
      const frame=(levels[0]||levels[1])?sh?.draw(t,s,levels,pointer):src;
      base=frame||fallback(e,t,s,levels,src,pointer);
      {
        const g=e.compositeCtx;g.globalCompositeOperation="source-over";g.clearRect(0,0,e.w,e.h);g.drawImage(base,0,0,e.w,e.h);
        g.globalCompositeOperation="destination-in";g.drawImage(e.clip,0,0);
        c.drawImage(im,x,y,w,h);if(flying)c.drawImage(e.bird.correction,x,y,w,h);base=e.composite;
      }
    }
    c.drawImage(base,x,y,w,h);
    c.save();c.translate(x,y);c.scale(w/sp.w,h/sp.h);
    if(mode==="water"){
      c.save();c.globalCompositeOperation="screen";
      sp.stars.forEach(([a,b,r],i)=>{const f=.54+.35*Math.sin(t*(.66+i%3*.15)+i*2.63)+.11*Math.sin(t*2.6+i);glow(c,a,b,r,"247,224,145",s*level(sc,"stars")*.24*f);glow(c,a,b,r*.29,"255,244,188",s*level(sc,"stars")*.38*f)});
      sp.lamps.forEach(([a,b,r],i)=>{const f=.68+.22*Math.sin(t*1.7+i*2.1)+.1*Math.sin(t*5.2+i);glow(c,a,b,r,"255,204,93",s*level(sc,"lights")*.26*f);glow(c,a,b,r*.25,"255,231,141",s*level(sc,"lights")*.31*f)});
      c.restore()
    }
    if(mode==="wind")birdFlight(c,e,t,s,level(sc,"birds"),pointer);
    if(mode==="lamplight"){
      const flame=level(sc,"flame"),illum=level(sc,"lighting");
      const flick=.60+.24*Math.sin(t*3.1)+.10*Math.sin(t*7.7+1)+.06*Math.sin(t*11.7);
      if(flame){
        const [fx,fy,fw,fh]=sp.flame;
        // The small flame pivots at the wick. The lamp and its metal frame stay put.
        c.drawImage(e.flameBackground,fx,fy,fw,fh);
        c.save();c.translate(fx+fw*.54,fy+fh*.84);c.rotate(.17*s*flame*Math.sin(t*4.2)+.045*Math.sin(t*7.8));c.scale(1+s*flame*.13*Math.sin(t*5.3),1+s*flame*.28*Math.sin(t*4.4+.3));c.globalAlpha=old;c.drawImage(e.flame,-fw*.54,-fh*.84,fw,fh);c.restore();
        c.save();c.globalCompositeOperation="screen";glow(c,fx+fw/2,fy+fh*.43,18,"255,177,70",s*flame*(.12+.32*flick));c.restore()
      }
      c.save();c.globalCompositeOperation="screen";sp.lights.forEach(([a,b,r],i)=>glow(c,a,b,r,"224,163,76",s*illum*(i===0?.19:.115)*flick));c.restore()
    }
    if(mode==="brush"&&level(sc,"blink")){
      // Deliberately asymmetric intervals and a brief, quick close/open cycle.
      const cycle=t%17.9,phase=[1.6,6.3,6.85,13.2];let blink=0;
      for(const start of phase){const d=cycle-start;if(d>=0&&d<.31)blink=Math.max(blink,d<.105?smooth(0,.105,d):1-smooth(.11,.31,d))}
      if(blink)e.eyes.forEach((v,i)=>{c.save();drawBlink(c,e.source,v,blink*Math.min(1,s*1.35*level(sc,"blink")));c.restore()})
    }
    c.restore();c.globalAlpha=old;
  }
  return {render, specs, release(im){const per=caches.get(im);if(!per)return;for(const e of per.values()){for(const sh of [e.shader,e.cleanShader]){try{sh?.gl.getExtension("WEBGL_lose_context")?.loseContext()}catch(_){}}}caches.delete(im)}};
})();
