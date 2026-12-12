"""Loose furniture for the public rooms.

The room with the most traffic has two uninterrupted routes: the hall doors
to either side of the console, and a path between the coffee table and stereo.
Furniture and turned parts are in metres. Fronts point south before rotation.
"""
from kit import *
from math import pi, sin, cos, copysign, sqrt
from random import Random
from mathutils import Vector, Euler

rng = Random(2035)
TAU = 2*pi

def placed(x,y,z,a=0):
    """Place components in right-handed Y up coordinates about a local origin."""
    return lambda i,j,k: (x+i*cos(a)+k*sin(a), y+j, z-i*sin(a)+k*cos(a))

def power(t, e):
    return copysign(abs(t)**e, t)

def skin(rows, close=True):
    n = len(rows[0])
    v = [p for row in rows for p in row]
    f = []
    for a in range(0, len(v)-n, n):
        for i in range(n if close else n-1):
            r, s = a+i, a+(i+1)%n
            f.append((r,r+n,s+n,s))
    return v,f

def turn(x,y,z,profile,m,depth=1,n=20,arc=TAU,yaw=0):
    """Surface of revolution from an ordered sequence of (height, radius) pairs."""
    p = placed(x,y,z,yaw)
    closed = arc == TAU
    rings = [[p(max(.00005,r)*cos(arc*(i/n-.5)), h, depth*max(.00005,r)*sin(arc*(i/n-.5))) for i in range(n + int(not closed))] for h,r in profile]
    v,f = skin(rings,closed)
    if closed:
        f.extend([list(range(n)),list(reversed(range(len(v)-n,len(v))))])
    return patch(v,f,m)

def quilt(x,y,z,w,h,d,m,roll=0,yaw=0,pitch=0,e=.34,n=24,button=False):
    """Soft superellipsoid with a slightly compressed cover rather than a bevelled cube."""
    origin = Vector((x,y,z))
    rot = Euler((pitch,yaw,roll),'XYZ').to_matrix()
    rings = []
    bands = n//2
    for j in range(bands+1):
        phi = (j/bands-.5)*pi*.999995
        row = []
        for i in range(n):
            t = TAU*i/n
            a = power(cos(phi)*cos(t),e)
            b = power(sin(phi),e)
            c = power(cos(phi)*sin(t),e)
            if button:
                # A small dimple in the centre of the cushion.
                a *= 1-.23/(1+(c*c+b*b)*14)
            row.append(tuple(origin+rot@Vector((a*w/2,b*h/2,c*d/2))))
        rings.append(row)
    v,f = skin(rings)
    f.extend([list(range(n)),list(reversed(range(len(v)-n,len(v))))])
    return patch(v,f,m)

def pillow(x,y,z,w,h,d,m,a):
    # A pair of shallowly stuffed linen panels, welted at their perimeter.
    rot=Euler((-a,a,.31),'XYZ').to_matrix()
    center=Vector((x,y,z))
    def surface(i,j,side):
        t=1-(1-i*i)*(1-j*j)
        edge=(abs(i)**6+abs(j)**6)
        crown=side*(.003+.5*w*sqrt(1-t))
        crown*=1+.13*edge*sin(i*16+j*18)+.079*edge*cos(j*36-i*26)
        return tuple(center+rot@Vector((crown,.50*h*i*(1-.084*(1-j*j)),.50*d*j*(1-.058*(1-i*i)))))
    for side in (-1,1):
        v,f=skin([[surface(i/8,j/8,side) for j in range(-8,9)] for i in range(-8,9)],False)
        patch(v,f if side>0 else [tuple(reversed(face)) for face in f],m)
    border=[surface(i/8,-1,0) for i in range(-8,8)]+[surface(1,j/8,0) for j in range(-8,8)]+[surface(i/8,1,0) for i in range(8,-8,-1)]+[surface(-1,j/8,0) for j in range(8,-9,-1)]
    path(border,.004,m)

def patch(v,f,m,smooth=True):
    return mesh(v,f,m,smooth)

# Linens pull their colour from a landscape lithograph over the settee.
cream='fabric:#e0d3bc'
linen='fabric:#c6b596'
umber='fabric:#9f5335'
teak='oak:#9b6945'
charcoal='#302c28'
clay='#aa6442'
ivory='#f1e8d7'
fern='fabric:#687057'
slate='#454847'
paper='#e8deca'
ink='#232322'
paperbacks=[slate,ivory,'#b75837','#8e895f','#586754','#936744',paper,'#423935']

