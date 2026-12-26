// Pixel pictures. One letter is one pixel, a dot is empty.
const COLORS = {
  r: "#e2583e", d: "#b53a34", w: "#fff1d6", s: "#d9b98a", k: "#2b2540", g: "#8f8aa3", G: "#6c6785",
  y: "#ffd866", o: "#d9973f", b: "#5b8ad6", B: "#34569a", n: "#a86a43", N: "#5d3826", t: "#8fdcb0",
  T: "#4f9a74", p: "#f29bb0", c: "#cfe6ff", C: "#93b8de", W: "#ffffff", v: "#8a5bb0", h: "#8a4b3a",
  q: "#7f9fd9", Q: "#5b76ad",   // replaced by the colour of a donated thing
};

const ART = {
  sock: `
..wwwwwww......
..wsswssw......
..wwwwwww......
..rrrrrrd......
..rrrrrrd......
..wwwwwww......
..rrrrrrd......
..rrrrrrd......
..wwwwwww......
..rrrrrrd......
..rrrrrrrd.....
.wrrrrrrrrrr...
wwwrrrrrrrrrww.
wwwrrrrrrrrwwww
wwwwrrrrrrrwwhw
.wwwrrrrrrrwwww
..wdddddddddww.`,
  charger: `
ggggggg.............
gWWWWWg.............
gWkWkWg.............
gWWWWWgsss..........
ggggggg..ss.........
..........s...ssss..
..........ss.s...ss.
...........sss....s.
..................s.
.......ssssssssssss.
......s.............
......s.............
.....ggg............
.....gWg............
.....ggg............
.....oyo............`,
  lid: `
..tttttttttttttttt..
.tWWWttttttttttttTt.
ttWtttttttttttttttTt
tttTTTTTTTTTTTTtttTt
tttTttttttttttTtttTt
tttTttttttttttTtttTt
tttTttttttttttTtttTt
tttTTTTTTTTTTTTtttTt
ttttttttttttttttttTt
.tttttttttttttttTTt.
..TTTTTTTTTTTTTTTT..`,
  pen: `
..B..
.BBB.
.BcBB
.BcBB
.BcBB
.BcBB
.BcBB
.BcBB
.BBBB
.yyyy
.wwws
.wwws
.wwws
.wwws
.wwws
.wwws
.wwws
..ws.
..kk.
..k..`,
  tape: `
kkkkkkkkkkkkkkkkkkkkkk
kwwwwwwwwwwwwwwwwwwwwk
kwrrrrrrrrrrrrrrrrrrwk
kwwkwkkwkwkwwkkwkwkwwk
kwwwwwwwwwwwwwwwwwwwwk
kGGkkkkkkkkkkkkkkkkGGk
kGkWWkGGGGGGGGGGkWWkGk
kGkWWkGnnnnnnnnGkWWkGk
kGGkkkkkkkkkkkkkkkkGGk
kGGGGGGGGGGGGGGGGGGGGk
kGGGkGGGGGGGGGGGGkGGGk
kkkkkkkkkkkkkkkkkkkkkk`,
  puzzle: `
.....bbbb.......
....bcbbbb......
.....bbbb.......
bbbbbbbbbbbbbb..
bcccbbbbbbbbbb..
bcbbbbbbbbbbbb..
bbbbbbbbbbbbbbbb
bbbbbbbbbbbbbbbB
...bbbbbbbbbbbbB
...bbbbbbbbbbbbb
bbbbbbbbbbbbbb..
bbbbbbbbbbbbbB..
bbbbbbbbbbbbBB..
BBBBBBBBBBBBBB..`,
  key: `
...yyyyyy...
..yyooooyy..
.yyo....oyy.
.yo......oy.
.yo......oy.
.yyo....oyy.
..yyooooyy..
...yyyyyo...
.....yo.....
.....yo.....
.....yo.....
.....yo.....
.....yo.....
.....yoooo..
.....yoyyo..
.....yo.....
.....yoooo..
.....yoyyo..
.....yo.....`,
  bags: `
....cc......cc....
...c..c....c..c...
...c..c.pp.c..c...
...c..cppttc..c...
..ccccppttyyccc...
..cWcccpttyycccc..
.ccWccccctccccccc.
.cWcccccccccccccc.
.cWccccCCCcccccccc
.ccccccCcCcccccccC
.ccccccCCCcccccccC
.cccccccccccccccCC
.cccccccccccccccC.
..ccccccccccccCCC.
..cCcccccccccCCC..
...CCCCCCCCCCCC...`,
  monocle: `
....yyyyyyyy......
..yyyccccccyyy....
.yycWWcccccccyy...
.yccWccccccccccy..
yycWcccccccccccyy.
yccccccccccccccCy.
yccccccccccccccCy.
yyccccccccccccCyy.
.yccccccccccccCyo.
.yyccccccccCCCyy.o
..yyycccccCCyyy..o
....yyyyyyyy....o.
................o.
..............oo..
.............o....
..............ooo.`,
  teacup: `
....WWWWWWWWWWWW....
..WWnnnnWWWnnnnnWW..
.WWnnnnWnnWnnnnnnWW.
.WWWnnnWnnWnnnnnWWW.
.WWWWWWWWWWWWWWWWWW.
.WppWWWppWWWppWWWpW.
.WWWtWWWWtWWWWtWWWC.
..WWWWWWWWWWWWWWWC..
..WWWWWWWWWWWWWWCC..
...WWWWWWWWWWWCCC...
.....CCCCCCCCCC.....
.wwwwwwwwwwwwwwwwww.
...ssssssssssssss...`,
  candle: `
....k.....
....k.....
..wwwwww..
..wWwwws..
..wWwwws..
..wWwwws..
..wWwwws..
..wwwwws..
..wwwwws..
..wwwwws..
..wwwwws..
..wwwwws..
.yyyyyyyy.
yyooooooyy
.yyyyyyyy.
...oyyo...
..yyyyyy..
.oooooooo.`,
  umbrella: `
.........k.........
......vvvvvvv......
....vvvpvvvpvvv....
...vvvvpvvvpvvvv...
..vvvvpvvvvvpvvvv..
.vvvvvpvvvvvpvvvvv.
.vvvvpvvvvvvvpvvvv.
.v.vvv.vvvvv.vvv.v.
.........n.........
.........n.........
.........n.........
.........n.........
.........n.........
.........n.........
.........n.n.......
.........nnn.......`,
  mug: `
.bbbbbbbbbbb....
bNNNNNNNNNNNb...
bbbbbbbbbbbbb...
bcbbbbbbbbbbBbbb
bcbbWbWbbbbbB..b
bcbbWWWbbbbbB..b
bcbbbWbbbbbbB..b
bbbbbbbbbbbbB.bb
bbbbbbbbbbbbBbb.
bbbbbbbbbbbbB...
.bbbbbbbbbbB....
.BBBBBBBBBBB....`,
  gymcard: `
.rrrrrrrrrrrrrrrrrr.
rrrrrrrrrrrrrrrrrrrr
rrwwrrrrrrrrwwrrrrrr
rwwwwwwwwwwwwwwrrrrr
rrwwrrrrrrrrwwrrrrrr
rrrrrrrrrrrrrrrrrrrr
kkkkkkkkkkkkkkkkkkkk
kkkkkkkkkkkkkkkkkkkk
rrrrrrrrrrrrrrrrrrrr
rwwwwwwwrrrrrrryyyrr
rrrrrrrrrrrrrrryyyrr
.dddddddddddddddddd.`,
  cactus: `
.....pp......
....pTTp.....
....TTtT.....
....TtTT..TT.
.TT.TtTT..TT.
.TT.TTtT..TT.
.TT.TtTT..TT.
.TTTTtTTTTTT.
..TTTTtTTTT..
....TtTT.....
....TTtT.....
....TtTT.....
.nnnnnnnnnn..
.nooooooooN..
..nnnnnnnN...
..nnnnnnnN...
..nnnnnnnN...
...nnnnnN....`,
  clock: `
..yyy......yyy..
.yyyyy.rr.yyyyy.
.yyy.rrrrrr.yyy.
...rrwwwwwwrr...
..rrwwwkwwwwrr..
..rwwwwkwwwwwr..
.rrwwwwkwwwwwrr.
.rwwwwwkwwwwwwr.
.rwwwwwkkkkwwwr.
.rwwwwwwwwwwwwr.
.rrwwwwwwwwwwrr.
..rwwwwwwwwwwr..
..rrwwwwwwwwrr..
...rrwwwwwwrr...
....rrrrrrrr....
...kk......kk...`,
  jar: `
..gggggggggg..
..gGGGGGGGGg..
...cccccccc...
..c........c..
.c.W........c.
.c.W........c.
.c.W........c.
.c..........c.
.cwwwwwwwwwwc.
.cwkwkkwkkwwc.
.cwwwwwwwwwwc.
.c..........c.
.c........W.c.
.c..........c.
..cccccccccc..`,
  remote: `
.kkkkkkk.
kGGGGGGGk
kGrGGGGGk
kGGGGGGGk
kGWGWGWGk
kGGGGGGGk
kGWGWGWGk
kGGGGGGGk
kGWGWGWGk
kGGGGGGGk
kGGyyyGGk
kGGyyyGGk
kGGGGGGGk
kGbGGGtGk
kGGGGGGGk
kGGGGGGGk
.kkkkkkk.`,
  flag: `
g..............
gvvvvvvvvvvvvvv
gvvyvvvvyvvvvvv
gvyyyyyyyvvvvvv
gvykyyykyvvvvvv
gvyyyyyyyvvvvvv
gvvyypyyvvvvvvv
gvvvvvvvvvvvvvv
gvvvvvvvvvvvvvv
g..............
g..............
g..............
g..............
g..............
g..............
g..............
g..............`,
  note: `
kkkkkkkkkkkkkkkk
kWWWWWWWWWWWWWWk
kWkkkWkkWkkWkWWk
kWWWWWWWWWWWWWWk
kWkkkkWkkkWWWWWk
kWWWWWWWWWWWWWWk
kkkkkkkkkkkkkkkk
.......kk.......
.......kk.......`,
  mirror: `
.....kkkkkk.....
...kkWWWWWWkk...
..kWWWWWWWWWWk..
.kWWWWkkkkWWWWk.
.kWWWkkkkkkWWWk.
kWWWWkWkkWkWWWWk
kWWWWkkkkkkWWWWk
kWWWWWkkkkWWWWWk
kWWWWWWkkWWWWWWk
kWWWkkkkkkkkWWWk
kWWkkkkkkkkkkWWk
.kWkkkkkkkkkkWk.
.kWkkkkkkkkkkWk.
..kkkkkkkkkkkk..
...kkWWWWWWkk...
.....kkkkkk.....
.......kk.......
.....kkkkkk.....`,
  papyrus: `
.nn..............nn.
nwwwwwwwwwwwwwwwwwwn
nwsssssssssssssssswn
.wwkkwkwkkkwkwkkwww.
.wwwwwwwwwwwwwwwwww.
.wwkwkkwkwkkwkwkwww.
.wwwwwwwwwwwwwwwwww.
.wwrrwrrwrrwrrwrrww.
.wwrrwrrwrrwrrwrrww.
.wwwwwwwwwwwwwwwwww.
.wwkkwkkwwwwwwwwwww.
.wwwwwwwwwwwwwwwwww.
nwsssssssssssssssswn
nwwwwwwwwwwwwwwwwwwn
.nn..............nn.`,
  cube: `
....wwwwwwwwwwwwww
...wwwwwwwwwwwwwwn
..wwwwwwwwwwwwwwnn
.wwwwwwwwwwwwwwnnn
yyyyoyyyyoyyyynnnn
yyyyoyyyyoyyyynnnn
oooooooooooooonnnn
yyoyyyyoyyyyoynnnn
yyoyyyyoyyyyoynnnn
oooooooooooooonnnn
yyyyoyyyyoyyyynnnn
yyyyoyyyyoyyyynnn.
oooooooooooooonn..
yyoyyyyoyyyyoyn...`,
  sand: `
...yyyyyyy...
..yyyyoyyyy..
..nnnnnnnnn..
...hnnnnnh...
..hnnnnnnnh..
.hnnwwnnnnnh.
hnnwnnnnnnnnh
hnnwnnnnnnnnh
hbbbbbbbbbbbh
hnybnybnybnyh
hbbbbbbbbbbbh
.hnnnnnnnnnh.
.hnnnnnnnnnh.
..hnnnnnnnh..
...hhhhhhh...`,
  nose: `
.....ww.....
....wwss....
....wwss....
....wwss....
...wwwsss...
...wwwsss...
..wwwwsss...
..wwwwssss..
..wwwwssss..
.wwwwwsssss.
.wwwwwwssss.
.wkkwwwwkks.
.wkkwwwwkks.
..wwssssss..`,
  teabag: `
.......ttt..
......gtttg.
.....g.ttt..
.....g......
....g.......
....g.......
..cccccccc..
.cwwwwwwwwc.
.cwwwwwwwWc.
.cwnnnnnwWc.
.cwnnnnnwwc.
.cwnNnnnwwc.
.cwnnnNnwwc.
.cwwwwwwwwc.
..cccccccc..`,
  bottle: `
...nnn...
...nnn...
..ccccc..
...ccc...
...cWc...
...ccc...
..ccccc..
.cWccccc.
.cWwwwcc.
.cWwwwwc.
.cWwkwwc.
.cWwwwwc.
.cccwwwc.
.ccccccc.
.ccccccc.
..CCCCC..`,
  bicycle: `
...........................
....................ww.....
........wwwww.....ww.......
..........r.......r........
..........r.......r........
..........rrrrrrrrr........
....gggggrr......rgrggg....
..ggg...grgr....rggr..ggg..
..g.....r.g.r...r..r....g..
.gg....r..ggr..rg..r....gg.
.g.....r...gr.rg....r....g.
.g....yrrrrrry.g....y....g.
.g.........g...g.........g.
.gg.......gg...gg.......gg.
..g.......g.....g.......g..
..ggg...ggg.....ggg...ggg..
....ggggg.........ggggg....`,
  towel: `
.bbbbbbbbbbbbbb.
bbcbbbbbbbbbbbbB
bbcbbbbbbbbbbbbB
bwwwwwwwwwwwwwwB
bbbbbbbbbbbbbbbB
bwwwwwwwwwwwwwwB
bbcbbbbbbbbbbbbB
.BBBBBBBBBBBBBB.
bbbbbbbbbbbbbbbB
bbcbbbbbbbbbbbbB
bwwwwwwwwwwwwwwB
bbbbbbbbbbbbbbbB
.BBBBBBBBBBBBBB.
..c....c.....c..
.......c........`,
  sword: `
....yyy....
....yry....
....yyy....
.....n.....
.....n.....
.....n.....
.....n.....
yyyyyyyyyyy
y...gWG...y
....gWG....
....gWG....
....gWG....
....gWG....
....gWG....
....gWG....
....gWG....
....gWG....
....gWG....
....gWG....
....gWG....
....gWG....
....gWG....
....gWG....
.....W.....
.....W.....`,
  shield: `
gggggggggggggggg
grrrrrrrwwwwwwwg
grnnnnnrwwwwwwwg
grncncnrwwwwwwwg
grncncnrwwwwwwwg
grnnnnnrwwwwwwwg
grncncnrwwwwwwwg
grncncnrwwwwwwwg
grnnnnnrwwwwwwwg
gwwwwwwwrrrrrrrg
gwwwwwwwrrrrrrrg
.gwwwwwwrrrrrrg.
.gwwwwwwrrrrrrg.
..gwwwwwrrrrrg..
...gwwwwrrrrg...
....gwwwrrrg....
.....ggwrgg.....
.......gg.......`,
  repellent: `
...nnnn...
...nnnn...
....cc....
...cccc...
..cttttc..
.cttttttc.
.cwwwwwwc.
.cwrwwrwc.
.cwwrrwwc.
.cwwrrwwc.
.cwrwwrwc.
.cwwwwwwc.
.cttttttc.
.cTttttTc.
..cccccc..`,
  corner: `
nnnnnnnnnnnnnnnnnn
nooooooooooooooon.
noooosooooooooon..
nooooooooooooon...
nosooooooooon.....
noooooosooon......
noooooooon........
noosooon..........
nooooon...........
nooon.............
nnn...............
.N................
.N................
.N................`,
  email: `
wwwwwwwwwwwwwwwwwwww
wswwwwwwwwwwwwwwwwsw
wwswwwwwwwwwwwwwwsww
wwwsswwwwwwwwwwsswww
wwwwwsswwwwwwsswwwww
wwwwwwwsswwsswwwwwww
wwwwwwwwwsswwwwwwwww
wwwwwwwwwwwwwwwwwwww
wrrrrrrrrwwwwwwwwwww
wrWrWWrWrwwwwwwwwwww
wrrrrrrrrwwwwwwwwwww
wwwwwwwwwwwwwwwwwwww
ssssssssssssssssssss`,
  stapler: `
..............rrr...
.........rrrrrrrrr..
....rrrrrrrrrrrrrrd.
.rrrrrrrrrrrrrddddd.
rrrrrrrrddddd....gg.
ggggggg.........gg..
...............gg...
.kkkkkkkkkkkkkkkkk..
kkkkkkkkkkkkkkkkkkk.`,
  plant: `
......n.......
..nn..n..nn...
.n..n.n.n..n..
.s...nnn...s..
.s....n....ss.
s.....n.....s.
......n.......
.wwwwwwwwwww..
.wsssssssssw..
..wwwwwwwww...
..wrwrwwwww...
..wwwwwwwww...
...wwwwwww....
...sssssss....`,
  sticky: `
yyyyyyyyyyyyy
yyyyyyyyyyyyy
ykkykkkykkkyy
yyyyyyyyyyyyy
ykkkykkyyyyyy
yyyyyyyyyyyyy
yyykyykykyyyy
yyykyykykyyyy
yyyyyyyyyyyyo
yyykyykykyyoo
yyyyyyyyyyoo.
yyyyyyyyyoo..`,
  claw: `
....wwwww.....
...wwwwwwww...
..wwwWwwwwww..
..wwWwwwwwwww.
.wwwWwwwwwwws.
.wwwwwwwwwwss.
.wwwwwwwwwss..
..wwwwwwwss...
..wwwwwwss....
...wwwwss.....
...wwwws......
....wwss......
.....wws......
......ws......
.......s......`,
  insurance: `
...ggggggggg...
..ggggggggggg..
.gggkkkkkkkggG.
.gggggggggggGG.
.ggkkkgkkkggGG.
.gggggggggggGG.
.ggkkkkkgkkgGG.
.gggggggggggGG.
.ggkkgkkkkggGG.
.gggggggggggGG.
.gggggggrrrgGG.
.gggggggrrrgGG.
.gggggggggggGG.
gggggggggggggGG
GGGGGGGGGGGGGGG`,
  scratcher: `
n.n.n
n.n.n
nnnnn
.nnn.
..n..
..n..
..n..
..n..
..n..
..n..
..n..
..n..
..o..
..o..
..n..
..n..
..n..
..n..
..n..
..n..
..n..
..n..
..n..
..n..
..n..
..n..`,
  egg: `
.....wwww.....
....wwwwww....
...wwWWwwww...
..wwWWwwttww..
..wwwwwwttww..
.wwwttwwwwwww.
.wwwttwwwwwws.
wwwwwwwwwwwwws
wttwwwwwttwwss
wttwwwwwttwwss
wwwwwwwwwwwwss
.wwwwttwwwwss.
.wwwwttwwwsss.
..wwwwwwssss..
....ssssss....`,
  cloth: `
......qqqq......
....qqqqqqqq....
...qqqWqqqqqq...
..qqqWqqqqqqqq..
..qqWqqqqqqqqQ..
..qqqqqqqqqqqQ..
.qqqqqqqqqqqqqQ.
.qqqqqqqQqqqqqQ.
.qqqqqqqQqqqqqQ.
.qqQqqqqqQqqqqQ.
qqqQqqqqqQqqqQQQ
qqqqQqqqqqQqqqQQ
qqqqQqqqqqQqqqQQ
QqqQQQqqqQQQqQQQ
.QQQ.QQQQQ.QQQ..`,
  carton: `
..qqqqqqwwqqqqqq..
.qqqqqqqwwqqqqqqq.
qqqqqqqqwwqqqqqqqq
QQQQQQQQssQQQQQQQQ
qqqqqqqqwwqqqqqqqQ
qqqqqqqqwwqqqqqqqQ
qqWWWWqqqqqqqqqqqQ
qqWkkWqqqqqqqqqqqQ
qqWWWWqqqqqqqqqqqQ
qqqqqqqqqqqqqqqqqQ
qqqqqqqqqqqqqqqqqQ
QQQQQQQQQQQQQQQQQQ`,
  bundle: `
.....yy..yy.....
......yyyy......
....qqqyyqqq....
...qqqqqqqqqq...
..qqWqqqqqqqqq..
.qqWqqqqqqqqqqQ.
.qqqqqqqqqqqqqQ.
qqqqqqqqqqqqqqQQ
qqqqqqqqqqqqqqQQ
qqqqqqqqqqqqqqQQ
.qqqqqqqqqqqqQQ.
.QqqqqqqqqqqQQQ.
..QQQQQQQQQQQQ..`,
  oddity: `
....q......q....
....qq....qq....
..q..qqqqqq..q..
..qqqqqqqqqqqq..
....qqWqqqqQ....
...qqWqqqqqqQ...
.qqqqqqqqqqqQQq.
...qqqqqqqqqQ...
...qqqqyyqqqQ...
.qqqqqqyyqqqQQq.
...qqqqqqqqqQ...
....qqqqqqqQ....
..qq..QQQQ..qq..
.qq....qq....qq.
......QQQQ......`,
  envelope: `
wwwwwwww
wsWWWWsw
wWsrrsWw
wWWrrWWw
wwwwwwww`,
  cap: `
...BBBBB...
..bbbbbbb..
..bbbybbb..
..bbbbbbb..
.BBBBBBBBB.
kkkkkkkk...`,
  mouse: `
.....gg.
g.gggggg
.g.gggkp
...g.g..`,
  portrait: `
yyyyyyyyyyyyyy
yNNNNNNNNNNNNy
yNNNgNNNNgNNNy
yNNNggggggNNNy
yNNggggggggNNy
yNNgWkggWkgNNy
yNNgWkggWkgNNy
yNNggggggggNNy
yNNNggppggNNNy
yNNNNggggNNNNy
yNNrrWWWWrrNNy
yNrrrrWWrrrrNy
yNrrrryyrrrrNy
yNNNNNNNNNNNNy
yyyyyyyyyyyyyy`,
  barrier: `
.y................y.
rr................rr
yyykkkyyykkkyyykkkyy
yykkkyyykkkyyykkkyyy
ykkkyyykkkyyykkkyyyk
kkkyyykkkyyykkkyyykk
.nn..............nn.
.nn..............nn.
yyykkkyyykkkyyykkkyy
ykkkyyykkkyyykkkyyyk
.nn..............nn.
.nn..............nn.
nnnn............nnnn`,
  modem: `
................k..
................k..
................k..
.wwwwwwwwwwwwwwwww.
wwwwwwwwwwwwwwwwwww
wkkkkkkkkkkkkwwwwww
wkrktktkyktkkwwwkww
wkkkkkkkkkkkkwwwwww
sssssssssssssssssss
.kk.............kk.`,
  link: `
..bbbbb.......bbbbb..
.bb...bb.....bb...bb.
bb.....bb...bb.....bb
bb.....b..y..b.....bb
bb..bbbb.y...bbbb..bb
bb.....b..y..b.....bb
bb.....bb...bb.....bb
.bb...bb.....bb...bb.
..bbbbb.......bbbbb..
.....................
BBBBBBBBBBBBBBBBBBBBB`,
  container: `
cccccccccccccccccc
cWC............cCC
.cW............cC.
.cW............cC.
.cW............cC.
..cW..........cC..
..cW..........cC..
..cWcccccccccCCC..
..cWcccccccccCCC..
...cccccccccccc...`,
  spoon: `
..ccc..
.cWccC.
.cWccC.
.cWccC.
.cWccC.
.ccccC.
..ccC..
..ccC..
...c...
...c...
...c...
...c...
...c...
...c...
...c...
...c...
...c...
...c...
...c...
..ccC..
..ccC..`,
  ducttape: `
.....GGGGG.........
...GGGgggGGG.......
..GGgggggggGG......
.GGgggnnngggGG.....
.Ggggnn.nngggG.....
GGggn.....nggGG....
Gggnn.....nnggG....
Gggn.......nggG....
Gggnn.....nnggG....
GGggn.....nggGG....
.Ggggnn.nngggG.....
.GGgggnnngggGG.....
..GGgggggggGG......
...GGGggggggggggggg
.....GGGGGGGGGGGGGG`,
  kindword: `
.WWWWWWWWWWWWW.
WWWWWWWWWWWWWWW
WWWWrrWWWrrWWWW
WWWrrrrWrrrrWWW
WWWrrrrrrrrrWWW
WWWWrrrrrrrWWWW
WWWWWrrrrrWWWWW
WWWWWWrrrWWWWWW
WWWWWWWrWWWWWWW
WWWWWWWWWWWWWWW
.WWWWWWWWWWWWW.
...WWW.........
..WWW..........
..W............`,
  telephone: `
.ddddddddd.
ddrrrrrrrdd
dd..rrr..dd
...rwwwr...
..rrwkwrr..
.rrrwwwrrr.
.rrrrrrrrr.
ddddddddddd`,
  nameplate: `
..yyyyyyyyyyyyyyyyyyyyy..
.yWyyyyyyyyyyyyyyyyyyyyo.
.yynnynynnynnnynynnynnyo.
.yyyyyyyyyyyyyyyyyyyyyyo.
.yyynnnnynnynnnnynynnyyo.
.yyyyyyyyyyyyyyyyyyyyyoo.
.ooooooooooooooooooooooo.
NNNNNNNNNNNNNNNNNNNNNNNNN
NnnnnnnnnnnnnnnnnnnnnnnnN`,
  partyhat: `
.....W.
....rr.
...rrr.
..rrrr.
.rrrrr.
WWWWWWW`,
};
for (const name in ART) ART[name] = ART[name].trim().split("\n");
ART.rightSock = ART.sock.map((row) => [...row].reverse().join(""));
ART.pair = ART.sock.map((row, i) => ART.rightSock[i].slice(0, 14) + row.slice(1));
ART.gone = ART.note;

