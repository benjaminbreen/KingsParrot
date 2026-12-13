"""Build the Sun & Star merchantman.

Run from the project root with blender -b --factory-startup --python scripts/merchant.py
The water plane is z=0 here. After glTF's axis conversion, forward is -Z.
"""
from math import pi, cos, sin, tau
from mathutils import Vector as V
from functools import lru_cache
from pathlib import Path
from random import Random
import bpy

bpy.ops.wm.read_factory_settings(use_empty=True)
rnd = Random(159)
claret = 'a62922'
scarlet = 'df4025'
saffron = 'eda833'
gilt = 'ffcf69'
gold = 'd99035'
ink = '251916'
rope = '432c23'
hemp = 'c79663'
timber = '673b29'
teak = 'a95e36'
ocean = '104254'
ultra = '14596d'
glass = 'faaf48'
cloud = 'fff4d5'
vertices, faces, colours, mats, soft = [], [], [], [], []

@lru_cache(None)
def rgb(c):
    return tuple((int(c[i:i+2], 16)/255.) ** 2.2 for i in (0, 2, 4))

def face(p, c, mat=0, shade=1., smooth=False, ix=None):
    if ix is None:
        ix = list(range(len(vertices), len(vertices) + len(p)))
        vertices.extend(p)
    faces.append(ix)
    col = rgb(c)
    if isinstance(shade, (float, int)):
        shade = [shade] * len(ix)
    colours.extend((col[0]*k, col[1]*k, col[2]*k, 1.) for k in shade)
    mats.append(mat)
    soft.append(smooth)

def rod(p, q, r, col=rope, n=4, r2=None, mat=0, caps=False):
    a = V(p)
    b = V(q)
    axis = (b-a).normalized()
    u = axis.cross(V((0.,0.,1.)) if abs(axis.z) < .98 else V((1.,0.,0.))).normalized()
    v = axis.cross(u)
    j = len(vertices)
    for pos, radius in ((a, r), (b, r if r2 is None else r2)):
        for i in range(n):
            ang = tau*i/n
            vertices.append(tuple(pos + (u*cos(ang) + v*sin(ang))*radius))
    for i in range(n):
        s = (i+1)%n
        face(None,col,mat,smooth=(n>=6),ix=[j+i,j+s,j+n+s,j+n+i])
    if caps:
        face(None,col,mat,.8,ix=list(reversed(range(j,j+n))))
        face(None,col,mat,1.,ix=list(range(j+n,j+2*n)))

def cord(a,b,r=.039,col=rope):
    rod(a,b,r,col,3)

def box(p,dim,col,mat=0):
    cx,cy,cz=p
    x,y,z=(s*.5 for s in dim)
    j=len(vertices)
    for h in (-z,z):
        vertices.extend([(cx+dx,cy+dy,cz+h) for dx,dy in ((-x,-y),(x,-y),(x,y),(-x,y))])
    for a,shade in [((0,3,2,1),.45),((4,5,6,7),1.08),((0,1,5,4),1.),((1,2,6,5),.9),((2,3,7,6),1.),((3,0,4,7),.9)]:
        face(None,col,mat,shade,ix=[j+i for i in a])

def arc_line(pts, radius, color, n=4, mat=0):
    for a,b in zip(pts,pts[1:]):
        rod(a,b,radius,color,n,mat=mat)

# A taper at both ends and gently rising sheer. The breaks in the contour
# are steps on deck, with the higher planking of the quarterdeck and forecastle.
stations=[
    (-12.6, 2.16, 5.97),(-11.3, 2.67, 5.78),(-9.45, 3.08, 5.53),
    (-9.4, 3.09, 4.56),(-7.5,3.42,4.31),(-5.4,3.59,4.16),
    (-5.35,3.59,3.08),(-3,3.68,2.92),(0,3.70,2.85),
    (3,3.59,2.87),(5.9,3.29,3.03),(7,3.06,3.17),
    (7.05,3.05,3.81),(8.85,2.51,3.95),(10.4,1.60,4.12),
    (11.45,.58,4.28),(11.93,.07,4.39)]
def section(y):
    for a,b in zip(stations, stations[1:]):
        if y<=b[0]:
            t=(y-a[0])/(b[0]-a[0])
            return (y, a[1]*(1-t)+b[1]*t, a[2]*(1-t)+b[2]*t)
    return stations[-1]

def depth(y):
    return 2.55 - 1.83*(abs(y)/12.6)**4

