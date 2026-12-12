"""Private wing. Metres, y up. The bed foot doubles as a laundry landing.

The shower recess, clearance around both toilets and right-hand bedside
table are shared interfaces with the moving equipment in the web scene.
"""
from kit import *
from math import pi, sin, cos, exp, sqrt, copysign
from random import Random

rng = Random(426)
tau = 2*pi
cream = 'fabric:#fcf5e7'
linen = 'fabric:#d2bfa4'
rust = 'fabric:#af674d'
sage = 'fabric:#788571'
teak = 'walnut'
china = 'white'
shadow = '#493b31'
bronze = 'brass'
forest = '#424c3f'
chalk = '#e8dfcf'
ink = '#2c302e'


def local(x,z,a=0):
    """Right-handed coordinates on a wall. +d points into the room."""
    return lambda u,y,d: (x+cos(a)*u+sin(a)*d, y, z-sin(a)*u+cos(a)*d)


def skin(rows, m, loop=False, smooth=True, cap=False):
    n = len(rows[0])
    verts = [v for row in rows for v in row]
    faces = []
    for j in range(len(rows)-1):
        for i in range(n if loop else n-1):
            a = j*n+i
            b = j*n+(i+1)%n
            faces.append((a,a+n,b+n,b))
    if cap:
        faces.extend((tuple(range(n)),tuple(reversed(range(len(verts)-n,len(verts))))))
    return mesh(verts,faces,m,smooth)


def spow(t,p):
    return copysign(abs(t)**p,t)


def porcelain(center, profile, a=0, exponent=.72, m=china, n=40):
    """Coved ceramic section swept around a rounded rectangle."""
    x,y,z = center
    loc = local(x,z,a)
    rows = []
    for w,h,d in profile:
        rows.append([loc(w*spow(cos(tau*i/n),exponent),y+h,d*spow(sin(tau*i/n),exponent))
                     for i in range(n)])
    skin(rows,m,loop=True,cap=True)


def pillow(x,y,z,w,h,depth,m,pitch,yaw):
    """Pinched corners, tucked seams and a slightly compressed face."""
    loc = local(x,z,yaw)
    rows = []
    n = 32
    for j in range(15):
        phi = (j/14-.5)*pi*.9999
        row = []
        for i in range(n):
            t = tau*i/n
            u,v = spow(cos(t),.35), spow(sin(t),.35)
            # The centre is plumper than the corners.
            edge = abs(u*v)**2
            xx = u*spow(cos(phi),.56)*w*.5*(1+.085*edge)
            yy = v*spow(cos(phi),.55)*h*.5*(1+.085*edge)
            zz = -spow(sin(phi),.73)*depth*.5*(1-.23*edge)
            zz += .009*cos(7*u+v)*v*v + .004*sin(21*u+v)*u*u
            row.append(loc(xx,y+yy*cos(pitch)-zz*sin(pitch),yy*sin(pitch)+zz*cos(pitch)))
        rows.append(row)
    skin(rows,m,loop=True,cap=True)
    path(rows[7]+rows[7][:1],.0026,m)


def blanket(x,z,w,d,y,m,throw=False):
    """Duvet and throw hang around the mattress corners with a turned hem."""
    def bend(q,drop,edge):
        if abs(q)<edge: return q,0
        a = (abs(q)-edge)/(1-edge)*1.5708
        return copysign(edge+.11*sin(a),q),drop*(1-cos(a))
    def sample(u,v):
        # Tailored landing for the two stacks at x -3.82, -3.54 and z -4.66.
        xx,fall = bend(u,.298,.865)
        zz,foot = bend(v,.277,.777) if v>0 else (v,0)
        up = .003*sin(20*u+3*v)
        if not throw:
            up += .011*sin(8*u+v*3)*cos(6*v-2*u)+.006*cos(24*u-5*v)
            up += .02*exp(-((v+.88)/.09)**2)
            up += .006*sin(33*u+7*v)*u*u
        else:
            up += .003*cos(26*u+3*v)+.002*sin(11*u-2*v)
            up *= min(1,abs(u)**2*3)
        f = max(fall,foot)
        p = x+w*.5*xx+.055*sin(v*14+u*2)*fall
        q = z+d*.5*zz+.044*cos(u*16)*foot
        if throw:
            q += .011*u+.004*cos(5*u+v)
        return p, y-f-.001*(u*u+v*v)+up, q
    count = 40
    def strip(start,end,k,mat,offset=0):
        rows = []
        for j in range(k+1):
            v = start+(end-start)*j/k
            row = []
            for i in range(count+1):
                u = 2*i/count-1
                a,b,c = sample(u,v)
                row.append((a+offset*u**9,b+offset,c))
            rows.append(row)
        skin(rows,mat)
    strip(-1,1,24 if throw else 34,m)
    if throw:
        for v in [-.85,-.777,-.745,.46,.5]:
            strip(v,v+.017,1,linen,.003)
    else:
        # Folded back at the head, with a separate piping bead.
        strip(-1,-.69,5,cream,.018)
        path([(a,b+.018,c) for a,b,c in (sample(i/count*2-1,-.69) for i in range(count+1))],.006,cream)
    for u in [-1,1]:
        path([sample(u,2*i/20-1) for i in range(21)],.004,m)
    path([sample(2*i/count-1,1) for i in range(count+1)],.005,m)


