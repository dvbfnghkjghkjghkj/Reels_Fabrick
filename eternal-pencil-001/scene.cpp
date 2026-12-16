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

static void appendHand(Anatomy::Actor& dst,const Anatomy::Actor& local,const Basis& b){
    dst.tris.reserve(dst.tris.size()+local.tris.size());
    for(const Face& src:local.tris){
        Face f=src;
        f.p=b.at(src.p); f.q=b.at(src.q); f.r=b.at(src.r);
        f.n=b.dir(src.n); f.l=b.dir(src.l); f.k=b.dir(src.k);
        dst.tris.push_back(f);
    }
}

static Anatomy::Actor handLocal;
static A::Cup handRig;
static bool handReady=false;
static void prepareHand(){
    if(handReady)return;
    handLocal.spans=true;
    handRig.sculpt(handLocal,Basis{},.64f);
    handReady=true;
}

static Frame shotErase(int w,int h,float t,int ss){
    prepareHand();
    Anatomy::Actor s;s.spans=true;
    paper(s);
    float write=ease(.16f,1.42f,t);
    float erase=ease(2.05f,4.72f,t);
    float flip=ease(1.28f,1.98f,t);
    float targetX=t<1.55f?mix(-.55f,.55f,write):mix(.55f,-.55f,erase);
    Basis hand;
    hand.p=V(targetX-.62f,1.10f,-1.36f);
    hand.x=V(1,0,0);
    hand.y=V(0,.7071068f,.7071068f);
    hand.z=V(0,-.7071068f,.7071068f);
    handRig.hand=hand;
    appendHand(s,handLocal,hand);

    Basis b;
    b.p=hand.at(V(.62f,.20f,0));
    b.x=hand.x;
    b.y=rotate(-hand.z,hand.x,pi*flip);
    b.z=unit(cross(b.x,b.y));
    pencil(s,b);

    // Graphite line is laid down by the writing point, then lightened only
    // after the built-in eraser has physically crossed each section.
    constexpr int SEG=52;
    for(int i=0;i<SEG;i++){
        float u0=float(i)/SEG,u1=float(i+1)/SEG,um=(u0+u1)*.5f;
        if(t<1.55f && um>write)continue;
        float visible=1.f;
        if(t>1.85f){
            float frontier=1.f-erase;
            visible=1.f-ease(frontier-.055f,frontier+.055f,um);
        }
        if(visible<.015f)continue;
        V a(-.55f+1.10f*u0,.0045f,.025f*sinf(pi*u0));
        V c(-.55f+1.10f*u1,.0045f,.025f*sinf(pi*u1));
        s.wire(1,7,[&](float v){return mix(a,c,v);},.0034f*max(.18f,visible),
               Ink(V(.19f,.19f,.20f)*visible,GRAPHITE));
    }

    // Fine graphite crumbs gather beside the rubbing contact; their positions
    // drift with the motion rather than appearing as a graphic wipe.
    if(t>2.05f){
        float x=mix(.55f,-.55f,erase);
        float z=.025f*sinf(pi*(1.f-erase));
        for(int i=0;i<26;i++){
            float seed=float(i);
            float age=.25f+.75f*randf(i+43);
            float dx=(randf(i+17)-.5f)*(.035f+.11f*age);
            float dz=(randf(i+71)-.5f)*(.028f+.09f*age);
            float yy=.008f+.035f*age;
            float radius=.0025f+.0035f*randf(i+101);
            s.bulb(Basis{},V(x+dx,yy,z+dz),V(radius,radius*.7f,radius),Ink(0x777777,DUST),8,5);
        }
    }

    Camera cam;
    V aim=V(.02f+.07f*sinf(t*.65f),.63f,0.02f);
    cam.look(aim+V(.22f,2.92f,5.35f),aim,43.5f,-.018f);
    Sun sun={unit(V(-.56f,1.f,.42f)),O,5.9f,900,.0008f,200};
    ProductShader shader{s,handRig,sun.dir};
    return finish(expose(s,cam,sun,w,h,shader,ss,.0045f),.045f,.035f,.0025f,.92f,.72f);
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
    cam.look(aim+V(-.30f+.52f*u,2.72f,5.15f-.12f*u),aim,48.f,-.022f+.035f*u);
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
