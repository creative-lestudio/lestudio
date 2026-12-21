import numpy as np,cv2,subprocess,math
W,H=1080,1920; FPS=30
names=["f07_tierra_cordillera","f10_arrecife","f14_humanos"]
S=[]
for n in names:
    im=cv2.imread(f"../frames/{n}.png"); im=cv2.resize(im,(W+160,H+280),interpolation=cv2.INTER_AREA)
    d=cv2.imread(f"{n}_depth.png",0).astype(np.float32)/255; d=cv2.resize(d,(W+160,H+280)); d=cv2.GaussianBlur(d,(0,0),6)
    S.append((im,d))
yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
rng=np.random.RandomState(3); P=rng.rand(90,5)
def shot(i,t,T):
    im,d=S[i]; u=t/T
    dx=(u-.5)*70*(1 if i!=1 else -1); dy=(.5-u)*40; z=1+.05*u
    # layered displacement: near (d high) moves more
    sway=np.sin(t*1.6+yy*0.01)*(0.4+d[140:140+H,80:80+W]*2) if i!=1 else np.sin(t*1.3+yy*0.02+xx*0.004)*3
    dd=d[140:140+H,80:80+W]
    mx=xx+80+dx*(dd*2-.4)*1.0+sway*(1 if i==0 else 1)
    my=yy+140+dy*(dd*2-.4)
    mx=(mx-(W+160)/2)/z+(W+160)/2; my=(my-(H+280)/2)/z+(H+280)/2
    f=cv2.remap(im,mx.astype(np.float32),my.astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT)
    f=f.astype(np.float32)
    # light shafts breathing + particles
    g=np.exp(-(((xx-W*.7-u*80)/420)**2)-(((yy-250)/700)**2))*(.10+.04*math.sin(t*1.2))
    f+=g[...,None]*np.array([140,210,255] if i==1 else [90,200,255],np.float32)
    ov=np.zeros((H,W,3),np.float32)
    for x,y,s,sp,ph in P:
        px=(x*W+math.sin(t*sp*2+ph*6)*40+t*sp*30)%W
        py=(y*H-(t*sp*70 if i!=1 else -t*sp*25))%H if i!=2 else (y*H+t*sp*35)%H
        r=2+s*4; cv2.circle(ov,(int(px),int(py)),int(r*2),(180,230,255),-1,cv2.LINE_AA)
    ov=cv2.GaussianBlur(ov,(0,0),3); f+=ov*(.8 if i==1 else .6)
    return np.clip(f,0,255)
dur=[3.2,2.8,3.2]; TW=.6
total=sum(dur); N=int(total*FPS)
p=subprocess.Popen(["ffmpeg","-y","-loglevel","error","-f","rawvideo","-pix_fmt","bgr24","-s",f"{W}x{H}","-r","30","-i","-","-c:v","libx264","-crf","17","-pix_fmt","yuv420p","prueba_movimiento.mp4"],stdin=subprocess.PIPE)
starts=[0,dur[0]-TW/2,dur[0]+dur[1]-TW]
for k in range(N):
    t=k/FPS
    cur=max(i for i in range(3) if t>=starts[i]-0.0001 or i==0)
    f=shot(cur,t-starts[cur]+(TW if cur else 0)*0,dur[cur]+TW)
    if cur>0 and t<starts[cur]+TW:
        a=(t-starts[cur])/TW; a=a*a*(3-2*a)
        prev=shot(cur-1,t-starts[cur-1],dur[cur-1]+TW)
        # radial ink-like wipe from bottom-left with soft edge
        r=np.hypot(xx-W*.2,yy-H*.85); R=a*2400; m=np.clip((R-r)/260+.5,0,1)[...,None]
        f=prev*(1-m)+f*m
    p.stdin.write(f.astype(np.uint8).tobytes())
p.stdin.close(); p.wait()
