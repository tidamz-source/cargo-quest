// ciel équirectangulaire : x droite, -z devant ; centre de l'image = -z
#include <math.h>
#include <stdio.h>
#include <stdlib.h>
#define W 4096
#define H 2048
typedef struct{float x,y,z;}V;static float h3(int x,int y,int z){unsigned n=x*374761393u+y*668265263u+z*2147483647u*3u;n=(n^(n>>13))*1274126177u;return((n^(n>>16))&0xffffff)/16777215.f;}
static float sm(float t){return t*t*(3-2*t);}static float ns(V p){int X=floorf(p.x),Y=floorf(p.y),Z=floorf(p.z);float a=sm(p.x-X),b=sm(p.y-Y),c=sm(p.z-Z),r=0;for(int i=0;i<8;i++){int u=i&1,v=i>>1&1,w=i>>2&1;r+=h3(X+u,Y+v,Z+w)*(u?a:1-a)*(v?b:1-b)*(w?c:1-c);}return r;}
static float fbm(V p,int o){float s=0,a=.5;for(int i=0;i<o;i++){s+=a*ns(p);a*=.5;p.x=p.x*2.03f+7.1f;p.y=p.y*2.03f+3.3f;p.z=p.z*2.03f+1.7f;}return s;}
static V sc(V a,float k){return(V){a.x*k,a.y*k,a.z*k};}static V ad(V a,V b){return(V){a.x+b.x,a.y+b.y,a.z+b.z};}static float dt(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;}static V nm(V a){return sc(a,1/sqrtf(dt(a,a)));}
static V dir(float az,float el){az*=M_PI/180;el*=M_PI/180;return(V){sinf(az)*cosf(el),sinf(el),-cosf(az)*cosf(el)};}static float cl(float x){return x<0?0:x>1?1:x;}static float ss(float a,float b,float x){return sm(cl((x-a)/(b-a)));}static V mx(V a,V b,float t){t=cl(t);return ad(sc(a,1-t),sc(b,t));}
static V hx(unsigned c){return(V){powf((c>>16)/255.f,2.2f),powf((c>>8&255)/255.f,2.2f),powf((c&255)/255.f,2.2f)};}
static V sun;
static V planete(V c,V d,V ctr,float ray,V cA,V cB,V cH,int bandes,float voile){float cs=dt(d,ctr),ang=acosf(cs>1?1:cs)*180/M_PI;float a=1-ss(ray*.995f,ray*1.005f,ang);float halo=expf(-fmaxf(ang-ray,0)/(ray*.10f))*.32f*(ang>ray*.99f);
 V up=(V){0,1,0},r=nm((V){ctr.y*up.z-ctr.z*up.y,ctr.z*up.x-ctr.x*up.z,ctr.x*up.y-ctr.y*up.x}),u=(V){r.y*ctr.z-r.z*ctr.y,r.z*ctr.x-r.x*ctr.z,r.x*ctr.y-r.y*ctr.x};float k=1/sinf(ray*M_PI/180),x=dt(d,r)*k,y=dt(d,u)*k,q=1-x*x-y*y,z=q>0?sqrtf(q):0;
 V n=nm(ad(ad(sc(r,x),sc(u,y)),sc(ctr,-z)));V p={x*2.4f+9,y*2.4f+4,z*2.4f};float t;if(bandes){V b={p.x*.35f,p.y*3.4f+fbm(p,4)*1.3f+x*1.0f,p.z*.35f};t=fbm(b,5);}else{t=fbm(sc(p,1.5f),6);V p2=sc(p,5);t=t*.8f+.2f*fbm(p2,4);}
 float l=cl(dt(n,nm(ad(sun,(V){0,.9f,.2f})))*.95f+.42f);V s=mx(cA,cB,ss(.32f,.62f,t));s=sc(s,.42f+.78f*l);s=mx(s,cH,powf(1-z,2.2f)*.75f);c=mx(c,cH,halo);return mx(c,s,a*voile);}