def base(y):
    return 2.55 + 1.*(abs(y)/12.6)**2

def shell(s, st):
    y,b,h=st
    d = depth(y)
    z = base(y)
    return [(s*x*b, y, k) for x,k in [(0,-d),(.50,-d*.80),(.81,-d*.53),
        (.957,-d*.25),(.98,-.24),(1,.24),(1.014,z*.29),(1.01,z*.34),
        (1.01,z*.43),(1.002,z*.53),(1,z*.61),(.998,z*.67),(.99,z*.81),
        (.982,z*.879),(.978,z*.92),(.965,z),(.938,max(z,h-.28)),(.925,h)]]
colors = ['65432e','b1774a','dcac77','efe1b5','39251c','6d3922','301d19',
          '9e5431','854627','a95b2e','392118','914727','3f2420','d38733','59291d',ocean,claret]
for s in (-1,1):
    parts=[shell(s,st) for st in stations]
    for i,(a,b) in enumerate(zip(parts,parts[1:])):
        for k,color in enumerate(colors):
            face([a[k],b[k],b[k+1],a[k+1]],color,shade=rnd.uniform(.90,1.06))
        # Gilt wales and a cap on the bulwark
        for k,r,c,mt in ((6,.094,ink,0),(11,.091,ink,0),(13,.07,gold,1),(17,.095,saffron,1)):
            rod(a[k],b[k],r,c,4,mat=mt)
    for y,b,h in stations[1:-1]:
        x=s*.927*b
        rod((x,y,h),(x,y,h+.63),.063,teak,5)
    for a,b in zip(stations,stations[1:]):
        count=int((b[0]-a[0])/.47)
        for k in range(count):
            y,x,h=section(a[0]+(b[0]-a[0])*(k+1)/(count+1))
            rod((s*.927*x,y,h),(s*.927*x,y,h+.62),.039,teak,4)
        for offset,r,c in ((.62,.068,teak),(.31,.035,timber)):
            rod((s*.927*a[1],a[0],a[2]+offset),(s*.927*b[1],b[0],b[2]+offset),r,c,4)
    # Inlaid gold chevrons above the main wale
    for k in range(23):
        y,b,h = section(-11.9+k*.94)
        dx=section(y+.28)[1]-section(y-.28)[1]
        a=V((s*.973*b,y,base(y)+.125))
        b1=V((s*.475*dx,.28,-.022 if y<0 else .022))
        b2=V((0,0,.094))
        face([a+b2,a+b1,a-b2,a-b1],saffron,1)
    # Handrail about the raised cabin, with brass inlays
    for i in range(9):
        y,b,h=section(-12.34+.80*i)
        p=V((s*.986*b,y,h-1.01 if i>3 else h-1.38))
        tx=V((s*.46*(section(y+.19)[1]-section(y-.19)[1]),.19,-.02))
        z=V((0,0,.153))
        face([p+tx,p+z,p-tx,p-z],gold,1)
    for l in (0,.84):
        tx=[]
        for i in range(12):
            y,b,h=section(-12.55+i*.273)
            tx.append((s*.995*b,y,h-1.2+l))
        arc_line(tx,.039,gold,3,1)
    # Quarter gallery on the side of the stern
    for i in range(4):
        y=-12.13+i*.75
        _,b,h=section(y)
        u=V((s*.19,.65, -.065))
        v=V((0,0,.82))
        p=V((s*.984*b,y,h-.71))
        for scale,cl,m in [(1.12,gilt,1),(.95,ink,0),(.78,glass,2)]:
            face([p+(a*u+c*v)*.5*scale+V((s*(1.2-scale)*.065,0,0)) for a,c in [(-1,-1),(1,-1),(1,1),(-1,1)]],cl,m)
        p.x+=s*.048
        rod(p-u*.43,p+u*.43,.022,timber,3)
        rod(p-v*.43,p+v*.43,.022,timber,3)

for a,b in zip(stations,stations[1:]):
    for i in range(18):
        x1=i/9.-1
        x2=x1+.110
        face([(q*.929*t[1],t[0],t[2]) for q,t in ((x1,a),(x2,a),(x2,b),(x1,b))],
             'd1935c' if (b[0]-a[0])>.1 else timber,shade=rnd.uniform(.77,1.06))

# Carved transom, room windows, gilt dolphins' tails and a compass star.
a=shell(1,stations[0])
b=shell(-1,stations[0])
for i in range(len(a)-1):
    face([a[i],a[i+1],b[i+1],b[i]],colors[i])