def stack(x,y,z,n=3,yaw=0,s=1):
    for i in range(n):
        a=yaw+rng.uniform(-.12,.12)
        w,d,h=.305*s,.23*s,rng.uniform(.025,.043)*s
        m=paperbacks[(i+3)%len(paperbacks)]
        p=placed(x,y+h/2,z,a)
        for k in (-1,1):
            box(*p(0,k*(h/2-.001),0),w,.002,d,m,.0005,a)
        box(*p(0,0,0),w-.008,h-.004,d-.006,paper,.001,a)
        box(*p(0,0,d/2-.003),w,h,.006,m,.0018,a)
        box(*p(-w*.21,0,d/2+.0005),w*.42,.003,.001,ivory,0,a)
        box(*p(w*.38,0,d/2+.0005),w*.03,.008,.001,ivory,0,a)
        y+=h
        s*=.92
    return y

def books(x,y,z,length,a=0,s=1):
    p=placed(x,y,z,a)
    x=0
    while x<length-.046*s:
        w=rng.uniform(.019,.045)*s
        h=rng.uniform(.213,.32)*s
        d=rng.uniform(.165,.212)*s
        m=rng.choice(paperbacks)
        box(*p(x+w/2,h/2,0),w,h,d,m,.002,a)
        box(*p(x+w/2,h/2+.001,0),w-.005,h,d-.012,paper,0,a)
        # Gilt headband and off-white spine type are printed as thin bars.
        box(*p(x+w/2,h*.72,d/2+.0005),w*.21,h*.34,.0015,paper if m not in (paper,ivory) else charcoal,0,a)
        box(*p(x+w/2,h*.11,d/2+.0005),w*.5,.005,.0015,paper if m not in (paper,ivory) else charcoal,0,a)
        x+=w+.001

def vase(x,y,z,s,m):
    turn(x,y,z,[(h*s,r*s) for h,r in [(0,.084),(.014,.094),(.04,.109),(.1,.115),(.14,.112),(.197,.088),(.224,.056),(.237,.046),(.292,.046),(.298,.052),(.305,.05),(.305,.04),(.23,.038),(.2,.056)]],m)

def cosmos(x,y,z,s=1):
    """A slipped stoneware bud vase and six stems of cosmos."""
    p=placed(x,y,z)
    turn(x,y,z,[(h*s,r*s) for h,r in [(0,.054),(.004,.059),(.041,.088),(.08,.096),(.108,.092),(.139,.073),(.173,.033),(.202,.029),(.208,.033),(.211,.025),(.172,.023)]],'stone:#f5e6d0',n=24)
    for j in range(6):
        a=j*2.38+.05
        t=Vector((cos(a),0,sin(a)))
        b=Vector((-sin(a),0,cos(a)))
        up=Vector((0,1,0))
        root=Vector(p(0,.171*s,0))
        head=root+(t*(.043+j*.025)+up*(.268+.048*sin(j*2.1)-j*.014))*s
        bend=root+(.039*up+t*.012)*s
        path([root,bend,bend.lerp(head,.42)-t*.019*s,head],.0025*s,'#46562b')
        for k in range(2):
            o=bend.lerp(head,.23+k*.248)-t*.016*s
            patch([o,o+s*(up*.037+t*.032+b*.016),o+s*(up*.088+t*.088),o+s*(up*.043+t*.041-b*.017)],[(0,1,2,3)],'#62753d',True)
        for k in range(8):
            a=k*TAU/8
            r=t*cos(a)+b*sin(a)-up*cos(a)*.47
            side=t*sin(a)-b*cos(a)
            col=('#dc846a','#bc5244','#e79780')[j%3]
            patch([head,head+s*(r*.021-side*.011),head+s*(r*.038-side*.008+up*.009),head+s*(r*.038+side*.008+up*.009),head+s*(r*.021+side*.011)],[(0,1,2,3,4)],col,True)
        ball(*head,.011*s,.011*s,.011*s,'#e49931',8)

def fig(x,z):
    turn(x,0,z,[(0,.166),(.035,.19),(.35,.225),(.377,.214),(.377,.194),(.31,.19)],'#544942',n=24)
    cyl(x,.346,z,.195,.195,.015,'#403425',18)
    for j in range(4):
        a=j*2.23
        p=placed(x,0,z,a)
        o=Vector(p(0,.315,0))
        end=Vector(p(.206,2.146-.237*j,.144))
        rod(o,end,.012,'#5b5336',8)
        for k in range(8):
            stem=o.lerp(end,.236+k*.108)
            angle=a+k*2.56
            t=Vector((cos(angle),0,sin(angle)))
            side=Vector((-sin(angle),0,cos(angle)))
            up=Vector((0,1,0))
            lines=[]
            for v in range(9):
                s=v/8
                center=stem+t*s*(.274+.056*sin(k))+up*(.124*sin(s*2.85)+.045*s)
                lines.append([center+sin(pi*s)**.65*.086*(side*i-up*.25*abs(i)) for i in (-1,0,1)])
            patch(*skin(lines,False),['#374923','#46562b','#62753d'][k%3])
            path([row[1] for row in lines[:7]],.002,'#86914e')
    block(x-.193,z-.193,x+.193,z+.193)

