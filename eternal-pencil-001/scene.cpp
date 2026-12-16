#include "../cpp-upstream/skills/code-to-video-cpp/library/source/77/optics.hpp"
#include "../cpp-upstream/skills/code-to-video-cpp/library/source/77/hand.hpp"
#include "../cpp-upstream/skills/code-to-video-cpp/library/source/77/catch.hpp"
#include <cstdio>
#include <cstdlib>
#include <cmath>
#include <vector>
#include <string>

enum Material { PAPER=1, BLACK_METAL=2, CHROME=3, RUBBER=4, GRAPHITE=5, SLOT=6, DUST=7, CONTACT=8 };

static float stripLight(V q,float angle,float y,float width,float length,float blur){
    float u=q.x*cosf(angle)-q.z*sinf(angle);
    float v=q.x*sinf(angle)+q.z*cosf(angle);
    if(v<=0.f)return 0.f;
    return ease(-blur,blur,width*v-fabsf(u))*ease(-blur,blur,length*v-fabsf(q.y-y*v));
}

struct ProductShader {
    Anatomy::Actor& skinScene;
    A::Cup& hand;
    V sunDir;
    V sky(V ray){
        float g=ease(-.42f,.92f,ray.y);
        V c=mix(rgb(0xfafafa),rgb(0xe5e9ed),g*.56f);
        c+=V(.028f)*pulse(ray.x-.55f,.12f,.09f);
        c+=V(.021f)*pulse(ray.x+.63f,.15f,.08f);
        return c;
    }
    V surface(Pixel a,const Raster& z){
        int m=a.ink.mat;
        if(m==A::RECEIVE){
            a.ink=Ink(hand.colour(a.p,a.n),Anatomy::SKIN);
            m=Anatomy::SKIN;
        }
        if(m>=Anatomy::SKIN && m<=Anatomy::HEM)
            return skinScene.touch(a,z,V(.43f,.37f,.33f),V(.96f,.86f,.77f),V(.72f,.83f,.98f));

        V n=a.n,ref=reflect(a.ray,n),base=a.ink.color;
        float diffuse=sat(a.nd)*(.22f+.78f*a.l);
        float edge=1.f-a.nv;
        float soft=stripLight(ref,-2.48f,.54f,.225f,2.4f,.12f);
        float cool=stripLight(ref,1.67f,.27f,.249f,2.01f,.15f);
        float top=stripLight(rotate(ref,X,1.52f),-.1f,.16f,1.84f,.254f,.16f);
        float dark=stripLight(ref,-.64f,.28f,.21f,.97f,.2f);

        if(m==PAPER){
            float fibre=.012f*nr(a.p*116.f)+.006f*nr(a.p*287.f)+.004f*sinf(a.p.x*231.f+a.p.z*93.f);
            V c=base*(.87f+.13f*diffuse+fibre);
            c+=V(.018f,.019f,.021f)*soft;
            return c;
        }
        if(m==BLACK_METAL){
            V c=base*(.045f+.14f*diffuse);
            c+=V(1.f,.985f,.96f)*(.88f*soft+.72f*top);
            c+=V(.47f,.64f,.86f)*(.86f*cool);
            c+=V(.18f,.22f,.29f)*(.17f*dark+.20f*powf(edge,5.f));
            return c;
        }
        if(m==CHROME){
            V c=base*(.10f+.28f*diffuse);
            c+=V(1.f,.99f,.96f)*(1.12f*soft+.98f*top+.18f*dark);
            c+=V(.60f,.76f,.96f)*(.82f*cool);
            c+=V(.13f,.16f,.2f)*powf(edge,4.f);
            return c;
        }
        if(m==RUBBER){
            float texture=1.f+.022f*nr(a.p*142.f)+.009f*nr(a.p*311.f);
            return base*(.60f+.37f*diffuse)*texture+V(.16f)*powf(sat(dot(ref,unit(V(-.5f,1.f,.4f)))),14.f);
        }
        if(m==GRAPHITE){
            float grain=1.f+.045f*nr(a.p*93.f);
            return base*(.27f+.48f*diffuse)*grain+V(.075f)*powf(sat(dot(ref,unit(V(-.4f,1.f,.3f)))),10.f);
        }
        if(m==SLOT){
            return base*(.32f+.4f*diffuse)+V(.28f,.32f,.36f)*(.22f*soft+.15f*top);
        }
        if(m==DUST || m==CONTACT){
            return base*(.42f+.52f*diffuse);
        }
        return base*(.3f+.7f*diffuse);
    }
};