def book(p,w,d,h,m,a=0):
    x,y,z = p
    box(x,y+h/2,z,w,h-.003,d,'#e4d9c4',.002,ry=a)
    for t in [.001,h-.001]:
        box(x,y+t,z,w+.008,.002,d+.006,m,.0007,ry=a)
    box(x-sin(a)*d*.5,y+h/2,z-cos(a)*d*.5,w,h,.006,m,.002,ry=a)


def branches(x,y,z):
    """Slender stems of eucalyptus in a wheel-thrown vase."""
    lathe(x,y,z,[(.064,0),(.085,.025),(.096,.116),(.09,.161),(.045,.208),(.041,.244),
                  (.033,.244),(.032,.22),(.018,.197)], '#937e6e',24)
    for stem in range(3):
        a = tau*stem/3+.4
        h = .41-.07*stem
        reach = (.128,.155,.105)[stem]
        def point(t):
            return (x+cos(a)*reach*t, y+.22+h*(t-.11*t*t), z+sin(a)*reach*t)
        path([point(i/4) for i in range(5)],.0025,forest)
        for i in range(7):
            px,py,pz = point(.15+i*.13)
            phi = a+(-1)**i*.96
            r = .061-.004*i
            f = local(px,pz,-phi)
            rows = []
            for j in range(6):
                s = j/5
                w = .016*sin(pi*s)+.001
                rows.append([f(r*s,py+.041*s+s*(1-s)*.022-abs(k)*.006,k*w)
                             for k in [1,0,-1]])
            leaf = [forest,'#758263','#51684f'][i%3]
            skin(rows,leaf)