def screenprint(x,y,z,a,w,h,palette,variant=0):
    """Deckled ink shapes built up in a float frame, with a visible shadow gap."""
    p=placed(x,y,z,a)
    box(*p(0,0,0),w,h,.024,charcoal,.003,a)
    box(*p(0,0,.015),w-.036,h-.036,.011,paper,.002,a)
    for side in (-1,1):
        box(*p(side*(w/2-.008),0,.012),.016,h,.05,'walnut',.003,a)
        box(*p(0,side*(h/2-.008),.012),w-.032,.016,.05,'walnut',.003,a)
    inset=.865
    def print_layer(pts,m,k):
        vs=[p(i*w*inset,j*h*inset,.022+k*.0013) for i,j in pts]
        face = list(range(len(vs)))
        if sum(i*l-j*k for (i,j),(k,l) in zip(pts,pts[1:]+pts[:1]))<0:
            face.reverse()
        patch(vs,[face],m,False)
    def disc(u,v,r,m,k):
        print_layer([(u+cos(TAU*i/44)*min(w,h)/w*r,v+sin(TAU*i/44)*min(w,h)/h*r) for i in range(44)],m,k)
    if not variant:
        print_layer([(-.5,.5),(.5,.5),(.5,-.5),(-.5,-.5)],palette[0],0)
        disc(.17,.192,.167,palette[1],1)
        print_layer([(-.5,-.5),(-.5,.15),(-.3,.22),(-.1,.156),(.16,-.035),(.4,.08),(.5,.045),(.5,-.5)],palette[2],2)
        print_layer([(-.5,-.5),(-.5,-.15),(-.37,-.10),(-.162,-.137),(.237,.04),(.5,.032),(.5,-.5)],palette[3],3)
        print_layer([(-.5,-.5),(-.5,-.193),(-.26,-.191),(.175,-.355),(.5,-.168),(.5,-.5)],palette[4],4)
        print_layer([(-.5,-.235),(-.48,-.226),(-.26,-.218),(.11,-.353),(-.16,-.28)],paper,5)
    else:
        print_layer([(-.5,.5),(.5,.5),(.5,-.5),(-.5,-.5)],palette[0],0)
        disc(-.14,.06,.34,palette[1],1)
        disc(-.14,.06,.225,palette[0],2)
        print_layer([(.05,-.5),(.08,.5),(.41,.5),(.23,-.5)],palette[2],3)
        disc(.085,.18,.164,palette[3],4)
        print_layer([(-.5,-.156),(.5,-.22),(.5,-.245),(-.5,-.208)],palette[4],5)

def rug(x,z,w,d,m,trim,pattern=False):
    # Flatwoven kilim with overcast edges and bands of hand-spun wool.
    box(x,.008,z,w,.014,d,m,.006)
    for s in (-1,1):
        box(x+s*(w*.5-.035),.0154,z,.012,.001,d-.07,trim,0)
        box(x,.0154,z+s*(d*.5-.035),w-.066,.001,.012,trim,0)
        if pattern:
            for offset,width in ((.091,.032),(.127,.009),(.15,.009)):
                box(x,.0154,z+s*(d*.5-offset),w-.12,.001,width,trim,0)
            for i in range(11):
                box(x+(w-.175)*(i/10-.5),.0154,z+s*(d*.5-.205),.027,.001,.027,trim,0,.7854)

def paperlamp(x,y,z,r,h):
    # Washi pendant inspired by traditional ribbed paper lantern construction.
    rod((x,y+h*.42,z),(x,2.742,z),.004,charcoal,6)
    cyl(x,2.739,z,.044,.045,.022,charcoal,12)
    rings=[]
    for i in range(19):
        t=pi*(.083+i*.834/18)
        rings.append((-.5*h*cos(t),r*sin(t)**.8))
    turn(x,y,z,rings,'lamp',n=28)
    for off,rad in rings[::2]:
        turn(x,y,z,[(off-.0013,rad+.001),(off+.0013,rad+.001)],'#ccb893',n=28)
    for side in (-1,1):
        cyl(x,y+side*.483*h,z,r*.326,r*.326,.012,'walnut',20)

def tablelamp(x,y,z):
    turn(x,y,z,[(0,.088),(.021,.103),(.086,.137),(.168,.142),(.218,.115),(.244,.055),(.288,.052)],'#886442')
    cyl(x,y+.30,z,.01,.01,.05,'brass',10)
    turn(x,y,z,[(.291,.024),(.291,.207),(.295,.21),(.50,.149),(.504,.147),(.504,.126),(.304,.195)],'lamp',n=28)
    for a,r in ((.296,.21),(.499,.15)):
        cyl(x,y+a,z,r,r,.004,'#91764d',28)

