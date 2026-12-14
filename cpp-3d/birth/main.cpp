// Original Reels Fabrik procedural scene. No external images or video.
#include <algorithm>
#include <array>
#include <cmath>
#include <cstdio>
#include <cstdlib>
#include <vector>
#include <string>
using namespace std;
constexpr double PI=3.141592653589793;
double sat(double x){return clamp(x,0.,1.);}
double ease(double a,double b,double t){double x=sat((t-a)/(b-a));return x*x*(3-2*x);}
struct V{double x,y,z; V operator+(V b)const{return{x+b.x,y+b.y,z+b.z};} V operator-(V b)const{return{x-b.x,y-b.y,z-b.z};} V operator*(double s)const{return{x*s,y*s,z*s};}};
double dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;} V cross(V a,V b){return{a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x};} V norm(V a){return a*(1/sqrt(max(1e-12,dot(a,a))));}
using C=V;
struct P{double x,y,z;};
struct Render{
 int w,h; double t; V eye,fwd,right,up; vector<float> depth;vector<float> rgb;
 Render(int W,int H,double T):w(W),h(H),t(T),depth(W*H,1e9),rgb(W*H*3){
  double turn=.55+.65*ease(0,10,t), radius=6.9-1.6*ease(0,4,t)+.95*ease(5,10,t);
  double rise=ease(3.2,8.5,t);
  eye={radius*sin(turn),4.4-1.2*rise,radius*cos(turn)};
  V aim={0,.40+1.50*rise,0}; fwd=norm(aim-eye);right=norm(cross(fwd,{0,1,0}));up=cross(right,fwd);
  for(int y=0;y<h;y++)for(int x=0;x<w;x++){
   double u=(x-w*.5)/w,v=(y-h*.53)/h;double g=exp(-5*u*u-7*v*v);
   int i=(y*w+x)*3;rgb[i]=.004+.014*g;rgb[i+1]=.009+.035*g;rgb[i+2]=.024+.075*g;
  }
 }
 P project(V p){V d=p-eye;double z=dot(d,fwd);double k=w*1.52/max(.01,z);return{w*.5+k*dot(d,right),h*.51-k*dot(d,up),z};}
 void pixel(int x,int y,double z,C c){if(x<0||x>=w||y<0||y>=h||z<=.05)return;int n=y*w+x;if(z>=depth[n])return;depth[n]=z;rgb[3*n]=c.x;rgb[3*n+1]=c.y;rgb[3*n+2]=c.z;}
 void tri(V a,V b,V c,C base,double emit=0){
  V n=norm(cross(b-a,c-a));V mid=(a+b+c)*(1./3);
  if(dot(n,eye-mid)<0)n=n*(-1);
  V light=norm({-3,6,2}),light2=norm({4,2,-3});
  double diff=max(0.,dot(n,light)),rim=max(0.,dot(n,light2));
  V half=norm(light+norm(eye-mid));double spec=pow(max(0.,dot(n,half)),28);
  C col=base*(.16+.78*diff+.36*rim+emit)+C{.52,.83,1.}*(.5*spec)+C{.02,.08,.19}*(.25*rim);
  P p=project(a),q=project(b),r=project(c);if(min({p.z,q.z,r.z})<.05)return;
  double den=(q.y-r.y)*(p.x-r.x)+(r.x-q.x)*(p.y-r.y);if(abs(den)<1e-9)return;
  int x0=max(0,(int)floor(min({p.x,q.x,r.x}))),x1=min(w-1,(int)ceil(max({p.x,q.x,r.x})));
  int y0=max(0,(int)floor(min({p.y,q.y,r.y}))),y1=min(h-1,(int)ceil(max({p.y,q.y,r.y})));
  for(int y=y0;y<=y1;y++)for(int x=x0;x<=x1;x++){double u=((q.y-r.y)*(x+.5-r.x)+(r.x-q.x)*(y+.5-r.y))/den;double v=((r.y-p.y)*(x+.5-r.x)+(p.x-r.x)*(y+.5-r.y))/den;double k=1-u-v;if(min({u,v,k})>=0)pixel(x,y,1/(u/p.z+v/q.z+k/r.z),col);}
 }
 void box(V p,V s,C c,double e=0){V v[8];for(int i=0;i<8;i++)v[i]=p+V{(i&1?1:-1)*s.x,(i&2?1:-1)*s.y,(i&4?1:-1)*s.z};
  int faces[6][4]={{0,1,3,2},{4,6,7,5},{0,4,5,1},{2,3,7,6},{0,2,6,4},{1,5,7,3}};
  for(auto &f:faces){tri(v[f[0]],v[f[1]],v[f[2]],c,e);tri(v[f[0]],v[f[2]],v[f[3]],c,e);}
 }
 void glow(P p,double rad,C c,double power){if(p.z<.05)return;rad=max(1.,rad);int rr=ceil(rad*3);
  for(int y=max(0,(int)p.y-rr);y<=min(h-1,(int)p.y+rr);y++)for(int x=max(0,(int)p.x-rr);x<=min(w-1,(int)p.x+rr);x++){
   double d=((x-p.x)*(x-p.x)+(y-p.y)*(y-p.y))/(rad*rad);if(d>9)continue;int i=y*w+x;if(depth[i]<p.z-.20)continue;double a=power*exp(-d*1.5);rgb[i*3]+=c.x*a;rgb[i*3+1]+=c.y*a;rgb[i*3+2]+=c.z*a;
  }
 }
 void line(V a,V b,C c,double strength,double radius){P p=project(a),q=project(b);if(min(p.z,q.z)<.05)return;double len=hypot(q.x-p.x,q.y-p.y);int steps=max(1,(int)ceil(len/max(1.,radius*.8)));for(int i=0;i<=steps;i++){double f=(double)i/steps;glow({p.x+(q.x-p.x)*f,p.y+(q.y-p.y)*f,p.z+(q.z-p.z)*f},radius,c,strength*.5);}}
 void orb(V p,double radius,C c,double e){P q=project(p);if(q.z<.1)return;double rad=max(1.,w*1.52*radius/q.z);for(int y=max(0,(int)(q.y-rad));y<=min(h-1,(int)(q.y+rad));y++)for(int x=max(0,(int)(q.x-rad));x<=min(w-1,(int)(q.x+rad));x++){double dx=(x-q.x)/rad,dy=(y-q.y)/rad,d=dx*dx+dy*dy;if(d>1)continue;double nz=sqrt(1-d),l=.35+.75*max(0.,-.45*dx-.55*dy+.7*nz);pixel(x,y,q.z-radius*nz,c*(l+e));}glow({q.x,q.y,q.z-radius},rad*1.65,c,e*.55);}
 void scene(){
  C teal{.025,.8,1.2},gold{.8,.47,.12},dark{.026,.08,.13},metal{.16,.22,.29};
  // Substrate, stacked package, engraved details and separate copper contacts.
  box({0,-.13,0},{2.5,.12,2.5},{.012,.045,.066});
  box({0,.07,0},{1.37,.11,1.37},{.055,.085,.12});
  box({0,.23,0},{1.11,.07,1.11},metal);
  double open=ease(2.8,5.5,t);
  for(int j=0;j<4;j++){double sx=j&1?1:-1,sz=j&2?1:-1;box({sx*(.54+.73*open),.37+.53*open,sz*(.54+.73*open)},{.53,.075,.53},{.13,.20,.27});box({sx*(.54+.73*open),.449+.53*open,sz*(.54+.73*open)},{.46,.008,.46},{.033,.10,.15});}
  box({0,.30,0},{.53,.035,.53},{.04,.23,.33},.65*open);
  for(int j=0;j<12;j++){double x=-.99+j*.18;for(int side=0;side<4;side++){double sg=side%2?1:-1;V a=side<2?V{x,.105,sg*1.12}:V{sg*1.12,.105,x};V b=side<2?V{x,.012,sg*2.37}:V{sg*2.37,.012,x};V pin=side<2?V{x,.12,sg*1.49}:V{sg*1.49,.12,x};
    box(pin,side<2?V{.038,.052,.23}:V{.23,.052,.038},gold);
    box((a+b)*.5,side<2?V{.012,.006,.63}:V{.63,.006,.012},{.07,.20,.24});
    double u=fmod(t*.82+j*.11+side*.2,1.);double power=ease(.3,1.7,t)*(.9+.3*sin(t*4+j));
    V p=b+(a-b)*u;line(p,p+(a-b)*.12,teal,power,w*.0035);glow(project(p),w*.009,teal,power*.85);
  }}
  // Board vias and luminous rim. Geometry stays fixed while illumination travels.
  for(int i=0;i<9;i++)for(int j=0;j<9;j++){double x=-2.2+i*.55,z=-2.2+j*.55;if(abs(x)<1.5&&abs(z)<1.5)continue;box({x,.001,z},{.045,.014,.045},{.13,.23,.25});}
  double grow=ease(3.45,7.6,t);double light=ease(2.5,4.0,t);
  orb({0,.44,0},.12+grow*.06,{.08,.7,1.1},2*light);
  if(grow>.002){
   vector<V> nodes;vector<double> activation;
   // Four spatial layers, different rings, animated expansion from the die.
   for(int layer=0;layer<5;layer++){int count=layer==0?1:layer==4?5:7;double u=layer/4.;for(int i=0;i<count;i++){
    double phase=2*PI*i/count+layer*.71+.24*t;
    double r=(layer==0?0:1.04*sin(PI*(.12+.78*u))+.12)*grow;
    double a=ease(3.45+layer*.55,4.5+layer*.55,t);
    V p={r*cos(phase)*a,.47+(2.6*u+.07*sin(phase*2+t))*grow*a,r*sin(phase)*a};
    nodes.push_back(p);activation.push_back(a);
   }}
   int first[]={0,1,8,15,22},counts[]={1,7,7,7,5};
   for(int l=0;l<4;l++)for(int i=0;i<counts[l];i++)for(int k=0;k<2;k++){
    int a=first[l]+i,b=first[l+1]+(i*2+k+l)%counts[l+1];double s=activation[b];if(s<.02)continue;
    C col=l%2?C{.19,.47,1.0}:teal;
    line(nodes[a],nodes[b],col,.25*s,w*.0025);
    double p=fmod(t*.83+i*.17+k*.31+l*.27,1.);
    V pulse=nodes[a]+(nodes[b]-nodes[a])*p;orb(pulse,.020,col,1.2*s);
   }
   for(size_t i=0;i<nodes.size();i++)if(activation[i]>.01){double beat=.7+.3*sin(t*4.4+i*.8);orb(nodes[i],(.035+.021*beat)*activation[i],i%4?teal:C{.47,.24,1.3},1.6*activation[i]);}
   // A final orbital halo, with depth and a travelling wave.
   for(int k=0;k<84;k++){double a=k*2*PI/84,b=(k+1)*2*PI/84;double r=1.38*grow;V p={r*cos(a),1.6+.24*sin(a*2+t),r*sin(a)},q={r*cos(b),1.6+.24*sin(b*2+t),r*sin(b)};line(p,q,teal,.16*ease(6,8.5,t)*(.5+.5*sin(a-t*2)),w*.0017);}
  }
 }
 void write(){printf("P6\n%d %d\n255\n",w,h);vector<unsigned char> bytes(rgb.size());for(int y=0;y<h;y++)for(int x=0;x<w;x++){double u=(x-w*.5)/(w*.5),v=(y-h*.5)/(h*.5);double vig=max(.40,1-.28*u*u-.23*v*v);for(int c=0;c<3;c++){int i=(y*w+x)*3+c;double a=max(0.,rgb[i]*vig);a=a/(1+a);bytes[i]=(unsigned char)(255*pow(a,.52));}}fwrite(bytes.data(),1,bytes.size(),stdout);}
};
int main(int argc,char**argv){if(argc!=2)return 2;int w=atoi(argv[1]);if(w<180||w>1080||w%18)return 2;for(int i=0;i<240;i++){Render r(w,w*16/9,i/24.);r.scene();r.write();}return fflush(stdout)!=0;}