box((0,-12.85,1.06),(.32,.56,3.55),timber)
for z in (.36,1.34,2.46):
    box((0,-13.12,z),(.39,.086,.121),ink)
    for s in (-1,1):
        rod((s*.08,-12.67,z),(s*1.97,-12.67,z+.206),.046,gold,4,mat=1)
        rod((s*1.81,-12.66,z+.15),(s*1.81,-12.67,z+.28),.094,saffron,5,mat=1,caps=True)
box((0,-12.61,4.49),(4.16,.21,3.06),ocean)
for z,w in [(3.02,4.55),(3.24,4.43),(4.82,4.38),(5.89,4.35),(6.1,4.59)]:
    box((0,-12.75,z),(w,.18,.102),gilt,1)
for i in range(-2,3):
    x=i*.792
    box((x,-12.765,4.07),(.652,.082,1.22),gold,1)
    box((x,-12.816,4.08),(.518,.054,1.03),glass,2)
    for h in (3.93,4.23):
        box((x,-12.85,h),(.525,.04,.034),timber)
    box((x,-12.85,4.1),(.03,.045,1.08),timber)

def star(mapper, col=gilt, n=8):
    for j in range(n):
        a = j*tau/n
        b = a+pi/n
        m = a-pi/n
        radial=1. if j%2==0 else .69
        face([mapper(u,v) for u,v in [(0,0),(.32*cos(m),.32*sin(m)),(radial*cos(a),radial*sin(a)),(.32*cos(b),.32*sin(b))]], col,1,1. if j%2==0 else .76)

for i in (-1,1):
    for x in (.99,1.76):
        star(lambda u,v: (i*x+u*.32,-12.858,5.36+v*.35))
    pts=[]
    for j in range(20):
        a=j*.41
        r=.43-.018*j
        pts.append((i*(1.45+r*cos(a)+.031*j),-12.84,6.54+r*sin(a)))
    arc_line(pts,.052,gold,4,1)
    rod((i*.42,-12.75,6.52),(i*1.8,-12.75,6.91),.079,gilt,4,mat=1)
    for k in range(6):
        rod((i*(.62+k*.19),-12.74,6.1),(i*(.62+k*.19),-12.74,6.61+k*.052),.034,teak,3)
rod((0,-12.66,5.95),(0,-12.90,5.95),1.0,claret,14,caps=True)
star(lambda u,v: (u*.887,-12.93,5.95+v*.887),n=12)
rod((0,-12.87,5.95),(0,-12.98,5.95),.17,gold,10,mat=1,caps=True)
for i in range(3):
    x=(i-1)*1.98
    z=6.94 if i!=1 else 7.63
    rod((x,-12.66,6),(x,-12.66,z),.055,ink,5)
    rod((x,-12.66,z-.21),(x,-12.66,z+.17),.146,'ffc871',6,.211,mat=2)
    for d in (-.22,.17):
        rod((x,-12.66,z+d),(x,-12.66,z+d+.12),.24,gilt,6,.04,mat=1)
    rod((x,-12.66,z+.24),(x,-12.66,z+.42),.055,gold,5,.005,mat=1)

# Deck hatches, companionways, bales and the capstan
for x,y in ((0,3.36),(0,-3.86),(0,-7.05)):
    h=section(y)[2]+.13
    box((x,y,h),(2.09,1.47,.28),timber)
    box((x,y,h+.146),(1.82,1.22,.055),ink)
    for i in range(8): box((x-.82+.235*i,y,h+.19),(.08,1.22,.055),teak)
    for j in range(4): box((x,y-.51+.34*j,h+.2),(1.82,.07,.055),teak)
for s in (-1,1):
    for ya,yb in ((-9.5,-8.24),(-5.5,-4.22),(7.1,6.15)):
        ht=section(ya)[2]
        hb=section(yb)[2]
        x=s*1.75
        for k in range(6):
            f=k/5
            box((x,ya*(1-f)+yb*f,ht*(1-f)+hb*f),(.8,.24,.09),'d6924b')
        for side in (-1,1):
            rod((x+.36*side,ya,ht-.07),(x+.36*side,yb,hb-.06),.079,timber)
for i,(x,y) in enumerate([(1.36,1.),(2.18,.74),(2.28,1.63),(-2.31,-3),(-1.48,-2.88),(-1.78,-2.25),(1.76,4.38),(-1.3,4.97)]):
    z=section(y)[2]+.01
    rod((x,y,z),(x,y,z+.73),.34,teak,8,caps=True)
    for k in (.12,.59):
        rod((x,y,z+k),(x,y,z+.068+k),.355,ink,8)