def curtain(x,z,w,h=2.61):
    """Floor-length pleats at the edges of the window reveal."""
    lines=[]
    n=round(w*62)
    for j in range(6):
        t=j/5
        lines.append([(x+w*(i/n-.5)*(1-.16*t),.024+t*h+.012*cos(i*.6)*(1-t)**6,z+.058*sin(i*.87+.24*t)) for i in range(n+1)])
    v,f=skin(lines,False)
    # Nonzero thickness is needed from the outside of the house, too.
    patch(v,[tuple(reversed(face)) for face in f],'fabric:#ede5d6')
    patch([(i,j,k-.003) for i,j,k in v],f,'fabric:#ede5d6')

def settee():
    block(-2.24,-1.92,-1.27,.79)
    for x in (-2.08,-1.41):
        for z in (-1.76,.63):
            cyl(x,.084,z,.043,.032,.136,'walnut',10)
    box(-1.75,.194,-.565,.92,.136,2.665,'walnut',.031)
    box(-1.755,.248,-.565,.953,.11,2.67,cream,.047)
    # Two loose bench cushions, a lower roll and wraparound arms.
    box(-2.12,.493,-.565,.219,.52,2.62,cream,.072)
    for i,z in enumerate((-1.14,.01)):
        quilt(-1.688,.37,z,.821,.145,1.137,cream,e=.21,n=32)
        quilt(-1.993,.601,z,.237,.497,1.132,cream,roll=.17,e=.28,n=32,button=True)
        quilt(-1.75,.449,(-1.815,.685)[i],.955,.43,.22,cream,e=.26)
        # Matching self-welt along each loose seat.
        path([(-1.688+.401*power(cos(i*TAU/44),.21),.405,z+.558*power(sin(i*TAU/44),.21)) for i in range(45)],.0039,cream)
    # Contrasting linen and wool throws.
    for z,a,matte,h in ((-1.45,-.24,umber,.44),(-1.093,.09,linen,.34),(.348,.17,fern,.436)):
        pillow(-1.776,.419+h*.464,z,.222,h,.448,matte,a)
    # Linen-bound landscape, framed in oiled wood.
    screenprint(-2.305,1.594,-.565,pi/2,1.86,1.032,['#d9c6a5','#de8f56','#b57651','#85795c','#474e42'])

def lounge():
    # Moulded teak frame and a russet leather sling.
    a=.53
    p=placed(-.852,0,-2.397,a)
    block(-1.33,-2.868,-.384,-1.883)
    for side in (-1,1):
        i=side*.335
        rod(p(i,.027,-.30),p(i,.576,.197),.027,teak)
        rod(p(i,.027,.32),p(i,.527,-.236),.027,teak)
        rod(p(i,.358,-.266),p(i,.861,-.382),.021,teak)
        box(*p(i,.561,.013),.077,.044,.615,teak,.017,a,.017)
        rod(p(side*.313,.375,.258),p(side*.313,.306,-.285),.026,teak)
        rod(p(i+side*.026,.307,-.044),p(i+side*.034,.307,-.044),.015,'brass')
    for j,k in ((.361,.278),(.284,-.267),(.812,-.358)):
        rod(p(-.334,j,k),p(.334,j,k),.025,teak)
    quilt(*p(0,.391,.023),.62,.132,.603,'#ad6944',yaw=a,pitch=-.104,e=.262)
    quilt(*p(0,.631,-.258),.62,.476,.118,'#aa6440',yaw=a,pitch=-.24,e=.263)
    quilt(*p(0,.536,-.12),.469,.211,.129,linen,yaw=a,pitch=-.26,e=.46,n=20)

def low_table():
    # Honed, racetrack-shaped travertine with a recessed walnut cross base.
    x,z=-.39,-.565
    block(x-.407,z-.64,x+.407,z+.64)
    box(x,.165,z,.133,.30,1.03,'walnut',.03)
    box(x,.165,z,.649,.30,.105,'walnut',.023)
    turn(x,.31,z,[(0,.428),(.006,.446),(.022,.45),(.046,.45),(.055,.443),(.055,.38)],'stone:#dcc9ae',depth=1.557,n=40)
    h=stack(-.522,.365,-.739,2,-.32,1.15)
    cyl(-.51,h+.015,-.76,.065,.054,.03,slate,16)
    turn(-.51,h+.03,-.76,[(0,.064),(.037,.086),(.04,.077),(.023,.06)],slate,n=20)
    cyl(-.51,h+.055,-.76,.058,.06,.013,'#8e7657',16)
    cosmos(-.532,.365,-.347,1.04)