def bedroom():
    x = -3.90
    # Unlined linen curtains stacked to either side of the garden window.
    rod((x-1.313,2.607,-6.766),(x+1.313,2.607,-6.766),.011,bronze)
    for side in [-1,1]:
        xx=x+1.268*side
        rod((xx,2.607,-6.899),(xx,2.607,-6.767),.01,bronze)
        ball(xx+.05*side,2.607,-6.766,.024,.024,.024,bronze,12)
        rows=[]
        for j in range(14):
            t=j/13
            row=[]
            for i in range(41):
                u=i/40
                a=u*8*pi+.12*t*cos(6*u)
                xx=x+side*(1.278-u*(.37+.101*t+.008*sin(pi*t)))
                yy=2.635-t*(1.332+.005*cos(a))
                zz=-6.777+(.034+.013*t)*sin(a)+.009*t*sin(6*u)
                row.append((xx,yy,zz))
            rows.append(row)
        skin(rows,cream)
        for row in [rows[0],rows[-1]]:
            path(row,.0038,linen)
        path([row[-1] for row in rows],.0038,linen)
    # A wall-length walnut rail tucks below the sill of the garden window.
    box(x,.639,-6.858,2.765,1.23,.074,teak,.014)
    box(x,1.26,-6.833,2.777,.034,.124,teak,.008)
    for t in [-1,1]:
        box(x+t*.466,.75,-6.787,.918,.868,.139,linen,.062)
        box(x+t*.965,.69,-6.811,.014,1.08,.024,bronze,.002)
    block(-4.79,-6.81,-3.01,-4.47)
    box(x,.116,-5.622,1.43,.21,1.864,teak,.026)
    box(x,.246,-5.625,1.747,.161,2.163,teak,.024)
    box(x,.389,-5.631,1.638,.202,2.071,cream,.069)
    box(x,.533,-5.631,1.64,.107,2.073,cream,.05)
    blanket(x,-5.328,1.755,1.787,.604,cream)
    blanket(x,-4.91,1.827,1.038,.634,rust,True)
    for sign in [-1,1]:
        pillow(x+.397*sign,.805,-6.48,.75,.516,.205,cream,-.33,sign*.055)
        pillow(x+.378*sign,.754,-6.262,.717,.41,.175,linen,-.55,-sign*.09)
    pillow(x-.066,.694,-6.037,.758,.251,.146,sage,-.22,.017)
    # Broad wool rug, finished in an inset stripe.
    box(x,.011,-5.153,2.551,.02,3.102,'fabric:#d9c7ae',.009)
    for s in [-1,1]:
        for k in [0,.028]:
            box(x+s*(1.14+k),.0218,-5.153,.008,.001,2.894,linen,0)
            box(x,.0218,-5.153+s*(1.418+k),2.282,.001,.007,linen,0)
        xx=x+1.11*s
        block(xx-.244,-6.73,xx+.244,-6.15)
        box(xx,.425,-6.77,.403,.174,.126,teak,.005)
        box(xx,.425,-6.449,.488,.202,.571,teak,.012)
        box(xx,.532,-6.37,.49,.036,.44,'stone',.009)
        box(xx,.423,-6.15,.463,.163,.025,teak,.009)
        box(xx,.456,-6.126,.118,.011,.021,bronze,.003)
        # Milk-glass pendant with a fluted brass collar.
        cyl(xx,2.715,-6.5,.063,.063,.034,bronze)
        rod((xx,1.47,-6.5),(xx,2.70,-6.5),.004,ink)
        cyl(xx,1.427,-6.5,.026,.027,.107,bronze)
        ball(xx,1.314,-6.50,.139,.12,.139,'lamp',24)
    book((-4.966,.55,-6.331),.207,.263,.034,forest,.04)
    book((-5.002,.584,-6.331),.175,.222,.022,'#bf7653',-.152)
    cyl(-5.15,.617,-6.448,.033,.036,.134,'stone',20)
    # Low dresser on the interior side. Keep both doorways clear.
    block(-2.91,-3.868,-2.47,-2.356)
    box(-2.665,.47,-3.11,.403,.713,1.491,teak,.012)
    box(-2.681,.834,-3.11,.45,.032,1.53,teak,.012)
    for s in [-1,1]:
        for xx in [-2.771,-2.548]:
            cyl(xx,.074,-3.11+s*.622,.034,.021,.148,teak,12)
        for i in range(3):
            yy=.246+i*.227
            box(-2.881,yy,-3.11+s*.37,.027,.215,.725,teak,.007)
            box(-2.902,yy+.02,-3.11+s*.37,.026,.018,.137,bronze,.005)
    branches(-2.704,.85,-3.60)
    book((-2.703,.85,-2.741),.21,.26,.043,'#a16344',.08)
    book((-2.703,.893,-2.749),.18,.23,.029,forest,-.075)
    porcelain((-2.708,.851,-3.06),[(.08,.001,.08),(.115,.028,.115),(.114,.034,.114),
                (.103,.032,.103),(.07,.01,.07)],exponent=1,m='stone',n=24)
    # Geometric print in a dark oak reveal. Painted surfaces face west.
    P = local(-2.468,-3.11,-pi/2)
    box(*P(0,1.70,.027),.05,1.061,.822,teak,.004)
    box(*P(0,1.70,.054),.007,1.022,.777,chalk,.002)
    box(*P(0,1.70,.06),.003,.815,.574,'#d6bb8b',.0004)
    cyl(*P(-.024,1.828,.064),.212,.212,.004,'#b45b3a',40,rz=pi/2)
    for i,(yy,hh,mat) in enumerate([(1.483,.294,forest),(1.391,.129,'#859078')]):
        box(*P(0,yy,.068+i*.005),.004,hh,.574,mat,0)
    box(*P(.178,1.685,.079),.003,.731,.041,chalk,0)


