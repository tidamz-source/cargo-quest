// calcul de lumière : soleil, ciel, néons, 3 rebonds, sur le modèle complet
#include <math.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
typedef struct{float x,y,z;}V;
#define N3(a) (sc(a,1/sqrtf(dt(a,a)+1e-20f)))
static inline V ad(V a,V b){return(V){a.x+b.x,a.y+b.y,a.z+b.z};}static inline V sb(V a,V b){return(V){a.x-b.x,a.y-b.y,a.z-b.z};}static inline V sc(V a,float k){return(V){a.x*k,a.y*k,a.z*k};}static inline V ml(V a,V b){return(V){a.x*b.x,a.y*b.y,a.z*b.z};}static inline float dt(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;}static inline V cr(V a,V b){return(V){a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x};}
static float*F;static int*I,nt;static V alb[40],emi[40];static int nm_,feu=-1;static unsigned char*sky,*leaf;static float lin[256];
typedef struct{V a,e1,e2;int t;}Tr;static Tr*T;typedef struct{float b[6];int l,n;}Nd;static Nd*B;static int nb;
static void bb(int s,int e,float*o){for(int k=0;k<3;k++){o[k]=1e9;o[k+3]=-1e9;}for(int i=s;i<e;i++){V p[3]={T[i].a,ad(T[i].a,T[i].e1),ad(T[i].a,T[i].e2)};for(int j=0;j<3;j++){float*q=&p[j].x;for(int k=0;k<3;k++){if(q[k]<o[k])o[k]=q[k];if(q[k]>o[k+3])o[k+3]=q[k];}}}}
static int ax;static float ctr(const Tr*t,int k){return(&t->a.x)[k]+((&t->e1.x)[k]+(&t->e2.x)[k])/3;}static int cmp(const void*a,const void*b){float x=ctr(a,ax),y=ctr(b,ax);return x<y?-1:x>y;}
static float ar(float*b){float x=b[3]-b[0],y=b[4]-b[1],z=b[5]-b[2];return x*y+y*z+z*x;}
static int build(int s,int e){int me=nb++;bb(s,e,B[me].b);if(e-s<=4){B[me].l=s;B[me].n=e-s;return me;}int ba=0,bm=(s+e)/2;float best=1e30;for(int k=0;k<3;k++){ax=k;qsort(T+s,e-s,sizeof(Tr),cmp);for(int q=1;q<12;q++){int m=s+(long)(e-s)*q/12;if(m<=s||m>=e)continue;float a[6],b[6];bb(s,m,a);bb(m,e,b);float c=ar(a)*(m-s)+ar(b)*(e-m);if(c<best){best=c;ba=k;bm=m;}}}ax=ba;qsort(T+s,e-s,sizeof(Tr),cmp);build(s,bm);int r=build(bm,e);B[me].l=r;B[me].n=0;return me;}
typedef struct{float t,u,v;int i;}H;
static inline int hit(V o,V d,float tm,H*h,int any){float ix=1/(fabsf(d.x)<1e-9f?1e-9f:d.x),iy=1/(fabsf(d.y)<1e-9f?1e-9f:d.y),iz=1/(fabsf(d.z)<1e-9f?1e-9f:d.z);int st[64],sp=0,f=0;st[sp++]=0;h->t=tm;while(sp){Nd*n=&B[st[--sp]];float a=(n->b[0]-o.x)*ix,b=(n->b[3]-o.x)*ix,c=(n->b[1]-o.y)*iy,e=(n->b[4]-o.y)*iy,g=(n->b[2]-o.z)*iz,k=(n->b[5]-o.z)*iz;float t0=fmaxf(fmaxf(fminf(a,b),fminf(c,e)),fmaxf(fminf(g,k),0)),t1=fminf(fminf(fmaxf(a,b),fmaxf(c,e)),fminf(fmaxf(g,k),h->t));if(t0>t1)continue;
  if(n->n){for(int i=n->l;i<n->l+n->n;i++){Tr*t=&T[i];V p=cr(d,t->e2);float det=dt(t->e1,p);if(fabsf(det)<1e-12f)continue;float id=1/det;V s=sb(o,t->a);float u=dt(s,p)*id;if(u<0||u>1)continue;V q=cr(s,t->e1);float v=dt(d,q)*id;if(v<0||u+v>1)continue;float w=dt(t->e2,q)*id;if(w>2e-4f&&w<h->t){h->t=w;h->u=u;h->v=v;h->i=i;f=1;if(any)return 1;}}}else{st[sp++]=n->l;st[sp++]=(int)(n-B)+1;}}return f;}
