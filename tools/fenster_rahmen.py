# Holzrahmen und Pergament für die Textfenster (Eldoria) erzeugen: alles gerechnet, keine fremden Bilder.
# Aufruf: python3 tools/fenster_rahmen.py (braucht numpy und Pillow). Eingebunden in css/thema3d.css.
import numpy as np
from pathlib import Path
from PIL import Image, ImageFilter
ZIEL=Path(__file__).resolve().parent.parent/'bilder'
rng=np.random.default_rng(7)
def rausch(h,w,zy,zx,oktaven=4,seed=0,wrap=True):
    r=np.random.default_rng(seed);aus=np.zeros((h,w));amp=1;ges=0
    for o in range(oktaven):
        gy,gx=max(1,zy*2**o),max(1,zx*2**o);g=r.random((gy,gx))
        y=np.arange(h)/h*gy;x=np.arange(w)/w*gx;y0=y.astype(int);x0=x.astype(int);fy=y-y0;fx=x-x0;fy=fy*fy*(3-2*fy);fx=fx*fx*(3-2*fx)
        a=g[y0%gy][:,x0%gx];b=g[y0%gy][:,(x0+1)%gx];c=g[(y0+1)%gy][:,x0%gx];d=g[(y0+1)%gy][:,(x0+1)%gx]
        aus+=amp*((a*(1-fx)+b*fx)*(1-fy)[:,None]+(c*(1-fx)+d*fx)*fy[:,None]);ges+=amp;amp*=.5
    return aus/ges
def licht(h,st):  # Relief: Licht von links oben
    gy,gx=np.gradient(h);return np.clip(1-(gx+gy)*st,0.3,1.8)
def lerp(a,b,t): return np.array(a)*(1-t[...,None])+np.array(b)*t[...,None]
# ---- Pergamentkachel 512, nahtlos ----
N=512
fleck=rausch(N,N,3,3,4,1);faser=rausch(N,N,60,14,3,2);welle=rausch(N,N,5,2,3,3);fein=rausch(N,N,128,128,1,4)
hoehe=welle*38+rausch(N,N,2,9,2,21)*14+faser*.55+rausch(N,N,10,120,2,9)*.7
p=lerp([232,212,166],[247,235,204],np.clip((fleck-.3)*2.2,0,1))
p*=(0.5+0.5*licht(hoehe,.55))[...,None];p*=(0.975+0.05*faser)[...,None]
# ruhig genug zum Lesen: Kontrast zur mittleren Farbe hin senken
m0=p.mean((0,1));p=m0+(p-m0)*.5;p=p*(np.array([241,227,192])/m0)
# feine dunkle Fasern
p*=(1-.03*np.clip(rausch(N,N,24,90,2,11)-.62,0,1)*4)[...,None]
Image.fromarray(np.clip(p,0,255).astype('uint8')).save(ZIEL/'pergament.webp',quality=80,method=6)

# ---- Rahmen (9-teilig) ----
E,L=96,900;W=E*2+L;HOLZ=48
yy,xx=np.mgrid[0:W,0:W].astype(float)
def ueber(n,q,zl,zq,okt,seed):   # Rauschfeld: Länge L wiederholt sich, quer q Punkte
    f=rausch(L,q,zl,zq,okt,seed);return f
u=((np.arange(W)-E)%L)
seiten=[(yy,xx),(xx,yy),(W-1-yy,xx),(W-1-xx,yy)]  # (Abstand quer, Position längs): oben, links, unten, rechts
d=np.min([q for q,_ in seiten],0);wer=np.argmin([q for q,_ in seiten],0)
holz=np.zeros((W,W));maser=np.zeros((W,W));innen=np.full((W,W),1e9);rauh=np.zeros((W,W));riss=np.zeros((W,W))
for i,(q,l) in enumerate(seiten):
    qi=np.clip(q,0,HOLZ+59).astype(int);li=((l-E)%L).astype(int)
    g=rausch(L,HOLZ+60,4,26,4,20+i)+.35*rausch(L,HOLZ+60,9,60,2,40+i)
    wellig=rausch(L,HOLZ+60,3,3,2,60+i)
    ring=np.sin((np.arange(HOLZ+60)[None,:]*.42+wellig*16)*1.0)*.5+.5
    m=.6*g/1.35+.4*ring
    M=wer==i;maser[M]=m[li,qi][M]
    # kurze Trockenrisse im Holz
    c=rausch(L,HOLZ+60,7,30,2,80+i);riss[M]=np.clip(c-.74,0,1)[li,qi][M]*6
    rauh_i=rausch(L,1,34,1,3,100+i)[:,0]*3.2;rauh[M]=rauh_i[li][M]
    # Pergamentkante: ausgefranst, mit Einrissen
    r=np.random.default_rng(300+i);k=HOLZ+4+rausch(L,1,9,1,4,120+i)[:,0]*17+rausch(L,1,60,1,2,140+i)[:,0]*4
    k=np.minimum(k,E-10);innen=np.minimum(innen,q-k[li])
    zack=rausch(L,1,150,1,2,180+i)[:,0]
    for t in range(4):   # schräge Einrisse, verschieden tief
        m0=(t+.2+r.random()*.6)*L/4;tief=r.choice([13,18,26,38]);br=r.uniform(2.5,8);schief=r.uniform(-.7,.7)
        t0=(q-HOLZ-6)/tief
        mitte=m0+schief*(q-HOLZ)+(zack[np.clip(q,0,L-1).astype(int)]-.5)*5
        ab=np.abs(((l-E-mitte+L/2)%L)-L/2)
        innen=np.minimum(innen,np.where(t0<1,ab-br*np.clip(1-t0,0,1)**.8,np.hypot(ab,(t0-1)*tief)))