int main(){sun=dir(-62,24);unsigned char*o=malloc(W*H*3);V hz=hx(0xebe3cf),b1=hx(0xaed3c6),b2=hx(0x7fb3a8),b3=hx(0x598f8e),b4=hx(0x42696f);V sA=hx(0xdcc9a6),sB=hx(0xc3a981);
 #pragma omp parallel for schedule(dynamic,16)
 for(int j=0;j<H;j++)for(int i=0;i<W;i++){float az=((i+.5f)/W-.5f)*360,el=90-(j+.5f)/H*180;V d=dir(az,el),c={0,0,0};
  if(el>-7){float e=fmaxf(el+4,0);c=mx(hz,b1,ss(-1,2.6f,e));c=mx(c,b2,ss(1.2f,9,e));c=mx(c,b3,ss(7,36,e));c=mx(c,b4,ss(38,80,e));{float ds=acosf(cl(dt(d,sun)*.5f+.5f)*2-1)*180/M_PI;c=sc(c,1-.24f*ss(35,120,ds));}
   // voiles et traînées
   V p={d.x*2.2f+d.z*1.6f,d.y*7-d.x*2.5f,d.z*2.2f};float f=fbm(p,5);c=mx(c,sc(b1,1.12f),ss(.48f,.78f,f)*.42f);
   c=planete(c,d,dir(-17.0f,.4f),4.3f,hx(0x7fae98),hx(0xc3e0c2),hx(0xe2f5da),0,.95f);c=planete(c,d,dir(-46,31),8.5f,hx(0x9ccdb0),hx(0xcfe9c9),hx(0xe6f6da),1,.9f);c=planete(c,d,dir(137,7),9,hx(0xb49a8f),hx(0xe0c7ae),hx(0xf0e0c8),1,.8f);c=planete(c,d,dir(-128,22),4,hx(0x9fb7b8),hx(0xd5e2da),hx(0xe8f3ea),0,.85f);
   {V g=dir(-8,24);V q={d.x-g.x,d.y-g.y,d.z-g.z};float a=q.x*.8f+q.y*.6f,b=-q.x*.6f+q.y*.8f,r=sqrtf(a*a+b*b*7);c=ad(c,sc(hx(0xffe9a8),expf(-r*34)*.9f+expf(-r*13)*.22f));}
   {float ds=acosf(cl(dt(d,sun)))*180/M_PI;c=ad(c,sc(hx(0xfff0c8),expf(-ds/5.5f)*.55f+expf(-ds/17)*.24f));if(ds<2.2f)c=mx(c,(V){1.6f,1.5f,1.25f},1-ss(1.6f,2.2f,ds));}
  }
  if(el<=-2.2f){float dist=1.7f/tanf(fmaxf(.25f,-2.0f-el)*M_PI/180);float gx=d.x/cosf(el*M_PI/180)*dist,gz=d.z/cosf(el*M_PI/180)*dist;V q={gx*.13f,3,gz*.13f};float w1=fbm(q,3);V q2={gx*.30f+w1*2.4f,8,gz*.30f};float n1=fbm(q2,6);V q3={gx*.30f+w1*2.4f-.16f,8,gz*.30f-.08f};float n2=fbm(q3,6);
   float hd=(fbm((V){az*.12f,3,1},4)-.42f)*2.2f-2.9f;if(el<hd){float re=cl(.55f+(n1-n2)*4.2f),ep=ss(.30f,.62f,n1);V s=mx(hx(0x8fb3ab),hx(0xf3eddd),ep*.75f+re*.25f);s=mx(s,hx(0xfff6e2),ss(.62f,.95f,re)*ep*.6f);s=mx(s,hz,ss(8,70,dist)*.8f);c=mx(c,s,ss(0,.5f,hd-el));}}
  int st=h3(i/2*0+i,j,77)>.99955f&&el>1;if(st){float b=h3(i,j,5);c=ad(c,sc((V){1,1,.95f},(.3f+b*1.1f)*ss(1,14,el)));}{int gi=i/40,gj=j/40;float a=h3(gi,gj,31);if(a>.965f&&el>3){float px=gi*40+8+h3(gi,gj,32)*24,py=gj*40+8+h3(gi,gj,33)*24,rr=((i-px)*(i-px)*cosf(el*M_PI/180)*cosf(el*M_PI/180)+(j-py)*(j-py));c=ad(c,sc((V){1,.98f,.9f},expf(-rr/2.2f)*1.1f+expf(-rr/22)*.12f));}}
  for(int k=0;k<3;k++){float v=(&c.x)[k];v=powf(cl(v),1/2.2f);v+=(h3(i,j,k+900)-.5f)/255;o[(j*W+i)*3+k]=cl(v)*255+.5f;}}
 fwrite(o,1,W*H*3,stdout);}