static void paper(Anatomy::Actor& s,float width=8.f,float depth=8.f){
    s.grid(72,72,[&](float u,float v){
        return V((u-.5f)*width,0.f,(.5f-v)*depth);
    },Ink(0xfaf9f7,PAPER));
}

static void pencil(Anatomy::Actor& s,Basis b){
    // One continuous black metal barrel with rounded shoulders and a tapered nose.
    s.turn(b,{{.001f,-1.45f},{.064f,-1.45f},{.085f,-1.425f},{.094f,-1.385f},
              {.096f,-1.32f},{.096f,1.16f},{.101f,1.205f},{.104f,1.265f},
              {.101f,1.315f},{.087f,1.345f},{.001f,1.345f}},
           Ink(0x080a0e,BLACK_METAL),144);
    // Rear collar and the visible end of the built-in eraser.
    s.turn(b,{{.001f,1.285f},{.086f,1.285f},{.092f,1.302f},{.092f,1.333f},{.001f,1.333f}},
           Ink(0x3c444c,CHROME),96);
    s.turn(b,{{.001f,1.33f},{.060f,1.33f},{.068f,1.35f},{.067f,1.68f},{.061f,1.725f},{.001f,1.73f}},
           Ink(0xf1f0eb,RUBBER),112);
    // Metal nose and graphite writing point.
    s.turn(b,{{.001f,-1.63f},{.035f,-1.63f},{.051f,-1.60f},{.065f,-1.55f},
              {.074f,-1.48f},{.087f,-1.42f},{.095f,-1.37f},{.001f,-1.37f}},
           Ink(0x9ca5ad,CHROME),112);
    s.turn(b,{{.001f,-1.82f},{.004f,-1.79f},{.015f,-1.74f},{.029f,-1.68f},
              {.041f,-1.62f},{.047f,-1.58f},{.001f,-1.58f}},
           Ink(0x303338,GRAPHITE),96);
    // Silver clip: two narrow rails and a curved bridge, fixed to the cap.
    s.wire(56,10,[&](float u){
        float y=1.25f-.55f*u;
        return b.at(V(-.034f-.018f*sinf(pi*u),y,.085f+.018f*sinf(pi*u)));
    },.0125f,Ink(0xd6dde3,CHROME));
    s.wire(56,10,[&](float u){
        float y=1.25f-.55f*u;
        return b.at(V(.034f+.018f*sinf(pi*u),y,.085f+.018f*sinf(pi*u)));
    },.0125f,Ink(0xd6dde3,CHROME));
    s.wire(18,8,[&](float u){
        return b.at(V(-.034f+.068f*u,1.25f,.085f));
    },.0125f,Ink(0xd6dde3,CHROME));
    // The small pale inset visible on the barrel.
    Basis slot=b.shift(V(0.f,-.23f,.095f));
    s.rounded(slot,O,V(.033f,.155f,.012f),.014f,Ink(0xe8ecef,SLOT),4);
}

static void spareNib(Anatomy::Actor& s,Basis b,float scale=1.f){
    // One spare graphite tip with its short threaded metal base.
    auto sc=[&](V p){return V(p.x*scale,p.y*scale,p.z*scale);};
    s.turn(b,{sc(V(.001f,-.15f)),sc(V(.048f,-.15f)),sc(V(.059f,-.128f)),
              sc(V(.061f,-.035f)),sc(V(.055f,.018f)),sc(V(.001f,.035f))},
           Ink(0x9da6ae,CHROME),72);
    for(int i=0;i<4;i++){
        float y=(-.112f+i*.026f)*scale;
        s.hoop(b.at(V(0,y,0)),b.x,b.z,.060f*scale,.0031f*scale,Ink(0x4a5159,BLACK_METAL),36,5);
    }
    s.turn(b,{sc(V(.001f,.025f)),sc(V(.049f,.025f)),sc(V(.045f,.06f)),
              sc(V(.034f,.13f)),sc(V(.022f,.21f)),sc(V(.010f,.275f)),sc(V(.001f,.292f))},
           Ink(0x35383c,GRAPHITE),72);
}