// The guard. g = fur, G = stripes, w = paws, k = eyes, p = nose and ears
const CAT = `
...g.....g...............
...gg...gg...............
...gpgggpg....ggggg......
..ggggggggg.ggGggGggg....
..gkkgggkkggggGggGggGg...
..ggggpggggggggggggggggg.
..gggkwkgggggggggggggggg.
...ggwwwggggggggggggggggg
...gggggggggggggggggggggg
..gwwgggggwwgggggggggggGg
..wwwgggggwwwggggggGGGGG.`.trim().split("\n");

// The guard awake. The head stands on the same pixels as in CAT, so hats and helmets fit every pose.
const POSES = {
  sit: `
...g.....g......
...gg...gg......
...gpgggpg......
..ggggggggg.....
..gkkgggkkg.....
..ggggpgggg.....
..gggkwkggg.....
...ggwwwgg......
...ggggggg......
...gwwwgggg.....
...gwwwggggg....
...ggwgggggg....
...gggggggGgg..g
...gwgggwggGg..g
...gwg.gwggggggg
..wwg..wwgggggg.
..ww...ww.gggg..`,
  walk: `
...g.....g............g..
...gg...gg...........gg..
...gpgggpg...........g...
..ggggggggg.ggggg...gg...
..gkkgggkkgggGggGg.gg....
..ggggpgggggggGggGggg....
..gggkwkggggggggggggg....
...ggwwwgggggggggggg.....
....ggggggggggggggg......
....gg.gg.....gg.gg......
....ww.ww.....ww.ww......`,
  step: `
...g.....g.............g.
...gg...gg............gg.
...gpgggpg...........gg..
..ggggggggg.ggggg...gg...
..gkkgggkkgggGggGg.gg....
..ggggpgggggggGggGggg....
..gggkwkggggggggggggg....
...ggwwwgggggggggggg.....
....ggggggggggggggg......
...gg...gg...gg...gg.....
...ww...ww...ww...ww.....`,
  stretch: `
.....................g...
....................gg...
............ggggg...g....
..........ggGggGggggg....
...g.....gggGggGgggg.....
...gg...gggggggggggg.....
...gpgggpggggggggggg.....
..gggggggggggg..gggg.....
..gkkgggkkgg....gg.gg....
..ggggpgggg.....gg.gg....
wwwggkwkggwww...ww.ww....`,
};
for (const name in POSES) POSES[name] = POSES[name].replace(/^\n/, "").split("\n");

