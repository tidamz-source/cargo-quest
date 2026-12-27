// Cuisson de lumière par sommet : 4 groupes (blanc, lueur, vert, dehors) + occlusion. gcc -O3 -march=native -ffast-math -fopenmp
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
#include <omp.h>
typedef struct{float x,y,z;}V;
static inline V v3(float x,float y,float z){V r={x,y,z};return r;}
static inline V sub(V a,V b){return v3(a.x-b.x,a.y-b.y,a.z-b.z);} static inline V add(V a,V b){return v3(a.x+b.x,a.y+b.y,a.z+b.z);} static inline V mul(V a,float k){return v3(a.x*k,a.y*k,a.z*k);}
static inline float dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;} static inline V cross(V a,V b){return v3(a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x);} static inline V norm(V a){float l=sqrtf(dot(a,a));return mul(a,1/(l+1e-20f));}
typedef struct{float lo[3];int a;float hi[3];int n;}Nd; // n>0 feuille : a = début ; sinon enfants a, a+1
static int nT,nV,nE;static V *P,*N;static int *I;static float *alb;static int *bloc;static int *ord;static Nd *nd;static int nn;static V *T0,*E1,*E2;static int *tid;
static float (*cen)[3];static float (*blo)[3],(*bhi)[3];
static void bornes(Nd*n,int a,int b){for(int k=0;k<3;k++){n->lo[k]=1e9;n->hi[k]=-1e9;}for(int i=a;i<b;i++)for(int k=0;k<3;k++){float l=blo[ord[i]][k],h=bhi[ord[i]][k];if(l<n->lo[k])n->lo[k]=l;if(h>n->hi[k])n->hi[k]=h;}}
static void bati(int id,int a,int b){Nd*n=&nd[id];bornes(n,a,b);if(b-a<=4){n->a=a;n->n=b-a;return;}
 float bc=1e30;int bk=-1,bs=0;float cl[3]={1e9,1e9,1e9},ch[3]={-1e9,-1e9,-1e9};for(int i=a;i<b;i++)for(int k=0;k<3;k++){float c=cen[ord[i]][k];if(c<cl[k])cl[k]=c;if(c>ch[k])ch[k]=c;}
 for(int k=0;k<3;k++){float e=ch[k]-cl[k];if(e<1e-6)continue;enum{B=16};int cnt[B]={0};float l[B][3],h[B][3];for(int q=0;q<B;q++)for(int j=0;j<3;j++){l[q][j]=1e9;h[q][j]=-1e9;}
  for(int i=a;i<b;i++){int t=ord[i],q=(int)((cen[t][k]-cl[k])/e*B);if(q>=B)q=B-1;cnt[q]++;for(int j=0;j<3;j++){if(blo[t][j]<l[q][j])l[q][j]=blo[t][j];if(bhi[t][j]>h[q][j])h[q][j]=bhi[t][j];}}
  float ra[B];int rc[B];float L[3]={1e9,1e9,1e9},H[3]={-1e9,-1e9,-1e9};int c=0;for(int q=B-1;q>0;q--){c+=cnt[q];for(int j=0;j<3;j++){if(l[q][j]<L[j])L[j]=l[q][j];if(h[q][j]>H[j])H[j]=h[q][j];}float x=H[0]-L[0],y=H[1]-L[1],z=H[2]-L[2];ra[q]=c?x*y+y*z+z*x:0;rc[q]=c;}
  for(int j=0;j<3;j++){L[j]=1e9;H[j]=-1e9;}c=0;for(int q=0;q<B-1;q++){c+=cnt[q];for(int j=0;j<3;j++){if(l[q][j]<L[j])L[j]=l[q][j];if(h[q][j]>H[j])H[j]=h[q][j];}if(!c||!rc[q+1])continue;float x=H[0]-L[0],y=H[1]-L[1],z=H[2]-L[2],s=c*(x*y+y*z+z*x)+rc[q+1]*ra[q+1];if(s<bc){bc=s;bk=k;bs=q;}}}
 int m;if(bk<0)m=(a+b)/2;else{float e=ch[bk]-cl[bk];int i=a,j=b-1;while(i<=j){int q=(int)((cen[ord[i]][bk]-cl[bk])/e*16);if(q>15)q=15;if(q<=bs)i++;else{int t=ord[i];ord[i]=ord[j];ord[j]=t;j--;}}m=i;if(m==a||m==b)m=(a+b)/2;}
 int c=nn;nn+=2;n->a=c;n->n=0;bati(c,a,m);bati(c+1,m,b);}
