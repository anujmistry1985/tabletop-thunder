# satellite-style relief for the map table, from the game's own territory shapes
import json,numpy as np
from PIL import Image,ImageDraw,ImageFilter
from scipy import ndimage as nd
M=json.load(open('/home/claude/game/map.json'));W,H,cx,cy=66,42,2.5,3.3;S=56;w,h=W*S,H*S;px=lambda x,y:((x-cx+W/2)*S,(H/2-(y-cy))*S)
bi=dict(snow='klondike hudson thule nordics ob bering',desert='maghreb nile crescent outback persia',jungle='amazon orinoco congo indochina sunda melanesia guinea meso bahia',high='altiplano highlands steppe frontier horn')
bk={k:b for b,l in bi.items() for k in l.split()};bn=['plain','snow','desert','jungle','high']
im=Image.new('L',(w,h),0);d=ImageDraw.Draw(im);bm=Image.new('L',(w,h),0);bd=ImageDraw.Draw(bm)
for k,t in M.items():
    for p in t['p']:
        for i,r in enumerate(p):q=[px(r[j],r[j+1]) for j in range(0,len(r),2)];d.polygon(q,fill=255 if i==0 else 0);bd.polygon(q,fill=bn.index(bk.get(k,'plain'))+1 if i==0 else 0)
land=np.asarray(im)>127;B=np.asarray(bm)
rg=np.random.default_rng(2)
def fbm(o,f0,ridge=False,seed=0):
    r=np.random.default_rng(seed);out=np.zeros((h,w),np.float32);a=1;t=0
    for i in range(o):
        n=f0*2**i;g=r.random((int(n*H/W)+4,n+4)).astype(np.float32);z=nd.zoom(g,(h/(g.shape[0]-3),w/(g.shape[1]-3)),order=3)[:h,:w];z=np.pad(z,((0,h-z.shape[0]),(0,w-z.shape[1])),'edge')
        if ridge:z=1-np.abs(2*z-1)
        out+=a*z;t+=a;a*=.52
    return np.clip(out/t,1e-4,1)
di=nd.distance_transform_edt(land)/S;do=nd.distance_transform_edt(~land)/S
# mountain chains drawn as polylines in map units
ch=[([(-23,15),(-20,12.5),(-18.6,9.5),(-17,6.5)],1.0,.9),([(-14.2,8.6),(-12.4,10.4)],.35,.45),([(-11.6,2),(-11.8,-1),(-10.9,-4),(-10.6,-8),(-10.5,-11)],1.0,.5),([(1.2,14.2),(3.2,16.6)],.6,.5),([(1.3,10.2),(4.4,10.6)],.75,.4),([(-.6,7.2),(2,7.1)],.55,.4),([(8.6,2.2),(8.2,.2),(6.8,-5.6)],.55,.6),([(7.2,8.2),(10.3,8),(12.6,7.4)],.7,.55),([(12.2,7.6),(14.4,7.4),(17.4,6.4),(18.6,5.2)],1.35,.75),([(14,9.4),(17,10.6),(20.5,12.6)],.75,.8),([(12.2,16.5),(12.2,12.6)],.5,.35),([(21.5,14),(24.6,16.6),(27,16.4)],.65,.9),([(26,-5),(25.8,-8.2)],.45,.4),([(24.6,-1.2),(25.8,-1.7)],.8,.35),([(28.4,-10.6),(28.9,-9)],.7,.25),([(24,8.6),(24.4,9.6)],.5,.3)]
mt=np.zeros((h,w),np.float32);g=ndy=None
for pts,a,wd in ch:
    i2=Image.new('L',(w,h),0);ImageDraw.Draw(i2).line([px(*p) for p in pts],fill=255,width=3,joint='curve');dd=nd.distance_transform_edt(np.asarray(i2)<128)/S;mt=np.maximum(mt,a*np.exp(-(dd/wd)**2))