static inline float rn(unsigned*s){*s^=*s<<13;*s^=*s>>17;*s^=*s<<5;return(*s>>8)/16777216.f;}
static V SUN,SC;static float SK=2.1f;
static V ciel2(float r,float g,float b){float l=.3f*r+.55f*g+.15f*b;return(V){(r*.7f+l*.3f)*SK,(g*.7f+l*.3f)*SK,(b*.7f+l*.3f)*SK};}
static V ciel(V d){float az=atan2f(d.x,-d.z),el=asinf(fmaxf(-1,fminf(1,d.y)));int i=(int)((az/(2*M_PI)+.5f)*4096)&4095,j=(int)((.5f-el/M_PI)*2048);j=j<0?0:j>2047?2047:j;unsigned char*p=sky+(j*4096+i)*3;return ciel2(lin[p[0]],lin[p[1]],lin[p[2]]);}
static V cosd(V n,unsigned*s){float a=2*M_PI*rn(s),r=rn(s),q=sqrtf(r);V t=N3(fabsf(n.x)>.7f?cr(n,(V){0,1,0}):cr(n,(V){1,0,0})),b=cr(n,t);return ad(ad(sc(t,cosf(a)*q),sc(b,sinf(a)*q)),sc(n,sqrtf(1-r)));}
static void surf(H*h,V d,V*n,V*a,V*e){Tr*t=&T[h->i];float*f=F+t->t*24,w=1-h->u-h->v;V s={0,0,0};float U=0,W=0,k[3]={w,h->u,h->v};for(int j=0;j<3;j++){s=ad(s,sc(*(V*)(f+j*8+3),k[j]));U+=f[j*8+6]*k[j];W+=f[j*8+7]*k[j];}*n=N3(s);if(dt(*n,d)>0)*n=sc(*n,-1);int m=I[t->t*4];*a=alb[m];*e=emi[m];if(m==feu){int x=(int)(U*512),y=(int)(W*512);x=x<0?0:x>511?511:x;y=y<0?0:y>511?511:y;unsigned char*p=leaf+(y*512+x)*3;*a=(V){lin[p[0]],lin[p[1]],lin[p[2]]};}}
static V soleil(V p,V n,unsigned*s,int k){float r=0;for(int i=0;i<k;i++){V d=N3(ad(SUN,(V){(rn(s)-.5f)*.017f,(rn(s)-.5f)*.017f,(rn(s)-.5f)*.017f}));float c=dt(n,d);if(c<=0)continue;H h;if(!hit(ad(p,sc(n,2e-3f)),d,400,&h,1))r+=c;}return sc(SC,r/k);}
static V chemin(V p,V n,unsigned*s){V L={0,0,0},w={1,1,1};for(int b=0;b<4;b++){V d=cosd(n,s);H h;if(!hit(ad(p,sc(n,2e-3f)),d,400,&h,0)){L=ad(L,ml(w,ciel(d)));break;}V m,a,e;surf(&h,d,&m,&a,&e);L=ad(L,ml(w,e));w=ml(w,a);p=ad(p,sc(d,h.t));n=m;L=ad(L,ml(w,soleil(p,n,s,1)));}
 float m=fmaxf(L.x,fmaxf(L.y,L.z));if(m>6)L=sc(L,6/m);return L;}
