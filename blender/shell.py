from kit import *
# Partition runs use local coordinates along the wall, with full-height cuts at doors.
def wall(xwall,f,start,end,cuts=[],outer=False):
    t=.20 if outer else .12
    def slab(a,b,h0,h1,dep,offset,m,r=.002):
        if b<=a or h1<=h0:return
        c=(a+b)/2; y=(h0+h1)/2
        if xwall:box(f+offset,y,c,dep,h1-h0,b-a,m,r)
        else:box(c,y,f+offset,b-a,h1-h0,dep,m,r)
    def solid(a,b,low,high):
        slab(a,b,low,high,t,0,'plaster:#fffcf4',.0015)
        if low==0:
            slab(a,b,.003,.09,t+.022,0,'#e8e2d7')
            slab(a,b,.001,.014,t+.023,0,'#b7aa93')
    cursor=start
    for cut in cuts+[(end,end,0,0)]:
        a,b,sill,top=cut
        if a>cursor:solid(cursor,a,0,2.75)
        if a==b:break
        solid(a,b,top,2.75)
        if sill==0:
            for j in [a,b]:slab(j-.021,j+.021,0,top,.158,0,'oak')
            slab(a-.02,b+.02,top-.03,top,.158,0,'oak')
        elif sill>0:
            solid(a,b,0,sill)
            slab(a,b,sill,sill+.042,.14,0,'#302f29')
            slab(a,b,top-.045,top,.14,0,'#302f29')
            slab(a-.045,b+.045,sill-.028,sill,.246,0,'oak')
            n=ceil((b-a)/1.43)
            for i in range(n+1):
                j=a+(b-a)*i/n
                slab(j-.023,j+.023,sill,top,.14,0,'#302f29')
            slab(a,b,sill+.04,top-.04,.006,0,'window')
        cursor=b
    cursor=start
    for a,b,sill,h in cuts+[(end,end,0,0)]:
        if sill!=0:continue
        if a>cursor:
            if xwall:block(f-t/2,cursor,f+t/2,a+.015)
            else:block(cursor,f-t/2,a+.015,f+t/2)
        cursor=b-.015
wall(False,-7,-8,8,[(-5.05,-2.75,1.30,2.52),(-2.1,3.08,.065,2.61),(3.35,5.05,1.07,2.48)],True)
wall(False,7,-8,8,[(-7.5,-4.2,.73,2.48),(-1.38,-.71,.09,2.38),(-.56,.56,-1,2.4),(2.46,7.54,-1,2.34)],True)
wall(True,-8,-6.9,6.9,[(-5.62,-4.64,1.65,2.5),(.05,1.65,1.67,2.48),(3.2,4.4,.75,2.48)],True)
wall(True,8,-6.9,6.9,[(-6.67,-5.22,1.12,2.48),(-2.23,-.38,1.94,2.5),(1.4,5.9,1.88,2.46)],True)
wall(True,-2.4,-6.9,6.9,[(1.01,2.09,0,2.37),(4.26,5.34,0,2.37)])
wall(True,-5.4,-6.9,-.66,[(-4.22,-3.28,0,2.25),(-2.12,-1.18,0,2.25)])
wall(False,-3,-7.9,-5.46)
wall(False,-.6,-7.9,-2.46,[(-3.53,-2.57,0,2.25)])
wall(True,-3.7,-.54,6.9,[(.53,1.47,0,2.25),(4.33,5.27,0,2.25)])
wall(False,2.6,-7.9,-3.76)
wall(True,2,-2.9,6.9)
wall(False,-2.9,2.06,7.9,[(4.41,5.39,0,2.29)])
wall(False,.4,2.06,7.9,[(4.41,5.39,0,2.29)])
wall(True,6.25,-2.84,.34,[(-1.77,-.83,0,2.25)])
box(0,-.097,0,16,.19,14,'floor',.004)
box(0,2.81,0,16.5,.12,14.5,'ceiling',.01)
for x,z,w,d,m in [(-6.7,-5,2.58,3.95,'tile'),(-5.85,1,4.28,3.18,'tile'),(5,-1.25,5.98,3.28,'tile'),(5,3.7,5.98,6.58,'plaster:#9e9a90')]:
    box(x,-.006,z,w,.014,d,m,0)
# Front slab and brushed hardware
box(0,1.19,6.99,1.13,2.38,.096,'walnut',.005)
for i in range(10):box(-.495+.11*i,1.19,6.935,.106,2.356,.016,'walnut',.003)
box(.421,1.06,6.877,.027,.52,.04,'brass')
for y in [.85,1.26]: box(.421,y,6.91,.03,.032,.08,'brass')
# Roof fittings use dedicated finishes to isolate the entire roof in plan view.
for x,z in [(-3.9,-3.2),(-6.6,-4.1),(-6.6,-5.9),(-6.7,-1.78),(-3.05,1.7),(-3.05,4.8),(-5.1,1.3),(-6.85,1.3),(-5.7,4.9),(-1.2,-2),(.8,-2),(-1.2,.8),(.8,.8),(0,3.2),(0,5.7),(4,-4.8),(6.65,-4.8),(4.4,-1.4),(7,-1.4),(3.7,2),(6.4,4)]:
    cyl(x,2.744,z,.076,.076,.012,'ceiling-rim')
    cyl(x,2.734,z,.054,.054,.01,'ceiling-light')