def hifi():
    p=placed(1.724,0,-1.21,-pi/2)
    block(1.525,-2.44,1.913,.02)
    for end in (-1,1):
        for side in (-1,1):
            rod(p(end*1.126,.011,side*.14),p(end*1.098,.194,side*.134),.022,'walnut')
    box(*p(0,.367,0),.38,.42,2.453,'walnut',.012)
    box(*p(0,.578,0),.392,.032,2.474,teak,.009)
    for col in range(4):
        c=(col-1.5)*.601
        box(*p(c,.37,.195),.595,.38,.023,teak,.005,-pi/2)
        for rail in range(14):
            box(*p(c+(rail-6.5)*.0415,.37,.207),.022,.36,.013,'walnut',.004,-pi/2)
        box(*p(c,.518,.223),.087,.014,.015,'brass',.003,-pi/2)
    for end in (-1,1):
        t=end*1.031
        box(*p(t,.746,0),.224,.304,.205,'walnut',.008,-pi/2)
        box(*p(t,.745,.104),.209,.294,.008,slate,.003,-pi/2)
        for ht,r in ((.696,.075),(.826,.029)):
            for offset,rad,m in ((.111,r,ink),(.116,r*.81,charcoal),(.122,r*.39,ink)):
                rod(p(t,ht,offset),p(t,ht,offset+.005),rad,m,20)
    # Open turntable with spindle, vinyl, slip mat, radial arm and counterweight.
    q=placed(*p(.337,.594,0),-pi/2)
    box(*q(0,.035,0),.452,.07,.349,charcoal,.01,-pi/2)
    for h,rr,m in ((.078,.157,'steel'),(.085,.153,'black'),(.089,.148,'#252325'),(.093,.045,clay),(.095,.004,'steel')):
        cyl(*q(-.038,h,.008),rr,rr,.008,m,24)
    cyl(*q(.172,.088,-.113),.026,.026,.042,'steel',14)
    rod(q(.172,.107,-.113),q(.146,.11,.092),.005,'steel')
    box(*q(.14,.11,.106),.017,.014,.03,'black',.003,-pi/2)
    stack(*p(-.242,.594,-.01),3,-pi/2,.98)
    vase(*p(-.635,.594,-.023),.896,'#7f7b66')
    # Existing vacuum and low charging strip under the central cabinet.
    cyl(*p(-.034,.044,.083),.169,.17,.082,'black',24)
    cyl(*p(-.034,.086,.083),.165,.169,.011,'#524f49',24)
    cyl(*p(-.034,.103,.035),.053,.056,.026,ink,20)
    box(*p(-.034,.059,-.118),.12,.113,.194,'black',.008)
    # Sparse olive stems balance the low hifi.
    for j in range(3):
        start=Vector(p(-.635,.802,-.023))
        top=Vector(p(-.668+.143*(j-1),1.189-.073*abs(j-1),.027*j))
        rod(start,top,.0029,'#5b5336',6)
        for k in range(6):
            q=start.lerp(top,.252+k*.145)
            leaf=q+Vector((.014*(k%3-1),.043,.072*(-1)**(k+j)))
            patch([q,q.lerp(leaf,.56)+Vector((.012,.005,.005)),leaf,q.lerp(leaf,.56)-Vector((.012,.005,.005))],[(0,1,2,3)],['#46562b','#86914e','#62753d'][j])
    # A wall-mounted television displays a matte landscape when idle.
    p=placed(1.88,1.473,-1.224,-pi/2)
    box(*p(0,0,0),1.487,.837,.065,charcoal,.009,-pi/2)
    screenprint(*p(0,0,.024),-pi/2,1.489,.839,['#a5b1b1','#efdcab','#8e8976','#6b6960','#434a42'])
    # Slim wall washers above.
    for x in (-.664,.664):
        rod(p(x,.728,-.015),p(x,.728,.15),.012,'brass')
        rod(p(x-.099,.729,.138),p(x+.099,.729,.138),.023,'brass')

def diningchair(x,z,a):
    p=placed(x,0,z,a)
    for side in (-1,1):
        rod(p(side*.215,.015,.21),p(side*.178,.409,.173),.018,teak,9)
        rod(p(side*.215,.015,-.203),p(side*.172,.422,-.159),.019,teak,9)
        rod(p(side*.172,.407,-.159),p(side*.188,.781,-.214),.017,teak,9)
        rod(p(side*.176,.362,-.182),p(side*.185,.362,.187),.018,teak,9)
    rod(p(-.176,.228,-.171),p(.176,.228,-.171),.014,'walnut',8)
    # Swept back in curved ash veneer.
    turn(*p(0,.705,.074),[(0,.314),(.012,.325),(.087,.333),(.096,.328),(.096,.31),(.008,.302),(0,.314)],teak,n=14,arc=1.793,yaw=a+pi/2)
    quilt(*p(0,.396,.002),.448,.048,.451,teak,yaw=a,e=.29,n=16)
    quilt(*p(0,.442,.002),.431,.069,.436,linen,yaw=a,e=.346,n=16)