rod((0,9.45,3.98),(0,9.45,4.72),.33,timber,8,.47,caps=True)
for i in range(3):
    x,y=1.33*cos(pi*i/3),1.33*sin(pi*i/3)
    rod((-x,9.45-y,4.55),(x,9.45+y,4.55),.048,teak,5)
box((0,-7.26,4.76),(1.9,1.27,.26),teak)

# Tender stowed in chocks. Each strake follows the curve of the gunwale.
def tender(t,s,level):
    beam=sin(pi*t)**.62
    y=-1.62+t*3.83
    return V((-1.58+s*beam*(.13+.60*level),y,3.02+level*(.82-.22*beam)))
for s in (-1,1):
    for i in range(12):
        for d,c in enumerate((teak,claret,'e5a558')):
            face([tender(k/12,s,l/3) for k,l in ((i,d),(i+1,d),(i+1,d+1),(i,d+1))],c)
        rod(tender(i/12,s,1),tender((i+1)/12,s,1),.035,cloud,4)
        p=tender(i/12,s,0)
        q=tender((i+1)/12,s,0)
        face([p,q,(-1.58,q.y,q.z),(-1.58,p.y,p.z)],timber)
    box((-1.58,.31+s,2.98),(1.06,.13,.24),ink)
for t in (.16,.38,.62,.84):
    a=tender(t,-1,.78)
    b=tender(t,1,.78)
    box((-1.58,a.y,a.z),(.036+b.x-a.x,.201,.069),'e9b678')
for s in (-1,1):
    rod((-1.58+s*.12,-1.25,3.71),(-1.58+s*.19,1.78,3.67),.042,timber,5)
    box((-1.58+s*.18,1.58,3.68),(.127,.57,.042),teak)

# Three masts, spreaders, shrouds and ratlines
fore=(6.36,19.4,11.68)
main=(-1.78,22.8,13.4)
aft=(-8.25,15.2,9.84)
def pole(m,z):
    return V((0.,m[0]-(z-4)*.023,z))
for m in (fore,main,aft):
    y,h,crow=m
    bottom=section(y)[2]-.12
    rod(pole(m,bottom),pole(m,h+.34),.286,teak,9,.077,caps=True)
    for z in (bottom+.31,crow-1.19,crow-.86,crow-.6,crow+1.07,h-2.18,h-.25):
        thickness=.32-(z-bottom)/(h-bottom)*.19
        rod(pole(m,z),pole(m,z+.129),thickness,ink,8)
    # Crow's nest with an open rail
    radius=1.02 if m==main else .875
    rod(pole(m,crow-.45),pole(m,crow),.475,timber,10,radius,caps=True)
    rod(pole(m,crow),pole(m,crow+.09),radius,gold,10,mat=1,caps=True)
    for i in range(10):
        a=i*tau/10
        b=a+tau/10
        p=pole(m,crow)+V((radius*cos(a),radius*sin(a),0))
        q=pole(m,crow)+V((radius*cos(b),radius*sin(b),0))
        up=V((0,0,.52))
        cord(p,p+up,.034,teak)
        cord(p+up,q+up,.047,claret)
    for s in (-1,1):
        fy,by=y+.23,y-(1.69 if m!=aft else 1.02)
        def point(t,z):
            y1,b1,h1=section(fy+(by-fy)*t)
            return V((s*(b1+.13),y1,h1-.24)).lerp(pole(m,crow-.1)+V((s*radius,0,0)),z)
        for i in range(4):
            p=point(i/3,0)
            cord(p,point(i/3,1),.037,ink)
            rod(p-V((s*.59,0,0)),p,.08,timber,4)
            rod(p,p+V((0,0,.21)),.119,ink,5,.08)
        for i in range(int(crow/.408)-10):
            t=(.76+i*.404)/(crow-point(0,0).z)
            cord(point(0,t),point(1,t),.024,rope)
        for j in (-1,1):
            cord(pole(m,crow)+V((s*radius,.39*j,0)),pole(m,h-1.9),.032,ink)
        cord(point(1,0),pole(m,h-1.55),.035,rope)

# Forward-leaning bowsprit, forestays and bobstays
stem=(0,18.45,7.15)
rod((0,8.86,3.95),stem,.245,teak,9,.084,caps=True)
for s in (-1,1):
    cord((0,11.58,.53),stem,.055)
    cord((1.63*s,10.32,3.19),stem,.046)
    cord((2.3*s,-11.11,5.94),pole(aft,13.55))