R=fbm(7,26,True,1);N=fbm(6,20,False,2);N2=fbm(5,90,False,3);hi=(B==5)*1.0;hi=nd.gaussian_filter(hi,S*.5)
z=np.clip(di/.5,0,1)**.6*(.05+.1*N+.09*hi*R*1.6)+mt*(R**2.1)*1.9*np.clip(di/.3,0,1)+.012*N2;z=np.where(land,z,0)
dune=np.sin((np.mgrid[0:h,0:w][1]*.22+np.mgrid[0:h,0:w][0]*.1)+fbm(3,30,False,9)*26)*.5+.5;ds=nd.gaussian_filter((B==3)*1.,S*.35);z+=ds*dune*.012*land
# light it from the north-west with cast shadows
gy,gx=np.gradient(z*S*1.25);nl=1/np.sqrt(gx*gx+gy*gy+1);L=np.array([-.62,-.5,.6]);L/=np.linalg.norm(L);sh=np.clip((-gx*L[0]-gy*L[1]+L[2])*nl,0,1)/L[2]
zs=z*S*1.25;occ=np.zeros_like(z)
for k in range(1,46):
    x=k*1.5;s=nd.shift(zs,(x*.63,x*.78),order=0,mode='nearest') if k%3==0 else None
    if s is not None:occ=np.maximum(occ,np.clip((s-zs-x*.95)*.35,0,1))
sh=sh*(1-.55*nd.gaussian_filter(occ,1));ao=np.clip(1-(nd.gaussian_filter(zs,9)-zs)*.045,.45,1.25)
C=np.zeros((h,w,3),np.float32);pal=dict(plain=((78,98,48),(128,134,74)),snow=((206,213,218),(240,243,246)),desert=((186,146,92),(219,184,130)),jungle=((38,70,30),(66,98,42)),high=((128,112,74),(160,142,98)))
for i,b in enumerate(bn):
    m=nd.gaussian_filter((B==i+1)*1.,S*.42)[...,None];a,c=np.array(pal[b][0]),np.array(pal[b][1]);C+=m*(a+(c-a)*np.clip((N*1.6-.3)+(N2-.5)*.9,0,1)[...,None])
C/=np.maximum(sum(nd.gaussian_filter((B==i+1)*1.,S*.42) for i in range(5)),.02)[...,None]
rock=np.array([112,99,84]);k=np.clip((z-.32)/.25,0,1)[...,None];C=C*(1-k)+rock*k;snowl=np.clip((z-.8+.25*(N2-.5))/.12,0,1)[...,None];C=C*(1-snowl)+np.array([240,243,247])*snowl
fo=np.clip((fbm(5,48,False,5)-.5)*7,0,1)*np.isin(B,(1,4,2))*np.clip(1-z*2.4,0,1);tx=rg.random((h,w)).astype(np.float32);tx=nd.gaussian_filter(tx,1.3);tx=(tx-tx.mean())/tx.std();fc=np.where((B==2)[...,None],np.array([58,76,62]),np.array([40,62,28]))*(1+.28*tx)[...,None];C=C*(1-fo[...,None]*.8)+fc*fo[...,None]*.8
C*=(sh*.78+.3)[...,None]*ao[...,None]*(1+.05*tx)[...,None]
# sea: turquoise shelf into deep water
sn=fbm(6,18,False,11);dp=np.clip(do/2.6+(sn-.5)*.9,0,1)[...,None];sea=np.array([64,140,142])*(1-dp)**1.7+np.array([16,54,78])*(1-(1-dp)**1.7);sea*=(.93+.14*sn)[...,None];fo=np.exp(-(do/.045)**2)*.55+np.exp(-((do-.12)/.03)**2)*.22*(fbm(4,120,False,8)>.5);sea=sea*(1-fo[...,None])+np.array([226,238,236])*fo[...,None]
ed=nd.gaussian_filter(land*1.,.8)[...,None];out=sea*(1-ed)+C*ed
Image.fromarray(np.clip(out,0,255).astype(np.uint8)).resize((2816,1792),Image.LANCZOS).save('web/world.jpg',quality=86);print(out.shape)
hh=nd.gaussian_filter(zs,.8);gy,gx=np.gradient(hh);wv=fbm(5,150,False,21)*2.2;wy,wx=np.gradient(wv);gx=np.where(land,gx*.8,wx*1.6);gy=np.where(land,gy*.8,wy*1.6);n=np.stack([-gx,gy,np.ones_like(gx)],-1);n/=np.linalg.norm(n,axis=-1,keepdims=True);n[...,2]=np.where(land,.92,.3)*2-1
Image.fromarray(((n*.5+.5)*255).astype(np.uint8)).resize((1408,896),Image.LANCZOS).save('web/world_n.jpg',quality=88)