int main(int c,char**v){for(int i=0;i<256;i++){float x=i/255.f;lin[i]=x<=.04045f?x/12.92f:powf((x+.055f)/1.055f,2.4f);}FILE*f=fopen("tris.f32","rb");fseek(f,0,2);long z=ftell(f);nt=z/96;rewind(f);F=malloc(z);fread(F,1,z,f);fclose(f);f=fopen("tris.i32","rb");I=malloc(nt*16);fread(I,16,nt,f);fclose(f);
 int skip[40]={0},trait[40]={0};f=fopen("mats.txt","r");char k[32];float r,g,b,e,m;while(fscanf(f,"%31s %f %f %f %f %f",k,&r,&g,&b,&e,&m)==6){alb[nm_]=(V){r,g,b};float q=e>0?(k[0]=='l'?3.2f:4):0;emi[nm_]=(V){r*q,g*q,b*q};if(!strcmp(k,"feuillage"))feu=nm_;if(!strcmp(k,"verre")||!strcmp(k,"champ")||!strcmp(k,"halo")||!strcmp(k,"ombre"))skip[nm_]=1;if(!strcmp(k,"rose")||!strcmp(k,"filet"))trait[nm_]=1;nm_++;}fclose(f);
 sky=malloc(4096*2048*3);f=fopen("ciel.rgb","rb");fread(sky,3,4096*2048,f);fclose(f);leaf=malloc(512*512*3);f=fopen("feuilles.rgb","rb");fread(leaf,3,512*512,f);fclose(f);
 T=malloc(nt*sizeof(Tr));int n=0;for(int i=0;i<nt;i++){if(skip[I[i*4]])continue;V a=*(V*)(F+i*24),p=*(V*)(F+i*24+8),q=*(V*)(F+i*24+16);T[n++]=(Tr){a,sb(p,a),sb(q,a),i};}B=malloc(n*2*sizeof(Nd));build(0,n);
 float az=-62*M_PI/180,el=24*M_PI/180;SUN=(V){sinf(az)*cosf(el),sinf(el),-cosf(az)*cosf(el)};SC=(V){1.78f,1.78f*.838f,1.78f*.631f};
 // échantillons : p, n, h, type (0 : projeté sur le modèle complet ; 1 : feuille, éclairement des deux faces)
 f=fopen(v[1],"rb");fseek(f,0,2);long ns=ftell(f)/32;rewind(f);float*S=malloc(ns*32),*O=calloc(ns*9,4);fread(S,32,ns,f);fclose(f);int spp=atoi(v[3]);
 #pragma omp parallel for schedule(dynamic,256)
 for(long i=0;i<ns;i++){float*s=S+i*8,*o=O+i*9;V p={s[0],s[1],s[2]},n={s[3],s[4],s[5]};unsigned sd=(unsigned)(i*2654435761u)^0x9e3779b9u;if(!sd)sd=1;for(int q=0;q<4;q++)rn(&sd);
  if(s[7]>.5f){V E={0,0,0};for(int q=0;q<2;q++){V m=(n.y>=0)==(q==0)?n:sc(n,-1);float w=q?.35f:.65f;E=ad(E,sc(soleil(p,m,&sd,6),w));V g={0,0,0};for(int j=0;j<spp/2;j++)g=ad(g,chemin(ad(p,sc(m,.02f)),m,&sd));E=ad(E,sc(g,w*2/spp));}o[6]=E.x;o[7]=E.y;o[8]=E.z;o[3]=o[4]=o[5]=1;continue;}
  V d=sc(n,-1),q=ad(p,sc(n,s[6]));H h;int ok=hit(q,d,s[6]*2+.9f,&h,0);/* sol : traits peints ignorés, ils sont redessinés nets ensuite */for(int z=0;ok&&s[7]<0&&z<4&&trait[I[T[h.i].t*4]];z++){q=ad(q,sc(d,h.t+1e-4f));ok=hit(q,d,s[6]*2,&h,0);}if(!ok){V k=ciel(d);H g;if(hit(q,d,300,&g,0))k=(V){.02f,.02f,.02f};o[0]=k.x;o[1]=k.y;o[2]=k.z;continue;}
  V m,a,e;surf(&h,d,&m,&a,&e);V x=ad(q,sc(d,h.t));V D=soleil(x,m,&sd,16),g={0,0,0};float ee=fmaxf(e.x,fmaxf(e.y,e.z));int sp=s[7]==-1?0:s[7]==-2?160:spp;for(int j=0;j<sp;j++)g=ad(g,chemin(x,m,&sd));if(sp)g=sc(g,1.f/sp);V dd=ml(a,D);if(ee>0)dd=sc(e,1.15f/ee);o[0]=dd.x;o[1]=dd.y;o[2]=dd.z;o[3]=a.x;o[4]=a.y;o[5]=a.z;o[6]=g.x;o[7]=g.y;o[8]=g.z;}
 f=fopen(v[2],"wb");fwrite(O,36,ns,f);fclose(f);fprintf(stderr,"%d triangles, %ld points\n",n,ns);}