for m,m2 in ((main,fore),(aft,main)):
    cord(pole(m,m[1]-.56),pole(m2,m2[2]+.2),.046)
    cord(pole(m,m[2]-.24),pole(m2,5.52),.058)
cord(pole(fore,fore[2]-.12),(0,13.67,5.58),.055)
cord(pole(fore,18.85),stem)
# Gilt scrolls climbing the cutwater
for s in (-1,1):
    for d in (0.,.38):
        arc_line([(s*.38,11.11+3.2*t,2.25+d+2.8*t*t) for t in (0,.18,.34,.5,.67,.84,1.)],.092,gold,4,1)
    for i in range(1,7):
        t=i/7
        cord((s*.38,11.11+3.2*t,2.25+2.8*t*t),(s*.32,11.11+3.2*t,4.55+1.07*t),.051,teak)
rod((0,13.75,5.24),(0,14.58,5.83),.37,gilt,6,.068,mat=1,caps=True)

# Elliptical billow and a scalloped foot for each square sail.
yards={}
def cloth(m,top,low,width,flare,angle,emblem=False,sprit=False):
    height=top-low
    o=pole(m,top)+V((0,.31,0)) if not sprit else V((0,15.03,top))
    across=V((cos(angle),sin(angle),0))
    wind=V((-sin(angle),cos(angle),0))
    down=V((0,0,-1))
    def surface(u,v,offset=0):
        t=u*u
        drop=(height-.57*(1-t))*v + .12*(1-t)*v*sin(3*pi*u)
        push=sin(pi*v)**.8*height*.185*(1-.65*t)+v*.66*(1-t)
        span=width*u*.5*(1+v*flare)
        return o+across*span + wind*(push+offset)+down*drop
    arm=across*(width*.535)
    rod(o-arm,o+arm,.119 if width>8 else .087,timber,7,caps=True)
    for s in (-1,1):
        end=o+arm*s
        corner=surface(s,1)
        if not sprit:
            cord(end,pole(m,min(top+height*.52,m[1]-.3)),.041)
            ty=m[0]-2.5
            tgt=V((s*section(ty)[1]*.927,ty,section(ty)[2]+.06)) if low<=6 else yards[m,s]
            yards[m,s]=end
            cord(corner,tgt,.043)
            if low<6:
                sy=m[0]-4.05
                cord(end,(s*section(sy)[1]*.925,sy,section(sy)[2]+.3),.034,rope)
        else:
            cord(end,stem,.04)
            cord(corner,(s*1.12,10.32,4.16))
        arc_line([surface(s,k/6) for k in range(7)],.029,hemp,3)
        rod(end-across*.23*s,end,.089,saffron,5,mat=1)
    n=18 if width>9 else 14
    ny=8
    start=len(vertices)
    for j in range(ny+1):
        for i in range(n+1):
            vertices.append(surface(-1+2*i/n,j/ny))
    for j in range(ny):
        for i in range(n):
            row=[(-1+2*a/n,b/ny) for a,b in ((i,j),(i+1,j),(i+1,j+1),(i,j+1))]
            color='fff1c9' if i%2==0 else 'ffefc6'
            brights=[(.77+.22*sin(v*pi)+.055*u-.08*u*u) for u,v in row]
            k=start+j*(n+1)+i
            face(None,color,0,brights,True,[k,k+1,k+n+2,k+n+1])
    for i in range(n):
        left=-1+2*i/n
        right=-1+2*(i+1)/n
        cord(surface(left,1.),surface(right,1.),.025,hemp)
        # Narrow canvas binding and tiny reef points
        for v in (.26,.62):
            p=surface(left,v,-.026)
            face([p-across*.033,p+across*.033,p+down*.21+wind*.024], 'b5865b')
        if i%2==0:
            for k in range(6):
                cord(surface(left,k/6,.006),surface(left,(k+1)/6,.006),.009,'deb781')
    if emblem:
        # The sunburst is doubled onto the two faces of the cloth.
        for side in (-1,1):
            for i in range(16):
                a=i*tau/16
                coords=[(0.,0.),(.61,a-pi/16),(1 if i%2==0 else .785,a),(.61,a+pi/16)]
                face([surface(.27*r*cos(t),.49+.27*r*sin(t),side*.09) for r,t in coords],claret)
            star(lambda u,v: surface(.127*u,.49+.135*v,side*.148),col=gilt)
    # Gilt ochre edging on linen
    for s in (-1,1):
        for j in range(ny):
            pa=surface(s,j/ny)
            pb=surface(s,(j+1)/ny)
            cord(pa,pb,.031,'9c633d')