// People, and others, who come to look
const GUESTS_ART = {
  ghost: `
...ccccc...
..ccccccc..
.ccccccccc.
.cckccckcc.
.cckccckcc.
.ccccccccc.
.cccckcccc.
.ccccccccc.
ccccccccccc
c.ccccccc.c
..ccccccc..
..ccccccc..
..ccccccc..
..ccccccc..
..c.ccc.c..
....c.c....`,
  lady: `
...ggggg...
..ggggggg..
..gssssgg..
..skskss...
...ssss....
..vvvvvv...
.vvvvvvvv..
.vv.vvv.vv.
.ss.vvvnsn.
...vvvvnnn.
...vvvvnnn.
...vvvvv...
...s..s....
..kk..kk...`,
  kid: `
...rrrrr...
..rnnnnnr..
..rsssssr..
..rskskss..
...sssss...
....sss....
..bbbbbbb..
.bbbyybbbb.
.bb.bbb.bb.
.ss.bbb.ss.
...BBBBB...
...BB.BB...
..rrr.rrr..`,
  umbrella: `
....vvvvv....
..vvvvvvvvv..
.vvvvvvvvvvv.
......N......
...nnnN......
..nsssN......
..sksks......
...sssN......
..yyyysy.....
.yyyyyyy.....
.yyyyyyy.....
..yyyyyy.....
..yyyyyy.....
...BB.BB.....
..NNN.NNN....`,
  astronaut: `
...WWWWW...
..WcccccW..
..WckckcW..
..WcccccW..
...WWWWW...
.WWWWWWWWW.
.WWgrbgWWW.
.WWWWWWWWW.
WW.WWWWW.WW
WW.WWWWW.WW
...WWWWW...
...WW.WW...
..GGG.GGG..`,
  mummy: `
...sssss...
..swwswws..
..wkwwkws..
..swwswws..
...ssss....
..wwsswws..
.swwswwwws.
.ws.wws.ww.
.ww.sww.sw.
.ws.wws.ww.
....sww....
...ww.ws...
...sw.ww...
..www.www..`,
  fish: `
....kkk.......
...kkkkk......
....ooooo.....
..oooooooo..o.
.okooooowooooo
oooooooowooooo
.oooooooowooo.
..ooooooo...o.
....oo........`,
  knight: `
....rr.....
...rrr.....
..ggggg....
.ggggggg...
.gkkkkkg...
.ggggggg...
..ggggg....
.GgggggG...
ggGgggGgg..
gg.ggg.gg..
gg.ggg.gg..
gG.GGG.Gg..
...ggg.....
..gg.gg....
..gg.gg....
.GGG.GGG...`,
  clerk: `
...NNNNN...
..NsssssN..
..ssksksn..
..sssssss..
...sssss...
..WWWrWWW..
.WWWWrWWWW.
.WW.WrW.WW.
.ss.WWW.ssn
...kkkkk.nn
...kk.kk...
...kk.kk...
..kkk.kkk..`,
  young: `
....TTTT...
...TTkTTT..
...TTTTTT..
...TTTww...
....TT.....
...TTTT....
..TTTTT.T..
.TTTtTT....
TTTTttT....
T.TTttT....
..TTTTT....
..TT.TT....
..TT.TTT...`,
  smile: `
..yyyyy..
.yyyyyyy.
yyykykyyy
yyykykyyy
yyyyyyyyy
ykyyyyyky
yykkkkkyy
.yyyyyyy.
..yyyyy..
...k.k...
...k.k...
..kk.kk..`,
  gentleman: `
...kkkkk...
...kkkkk...
.kkkkkkkkk.
...WWWWW...
...WkWkW...
...WWWWW...
...Wkkk....
..kkkkkkk..
.kkkWkWkkk.
.kk.kkk.kkk
.kk.kkk.k.k
...kkkkk..k
...kk.kk..k
...kk.kk..k
..kkk.kkk.k`,
  // the strange ones, about one visitor in fifty
  legSock: `
..wwwwwww..
..wsswssw..
..wwwwwww..
..rrrrrrd..
..rkrrkrd..
..wwwwwww..
..rrrrrrd..
nn.rrrrrrd.
n.nrrrrrwww
nnnnrrrwwww
nnnn.k..k..
....kk.kk..`,
  legButton: `
.ddddddddddd.
ddrrrrrrrrrdd
drrwrrrrrwrrd
drrrrrrrrrrrd
drrrrwwwrrrrd
ddrrrrrrrrrdd
.ddddddddddd.
....k...k....
....k...k....
...kk..kk....`,
  door: `
.NNNNNNNNN.
.NnnnnnnnN.
.NnNNNNNnN.
.NnnnnnnnN.
.NnNNNNNnN.
.NnnnnnnnN.
.Nnnnnnnn..
.NnnnnnyyN.
.NnnnnnnnN.
.NnNNNNNnN.
.NnnnnnnnN.
.NNNNNNNNN.
...k...k...
...k...k...
..kk..kk...`,
  arrow: `
W..........
WW.........
WkW........
WkkW.......
WkkkW......
WkkkkW.....
WkkkkkW....
WkkkkkkW...
WkkkkkWWW..
WkkWkkW....
WkW.WkkW...
WW..WkkW...
W....WW....
....k..k...
...kk.kk...`,
  coat: `
...gg.gg...
...ggggg...
...gkgkg...
...ggpgg...
.NNnnnnnNN.
NNnnynnnnNN
Nn.gkgkn.nN
Nnnggpgnnnn
NnnnynnnnnN
.nnnnnnnnn.
.nnnynnnnn.
.nngkgknnn.
.nnggpgnnn.
.nnnnnnnnn.
...g.g.g...`,
};
for (const name in GUESTS_ART) GUESTS_ART[name] = GUESTS_ART[name].replace(/^\n/, "").split("\n");