def dining():
    cx,cz=-.15,-4.95
    # Danish trestle with slim bullnose edge.
    box(cx,.728,cz,2.44,.052,1,'walnut',.02)
    for side in (-1,1):
        x=cx+side*.739
        box(x,.679,cz,.105,.046,.873,'walnut',.012)
        rod((x+side*.024,.276,cz-.282),(x+side*.024,.276,cz+.282),.04,'walnut')
        for s in (-1,1):
            rod((x+side*.081,.016,cz+.34*s),(x-side*.065,.681,cz+.188*s),.043,'walnut')
    rod((cx-.753,.276,cz),(cx+.753,.276,cz),.037,'walnut')
    block(-1.36,-5.441,1.06,-4.457)
    for side in (-1,1):
        for s in (-1,1):
            x,z=cx+s*.411,cz+side*.691
            diningchair(x,z,(pi if side==1 else 0)+rng.uniform(-.112,.112))
            block(x-.215,z-.23,x+.215,z+.24)
        x,z=cx+side*1.411,cz
        diningchair(x,z,-side*pi/2+rng.uniform(-.079,.079))
        block(x-.25,z-.211,x+.25,z+.211)
    # A small lunch for two. The near corner stays free for a saucer.
    for x,z,a in ((cx-.45,cz+.278,-.13),(cx+.444,cz-.272,pi+.061)):
        p=placed(x,.754,z,a)
        turn(*p(0,0,0),[(.001,.073),(.008,.09),(.024,.131),(.027,.128),(.011,.085),(.012,.059)],ivory,n=24)
        box(*p(.187,.005,.028),.087,.01,.212,linen,.004,a)
        rod(p(.18,.012,.104),p(.18,.012,-.07),.0067,'steel',8)
        for i in range(4):
            rod(p(.18+(i-1.5)*.005,.013,-.062),p(.18+(i-1.5)*.005,.014,-.098),.0015,'steel',5)
        turn(*p(-.184,.001,-.116),[(0,.031),(.022,.033),(.095,.038),(.098,.036),(.012,.029)],'#b4b3a2',n=16)
    turn(cx,.755,cz,[(0,.069),(.015,.088),(.073,.187),(.082,.181),(.049,.133),(.024,.066)],'#625449',n=26)
    for i in range(7):
        a=i*TAU/6
        x,y,z=cx+.095*cos(a),.848,cz+.093*sin(a)
        if i==6:
            x,y,z=cx,.869,cz
        ball(x,y,z,.049,.053,.049,('#cc7624','#e49931','#b28a3c')[i%3],10)
        rod((x,y+.049,z),(x-.006,y+.062,z+.004),.003,'#523927',5)
    paperlamp(cx,1.803,cz,.426,.47)
    # A pair of small framed studies on the west wall.
    for i,z in enumerate((-4.017,-4.939)):
        screenprint(-2.305,1.559,z,pi/2,.708,.891,['#e8deca','#9d5834','#27342f','#c09953','#71644f'] if i else ['#c8ba98','#e19a4a','#a4563c','#78663c','#343a3b'],1 if i else 0)
    fig(-1.941,-3.21)
    plant(-1.936,0,-6.135,1.925)
    block(-2.13,-6.332,-1.741,-5.941)
    curtain(-1.98,-6.808,.514)
    curtain(2.755,-6.808,.478)

def living():
    rug(-.564,-.528,2.943,3.716,'fabric:#bbac92','fabric:#906e53',True)
    settee()
    low_table()
    lounge()
    hifi()
    # Swivel reading light on a turned oak pedestal at the north end.
    cyl(-1.967,.024,-2.315,.193,.193,.044,charcoal,20)
    cyl(-1.967,.757,-2.315,.013,.013,1.439,'brass',10)
    rod((-1.967,1.445,-2.315),(-1.57,1.572,-2.315),.011,'brass')
    turn(-1.57,1.305,-2.315,[(0,.189),(.141,.123),(.204,.095),(.233,.034),(.25,.023)],ink,n=22)
    cyl(-1.57,1.306,-2.315,.179,.182,.005,'lamp',20)
    block(-2.137,-2.49,-1.793,-2.145)