dx=np.minimum(xx,W-1-xx);dy=np.minimum(yy,W-1-yy)
ab_ecke=np.where(yy<W/2,np.where(xx<W/2,28,56),np.where(xx<W/2,44,30))
innen=np.minimum(innen,(dx+dy-2*HOLZ-ab_ecke)*.75+rausch(W,W,40,40,2,170)*7)
# Holz: Profil + Maserung
prof=np.where(d<HOLZ,13*np.sin(np.pi*np.clip(d/HOLZ,0,1))**.55,0);nut=np.exp(-((d-35)/2.2)**2)*4.5
h=prof-nut+maser*2.6-riss*2
gehr=np.exp(-(np.abs(dx-dy)/1.3)**2)*((d<HOLZ)&(np.maximum(dx,dy)<HOLZ+2));h-=gehr*3
l=licht(h,.42);bild=lerp([70,41,20],[158,106,58],np.clip(maser*1.25-.1,0,1))*(l*.8+.2)[...,None];bild*=(1-.5*np.clip(riss,0,1))[...,None]
a=np.where(d<HOLZ,255.,0)
# Rückwand (dunkles Brett) hinter dem Pergament
brett=np.array([34,21,12])*(0.8+.5*maser)[...,None]
zone=(d>=HOLZ)&(innen<0);bild[zone]=brett[zone];a[zone]=255
schatten=np.clip(1-(np.minimum(yy,xx)-HOLZ)/9,0,1);bild[zone]*=(1-.5*schatten)[zone][...,None]
# Pergamentrand: heller Grat, brauner Saum, Riffeln – nach innen weich auslaufend
z=(d>=HOLZ)&(innen>=0);aus=np.clip((E-1-d)/26,0,1);aus=aus*aus*(3-2*aus)
s=innen;saum=np.exp(-s/7)*.62+np.exp(-s/26)*.34
riff=np.zeros((W,W))
for i,(q,l) in enumerate(seiten):
    li=((l-E)%L).astype(int);w=np.gradient(rausch(L,1,26,1,2,200+i)[:,0]*9);riff+=np.where(wer==i,w[li],0)
riff=np.clip(riff*.75,-.36,.42)
grat=(s<2.4)
farbe=np.zeros((W,W,3));al=np.zeros((W,W))
dunkel=saum*aus+np.clip(-riff,0,1)*aus;hell=np.clip(riff,0,1)*aus*(1-saum)
farbe[:]=[104,62,22];al=np.clip(dunkel,0,.9)
m=hell>dunkel;farbe[m]=[255,250,226];al[m]=hell[m]
farbe[grat]=[214,184,128];al=np.where(grat,.8,al)
# Schatten des Rahmens auf dem Pergament (Licht von links oben)
sr=np.clip(1-(np.minimum(yy,xx)-HOLZ)/16,0,1)*.35;al=np.where(sr>al,sr,al);farbe[sr>=al]=[50,28,10]
bild[z]=farbe[z];a[z]=al[z]*255
# Messingecken mit Nieten
ecke=(d<HOLZ-3)&(d>2)&(np.maximum(dx,dy)<84+6*np.cos((d-HOLZ/2)/HOLZ*np.pi)*1.5)
hm=np.where(ecke,3.,0);hm=np.asarray(Image.fromarray((hm*60).astype('uint8')).filter(ImageFilter.GaussianBlur(1.6)),float)/60
hm+=rausch(W,W,80,80,3,250)*1.1
for (a0,b0) in ((23,23),(23,70),(70,23)):
    r2=(dx-a0)**2+(dy-b0)**2;hm+=np.sqrt(np.clip(49-r2,0,None))*.75
lm=licht(hm,.55);alt=rausch(W,W,24,24,4,251)
mess=lerp([92,64,26],[206,162,82],np.clip(alt*1.5-.15,0,1))*(lm*.85+.15)[...,None]
bild[ecke]=mess[ecke]
rand=np.asarray(Image.fromarray((ecke*255).astype('uint8')).filter(ImageFilter.GaussianBlur(3)),float)/255
v=(~ecke)&(d<HOLZ);bild[v]*=(1-.55*rand)[v][...,None]
aus=np.dstack([np.clip(bild,0,255),a]).astype('uint8')
im=Image.fromarray(aus,'RGBA')
im.save(ZIEL/'fenster_rahmen.webp',quality=82,method=6,alpha_quality=85)
