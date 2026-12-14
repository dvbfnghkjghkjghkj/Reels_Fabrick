#include <cairo/cairo.h>
#include <algorithm>
#include <cmath>
#include <cstdio>
using namespace std;
cairo_t* c;
void color(unsigned v){cairo_set_source_rgb(c,(v>>16)/255.,((v>>8)&255)/255.,(v&255)/255.);}
void fill(unsigned v){color(v);cairo_fill_preserve(c);color(0x263044);cairo_set_line_width(c,3);cairo_stroke(c);}
void rect(double x,double y,double w,double h,unsigned v){cairo_rectangle(c,x,y,w,h);fill(v);}
void oval(double x,double y,double w,double h,unsigned v){cairo_save(c);cairo_translate(c,x,y);cairo_scale(c,w,h);cairo_arc(c,0,0,1,0,6.2831853);cairo_restore(c);fill(v);}
void line(double x,double y,double a,double b,unsigned v,double width){color(v);cairo_set_line_width(c,width);cairo_set_line_cap(c,CAIRO_LINE_CAP_ROUND);cairo_move_to(c,x,y);cairo_line_to(c,a,b);cairo_stroke(c);}
void path(const char* dummy){} 
double ease(double t,double a,double b){double u=clamp((t-a)/(b-a),0.,1.);return u*u*(3-2*u);}
void text(double x,double y,const char* s,int size,unsigned v){color(v);cairo_select_font_face(c,"DejaVu Sans",CAIRO_FONT_SLANT_NORMAL,CAIRO_FONT_WEIGHT_BOLD);cairo_set_font_size(c,size);cairo_move_to(c,x,y);cairo_show_text(c,s);}
void card(double x,double y,double a){cairo_save(c);cairo_translate(c,x,y);cairo_rotate(c,a);rect(-42,-26,84,52,0x236e83);rect(-32,-13,19,15,0xf5c15d);line(-30,12,24,12,0xb4e9e9,3);text(-30,22,"•••• 4821",8,0xffffff);oval(25,-12,7,7,0xf1ad48);oval(33,-12,7,7,0xf07f5b);cairo_restore(c);}
void room(){rect(-10,-10,560,980,0xe8c5a1);rect(0,0,540,95,0xc3a087);rect(35,110,220,300,0x705349);rect(46,121,198,278,0x91c5df);rect(48,290,195,108,0x7499ba);for(int i=0;i<5;i++){rect(50+i*39,230+(i%3)*22,31,105,0x6a8ca7);}line(145,122,145,398,0xffe6c5,9);line(46,260,244,260,0xffe6c5,9);rect(28,405,235,12,0x9b694c);rect(318,140,200,12,0x835844);for(int i=0;i<6;i++)rect(326+i*26,82+(i%3)*9,21,58-(i%3)*9,i%2?0x527a90:0xb95e47);rect(340,300,126,150,0xf7dfb4);rect(350,310,106,130,0x779a83);oval(403,370,33,38,0xe1b76c);rect(0,730,540,230,0x9d7358);for(int i=0;i<6;i++)line(i*100,730,i*150-100,960,0x795742,2);}
void hero(double t){double shock=ease(t,3.2,3.5),sad=ease(t,4.2,5.6),reach=ease(t,.5,1.7),pull=ease(t,3.5,4.5);double hx=185-15*shock+10*sad,hy=385-12*shock+19*sad;
rect(69,500,130,240,0x526071);oval(160,682,92,55,0x263b58);
cairo_move_to(c,115,480);cairo_curve_to(c,66,490,62,555,75,641);cairo_line_to(c,259,650);cairo_curve_to(c,280,550,262,493,209,480);cairo_close_path(c);fill(0x2d73b6);
cairo_move_to(c,117,486);cairo_curve_to(c,140,530,201,530,225,484);cairo_line_to(c,207,467);cairo_line_to(c,135,468);cairo_close_path(c);fill(0x1b4779);
line(151,510,146,555,0xb8d6ea,3);line(194,510,202,555,0xb8d6ea,3);
rect(hx-23,hy+48,46,48,0xe5a679);oval(hx-61,hy+8,15,23,0xe8ac80);oval(hx,hy,67,81,0xf1bc91);
cairo_move_to(c,hx-66,hy+2);cairo_curve_to(c,hx-91,hy-87,hx-27,hy-106,hx+4,hy-80);cairo_curve_to(c,hx+55,hy-104,hx+84,hy-49,hx+64,hy-17);cairo_line_to(c,hx+34,hy-39);cairo_line_to(c,hx+9,hy-62);cairo_curve_to(c,hx-16,hy-32,hx-40,hy-45,hx-66,hy+2);cairo_close_path(c);fill(0x59372d);
line(hx-48,hy-59,hx-14,hy-77,0x966040,4);line(hx+12,hy-76,hx+43,hy-61,0x966040,4);
for(int i=0;i<2;i++){double x=hx-24+i*49;oval(x,hy-5,17,9+shock*5,0xfff9e9);oval(x+6,hy-4,5,7,0x293d4b);line(x-17,hy-24+shock*(-9+i*5),x+13,hy-25-shock*(i*7),0x56372e,6);}
line(hx+8,hy+4,hx+17,hy+19,0xc37d59,3);line(hx+17,hy+19,hx+4,hy+21,0xc37d59,3);
if(shock>.4)oval(hx+3,hy+39,15-6*sad,13-5*sad,0x733e39);else{cairo_move_to(c,hx-14,hy+35);cairo_curve_to(c,hx,hy+44,hx+15,hy+44,hx+26,hy+30);color(0x733e39);cairo_set_line_width(c,4);cairo_stroke(c);}
double x=133+104*reach-95*pull,y=594-65*reach-92*pull;
line(109,526,92,584,0x263044,43);line(109,526,92,584,0x3986c9,36);line(92,584,x,y,0x263044,39);line(92,584,x,y,0x3986c9,32);
oval(x,y,18,14,0xf1bc91);card(x+22,y-12,-.22+.25*pull);oval(x+10,y-4,12,7,0xf1bc91);
}
void frame(double t){room();hero(t);rect(0,655,540,30,0x704734);rect(0,630,540,25,0xc68d5d);rect(38,685,24,245,0x80553e);rect(475,685,24,245,0x80553e);
rect(285,443,218,156,0x263044);rect(294,452,200,136,0xf7f3e8);rect(294,452,200,22,0x6c91af);text(305,467,"CHECKOUT",12,0xffffff);rect(307,490,174,25,0xdbe6ee);text(315,507,"•••• •••• 4821",12,0x3e5368);double pressed=ease(t,2.1,2.35);if(t<3.2){rect(335,536,117,32,pressed>.9?0x235b88:0x358ac5);text(357,557,pressed>.9?"...":"PAY",15,0xffffff);}else{oval(393,535,25,25,0xe74952);line(382,524,404,546,0xffffff,5);line(404,524,382,546,0xffffff,5);text(328,578,"DECLINED",19,0xb82d42);}
cairo_move_to(c,285,599);cairo_line_to(c,503,599);cairo_line_to(c,529,630);cairo_line_to(c,258,630);cairo_close_path(c);fill(0x9bafbf);
for(int i=0;i<4;i++)line(289,605+i*5,494+i*3,605+i*5,0x536579,2);
double click=ease(t,1.8,2.3),back=ease(t,3.2,4.1);double rx=248+86*click-55*back,ry=586+25*click-78*back;
line(229,534,250,592,0x263044,43);line(229,534,250,592,0x2d73b6,35);line(250,592,rx,ry,0x263044,35);line(250,592,rx,ry,0x2d73b6,28);oval(rx,ry,20,13,0xf1bc91);line(rx+8,ry-3,rx+23,ry-5,0xf1bc91,9);
rect(23,602,43,29,0xf5e2c6);oval(45,601,21,7,0x705044); 
}
int main(){auto s=cairo_image_surface_create(CAIRO_FORMAT_RGB24,540,960);c=cairo_create(s);for(int f=0;f<180;f++){frame(f/30.);cairo_surface_flush(s);auto p=cairo_image_surface_get_data(s);int stride=cairo_image_surface_get_stride(s);printf("P6\n540 960\n255\n");for(int y=0;y<960;y++)for(int x=0;x<540;x++){auto q=p+y*stride+x*4;unsigned char rgb[]={q[2],q[1],q[0]};fwrite(rgb,1,3,stdout);}}cairo_destroy(c);cairo_surface_destroy(s);}