def foyer():
    # An ebonized entry table on the short wall between the two passage doors.
    p=placed(-2.098,0,3.245,pi/2)
    block(-2.285,2.585,-1.906,3.901)
    box(*p(0,.78,0),1.322,.044,.396,'stone:#cfc3a9',.016,pi/2)
    box(*p(0,.691,0),1.286,.136,.373,'walnut',.011,pi/2)
    box(*p(0,.177,0),1.219,.023,.303,'walnut',.009,pi/2)
    for s in (-1,1):
        box(*p(.318*s,.69,.189),.623,.11,.02,teak,.004,pi/2)
        rod(p(.318*s,.69,.191),p(.318*s,.69,.215),.014,'brass')
        for t in (-1,1):
            rod(p(.588*s,.021,.131*t),p(.576*s,.626,.131*t),.021,'walnut')
    stack(*p(-.359,.189,.002),3,pi/2,1.1)
    stack(*p(.026,.189,0),2,pi/2,.948)
    cosmos(*p(-.447,.802,-.028),1.17)
    tablelamp(*p(.399,.802,-.002))
    turn(*p(-.056,.803,.023),[(0,.065),(.038,.132),(.045,.13),(.027,.106),(.014,.05)],'#714633',n=22)
    screenprint(-2.305,1.628,3.189,pi/2,.701,.894,['#d8c5a1','#9d5834','#27342f','#c09953','#71644f'],1)
    rug(-.024,4.2,1.167,3.543,'fabric:#a47052','fabric:#d5b694',True)
    # A small stack of post and two brass keys.
    for k in range(3):
        box(*p(-.249,.804+.003*k,.046),.164,.0027,.112,paper,.0005,pi/2+.08*k)
    # An oak peg rail, straw hat, folded canvas shopping bag and a pair of slip-ons.
    p=placed(-2.287,0,6.024,pi/2)
    box(*p(0,1.669,0),1.091,.091,.048,'oak',.009,pi/2)
    for j in range(-2,3):
        rod(p(j*.213,1.665,.012),p(j*.213,1.695,.125),.015,'walnut')
        ball(*p(j*.213,1.695,.125),.019,.019,.019,'walnut',10)
    rod(p(-.212,1.605,.11),p(-.212,1.605,.132),.186,'fabric:#bea176',28)
    rod(p(-.212,1.605,.127),p(-.212,1.605,.184),.108,'fabric:#bd9b6c',24)
    rod(p(-.212,1.605,.134),p(-.212,1.605,.152),.109,'#594538',24)
    ball(*p(-.212,1.605,.183),.051,.107,.107,'fabric:#bd9b6c',20)
    for s in (-1,1):
        path([p(.243-.099,1.381,.089+s*.025),p(.174,1.609,.071+s*.018),p(.21,1.683,.081+s*.023),p(.253,1.618,.079+s*.024),p(.332,1.366,.088+s*.028)],.0125,linen)
    quilt(*p(.24,1.17,.119),.153,.414,.376,fern,roll=-.048,pitch=.031,e=.262)
    for s in (-1,1):
        x,y,z=p(.233+.055*s,0,.219)
        a=-1.284-.127*s
        q=placed(x,y,z,a)
        quilt(*q(0,.016,0),.099,.032,.266,'#ece1cc',yaw=a,e=.368,n=16)
        quilt(*q(0,.059,.008),.094,.075,.248,slate,yaw=a,e=.446,n=16)
        quilt(*q(0,.089,-.065),.061,.021,.091,ink,yaw=a,e=.49,n=12)
        for k in range(3):
            box(*q(0,.095,.038*k-.005),.064,.005,.005,ivory,0,a)
    block(-2.327,5.834,-1.878,6.625)
    # The quiet passage gets one shallow print beside the office threshold.
    screenprint(-3.603,1.48,3.128,pi/2,.6,.843,['#c8ba98','#e19a4a','#a4563c','#78663c','#343a3b'])

