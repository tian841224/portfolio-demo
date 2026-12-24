import * as T from 'three'

export type Finish = 'wood' | 'cloth' | 'stone' | 'plain' | 'lit' | 'metal' | 'sheer' | 'leaf' | 'glass'
const roughness = {
  wood: 0.47,
  cloth: 0.89,
  stone: 0.76,
  plain: 0.38,
  metal: 0.21,
  sheer: 0.75,
  leaf: 0.49,
  glass: 0.07,
}

// The offline lightmap contains the diffuse response of each surface to the
// sun, sky and local lamps. Only the view dependent layer runs on the GPU.
export function finishMaterial(
  key: Exclude<Finish, 'lit'>,
  map: T.Texture | null,
  light: T.Texture,
  sky: T.Texture,
  east: boolean,
) {
  const transparent = key === 'sheer' || key === 'glass'
  return new T.ShaderMaterial({
    vertexColors: true,
    transparent,
    depthWrite: !transparent,
    side: key === 'leaf' || key === 'cloth' || transparent ? T.DoubleSide : T.FrontSide,
    uniforms: {
      surface: { value: map },
      irradiance: { value: light },
      panorama: { value: sky },
      rough: { value: roughness[key] },
      mirror: { value: east ? 1 : -1 },
    },
    defines: { [key.toUpperCase()]: 1, ...(map ? { TEXTURED: 1 } : {}) },
    vertexShader: `
      attribute vec2 uv1;
      varying vec2 tex,atlas;
      varying vec3 p,n,eye,tint;
      uniform float mirror;
      void main(){
        tex=uv;atlas=uv1;tint=color;
        p=position;n=normal;
        eye=(cameraPosition-(modelMatrix*vec4(position,1.)).xyz)*vec3(mirror,1.,1.);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }
    `,
    fragmentShader: `
      varying vec2 tex,atlas;
      varying vec3 p,n,eye,tint;
      uniform float rough;
      uniform sampler2D surface,irradiance,panorama;
      float pane(vec2 q,vec2 center,vec2 radius,float blur){
        vec2 d=abs(q-center)-radius;
        return (1.-smoothstep(-blur,blur,d.x))*(1.-smoothstep(-blur,blur,d.y));
      }
      vec3 reflection(vec3 r,float grit){
        float t=(28.-p.z)/min(-.02,r.z);
        vec2 xy=p.xy+r.xy*t;
        float dist=2.+grit*t*.43;
        float k=(pane(xy,vec2(128,43),vec2(35,39),dist)+pane(xy,vec2(285,55),vec2(35,28),dist))*step(r.z,-.02);
        t=(45.-p.x)/min(-.02,r.x);
        vec2 zy=p.zy+r.zy*t;
        k+=pane(zy,vec2(90,58),vec2(41,25),2.+grit*t*.43)*step(r.x,-.02)*step(p.x,211.);
        t=(354.-p.x)/max(.02,r.x);zy=p.zy+r.zy*t;
        k+=pane(zy,vec2(198,58),vec2(27,25),2.+grit*t*.43)*step(.02,r.x)*step(258.,p.x)*step(160.,p.z);
        return vec3(.065,.057,.048)+vec3(1.65,1.81,2.)*min(1.,k);
      }
      vec3 finish(vec3 c){
        vec3 excess=max(c-vec3(.58),vec3(0.));
        return min(c,vec3(.58))+.42*excess/(.42+excess);
      }
      void main(){
        vec3 N=normalize(n)*(gl_FrontFacing?1.:-1.);
        vec3 V=normalize(eye);
        float alpha=1.;
        vec3 base=tint;
        float m=.5;
        #ifdef TEXTURED
          vec3 grain=texture2D(surface,tex).rgb;
          m=dot(grain,vec3(.3,.55,.15));
          #ifdef WOOD
            base*=mix(grain,vec3(.70,.58,.45),.22);
          #elif defined(CLOTH)
            base*=min(grain*1.18,vec3(1.15));
          #else
            base*=mix(grain,vec3(.94),.6);
          #endif
          vec3 dy=cross(dFdy(p),N),dx=cross(N,dFdx(p));
          float area=dot(dFdx(p),dy);
          float strength=rough>.8?.055:.018;
          N=normalize(N-sign(area)*strength*(dy*dFdx(m)+dx*dFdy(m))/max(.001,abs(area)));
        #endif
        vec3 bake=texture2D(irradiance,atlas).rgb;
        vec3 diffuse=6.*bake*bake;
        vec3 R=reflect(-V,N);
        float edge=pow(1.-max(.0,dot(V,N)),4.);
        float gloss=clamp(rough+(m-.5)*.17,.01,.99);
        vec3 env=reflection(R,gloss);
        vec3 spec=env*(.046+.91*edge)*pow(1.-gloss,1.5)*smoothstep(.02,.56,diffuse.g);
        vec3 rgb=base*diffuse+spec;
        // Suppress sky bleed along floor and wall UV borders. Surface normals
        // exclude their own support plane from the contact falloff.
        vec3 dist=min(p-vec3(47.,0.,30.),vec3(352.,${east ? 94 : 85}.,238.)-p);
        dist += abs(N)*5.;
        float corner=min(dist.x,min(dist.y,dist.z));
        float seam=.74+.26*smoothstep(.01,1.54,corner);
        rgb*=seam;
        #ifdef METAL
          rgb=base*(env*.78+diffuse*.24);
        #elif defined(CLOTH)
          rgb+=base*diffuse*.27*edge;
        #elif defined(LEAF)
          float vein=abs(tex.x-.5);
          float rib=sin((tex.y+vein*.63)*44.);
          rgb=base*(.2+diffuse*.96)*(.93+rib*.06+.37*(1.-smoothstep(.003,.038,vein)))+spec;
        #elif defined(SHEER)
          float fold=abs(dot(V,N));
          float border=smoothstep(.955,.97,tex.y)+1.-smoothstep(.011,.024,tex.y);
          rgb=vec3(1.48,1.43,1.32)*(.63+.32*m+.55*fold+.22*N.x);
          alpha=.38+.28*(1.-fold)+.09*border;
        #elif defined(GLASS)
          rgb=env*.3+vec3(.33,.43,.52);
          alpha=.09+.45*edge;
        #endif
        gl_FragColor=vec4(finish(rgb),alpha);
        #include <colorspace_fragment>
      }
    `,
  })
}
