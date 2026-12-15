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
int main(){double bounds[7];for(double &b:bounds)if(!(cin>>b))return 2;for(int frame=0;frame<1353;frame++){double t=frame/30.;int s=0;while(s<5&&t>=bounds[s+1])s++;double u=clampd((t-bounds[s])/max(.1,bounds[s+1]-bounds[s]));yaw=.09;pitch=.18;zoom=710;
for(int y=0;y<H;y++)for(int x=0;x<W;x++){double v=exp(-((x-270.)*(x-270.)/74000+(y-410.)*(y-410.)/240000));int i=(y*W+x)*3;img[i]=7+12*v;img[i+1]=13+20*v;img[i+2]=26+33*v;}
for(int i=-9;i<=9;i++){line(project({i*.55,-2.5,-4}),project({i*.55,-2.5,6}),cyan,0,.13);line(project({-5,-2.5,i*.6}),project({5,-2.5,i*.6}),cyan,0,.13);}
// Anchored stage: no independent floating geometry. The meaningful objects are the depth-layered UI in Remotion.
yaw=.09; pitch=.18; zoom=710;
quad({-3.1,-2.35,-1.7},{3.1,-2.35,-1.7},{3.1,-2.35,3.8},{-3.1,-2.35,3.8},{20,39,58},.94);
for(int i=-5;i<=5;i++)line(project({i*.55,-2.34,-1.7}),project({i*.55,-2.34,3.8}),cyan,0,.10);
cout<<"P6\n"<<W<<" "<<H<<"\n255\n";cout.write((char*)img.data(),img.size());} }