static inline float boite(const Nd*n,V o,V id,float tm){float a=(n->lo[0]-o.x)*id.x,b=(n->hi[0]-o.x)*id.x,t0=fminf(a,b),t1=fmaxf(a,b);a=(n->lo[1]-o.y)*id.y;b=(n->hi[1]-o.y)*id.y;t0=fmaxf(t0,fminf(a,b));t1=fminf(t1,fmaxf(a,b));a=(n->lo[2]-o.z)*id.z;b=(n->hi[2]-o.z)*id.z;t0=fmaxf(t0,fminf(a,b));t1=fminf(t1,fmaxf(a,b));return(t1>=fmaxf(t0,0)&&t0<tm)?fmaxf(t0,0):1e30f;}
// renvoie l'indice du triangle touché ou -1 ; any : s'arrête au premier
static int tir(V o,V d,float tm,int any,float*ht,float*hu,float*hv){V id=v3(1/(fabsf(d.x)<1e-9?1e-9f:d.x),1/(fabsf(d.y)<1e-9?1e-9f:d.y),1/(fabsf(d.z)<1e-9?1e-9f:d.z));int st[64],sp=0,hit=-1,c=0;if(boite(&nd[0],o,id,tm)>1e29)return -1;
 for(;;){Nd*n=&nd[c];if(n->n){for(int i=n->a;i<n->a+n->n;i++){V p=cross(d,E2[i]);float det=dot(E1[i],p);if(fabsf(det)<1e-12f)continue;float iv=1/det;V s=sub(o,T0[i]);float u=dot(s,p)*iv;if(u<-1e-5f||u>1.00001f)continue;V q=cross(s,E1[i]);float v=dot(d,q)*iv;if(v<-1e-5f||u+v>1.00001f)continue;float t=dot(E2[i],q)*iv;if(t>1e-4f&&t<tm){tm=t;hit=i;*hu=u;*hv=v;if(any)return i;}}if(!sp)break;c=st[--sp];}
  else{float a=boite(&nd[n->a],o,id,tm),b=boite(&nd[n->a+1],o,id,tm);int l=n->a,r=n->a+1;if(a>b){float t=a;a=b;b=t;int k=l;l=r;r=k;}if(a>1e29){if(!sp)break;c=st[--sp];}else{if(b<1e29)st[sp++]=r;c=l;}}}
 *ht=tm;return hit;}