static A::Cup handRig;
static void grip(Anatomy::Actor& s,const Basis& b,float axial,float loosen){
    Basis g=b.shift(V(0,axial,0));
    auto p=[&](float x,float y,float z){return g.at(x,y,z);};
    s.skin=Ink(0xc9a18b,Anatomy::SKIN);
    s.crease=Ink(0x986952,Anatomy::JOINT);
    s.nail=Ink(0xe4b6a5,Anatomy::NAIL);
    // Palm and forearm share one wrist; the forearm continues beyond the crop.
    Basis wrist{p(1.02f,.02f,0),-g.x,g.z,g.y};
    s.palm(wrist,.87f,.035f);
    s.bulb(g,V(.53f,.12f,-.015f),V(.31f,.29f,.19f),s.skin,36,26);
    s.grid(44,30,[&](float u,float v){
        float a=tau*u;
        float x=.91f+2.55f*v;
        float r=.17f+.105f*ease(0,1,v);
        return p(x,.02f+.10f*v+r*1.12f*cosf(a),r*sinf(a));
    },s.skin,true);
    Ink sleeve(0x344653,CONTACT);
    s.grid(44,26,[&](float u,float v){
        float a=tau*u,r=.225f+.105f*v;
        return p(1.48f+2.25f*v,.04f+.10f*v+r*1.12f*cosf(a),r*sinf(a));
    },sleeve,true);
    // Opposed thumb and index pads have a common cylinder as their contact constraint.
    float gap=.18f+.025f*loosen;
    s.finger(p(.61f,.17f,-.09f),p(.43f,.29f,-.20f),
             p(.21f,.24f,-.22f),p(.018f,.14f,-gap),-g.z,.108f,.65f,true);
    s.finger(p(.45f,.23f,.12f),p(.30f,.29f,.25f),
             p(.10f,.26f,.26f),p(.018f,.19f,gap),g.z,.102f,.65f);
    s.finger(p(.44f,.035f,.15f),p(.30f,-.01f,.26f),
             p(.10f,-.085f,.24f),p(.015f,-.15f,gap),g.z,.105f,.58f);
    s.finger(p(.48f,-.18f,.12f),p(.34f,-.26f,.25f),
             p(.18f,-.35f,.25f),p(.15f,-.40f,.13f),g.z,.093f,.2f);
    s.finger(p(.53f,-.35f,.075f),p(.40f,-.43f,.19f),
             p(.29f,-.51f,.20f),p(.24f,-.54f,.10f),g.z,.078f,.15f);
}

static Frame shotErase(int w,int h,float t,int ss){
    Anatomy::Actor s;s.spans=true;
    paper(s,12.f,12.f);
    float write=ease(.10f,1.30f,t),erase=ease(2.15f,4.55f,t);
    float flip=ease(1.35f,2.04f,t);
    float stroke=t<1.6f?write:1.f-erase;
    float rub=sin(t*19.f)*.052f*ease(2.15f,2.4f,t)*(1-ease(4.3f,4.55f,t));
    V target(-.65f+1.30f*stroke+rub,.006f,.04f*sinf(pi*stroke));
    V initial=unit(V(.20f,.88f,-.43f));
    V pivot=unit(X-initial*dot(X,initial));
    V axis=rotate(initial,pivot,pi*flip);
    float axial=mix(-1.82f,1.73f,flip);
    V centre=target-axis*axial;
    // Keep the entire pencil above the paper during the reversal.
    centre.y=max(-axis.y*(-1.82f),-axis.y*1.73f)+.008f+.40f*sinf(pi*flip);
    Basis b{centre,pivot,axis,unit(cross(pivot,axis))};
    pencil(s,b);
    grip(s,b,mix(-.83f,.77f,flip),sinf(pi*flip));

    // Continuous graphite deposit; removed only behind the eraser contact.
    float end=write;
    if(t>=1.35f)end=1.f-erase;
    for(int i=0;i<100;i++){
        float a=float(i)/100.f,c=min(float(i+1)/100.f,end);
        if(c<=a)continue;
        float x0=-.65f+1.30f*a,x1=-.65f+1.30f*c;
        float z0=.04f*sinf(pi*a),z1=.04f*sinf(pi*c);
        float r=.008f+.003f*randf(i+15);
        s.quad(V(x0,.003f,z0-r),V(x1,.003f,z1-r),V(x1,.003f,z1+r),V(x0,.003f,z0+r),Ink(0x64636a,CONTACT));
    }
    if(t>2.15f && t<4.8f){
        for(int i=0;i<24;i++){
            float dx=(randf(i+17)-.5f)*.16f;
            float dz=(randf(i+71)-.5f)*.11f;
            float r=.003f+.003f*randf(i+101);
            s.bulb(Basis{},V(target.x+dx,r,target.z+dz),V(r,r*.6f,r),Ink(0x99928a,DUST),8,5);
        }
    }
    Camera cam;
    V aim=V(.30f+.16f*target.x,.91f,.02f);
    cam.look(aim+V(.15f,2.35f,4.30f),aim,34.f,-.035f);
    Sun sun={unit(V(-.56f,1.f,.42f)),O,5.9f,900,.0008f,200};
    ProductShader shader{s,handRig,sun.dir};
    return finish(expose(s,cam,sun,w,h,shader,ss,.0035f),.035f,.035f,.002f,.92f,.72f);
}