cloth(main,12.91,5.31,13.54,-.092,.215,True)
cloth(main,18.42,13.23,8.86,.31,.19)
cloth(main,21.36,18.63,5.39,.3,.16)
cloth(fore,11.27,4.82,11.31,-.094,.28)
cloth(fore,15.67,11.54,7.18,.32,.22)
cloth(fore,18.22,15.93,4.75,.25,.20)
cloth(fore,5.84,2.25,6.24,-.115,.08,sprit=True)

# A raking lateen yard and triangular mizzen
front=V((-.34,-5.66,6.91))
back=V((.51,-13.43,14.2))
corner=V((.35,-12.61,7.42))
rod(front,back,.102,teak,7,.061,caps=True)
cord(back,pole(aft,14.9))
cord(corner,(.23,-12.33,6.16))
def tr(u,v):
    return front.lerp(back,u).lerp(corner,v)+V((sin(pi*u)*sin(pi*v)*1.15+.07,.024,-.03))
for i in range(11):
    for j in range(7):
        face([tr(a/11,b/7) for a,b in [(i,j),(i+1,j),(i+1,j+1),(i,j+1)]],cloud,
             shade=(.87 if i%2==0 else .80))
cord(back,corner,.032,hemp)
cord(front,corner,.032,hemp)

def pennant(m,length,width,color):
    y,h,_=m
    def tip(t,v):
        pos=pole(m,h+.27)
        return pos+V((.41*sin(t*7)+t*.83,-length*t-v*.46*t**7,-v*width*(1-t*.26)+.2*sin(t*9)-.36*t))
    for i in range(15):
        for v,v2,c in [(0,.16,gilt),(.16,.84,color),(.84,1,gilt)]:
            face([tip(a/15,b) for a,b in [(i,v),(i+1,v),(i+1,v2),(i,v2)]],c,shade=.86+.15*cos(i*.5))
    rod(pole(m,h+.33),pole(m,h+.61),.117,gold,6,.012,mat=1)
pennant(main,5.73,.94,scarlet)
pennant(fore,3.92,.73,claret)
pennant(aft,3.83,.94,ultra)

# Vertex colours keep the whole vessel in three draws, with no image dependencies.
mesh=bpy.data.meshes.new('The Sun & Star')
mesh.from_pydata(vertices,[],faces)
mesh.update()
obj=bpy.data.objects.new('The Sun & Star',mesh)
bpy.context.collection.objects.link(obj)
bpy.context.view_layer.objects.active=obj
obj.select_set(True)
color_attr=mesh.color_attributes.new(name='Paint',type='BYTE_COLOR',domain='CORNER')
color_attr.data.foreach_set('color',[ch for row in colours for ch in row])
for i,(name,rough,metal) in enumerate([('Oak, linen and tar',.82,.03),('Gold leaf',.35,.28),('Lamplight',.30,.02)]):
    mat=bpy.data.materials.new(name)
    mat.use_nodes=True
    mat.use_backface_culling=False
    shader=mat.node_tree.nodes.get('Principled BSDF')
    vc=mat.node_tree.nodes.new('ShaderNodeVertexColor')
    vc.layer_name='Paint'
    mat.node_tree.links.new(vc.outputs['Color'],shader.inputs['Base Color'])
    shader.inputs['Roughness'].default_value=rough
    shader.inputs['Metallic'].default_value=metal
    if i==2:
        shader.inputs['Emission Color'].default_value=(1.,.39,.075,1.)
        shader.inputs['Emission Strength'].default_value=.69
    mesh.materials.append(mat)
mesh.polygons.foreach_set('material_index',mats)
mesh.polygons.foreach_set('use_smooth',soft)
mesh.update()
print(f'{len(vertices)} vertices, {len(mesh.loop_triangles)} triangles')
dest=Path(__file__).resolve().parents[1]/'art'/'merchant.glb'
bpy.ops.export_scene.gltf(filepath=str(dest),export_format='GLB',export_yup=True,
                           export_animations=False,export_texcoords=False,
                           export_vertex_color='MATERIAL',export_cameras=False,export_lights=False)
print(f'{dest.name}, {dest.stat().st_size} bytes')
