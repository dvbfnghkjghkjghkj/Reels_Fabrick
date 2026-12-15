#include <algorithm>
#include <array>
#include <cmath>
#include <iostream>
#include <vector>
using namespace std;
constexpr int W=540,H=960;
struct V{double x,y,z; V operator+(V b)const{return{x+b.x,y+b.y,z+b.z};}};
struct C{int r,g,b;};
vector<unsigned char> img(W*H*3);
double clampd(double t){return clamp(t,0.,1.);}
double smooth(double t){t=clampd(t);return t*t*(3-2*t);}
double mix(double a,double b,double t){return a+(b-a)*t;}
void pix(int x,int y,C c,double a=1){if(x<0||y<0||x>=W||y>=H)return;int n=(y*W+x)*3;img[n]=mix(img[n],c.r,a);img[n+1]=mix(img[n+1],c.g,a);img[n+2]=mix(img[n+2],c.b,a);}
struct P{double x,y,z;};
double yaw, pitch, zoom;
P project(V v){double x=v.x*cos(yaw)-v.z*sin(yaw),z=v.x*sin(yaw)+v.z*cos(yaw),y=v.y*cos(pitch)-z*sin(pitch);z=v.y*sin(pitch)+z*cos(pitch)+8;double f=zoom/max(1.,z);return{270+x*f,420-y*f,z};}
void line(P a,P b,C c,int thick=1,double alpha=1){int n=max(1,(int)max(abs(a.x-b.x),abs(a.y-b.y)));n=min(n,2500);for(int i=0;i<=n;i++){double f=(double)i/n;int x=mix(a.x,b.x,f),y=mix(a.y,b.y,f);for(int dy=-thick;dy<=thick;dy++)for(int dx=-thick;dx<=thick;dx++)if(dx*dx+dy*dy<=thick*thick)pix(x+dx,y+dy,c,alpha);}}
void tri(P a,P b,P c,C color,double alpha){double d=(b.y-c.y)*(a.x-c.x)+(c.x-b.x)*(a.y-c.y);if(abs(d)<.1)return;int l=max(0,(int)floor(min({a.x,b.x,c.x}))),r=min(W-1,(int)ceil(max({a.x,b.x,c.x}))),t=max(0,(int)floor(min({a.y,b.y,c.y}))),bt=min(H-1,(int)ceil(max({a.y,b.y,c.y})));for(int y=t;y<=bt;y++)for(int x=l;x<=r;x++){double u=((b.y-c.y)*(x-c.x)+(c.x-b.x)*(y-c.y))/d,v=((c.y-a.y)*(x-c.x)+(a.x-c.x)*(y-c.y))/d;if(u>=0&&v>=0&&u+v<=1)pix(x,y,color,alpha);}}
void quad(V a,V b,V c,V d,C color,double alpha=.9){P A=project(a),B=project(b),D=project(d),E=project(c);tri(A,B,E,color,alpha);tri(A,E,D,color,alpha);}
const C cyan{78,235,222},violet{149,112,255},amber{255,182,85},ink{17,34,57},white{208,237,251};
void box(V p,V s,C col){array<V,8> v;for(int i=0;i<8;i++)v[i]=p+V{(i&1?1:-1)*s.x/2,(i&2?1:-1)*s.y/2,(i&4?1:-1)*s.z/2};int faces[6][4]={{0,1,3,2},{4,5,7,6},{0,1,5,4},{2,3,7,6},{0,2,6,4},{1,3,7,5}};array<pair<double,int>,6> order;for(int f=0;f<6;f++){double z=0;for(int j:faces[f])z+=project(v[j]).z;order[f]={z,f};}sort(order.rbegin(),order.rend());for(auto [z,f]:order){auto a=faces[f];C c{(int)(col.r*(.14+.055*f)),(int)(col.g*(.14+.055*f)),(int)(col.b*(.14+.055*f))};quad(v[a[0]],v[a[1]],v[a[2]],v[a[3]],c,.97);for(int j=0;j<4;j++)line(project(v[a[j]]),project(v[a[(j+1)%4]]),col,1,.75);}}
void panel(V p,double w,double h,C col,int rows,double phase){box(p,{w,h,.10},col);double z=p.z-.065;for(int i=0;i<rows;i++){double yy=p.y+h*.31-i*h*.60/max(1,rows-1),len=w*(.28+.5*(.5+.5*sin(i*3.1+phase)));line(project({p.x-w*.36,yy,z}),project({p.x-w*.36+len,yy,z}),col,1,.75);}}
void link(V a,V b,double t,C col){line(project(a),project(b),col,1,.28);double u=fmod(t*.8,1.);V p{mix(a.x,b.x,u),mix(a.y,b.y,u),mix(a.z,b.z,u)};auto q=project(p);for(int y=-3;y<=3;y++)for(int x=-3;x<=3;x++)if(x*x+y*y<=9)pix(q.x+x,q.y+y,col,.9);}
int main(){double bounds[7];for(double &b:bounds)if(!(cin>>b))return 2;for(int frame=0;frame<1353;frame++){double t=frame/30.;int s=0;while(s<5&&t>=bounds[s+1])s++;double u=clampd((t-bounds[s])/max(.1,bounds[s+1]-bounds[s]));yaw=.25*sin(t*.42)+.18;pitch=.12+.05*cos(t*.7);zoom=710+30*sin(t*.4);
for(int y=0;y<H;y++)for(int x=0;x<W;x++){double v=exp(-((x-270.)*(x-270.)/74000+(y-410.)*(y-410.)/240000));int i=(y*W+x)*3;img[i]=7+12*v;img[i+1]=13+20*v;img[i+2]=26+33*v;}
for(int i=-9;i<=9;i++){line(project({i*.55,-2.5,-4}),project({i*.55,-2.5,6}),cyan,0,.13);line(project({-5,-2.5,i*.6}),project({5,-2.5,i*.6}),cyan,0,.13);}
for(int i=0;i<56;i++){double a=i*2.39996;V p{3.1*cos(a),2.5*sin(a),sin(a*2+t*.25)*2.8+1};P q=project(p);pix(q.x,q.y,white,.45+.25*sin(t*2+i));}
if(s==0){double collapse=smooth((u-.56)/.44);for(int i=0;i<12;i++){double a=i*2.39996+t*.32;double r=(1.1+.5*sin(i))* (1-collapse);V p{r*cos(a),mix((i%5-2)*.75,.05,collapse),r*sin(a)+1.4};panel(p,mix(1.7,.3,collapse),mix(.83,.16,collapse),i%3==0?violet:cyan,4,t+i);}panel({0,0,-.8},mix(.65,4.1,collapse),mix(.35,.8,collapse),cyan,1,t);}
if(s==1){box({0,0,1},{1.4,1.4,1.4},violet);for(int i=0;i<7;i++){double a=i*6.283/7+t*.7;V p{2.1*cos(a),1.75*sin(a),.25};link(p,{0,0,1},t+i*.14,cyan);if(u>i*.09)panel(p,.95,.6,cyan,3,t+i);}panel({0,-1.7,-.6},3.8,.65,amber,1,t);}
if(s==2){V p[4]={{-1.6,.9,.4},{1.5,.9,.4},{-1.6,-.9,.4},{1.5,-.9,.4}};for(int i=0;i<4;i++){double q=smooth((u-i*.12)/.28);V a{mix(3.4*cos(i*1.57),p[i].x,q),mix(2.6*sin(i*1.57),p[i].y,q),mix(3.,p[i].z,q)};panel(a,1.4,.95,i%2?cyan:violet,3,t+i);link(a,{0,0,1.6},t+i*.4,amber);}box({0,0,1.6},{.9,.9,.9},cyan);}
if(s==3){double q=smooth(u/.4);panel({0,0,mix(2.5,-.4,q)},4.2,3.1,cyan,5,t);panel({-.98,.25,-.6},1.7,1.8,violet,5,t);panel({.95,.25,-.6},1.6,1.8,cyan,4,t);box({.8,-1.1,-.7},{1.4,.35,.15},u>.55?cyan:amber);}
if(s==4){for(int i=0;i<10;i++){double q=smooth((u-i*.035)/.55);V p{mix((i%5-2)*.83,0.,q),mix((i/5-.5)*1.6,(i-4.5)*.24,q),mix(1.6-.4*(i%3),-.3,q)};panel(p,mix(.68,3.6,q),.18,i%2?cyan:violet,1,t+i);}}
if(s==5){double q=smooth(u/.45);panel({0,0,mix(2.,-.75,q)},4.15,1.15,cyan,1,t);if(fmod(t,.85)<.5)line(project({-1.7,.28,-.85}),project({-1.7,-.25,-.85}),white,2);}
cout<<"P6\n"<<W<<" "<<H<<"\n255\n";cout.write((char*)img.data(),img.size());} }