static Frame shotKit(int w,int h,float t,int ss){
    Anatomy::Actor s;s.spans=true;paper(s);
    Basis b;
    b.p=V(-.10f,.14f,0.f);b.x=V(0,-1,0);b.y=V(1,0,0);b.z=V(0,0,1);
    pencil(s,b);
    Basis n1;n1.p=V(-.52f,.066f,.62f);n1.x=V(0,-1,0);n1.y=V(1,0,0);n1.z=V(0,0,1);
    Basis n2=n1;n2.p=V(.48f,.066f,.62f);
    spareNib(s,n1,.92f);spareNib(s,n2,.92f);

    float u=sat(t/4.f);
    V aim=V(.06f*(u-.5f),.15f,.22f);
    Camera cam;
    cam.look(aim+V(-.30f+.52f*u,3.8f,3.2f-.12f*u),aim,40.f,-.022f+.035f*u);
    Sun sun={unit(V(-.56f,1.f,.42f)),O,5.9f,900,.0008f,200};
    ProductShader shader{s,handRig,sun.dir};
    return finish(expose(s,cam,sun,w,h,shader,ss,.006f),.055f,.045f,.0025f,.92f,.72f);
}

static Frame shotHero(int w,int h,float t,int ss){
    Anatomy::Actor s;s.spans=true;paper(s,9.f,9.f);
    float u=sat(t/3.f);
    V axis=unit(V(.22f,.87f,.45f));
    V z=unit(V(0,0,1)-axis*dot(axis,V(0,0,1)));
    V x=unit(cross(axis,z));
    Basis b;b.p=V(0,1.56f,0);b.x=x;b.y=axis;b.z=z;
    pencil(s,b);

    V aim=V(.02f,.99f,0);
    float a=-.28f+.50f*u;
    Camera cam;
    cam.look(aim+V(2.45f*cosf(a),2.52f,5.15f+2.45f*sinf(a)),aim,43.f,-.025f+.05f*u);
    Sun sun={unit(V(-.56f,1.f,.42f)),O,6.1f,1024,.0007f,200};
    ProductShader shader{s,handRig,sun.dir};
    return finish(expose(s,cam,sun,w,h,shader,ss,.007f),.075f,.055f,.0022f,.92f,.72f);
}

int main(int argc,char** argv){
    if(argc!=4)return 2;
    const char* mode=argv[1];
    int w=atoi(argv[2]),h=atoi(argv[3]);
    if(w<16||h<16)return 2;
    bool test=std::string(mode)=="motion-test";
    int frames=test?120:288;
    int ss=test?1:2;
    for(int i=0;i<frames;i++){
        float t=float(i)/24.f;
        Frame f;
        if(t<5.f)f=shotErase(w,h,t,ss);
        else if(test)break;
        else if(t<9.f)f=shotKit(w,h,t-5.f,ss);
        else f=shotHero(w,h,t-9.f,ss);
        f.output();
        if(i%24==0)fprintf(stderr,"rendered frame %d/%d\n",i+1,frames);
    }
    return 0;
}