def closet():
    # One tall bank for shirts and jackets, a return for folded clothes.
    block(-7.925,-2.911,-7.347,-.68)
    block(-7.353,-2.93,-5.719,-2.464)
    box(-7.874,1.298,-1.808,.044,2.571,2.252,teak,.006)
    for z in [-2.895,-.724]:
        box(-7.616,1.296,z,.55,2.573,.042,teak,.005)
    for y in [.098,.413,2.047,2.553]:
        box(-7.602,y,-1.81,.553,.038,2.152,'oak',.006)
    rod((-7.616,1.854,-2.877),(-7.616,1.854,-.739),.018,bronze)
    # Garment surfaces over hangers have a peaked shoulder and soft folds.
    colours=[cream,linen,'fabric:#ab9277',sage,'fabric:#514c43',rust]
    for i in range(14):
        z=-2.764+i*.14
        x=-7.606
        h=rng.uniform(.511,.842)
        garment = colours[(i//2)%len(colours)]
        path([(x,1.724,z),(x,1.815,z),(x-.027,1.837,z),(x-.027,1.877,z),
              (x+.017,1.885,z),(x+.031,1.846,z)],.0043,bronze)
        for s in [-1,1]:
            rod((x,1.743,z),(x+s*.181,1.656,z),.014,'oak',8)
        rows=[]
        for height,w,depth in [(-h,.235,.046),(-h+.058,.23,.046),(-.38,.221,.044),(-.24,.216,.047),
                               (-.113,.209,.05),(-.078,.194,.048),(-.019,.076,.032),(.009,.065,.03)]:
            row=[]
            for j in range(16):
                u,v=spow(cos(tau*j/16),.626),spow(sin(tau*j/16),.626)
                row.append((x+w*u,1.724+height+.007*sin(4*u),
                            z+v*depth+.011*sin(11*u+height+i)))
            rows.append(row)
        skin(rows,garment,loop=True,cap=True)
    for i in range(3):
        z=-2.55+.713*i
        box(-7.602,2.228,z,.472,.317,.631,[linen,sage,linen][i],.024)
        box(-7.602,2.394,z,.492,.063,.648,[linen,sage,linen][i],.009)
        box(-7.36,2.254,z,.02,.041,.103,shadow,.007)
    for i in range(4):
        for s in [-1,1]:
            z=-2.591+i*.477+s*.071
            porcelain((-7.595,.117,z),[(.146,0,.061),(.152,.028,.064),(.148,.036,.061)],m=chalk,n=14)
            porcelain((-7.598,.149,z),[(.147,0,.061),(.136,.049,.059),(.09,.08,.05),(.06,.083,.041)],
                       m=[teak,ink,linen,forest][i],n=14)
    for x in [-7.324,-6.521,-5.723]:
        box(x,1.287,-2.706,.042,2.556,.434,'oak',.006)
    for i in range(7):
        y=.092+i*.409
        box(-6.527,y,-2.724,1.555,.033,.441,'oak',.006)
        if i==6:continue
        for s in range(2):
            x=-6.914+s*.80
            if i==5 or i==0:
                box(x,y+.148,-2.728,.689,.257,.378,linen,.018)
                box(x,y+.208,-2.532,.132,.035,.014,shadow,.005)
                continue
            for j in range(rng.randint(2,4)):
                box(x+rng.uniform(-.019,.019),y+.057+j*.078,-2.696,.48,.079,.34,
                    colours[(i*2+s+j//2)%6],.032,ry=rng.uniform(-.05,.05))
    box(-6.406,.009,-1.517,1.609,.015,1.133,'fabric:#b2a28d',.005)


def tiles(x,z,width,height,angle=0,recess=False,verde=False):
    """Shallow bevels on vertical glazed tiles. Joint grid at y = .15 + n*.30."""
    P = local(x,z,angle)
    palette = (['#93a397','#97a698','#92a092','#8b9e92'] if verde
               else ['#dacfbf','#d7cdbd','#dfd4c5','#ddcfbe'])
    groups={m:([],[]) for m in palette}
    grout_verts,grout_faces=[],[]
    origin = -7.03-x if recess else width/2
    def tile(a,b,lo,hi):
        if b-a<.01 or hi-lo<.01:return
        if recess and lo>=1.049 and hi<=1.651 and a+x>=-7.231 and b+x<=-6.829:return
        # Grout stays below the face, with clear space for the tile-fronted door.
        k=len(grout_verts)
        grout_verts.extend(P(u,y,-.004) for u,y in ((a,lo),(b,lo),(b,hi),(a,hi)))
        grout_faces.append((k,k+1,k+2,k+3))
        verts,faces=groups[rng.choice(palette)]
        k=len(verts)
        for inset,depth in [(.00075,-.0039),(.0021,rng.uniform(-.0005,.0002))]:
            verts.extend(P(u,y,depth) for u,y in ((a+inset,lo+inset),(b-inset,lo+inset),
                                                    (b-inset,hi-inset),(a+inset,hi-inset)))
        faces.append((k+4,k+5,k+6,k+7))
        for j in range(4):
            l=(j+1)%4
            faces.append((k+j,k+l,k+4+l,k+4+j))
    for i in range(-50,50):
        a=max(-width/2,origin+i*.1)
        b=min(width/2,origin+(i+1)*.1)
        if b-a<.01:continue
        for j in range(-1,10):
            tile(a,b,max(0,.15+.3*j),min(height,.15+.3*(j+1)))
    mesh(grout_verts,grout_faces,'#ece6dc')
    for m,(vs,fs) in groups.items():
        if vs:mesh(vs,fs,m)


def bottle(P,u,y,d,h,m,r=.036,pump=True):
    """Apothecary bottles, paper band and pump."""
    lathe(*P(u,y,d),[(0,0),(r*.88,0),(r,.011),(r,.65*h),(.95*r,.69*h),
                   (.49*r,.738*h),(.46*r,.76*h),(.46*r,.80*h),(0,.80*h)],m,16)
    cyl(*P(u,y+.414*h,d),r+.0006,r+.0006,h*.262,chalk,16)
    cyl(*P(u,y+.831*h,d),r*.56,r*.56,.108*h,ink,16)
    if pump:
        cyl(*P(u,y+.918*h,d),.007,.007,.098*h,ink,12)
        rod(P(u,y+.968*h,d),P(u+.027,y+.968*h,d-.011),.005,ink,10)


def wall_disc(P,u,y,d,r,h,m,a=0,n=32):
    cyl(*P(u,y,d),r,r,h,m,n,rx=pi/2 if a==0 else 0,rz=0 if a==0 else -pi/2)


def vanity(x,z,width,a,frame):
    P = local(x,z,a)
    def slab(u,y,d,w,h,t,m,r=.006):
        box(*P(u,y,d),w,h,t,m,r,ry=a)
    x1,_,z1=P(-width/2,0,.005)
    x2,_,z2=P(width/2,0,.56)
    block(x1,z1,x2,z2)
    # Inset shadow line below the stone top, two drawers per side.
    slab(0,.512,.245,width-.021,.524,.487,frame,.009)
    slab(0,.52,.492,width-.032,.496,.019,shadow)
    for s in [-1,1]:
        u=s*(width*.25-.006)
        for yy in [.396,.644]:
            slab(u,yy,.51,width*.5-.014,.243,.031,frame)
            slab(u,yy+.069,.54,.158,.01,.035,bronze,.002)
    slab(0,.793,.273,width,.046,.546,'stone',.011)
    slab(0,.855,.017,width,.084,.029,'stone',.004)
    # Thin rolled edge around an oval undermoulded basin.
    porcelain(P(0,.815,.325),[(.168,0,.108),(.203,.024,.136),(.247,.101,.168),
            (.247,.126,.171),(.244,.131,.169),(.236,.132,.162),(.232,.128,.16),
            (.231,.101,.158),(.191,.041,.122),(.146,.026,.086),(.046,.019,.039)],
            a=a,exponent=.83)
    cyl(*P(0,.839,.325),.03,.03,.007,'steel',18)
    # Swan-neck monobloc and lever.
    cyl(*P(0,.823,.112),.035,.035,.015,bronze,20)
    cyl(*P(0,.908,.112),.024,.026,.169,bronze,22)
    path([P(0,.981,.112)]+[P(0,1.056+sin(i*pi/12)*.081,.193-cos(i*pi/12)*.081)
                              for i in range(13)]+[P(0,1.034,.274)],.014,bronze)
    cyl(*P(0,1.039,.274),.017,.017,.022,bronze,16)
    rod(P(.02,.934,.112),P(.043,.934,.112),.021,bronze)
    rod(P(.043,.933,.112),P(.043,1.006,.104),.006,bronze)
    # Backed silvered mirror with thin trim and paired milk glass sconces.
    wall_disc(P,0,1.742,.037,.409,.057,bronze,a,64)
    wall_disc(P,0,1.742,.067,.399,.009,'mirror',a,64)
    for sign in [-1,1]:
        u=sign*.541
        wall_disc(P,u,1.816,.021,.064,.045,bronze,a)
        rod(P(u,1.816,.029),P(u,1.816,.136),.013,bronze)
        cyl(*P(u,1.816,.128),.04,.04,.135,bronze,18)
        for k in [-1,1]:
            ball(*P(u,1.816+k*.127,.128),.081,.081,.081,'lamp',18)
    slab(.468,.824,.235,.246,.019,.196,'stone',.009)
    bottle(P,.418,.833,.218,.202,'#73482a',.038)
    bottle(P,.514,.833,.24,.182,forest,.035)
    if a==0:
        plant(*P(-.526,.816,.17),.482)
    else:
        branches(*P(-.534,.816,.177))
    # Low loop pile runner.
    box(*P(0,.008,.882),1.103,.015,.52,linen,.006,ry=a)
    for s in [-1,1]:
        slab(.462*s,.0165,.882,.011,.001,.49,sage,0)


def tissue(P,u):
    """Wall spindle, exposed paper edge and shallow cup."""
    for s in [-1,1]:
        rod(P(u+s*.073,.665,.001),P(u+s*.073,.665,.114),.006,bronze)
    rod(P(u-.08,.665,.114),P(u+.08,.665,.114),.012,bronze)
    rod(P(u-.052,.665,.114),P(u+.052,.665,.114),.056,china,20)
    rows=[[P(u+t,.665-.141*i/4,.171+.011*sin(1.5*i)) for t in [.05,-.05]] for i in range(5)]
    skin(rows,china)


def towels(x,z,width):
    P=local(x,z,pi)
    for s in [-1,1]:
        rod(P(s*.46*width,1.33,0),P(s*.46*width,1.33,.088),.014,bronze)
    rod(P(-.5*width,1.33,.088),P(.5*width,1.33,.088),.012,bronze,16)
    for i in range(2):
        u=(i-.5)*width*.454
        h=(.81,.66)[i]
        m=(linen,sage)[i]
        def sample(s,v):
            return P(u+width*.188*s,1.326-h*v-.009*cos(6*s+.4)*v,.114+.023*sin(7*s+i)*(.22+v))
        back=[[P(u+width*.188*s,yy,dd) for s in [j/10-1 for j in range(21)]]
              for yy,dd in [(.74,.052),(1.327,.064),(1.347,.07),(1.355,.088),(1.347,.105)]]
        front=[[sample(j/10-1,v/10) for j in range(21)] for v in range(11)]
        skin(back+front,m)

        for v in [.865,.902]:
            rows=[[(x,y,z-.004) for x,y,z in (sample(i/10-1,q) for i in range(21))]
                  for q in [v,v+.016]]
        
    # Single peg with a loose hand towel.
    u=.5*width+.235
    rod(P(u,1.574,0),P(u,1.574,.108),.014,bronze)
    ball(*P(u,1.574,.105),.023,.023,.023,bronze,12)
    rows=[]
    for j in range(14):
        s=j/13
        row=[]
        for i in range(15):
            t=i/7-1
            row.append(P(u+t*(.021+.131*s**.58),1.574-(.542-.169*t*t)*s,
                         .084+.032*(sin(7*t)*s-.44*s)))
        rows.append(row)
    skin(rows,cream)



def hall_bath():
    tiles(-5.83,-.505,4.14,1.35)
    box(-5.83,1.361,-.52,4.14,.023,.044,'stone',.004)
    vanity(-4.76,-.505,1.434,0,'oak')
    tissue(local(-6.14,-.505),-.489)
    towels(-5.652,2.526,1.155)
    # Slipper tub, plinth and inset drain.
    x,z=-7.465,.797
    block(x-.412,z-.91,x+.412,z+.91)
    porcelain((x,.003,z),[(.296,0,.696),(.316,.047,.719),(.344,.227,.787),(.401,.551,.883),
             (.404,.592,.888),(.403,.606,.888),(.397,.612,.882),(.373,.612,.851),
             (.364,.606,.843),(.358,.592,.831),(.293,.212,.716),(.254,.125,.667),
             (.203,.096,.56),(.135,.082,.415),(.045,.075,.182)],exponent=.84,n=56)
    cyl(x,.092,z-.319,.042,.042,.012,'steel')
    cyl(x,.029,-.303,.062,.062,.058,bronze)
    cyl(x,.406,-.303,.024,.024,.767,bronze)
    path([(x,.742,-.303),(x,.796,-.303),(x,.825,-.295),(x,.842,-.272),
          (x,.852,-.244),(x,.852,.036),(x,.832,.052)],.017,bronze)
    rod((x,.775,-.303),(x+.079,.775,-.303),.02,bronze)
    rod((x+.079,.74,-.303),(x+.079,.841,-.303),.006,bronze)
    for i in range(5):
        box(x,.628,1.03+i*.055,.907,.026,.049,teak,.006)
    bottle(local(x,1.13),-.194,.641,0,.174,'#7d5e39')
    cyl(x-.043,.683,1.134,.054,.054,.084,'#cdbe9c',20)
    cyl(x-.043,.727,1.134,.048,.048,.007,chalk,20)
    box(x+.183,.677,1.13,.194,.072,.153,cream,.027)
    plant(-7.44,0,2.161,1.255)
    block(-7.655,1.965,-7.25,2.363)
    box(-6.59,.011,1.061,.547,.018,1.539,linen,.008)
    for s in [-1,1]:
        box(-6.59,.021,1.061+s*.676,.528,.002,.017,sage,0)


def ensuite():
    vanity(-7.89,-3.861,1.413,pi/2,teak)
    tiles(-7.89,-4.436,2.751,1.35,pi/2)
    box(-7.904,1.361,-4.436,.044,.023,2.751,'stone',.004)
    tissue(local(-7.89,-5.12,pi/2),.445)
    towels(-6.429,-3.077,.854)
    # The north tile field leaves a precise opening for the hinged niche.
    tiles(-6.676,-6.882,2.437,2.747,recess=True,verde=True)
    tiles(-7.89,-6.35,1.063,2.747,pi/2,verde=True)
    tiles(-5.476,-6.35,1.063,2.747,-pi/2,verde=True)
    box(-6.686,.022,-6.353,2.406,.042,1.055,'stone',.006)
    box(-6.686,.054,-5.848,2.411,.062,.071,'stone',.006)
    box(-6.686,.045,-6.745,1.957,.005,.065,'steel',.002)
    for z in [-6.724,-6.766]:
        box(-6.686,.048,z,1.911,.004,.006,ink,.001)
    # Frameless low-iron screen, with a restrained shoe and wall channel.
    x,z=-7.128,-5.82
    box(x,1.16,z,1.513,2.173,.012,'glass',0)
    box(x,.094,z,1.533,.034,.027,bronze,.003)
    box(-7.884,1.152,z,.023,2.19,.029,bronze,.002)
    box(-6.372,1.16,z,.008,2.173,.017,'#909f91',.002)
    box(x,2.247,z,1.516,.008,.017,'#909f91',.002)
    block(-7.89,-5.86,-6.371,-5.81)
    P=local(-7.89,-6.416,pi/2)
    wall_disc(P,0,1.071,.013,.084,.025,bronze,pi/2)
    wall_disc(P,0,1.071,.04,.031,.064,bronze,pi/2)
    rod(P(0,1.071,.071),P(0,.986,.071),.007,bronze)
    for y in [1.235,2.033]:
        rod(P(0,y,0),P(0,y,.06),.013,bronze)
    path([P(0,1.121,.06),P(0,2.162,.06),P(0,2.194,.072),P(0,2.206,.104),
          P(0,2.206,.365),P(0,2.191,.399),P(0,2.164,.415),P(0,2.121,.415)],.014,bronze)
    cyl(*P(0,2.108,.415),.123,.123,.026,bronze)
    cyl(*P(0,2.093,.415),.11,.11,.006,shadow)
    for i in range(16):
        a=tau*i/16
        cyl(*P(cos(a)*.082,2.088,.415+sin(a)*.082),.003,.003,.005,bronze,6)
    box(*P(-.313,.85,.085),.16,.026,.382,'stone',.008)
    bottle(P,-.335,.863,.082,.209,forest)
    bottle(P,-.198,.863,.082,.168,'#845b41')


bedroom()
closet()
hall_bath()
ensuite()