def study():
    # Writing table at the south window. Side shelves keep the desk clear.
    a=pi
    p=placed(-5.577,0,6.419,a)
    block(-6.556,6.031,-4.601,6.794)
    box(*p(0,.728,0),1.976,.049,.756,teak,.012,a)
    for side in (-1,1):
        x=side*.87
        for s in (-1,1):
            rod(p(x,.015,s*.31),p(x,.701,s*.266),.027,'black')
        rod(p(x,.148,-.31),p(x,.148,.31),.019,'black')
    box(*p(.625,.614,0),.524,.176,.661,'walnut',.009,a)
    box(*p(.625,.62,.343),.505,.149,.024,teak,.008,a)
    box(*p(.625,.643,.364),.129,.012,.023,'brass',.003,a)
    # Aluminium display, keyboard with staggered keys, cork mat and mouse.
    box(*p(-.095,.762,-.12),.254,.019,.183,'steel',.008,a)
    box(*p(-.095,.907,-.163),.096,.278,.035,'steel',.009,a)
    box(*p(-.095,1.087,-.134),.696,.426,.032,'steel',.012,a,-.072)
    box(*p(-.095,1.095,-.112),.684,.403,.017,ink,.008,a,-.072)
    box(*p(-.095,1.095,-.101),.671,.39,.008,'#28312f',.002,a,-.072)
    box(*p(-.061,.757,.192),.719,.006,.292,'fabric:#8b6745',.003,a)
    box(*p(-.124,.769,.164),.329,.018,.119,'steel',.006,a)
    for i in range(5):
        for k in range(14):
            space=i==4 and k==4
            if i==4 and k in range(5,10):
                continue
            box(*p(-.267+k*.022+.055*space,.78,.122+i*.021),.129 if space else .018,.006,.017,ivory,0,a)
    ball(*p(.18,.777,.177),.034,.021,.056,ivory,12)
    # Jointed task light with deep steel shade and soft inner enamel.
    cyl(*p(-.777,.76,-.047),.098,.104,.016,charcoal,18)
    rod(p(-.777,.764,-.047),p(-.832,1.184,-.153),.013,charcoal,10)
    rod(p(-.832,1.184,-.153),p(-.592,1.301,.089),.014,charcoal,10)
    ball(*p(-.832,1.184,-.153),.026,.026,.026,'brass',12)
    turn(*p(-.592,1.169,.089),[(0,.097),(.092,.059),(.129,.018),(.133,.015)],charcoal,n=18)
    cyl(*p(-.592,1.171,.089),.09,.09,.003,'lamp',18)
    stack(*p(.563,.752,.052),2,2.84,1.13)
    plant(*p(.81,.752,-.174),.429)
    curtain(-7.493,6.806,.487)
    curtain(-4.074,6.806,.468)
    # Upholstered swivel with cast spiders and brushed nickel casters.
    p=placed(-5.502,0,5.478,.215)
    block(-5.794,5.172,-5.2,5.787)
    for k in range(5):
        t=k*TAU/5
        u,v=cos(t)*.288,sin(t)*.288
        rod(p(0,.111,0),p(u,.062,v),.019,charcoal,8)
        ball(*p(u,.044,v),.027,.036,.036,'black',10)
    cyl(*p(0,.238,0),.029,.035,.325,'steel',12)
    quilt(*p(0,.431,0),.499,.117,.493,fern,yaw=.215,e=.342)
    quilt(*p(0,.702,-.218),.494,.471,.121,fern,yaw=.215,pitch=-.092,e=.45)
    for side in (-1,1):
        rod(p(side*.233,.417,0),p(side*.249,.637,0),.014,'black',8)
        box(*p(side*.25,.647,0),.048,.034,.283,'walnut',.013,.215)
    # A modular oak bookcase on the interior wall.
    p=placed(-5.408,0,2.902,0)
    block(-6.739,2.694,-4.075,3.102)
    box(*p(0,.29,0),2.652,.50,.375,'walnut',.013)
    for i in (-1.5,-.5,.5,1.5):
        box(*p(i*.651,.291,.193),.644,.478,.029,'oak',.005)
        box(*p(i*.651,.43,.22),.096,.017,.024,'brass',.005)
    for i in (-1.3,-.428,.428,1.3):
        box(*p(i,1.387,0),.043,1.741,.343,'oak',.005)
    for y in (.545,.965,1.385,1.804,2.227):
        box(*p(0,y,0),2.655,.034,.354,'oak',.006)
    for x,y,count in ((-1.197,.562,.527),(.566,.562,.302),(-.352,1.402,.556),(-1.126,1.821,.347),(.495,.982,.449)):
        books(*p(x,y,.027),count,s=1.038)
    stack(*p(-.137,.562,.037),4,-.092)
    stack(*p(-.752,1.403,.039),5,.135)
    stack(*p(.859,1.821,.025),3,.071)
    vase(*p(-.195,1.821,.027),.939,'#a75b42')
    vase(*p(.097,1.821,.027),.684,'#706749')
    vase(*p(-.971,.982,.027),1.083,ivory)
    plant(*p(.955,1.403,.017),.314)
    plant(*p(-.244,.982,.025),.297)
    plant(*p(.856,2.244,.002),.351)
    # Open alcove between windows with reading seat and round drinks table.
    rug(-6.209,4.758,2.858,2.248,'fabric:#c2b49c','fabric:#8f876a')
    p=placed(-7.296,0,4.813,pi/2)
    block(-7.725,4.139,-6.887,5.47)
    for i in (-.51,.51):
        for j in (-.281,.281):
            rod(p(i,.032,j),p(i,.183,j),.028,'walnut',10)
    quilt(*p(0,.234,0),1.319,.20,.784,umber,yaw=pi/2,e=.26)
    quilt(*p(0,.398,.05),1.063,.169,.718,umber,yaw=pi/2,e=.346)
    quilt(*p(0,.629,-.285),1.283,.681,.243,umber,yaw=pi/2,pitch=-.099,e=.316)
    for i in (-.584,.584):
        quilt(*p(i,.443,.054),.161,.417,.658,umber,yaw=pi/2,e=.302,n=20)
    quilt(*p(-.31,.65,-.037),.198,.361,.421,cream,roll=.172,pitch=.094,e=.479,n=20)
    x,y,z=p(-1.072,0,0)
    turn(x,y,z,[(0,.151),(.033,.138),(.087,.061),(.352,.047),(.443,.082),(.464,.257),(.493,.257)],'walnut')
    block(x-.196,z-.196,x+.196,z+.196)
    stack(x,.493,z,2,.328,.893)
    plant(-7.417,0,3.303,1.383)
    block(-7.581,3.102,-7.19,3.502)
    screenprint(-7.901,1.675,5.376,pi/2,.821,1.063,['#c3b592','#57684e','#895d44','#d8994b','#343a3b'],1)

living()
dining()
foyer()
study()