typedef struct{unsigned s;}R;static inline float rnd(R*r){r->s=r->s*1664525u+1013904223u;return((r->s>>8)&0xffffff)/16777216.f;}
int main(int c,char**a){FILE*f=fopen(a[1],"rb");int h[3];if(fread(h,4,3,f)!=3)return 1;nV=h[0];nT=h[1];nE=h[2];
 P=malloc(nV*12);N=malloc(nV*12);I=malloc(nT*12);alb=malloc(nT*4);bloc=malloc(nT*4);float*em=malloc(nE*4*14+4);
 size_t z=0;z+=fread(P,12,nV,f);z+=fread(N,12,nV,f);z+=fread(I,12,nT,f);z+=fread(alb,4,nT,f);z+=fread(bloc,4,nT,f);z+=fread(em,56,nE,f);float sun[3];z+=fread(sun,4,3,f);fclose(f);V S=norm(v3(sun[0],sun[1],sun[2]));
 int nr=c>3?atoi(a[3]):96,nl=c>4?atoi(a[4]):20;int nb=0;ord=malloc(nT*4);cen=malloc(nT*12);blo=malloc(nT*12);bhi=malloc(nT*12);
 for(int i=0;i<nT;i++){if(!bloc[i])continue;ord[nb++]=i;for(int k=0;k<3;k++){float l=1e9,g=-1e9;for(int j=0;j<3;j++){float v=((float*)&P[I[i*3+j]])[k];l=fminf(l,v);g=fmaxf(g,v);}blo[i][k]=l;bhi[i][k]=g;cen[i][k]=(l+g)/2;}}
 nd=malloc(sizeof(Nd)*2*nb+64);nn=1;bati(0,0,nb);T0=malloc(nb*12);E1=malloc(nb*12);E2=malloc(nb*12);tid=malloc(nb*4);for(int i=0;i<nb;i++){int t=ord[i];T0[i]=P[I[t*3]];E1[i]=sub(P[I[t*3+1]],T0[i]);E2[i]=sub(P[I[t*3+2]],T0[i]);tid[i]=t;}
 // départ légèrement décollé et tiré vers le centre des faces voisines, pour ne pas partir dans une pièce voisine
 V*O=calloc(nV,12);int*cn=calloc(nV,4);for(int i=0;i<nT;i++){V g=mul(add(add(P[I[i*3]],P[I[i*3+1]]),P[I[i*3+2]]),1/3.f);for(int j=0;j<3;j++){O[I[i*3+j]]=add(O[I[i*3+j]],g);cn[I[i*3+j]]++;}}
 for(int i=0;i<nV;i++){V d=sub(mul(O[i],1.f/(cn[i]?cn[i]:1)),P[i]);float l=sqrtf(dot(d,d));O[i]=add(add(P[i],mul(d,l>1e-6f?fminf(.06f,l*.35f)/l:0)),mul(N[i],.012f));}
 float *E0=calloc(nV,16),*E=calloc(nV,16),*F=calloc(nV,16),*ao=calloc(nV,4);unsigned char*bad=calloc(nV,1);int *H=malloc((size_t)nV*nr*4);unsigned char*hu8=malloc((size_t)nV*nr*2);float*sk=calloc(nV,4);
 double t0=omp_get_wtime();
 #pragma omp parallel
 {float*w=malloc(nE*4+4);
 #pragma omp for schedule(dynamic,256)
 for(int i=0;i<nV;i++){R r={(unsigned)i*2654435761u+12345u};for(int k=0;k<4;k++)rnd(&r);V p=O[i],n=N[i];float t,u,v;
  // sources directes, groupe par groupe ; em : centre3 normale3 aire groupe v0..(6 : e1,e2)
  float W[3]={0,0,0};for(int e=0;e<nE;e++){float*q=em+e*14;float dx=q[0]-p.x,dy=q[1]-p.y,dz=q[2]-p.z,d2=dx*dx+dy*dy+dz*dz,cs=dx*n.x+dy*n.y+dz*n.z,cl=-(dx*q[3]+dy*q[4]+dz*q[5]);w[e]=(cs>0&&cl>0)?q[6]*cs*cl/((d2+q[6]*.3f)*d2+1e-6f):0;}
  for(int e=0;e<nE;e++)W[(int)em[e*14+7]]+=w[e];
  for(int g=0;g<3;g++){if(W[g]<1e-7f)continue;float st=W[g]/nl,x=st*rnd(&r),ac=0;int vis=0,m=0;for(int e=0;e<nE&&m<nl;e++){if((int)em[e*14+7]!=g)continue;ac+=w[e];while(m<nl&&x<ac){x+=st;m++;float*q=em+e*14;float s=rnd(&r),y=rnd(&r);if(s+y>1){s=1-s;y=1-y;}V l=v3(q[0]+q[8]*(s-.3333f)+q[11]*(y-.3333f)-p.x,q[1]+q[9]*(s-.3333f)+q[12]*(y-.3333f)-p.y,q[2]+q[10]*(s-.3333f)+q[13]*(y-.3333f)-p.z);float d=sqrtf(dot(l,l));l=mul(l,1/d);if(dot(l,n)<=0||tir(p,l,d-.03f,1,&t,&u,&v)<0)vis++;}}
   E0[i*4+g]=W[g]*vis/(nl*3.14159f);}
  float cs=dot(n,S);float sd=0;if(cs>0&&tir(p,S,1e5,1,&t,&u,&v)<0)sd=cs;sk[i]=sd;
  // hémisphère : occlusion, ciel, et triangles touchés gardés pour les rebonds
  V x=norm(fabsf(n.y)<.9f?cross(v3(0,1,0),n):cross(v3(1,0,0),n)),y=cross(n,x);float A=0,ciel=0;int dos=0,sq=(int)sqrtf(nr);float ph=rnd(&r);
  for(int j=0;j<nr;j++){float a1=((j%sq)+rnd(&r))/sq,b1=((j/sq)+rnd(&r))/((nr+sq-1)/sq);if(b1>1)b1=1;float rr=sqrtf(b1),th=6.28318f*(a1+ph);V d=norm(add(add(mul(x,rr*cosf(th)),mul(y,rr*sinf(th))),mul(n,sqrtf(fmaxf(0,1-b1))+.001f)));
   int k=tir(p,d,1e5,0,&t,&u,&v);size_t s=(size_t)i*nr+j;if(k<0){H[s]=-1;A+=1;ciel+=d.y>.02f?.22f+.1f*d.y:.95f;}else{V g=cross(E1[k],E2[k]);if(dot(g,d)>0){dos++;H[s]=-1;}else{H[s]=tid[k];hu8[s*2]=(unsigned char)(fminf(1,fmaxf(0,u))*255);hu8[s*2+1]=(unsigned char)(fminf(1,fmaxf(0,v))*255);}A+=fminf(1,t/2.5f);}}
  ao[i]=A/nr;E0[i*4+3]=ciel/nr;if(dos>nr*.22f)bad[i]=1;}
 free(w);}
 fprintf(stderr,"  direct %.1f s\n",omp_get_wtime()-t0);
 memcpy(E,E0,nV*16);for(int it=0;it<4;it++){
  #pragma omp parallel for schedule(static,1024)
  for(int i=0;i<nV;i++){float s[4]={0,0,0,0};for(int j=0;j<nr;j++){size_t q=(size_t)i*nr+j;int t=H[q];if(t<0)continue;float u=hu8[q*2]/255.f,v=hu8[q*2+1]/255.f,w0=1-u-v;if(w0<0)w0=0;int a0=I[t*3],b0=I[t*3+1],c0=I[t*3+2];for(int k=0;k<4;k++){float e=w0*E[a0*4+k]+u*E[b0*4+k]+v*E[c0*4+k];if(k==3)e+=3.2f*(w0*sk[a0]+u*sk[b0]+v*sk[c0]);s[k]+=alb[t]*e;}}for(int k=0;k<4;k++)F[i*4+k]=E0[i*4+k]+s[k]/nr;}
  // sommets enterrés : repris des voisins valides
  memcpy(E,F,nV*16);unsigned char*bd=malloc(nV);memcpy(bd,bad,nV);for(int ps=0;ps<4;ps++){float*A=calloc(nV,20);for(int t=0;t<nT;t++)for(int j=0;j<3;j++){int p=I[t*3+j];if(!bd[p])continue;for(int k=1;k<3;k++){int q=I[t*3+(j+k)%3];if(bd[q])continue;for(int g=0;g<4;g++)A[p*5+g]+=E[q*4+g];A[p*5+4]+=1;}}for(int p=0;p<nV;p++)if(bd[p]&&A[p*5+4]>0){for(int g=0;g<4;g++)E[p*4+g]=A[p*5+g]/A[p*5+4];if(!it)ao[p]=fmaxf(ao[p],.35f);bd[p]=0;}free(A);}free(bd);}
 // lissage léger entre voisins d'une même face
 for(int ps=0;ps<2;ps++){float*A=calloc(nV,24);for(int t=0;t<nT;t++)for(int j=0;j<3;j++){int p=I[t*3+j];for(int k=1;k<3;k++){int q=I[t*3+(j+k)%3];V d=sub(P[p],P[q]);float w=1/(.15f+sqrtf(dot(d,d)));for(int g=0;g<4;g++)A[p*6+g]+=E[q*4+g]*w;A[p*6+4]+=ao[q]*w;A[p*6+5]+=w;}}for(int p=0;p<nV;p++)if(A[p*6+5]>0){for(int g=0;g<4;g++)E[p*4+g]=.55f*E[p*4+g]+.45f*A[p*6+g]/A[p*6+5];ao[p]=.55f*ao[p]+.45f*A[p*6+4]/A[p*6+5];}free(A);}
 int nbad=0;for(int i=0;i<nV;i++)nbad+=bad[i];fprintf(stderr,"  total %.1f s, %d sommets, %d triangles, %d sources, %d sommets enterres\n",omp_get_wtime()-t0,nV,nT,nE,nbad);
 f=fopen(a[2],"wb");fwrite(E,16,nV,f);fwrite(ao,4,nV,f);fwrite(sk,4,nV,f);fclose(f);return 0;}