// Small numbers, three pixels wide
const DIGITS = ["###,#.#,#.#,#.#,###", ".#.,##.,.#.,.#.,###", "###,..#,###,#..,###", "###,..#,.##,..#,###", "#.#,#.#,###,..#,..#",
  "###,#..,###,..#,###", "###,#..,###,#.#,###", "###,..#,..#,.#.,.#.", "###,#.#,###,#.#,###", "###,#.#,###,..#,###"].map((rows) => rows.split(","));
// the counter of the homepage shows how many times you have been here
function numberPlate(number) {
  const digits = [...String(number).padStart(6, "0").slice(-6)];
  const rows = Array.from({ length: 5 }, (_, y) => "gk" + digits.map((d) => DIGITS[d][y].replaceAll("#", "t").replaceAll(".", "k") + "k").join("") + "g");
  const line = (c) => "g" + c.repeat(rows[0].length - 2) + "g";
  return [line("g"), line("k"), ...rows, line("k"), line("g")];
}
ART.counter = numberPlate(12);

const FUR = {
  grey: { g: "#8f8aa3", G: "#6c6785", w: "#efe9f5", k: "#2b2540", p: "#f29bb0" },
  ginger: { g: "#f0a04b", G: "#c9742f", w: "#fff1d6", k: "#5a2d1c", p: "#f7b7a3" },
  black: { g: "#4b4660", G: "#373249", w: "#f4eef8", k: "#ffe08a", p: "#f29bb0" },
  moon: { g: "#ffffff", G: "#d9d2f5", w: "#ffffff", k: "#2b2540", p: "#f29bb0" },
  gold: { g: "#3a3448", G: "#d9973f", w: "#3a3448", k: "#ffd866", p: "#ffd866" },
  wet: { g: "#7d8ba6", G: "#5c6a88", w: "#e3ecf7", k: "#1f2a44", p: "#f29bb0" },
  wild: { g: "#c98a4b", G: "#6b3f22", w: "#ffe8c4", k: "#3a1d10", p: "#e88f7a" },
  web: { g: "#ff8ad0", G: "#c94f9b", w: "#ffffff", k: "#2b1040", p: "#ffe08a" },
  ink: { g: "#1b1b26", G: "#f3efe4", w: "#f3efe4", k: "#f3efe4", p: "#f3efe4" },
};
