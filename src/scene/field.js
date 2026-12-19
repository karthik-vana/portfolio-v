// Seeds are stable across frames. x follows a strand, y selects the strand,
// z controls scatter and w selects a highlight, fibre or dust particle.
export function seeds(cols, rows) {
  const array = new Float32Array(cols * rows * 4)
  let state = 117
  const random = () => (state = (state * 16807) % 2147483647) / 2147483647
  for (let j = 0; j < rows; j++) {
    const kind = j % 8
    for (let i = 0; i < cols; i++) {
      const k = (j * cols + i) * 4
      array[k] = (i + random() * 0.5) / cols
      array[k + 1] = j / rows
      array[k + 2] = random()
      array[k + 3] = (kind === 0 ? 0 : kind < 5 ? 1 : 2) + random()
    }
  }
  return array
}

export const vertexShader = /* glsl */ `
precision highp float;
in vec4 seed;
uniform mat4 projectionMatrix, modelViewMatrix;
uniform bool lines;
uniform float uTime, uStep, uScale, uAspect, uMobile, uGain;
uniform vec2 uPointer;
out vec4 tint;
const float TAU=6.2831853;

mat2 turn(float t) {
  return mat2(cos(t),sin(t),-sin(t),cos(t));
}

// A twisted sheet of oscillators, viewed obliquely. Narrow threads trace
// the crests and the sparse outer layers break into separate particles.
vec3 wave(float u,float v,float r,float n,float dust) {
  float t=uTime*.23;
  float phase=u*10.6-6.32+.16*sin(t);
  float b=v-.5;
  float angle=phase+2.7*b+.33*sin(phase*1.7+t);
  float height=.445*sin(angle)+.115*sin(phase*1.86+1.2*b-.7+t*.35);
  float spread=(r-.5)*(.014+dust*(.24+.79*pow(abs(n*2.-1.),4.)));
  height+=b*(.25+.26*cos(phase+t))+.028*sin(v*40.+phase*2.+t)+spread;
  float x=(u-.5)*2.36;
  float z=cos(angle)*.32+b*.35+spread*.6;
  return vec3(x,height-.095,z);
}

vec3 dialogue(float u,float v,float n) {
  float t=uTime*.32;
  float a=v*TAU*3.+u*4.+t;
  float radius=.11+.26*pow(abs(2.*u-1.),1.4)+.016*n;
  float side=sign(v-.5);
  return vec3((u-.5)*1.36, .22*sin(u*TAU+t*.25)*side+sin(a)*radius,
    cos(a)*radius+.12*side);
}

vec3 apple(float u,float v,float r) {
  float a=u*TAU;
  float phi=(v/.925-.5)*3.14159;
  float radius=.49*cos(phi)*(1.+.13*sin(phi)+.036*sin(5.*a))+.006*r;
  vec3 p=vec3(cos(a)*radius,.45*sin(phi)-.115*pow(abs(sin(phi)),11.)*sign(phi),sin(a)*radius);
  if(v>.925) {
    float b=(v-.925)/.075;
    p=vec3(.05+.33*u,.48+.14*u+.067*sin(u*3.14)*(2.*b-1.),.025*r);
    if(v>.98)p=vec3(.083*u,.29+.25*u,.014*r);
  }
  p.xy=turn(.12)*p.xy;
  return p;
}

vec3 clusters(float u,float v,float r) {
  float a=u*TAU;
  float b=fract(v*6.)*3.14159;
  float c=floor(v*6.)*TAU/6.;
  vec3 centre=vec3(.49*cos(c),.38*sin(c),.19*sin(2.*c));
  vec3 shell=.17*vec3(cos(a)*sin(b),cos(b),sin(a)*sin(b));
  return r>.85 ? mix(centre,vec3(0.),u)+shell*.14 : centre+shell;
}

vec3 surface(float u,float v,float r) {
  vec3 p=vec3(u-.5,.18*sin(6.*u+v*4.+uTime*.3)+.2*(v-.5),v-.5);
  p.xz=turn(.66)*p.xz;
  p.yz=turn(-.43)*p.yz;
  p.y+=.018*r;
  return p;
}

void main(){
  float u=seed.x,v=seed.y,r=seed.z,n=fract(seed.w);
  float dust=step(2.,seed.w);
  float fibre=1.-step(1.,seed.w);
  if(lines){
    u=float(gl_VertexID)/511.;
    v=float(gl_InstanceID)/81.;
    r=.5;
    dust=0.;
    n=.5;
  }
  vec3 w=wave(u,v,r,n,dust);
  vec3 obj=dialogue(u,v,r);
  obj=mix(obj,apple(u,v,r),smoothstep(1.12,1.88,uStep));
  obj=mix(obj,clusters(u,v,r),smoothstep(2.12,2.88,uStep));
  obj=mix(obj,surface(u,v,r),smoothstep(3.12,3.88,uStep));
  obj.xz=turn(.24*sin(uTime*.38)+.31*uPointer.x)*obj.xz;
  obj.yz=turn(.16*uPointer.y)*obj.yz;
  float morph=smoothstep(.08,.92,uStep);
  float scatter=pow(abs(sin(uStep*3.14159)),4.);
  vec3 p=w;
  p.x*=uAspect;
  p.xy+=uPointer*.034*w.z;
  p.y=mix(p.y,p.y*.47-.36,uMobile);
  p.x=mix(p.x,(w.x-.43)*1.5*uAspect,uMobile);
  vec2 offset=vec2(mix(.45*uAspect,0.,uMobile),.29*uMobile);
  float size=min(mix(.94,.51,uMobile),uAspect*mix(.65,1.0,uMobile));
  p=mix(p,obj*size,morph);
  p+=scatter*vec3(r-.5,n-.5,v-.5)*.38;
  vec4 projected=projectionMatrix*modelViewMatrix*vec4(p,1.);
  projected.xy+=vec2(offset.x/uAspect,offset.y)*projected.w*morph;
  gl_Position=projected;
  float pulse=pow(.5+.5*cos(u*13.-uTime*1.2+v*2.),12.);
  float light=.5+.5*cos(v*16.+u*6.+.8*sin(uTime*.26));
  vec3 deep=vec3(.055,.16,.72);
  vec3 blue=vec3(.13,.48,1.);
  vec3 ice=vec3(.55,.86,1.);
  vec3 color=mix(deep,blue,light);
  color=mix(color,ice,pow(light,3.)*.72+pulse*.24);
  float highlight=step(.988,n);
  float energy=.12+.44*pow(r,4.)+.16*pulse+.24*fibre;
  float visibility=mix(smoothstep(.29,.68,u),1.,max(morph,uMobile));
  float depth=clamp(.79+p.z*1.65,.26,1.2);
  float alpha=energy*visibility*depth*mix(1.,.66,dust);
  float px=1.21+1.65*r+.5*fibre;
  color=mix(color,vec3(.36,.32,1.),.32*(1.-light));
  if(lines){
    float hot=pow(.5+.5*cos(v*24.+u*3.+uTime*.24),5.);
    color=mix(color,vec3(.81,.93,1.),.53*hot);
    alpha=(.08+.45*hot)*depth*visibility*(1.-morph);
  }
  if(highlight>.5){
    px=2.6+r*2.;
    alpha+=.34*visibility;
    color=mix(blue,ice,r);
  }
  if(morph>.01){
    float scan=pow(.5+.5*cos(obj.y*8.-uTime*2.),24.);
    alpha*=mix(1.,(.65+.48*scan)*(.88+.6*obj.z),morph);
    color=mix(color,mix(vec3(.12,.55,1.),vec3(.72,.93,1.),scan),morph*.56);
    px*=1.-.26*morph;
  }
  gl_PointSize=max(1.,px*uScale*3./projected.w);
  tint=vec4(color,alpha*uGain);
}
`

export const fragmentShader = /* glsl */ `
precision highp float;
in vec4 tint;
uniform bool lines;
out vec4 pixel;
void main(){
  vec2 q=gl_PointCoord-.5;
  float a=max(0.,1.-4.*dot(q,q));
  pixel=vec4(tint.rgb,tint.a*(lines?1.:a*a));
}
`
