// Pixel art: palette, sprite builder and every sprite.
'use strict';
// ---------- render ----------
// ---------- pixel art ----------
// Sprites are character grids. '.' is transparent, every other character is a colour from PAL.
// Front-facing sprites are drawn as their left half and mirrored to keep them symmetric.
const PAL={k:'#1b1424',w:'#f4f0e6',s:'#f2c29b',S:'#c98e6b',h:'#6b3e26',H:'#4a2a1a',r:'#d8443c',R:'#8e2430',b:'#4a6fd8',B:'#2c3f8a',
  y:'#ffd45e',Y:'#c08a2a',m:'#d4dae4',M:'#7c8494',n:'#9a6431',N:'#5e3c1c',p:'#8a5ad8',P:'#4f2f86',o:'#ff9a3c',O:'#c0601e',
  e:'#ff3b3b',c:'#9fe8ff',C:'#4a8ad8',x:'#ece0c4',X:'#b0a080',f:'#86b852',F:'#4e7a2e',l:'#a4a4b8',d:'#5c5c72',D:'#3a3a4c',
  q:'#e0404a',Q:'#8e2430',g:'#6be07a'};
function sprite(rows,{mirror=false,pal={}}={}){
  if(mirror)rows=rows.map(r=>r+[...r].reverse().join(''));
  const h=rows.length,w=rows[0].length;
  const mk=white=>{const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');
    rows.forEach((row,y)=>{if(row.length!==w)throw new Error('Bad sprite row: '+row);
      [...row].forEach((ch,x)=>{if(ch==='.')return;g.fillStyle=white?'#fff':(pal[ch]||PAL[ch]);g.fillRect(x,y,1,1)})});return c};
  return{img:mk(false),white:mk(true),w,h};
}
const HERO_ROWS=['........','.....kkk','....khhh','...khhhh','...khhss','...khsks','...kksss','....kkSS',
    '...krbbb','..ksrbbb','..ksrbbb','...kNNNy','...kbbbb','...kBBk.','...knnk.','...kkkk.'];
const FATE_ROWS=['........','.....kkk','....krrr','...krrrr','...krrss','...krsks','...krsss','....kkss','...kwwrr','..kswwrr','..kswwww','...kRRRR','...kRRRR','..kRRRRR','..kRRRRR','..kkkkkk'];
const SPR={
  // Boruta, the devil dressed as a nobleman
  boruta:sprite(['..k.....','..kk.kkk','...kkhhh','...khhhh','...khsss','...ksess','...kssss','....kssh','..krrrrr','.krrRyrr','.ksrRyrr','..krrrrr','..kRRRRR','..kRRRRR','...kNNk.','...kkkk.'],{mirror:true,pal:{h:'#2a1a1a',e:'#ff3b3b'}}),
  // Smok Wawelski, the dragon of Wawel hill
  smok:sprite(['..........','kk........','kFk.......','kFFk...kkk','kFFFk.kfff','kFFFFkfeff','.kFFFkffff','..kFFkfkkk','...kkffwfw','....kffkkk','...kffffff','..kfffffyy','..kffffyyy','..kfkfffyy','..kk.kffff','.....kfkkk','.....kk...'],{mirror:true,pal:{f:'#4e9a3e',F:'#2e5a2e',e:'#ff3b3b',y:'#d8c060'}}),
  sheep:sprite(['..kkkk...','.kwwwwkk.','kwywwywkk','kwwwwwwsk','.kwwywwk.','..k.k.k..','..k.k.k..']),
  kiki:sprite(['...kkkk...','..kFFFFk..','.kFFffFFk.','.kFsksskF.','.kFssSssk.','..kksskk..','.kRRRRRRk.','kRRRRRRRRk','kskRRRRksk','.kRRRRRRk.','..kk..kk..'],{pal:{F:'#3e5a3a',f:'#6a8a5a',R:'#5a6a4a'}}),
  // the Skarbnik, an old miner who guards buried treasure
  skarb:sprite(['........','........','.....kkk','....kNNN','...kNNNN','..kkkkkk','...kssss','...kssks','...kxxxx','..kDxxxx','..kDDxxx','..kDDDxx','...kDDDD','...kDDDD','...kNNk.','...kkkk.'],{mirror:true}),
  // the Gusłar, a wandering bard in a red cap
  bard:sprite(['........','.....kkk','....krrr','...krrrr','..kkkkkk','...kssss','...kssks','...kkhhh','..kwwwww','..kswwrw','..kwwwrw','...kwwww','...kBBBB','...kBBBB','...kNNk.','...kkkk.'],{mirror:true}),
  perun:sprite(['.....k.k','....kyky','....kyyy','...knnnn','...knknn','...knnnn','...kyyyy','...knnnn','..kknnnn','..kNnnnn','...knNnn','...knnNn','...knnnn','...kNNNN','..kDDDDD','..kkkkkk'],{mirror:true}),
  weles:sprite(['.kk.....','..kX....','...kXkkk','...knnnn','...knfnn','...knnnn','...kFnnn','...kFFnn','..kkFFFn','..kNnFFF','...knnnn','...knNnn','...knnnn','...kNNNN','..kDDDDD','..kkkkkk'],{mirror:true,pal:{f:'#8ee07a',F:'#3e6a2e',n:'#7a6a4a',N:'#4a3a2a'}}),
  fern:sprite(['..y.y..','.yoyoy.','..yry..','.yoyoy.','..yFy..','...F...','..FfF..']),
  // Południca, the Noon Witch: a tall woman in white with pale glowing eyes
  noon:sprite(['.....kkk','....kyyy','...kyyyy','...kyyss','...kyscs','...kysss','...kkwww','..kywwww','..kywwww','..kywwww','...kwwww','...kwwww','..kwwwww','..kwwwww','..kmmmmm','..kkkkkk'],{mirror:true}),
  // the Domowik: a small house spirit covered in grey hair
  domowik:sprite(['........','........','........','.....kkk','....kXXX','...kXXXX','...kXsks','...kXsss','...kxxxx','..kXxxxx','..kXxxxx','..kXXxxx','...kXXXX','...kXXXX','....kNNk','....kkkk'],{mirror:true}),
  // the Rodzanice: three sisters with gold, red and black threads
  fates:[sprite(FATE_ROWS,{mirror:true,pal:{r:'#ffd45e',R:'#c08a2a'}}),sprite(FATE_ROWS,{mirror:true}),sprite(FATE_ROWS,{mirror:true,pal:{r:'#5a4a70',R:'#2a2030',w:'#c8c0d0'}})],
  hero:sprite(HERO_ROWS,{mirror:true}),
  ghost:sprite(HERO_ROWS,{mirror:true,pal:{k:'#2a4a6a',h:'#cfe8ff',H:'#9fc8ee',s:'#e0f2ff',S:'#a8d0e8',r:'#7ab0e0',b:'#8ac8ff',B:'#4a7ab0',N:'#4a7ab0',n:'#6a9ac8',y:'#e0f2ff'}}),
  // Dziad: a wandering old beggar who trades relics
  dziad:sprite(['........','.....kkk','....kDDD','...kDddd','...kDdss','...kDsks','...kDsss','...kkwww','..kNkwww','..knkwww','.kykknww','.kyknnnn','.kykNnnn','..kkNNNN','...kNNk.','...kkkk.'],{mirror:true}),
  // Olbrzym: a stone-skinned giant
  giant:sprite(['............','.......kkkkk','.....kkhhhhh','....khhhhhhh','....khllllll','....kllkkkll','....kllkekll','....klllllll','....khhlllll','...kkhhhhhhh','..kllkhhhhhh','.kllllkhhhhh',
    'kllllnkkhhhh','kllLknnnkkhh','kllkknnnnnkk','kLLk.knnnnnn','kllk.kNNNNyN','kllk.knnnnnn','.kk..knnnnnn','.....kLLLkkk','.....kLLk...','.....kllk...','....knnnk...','....kkkkk...'],{mirror:true,pal:{l:'#a89a80',L:'#7a6e58',h:'#d8d0c0',n:'#6b4a2a',N:'#4a3018',e:'#ff6a3a'}}),
  // Rusałka: a drowned maiden with river-weed hair
  rusalka:sprite(['..........','......kkkk','....kkgggg','...kgggggg','...kggwwww','..kggwkcww','..kggwwwww','..kgggwwww','.kgggkwwwr','.kggkxxxxx','kggkxxxxxx','kggkxkxxxx','kgkxxkxxxx','kgkwkxxxxx','.k.kxxxxxx','...kxxxxxx','..kxxxcxxx','..kxxxxxxc','.kcxxxxxxx','.kkkkkkkkk'],
    {mirror:true,pal:{g:'#3f8a7a',w:'#e8f0f0',x:'#d8eef0',c:'#6fd0e0'}}),
  // Koszczej: the deathless king
  koschei:sprite(['..........','.....y.y.y','.....yyyyy','.....kyyyy','....kxxxxx','....kxkkxx','....kxkekx','....kxxxxx','.....kxkxk','.....kxxxx','..kkkkpppp','.kpppppPpp','kppkkpPPpp','kpk.kpPPpy','kxk.kpPPpp','.k..kpPPpp','....kpPPpp','...kppPPpp','...kpPPPPp','..kpppppPP','..kkkkkkkk'],
    {mirror:true,pal:{x:'#e8e0c8',p:'#5a2a7a',P:'#3a1450',e:'#9dff6a'}}),
  // Licho: one-eyed misfortune
  licho:sprite(['....k.....','...kpk..k.','..kppk.kpk','..kpppkppp','.kpppppppp','.kppppkkkk','kpppkkwwww','kppkwwwwww','kppkwwweek','kppkwwweek','kpppkwwwee','kppppkkkkk','.kppppPppp','.kpPppppPp','..kpPkppPk','..kPk.kPk.','...k...k..'],
    {mirror:true,pal:{p:'#8a4ab8',P:'#5a2a80',e:'#ff3b3b'}}),
  kchest:sprite(['.kkkkkk','kmmmmmm','kmMMMMM','kllllll','kmmmmml','kmmmmyl','kmMMMMM','kmmmmmm','kMMMMMM','.kkkkkk'],{mirror:true,pal:{m:'#8a8fa0',M:'#5a5e70',l:'#c8c8d8',y:'#3a3e50'}}),
  hare:sprite(['.......kk...','......kxxk..','......kxxk..','...kkkkxxkk.','..kxxxxxxxek','.kxxxxxxxxxk','kwxxxxxxxxk.','.kxxkkkxxk..','..kk...kk...'],{pal:{x:'#b08a5a',e:'#1b1424'}}),
  // the geese-swans of Baba Jaga, which carry off children in the old tale
  goose:sprite(['.kk......kk.','kwwk....kwek','kwwwk..kwwyy','.kwwwkkkwwk.','..kwwwwwwk..','.kwwwwwwwwk.','..kllwwwwk..','...kkkkkk...','....yk.yk...'],{pal:{w:'#f0f0f6',l:'#a8a8c0',e:'#1b1424',y:'#ff9a3c'}}),
  hatch:sprite(['......kk..','.....kffk.','..k.kfefyk','.kFkkffffk','kFFkfffkk.','.kkffffk..','kfkfyyyfk.','kffkyyyfk.','.kkfkkfk..','...kk.kk..'],{pal:{f:'#6ab04a',F:'#3a7a2e',y:'#d8c060',e:'#ff3b3b'}}),
  cage:sprite(['...kkk','..kddd','.kdddd','kddddd','kl.l.h','kl.lsl','kl.lwl','kl.lwl','kl.lwl','kl.l.l','kddddd','.kkkkk'],{mirror:true}),
  // Marzanna, goddess of winter and death, with a crown of icicles
  marzanna:sprite(['....c..c','...kckkc','..kwwwww','.kwwwwww','.kwwmsss','.kwwsCss','.kwwssss','.kww.kss','.kwkbbcb','kmkbbbcb','kskbbbbb','.kkbbbbb','..kbbBbb','..kbBbbb','.kbBbbbb','.kkkkkkk'],{mirror:true,pal:{s:'#e8eef8',w:'#f4f8ff',b:'#6a9ad8',B:'#3a5a9a',c:'#c8f0ff',C:'#4ad0ff',m:'#a8b8d0'}}),
  // her straw effigy, drowned in the river every spring
  effigy:sprite(['..kyk..','.kyyyk.','..kyk..','krrrrrk','..rrr..','..yyy..','.y.y.y.','.y...y.'],{pal:{y:'#d8b860',r:'#d8443c'}}),
  duck:sprite(['.......kkk..','......kgggk.','......kgekyy','..kk..kgggk.','.knnk.kwwk..','knnnnkknnnk.','knNNnnnnnnk.','.kNNNnnnnk..','..kkkkkkk...'],{pal:{g:'#3a8a4a',n:'#9a7a5a',N:'#6a5040',y:'#ffb347',e:'#1b1424'}}),
  egg:sprite(['..kk','.kww','kwww','kwwx','kwxx','.kxx','..kk'],{mirror:true,pal:{x:'#c8c0b0'}}),
  tomb:sprite(['...kkk','.kkddd','kddddd','kddddl','kddlll','kddddl','kddddl','kddddd','kddddd','kkkkkk','fFfFfF'],{mirror:true,pal:{d:'#6a6a7e',l:'#b8b8c8'}}),
  bchest:sprite(['.kkkkk','knnnnn','knNNNN','kyyyyy','knnnny','knnnny','knNNNN','knnnnn','kNNNNN','.kkkkk'],{mirror:true,pal:{y:'#ff5a6a',n:'#5a2a3a',N:'#3a1424'}}),
  // Utopiec: a drowned spirit with teal skin, weedy rags and glowing eyes
  grunt:sprite([
    '........','....g.g.','...kgkkg','k..kffff','kfkfffff','.kfffeff','..kfffff','...kfkwk',
    '....kfff','...kNNNN','..kfNgNN','..kfNNgN','...kgNNN','...kFFkk','...kFFk.','...kkkk.'],{mirror:true,pal:{f:'#6fa89a',F:'#2f5a5a',N:'#2e4a2c',g:'#5c8a3a',e:'#d8ff6a'}}),
  // Strzyga: a pale demon in a blood-red hood
  archer:sprite([
    '........','....kkkk','...kPPPP','..kPpppp','..kPpxxx','..kPxkex','..kPxxxx','...kPxkx',
    '...kPPxx','..kpppkx','..kpPpkx','.kxkppkx','..kkPPPP','...kxk..','...kxk..','...kkk..'],{mirror:true,pal:{P:'#4a0e18',p:'#8e2430',x:'#e2dacb',e:'#ff3b3b'}}),
  // Błędny ognik: a will-o'-wisp
  swarm:sprite([
    '....k','...kc','..kcc','.kccw','kccww','kcwkw','kcwww','.kcww','..kcc','...kk'],{mirror:true,pal:{c:'#3fcf9f',w:'#d8fff0'}}),
  // Leszy: a forest spirit of bark and moss with antlers
  brute:sprite([
    '..n..n....','...n.n.n..','....nnn...','.....nn...','......kkkk','.....kllll','.....klldl','.....klkoo','.....kllll','..kkkkkdll','.kllllkdll',
    'kllddlkllo','klddddklll','kldkkdklll','kldkkdkdll','klllldkddd','.kkkkkkddd','....kllldl','....klllkk',
    '....kldk..','....kldk..','....kllk..','....kkkk..'],{mirror:true,pal:{l:'#7a5a3a',d:'#4e3620',o:'#9dff6a',n:'#c8a878'}}),
  // Baba Jaga: a witch in a red headscarf, riding her wooden mortar
  boss:sprite([
    '............','........kkkk','......kkrrrr','.....krrwrrr','....krrrrrrw','....krrrrrrr','...krrkllsss','...krklsssss',
    '...krklsekss','...krklsssss','...krklssssS','...kkklsskkS','....kkllskkS','.....kllkkkk','....knnnnnnn','...knnNnnnnn',
    '..kskNnnnnnn','.kkkkkkkkkkk','.kNnnnnnnnnn','..kNnnnnnnnn','..kNnNnnnnNn','...kNnnnnnnn','....kNNNNNNN','.....kkkkkkk'],{mirror:true,pal:{l:'#b8b8c8',s:'#d8b090',S:'#a07050',e:'#9dff6a'}}),
  mimic:sprite(['..kkkkkk','.knnnnnn','knNNNeNN','kyyyyyyy','kwkwkwkw','kRRRRRRR','kwkwkwkw','kyyyyyyy','knnnnnnn','kNNNNNNN','.kkkkkkk'],{mirror:true}),
  coin:sprite(['..kk','.kyy','kyyy','kyyg','kyyg','kYyy','.kYY','..kk'],{mirror:true,pal:{g:'#3f9a3a'}}),
  coinEmpty:sprite(['..kk','.kdd','kddd','kddD','kddD','kDdd','.kDD','..kk'],{mirror:true}),
  skull:sprite(['..kk','.kxx','kxxx','kxkx','kxxx','.kxk','.kxk','..kk'],{mirror:true}),
  potionHp:sprite(['..kk','..kn','..kk','..kl','.kll','klqq','kqwq','kqqq','kQqq','.kkk'],{mirror:true}),
  potionMp:sprite(['..kk','..kn','..kk','..kl','.kll','klqq','kqwq','kqqq','kQqq','.kkk'],{mirror:true,pal:{q:'#5a7cff',Q:'#2c3f8a'}}),
  chest:sprite(['.kkkkk','knnnnn','knNNNN','kyyyyy','knnnny','knnnny','knNNNN','knnnnn','kNNNNN','.kkkkk'],{mirror:true}),
  sword:sprite(['..kk............','.knyk.kkkkkkkkk.','knnyymmmmmmmmmwk','.knyk.kkkkkkkkk.','..kk............']),
  bow:sprite(['kk....','lnk...','l.nk..','l..nk.','l..nk.','l...nk','l...nk','l...yk','l...yk','l...nk','l...nk','l..nk.','l..nk.','l.nk..','lnk...','kk....']),
  axe:sprite(['............kk..','...........kmmk.','..........kmmmwk','kkkkkkkkkkkmmmwk','knnnnnnnnnnNmmwk','kkkkkkkkkkkmmmwk','..........kmmmwk','...........kmmk.','............kk..']),
  spear:sprite(['..................kk..','kkkkkkkkkkkkkkkkkkmmk.','knnnnnnnnnnnnnnnyymmwk','kkkkkkkkkkkkkkkkkkmmk.','..................kk..']),
  staff:sprite(['............kkk.','kkkkkkkkkkkkcwck','knnnnnnnnnnycccy','kkkkkkkkkkkkccck','............kkk.']),
  arrow:sprite(['g.....m...','ggnnnnnmmw','g.....m...']),
  orb:[sprite(['..kkkk..','.kcccck.','kcwwccck','kcwccCck','kccccCck','kcccCCck','.kcCCck.','..kkkk..']),
       sprite(['..kkkk..','.kcccck.','kcccccck','kccwwcck','kccwcCck','kcccCCck','.kcCCck.','..kkkk..'])],
  wave:sprite(['rw....','.rw...','..rw..','..rww.','...rw.','...rww','...rww','...rww','...rww','...rw.','..rww.','..rw..','.rw...','rw....'],{pal:{r:'#ff8a7a',w:'#fff4ee'}}),
  icons:{
    split:sprite(['.m..m..m.','mmmmmmmmm','.n..n..n.','.n..n..n.','.n..n..n.','.n..n..n.','.n..n..n.','g.gg.gg.g','g.gg.gg.g']),
    ricochet:sprite(['......mmmm','.......mmm','......n.mm','.....n...m','....n.....','...n......','g.n.......','.g........','l.l.l.l.l.']),
    wave:sprite(['...ww.....','.....rw...','.w....rw..','..rw...rw.','...rw..rw.','...rw..rw.','..rw...rw.','.w....rw..','.....rw...','...ww.....'],{pal:{r:'#ff8a7a'}}),
    echo:sprite(['....kk....','...kcck...','..kcwcCk..','.kcwccCCk.','kccccCCCCk','.kccCCCCk.','..kcCCCk..','...kCCk...','....kk....']),
    frost:sprite(['....c....','.c..c..c.','..c.c.c..','...ccc...','ccccwcccc','...ccc...','..c.c.c..','.c..c..c.','....c....']),
    ember:sprite(['....y....','...yo....','...oo.o..','..ooo.oo.','.oooyooo.','.ooyyyoo.','oooywyooo','ooyyyyyoo','.ooyyyoo.','..ooooo..']),
    vamp:sprite(['kkkkkkkkk','kwwwwwwwk','kwwkkkwwk','.kwk.kwk.','.kwk.kwk.','..k...k..','..r...r..','..r......','.rrr.....','..r......']),
    siphon:sprite(['....k....','...kbk...','...kbk...','..kbcbk..','.kbcbbbk.','.kbcbbbk.','kbbbbbbBk','kbbbbbBBk','.kbbBBBk.','..kkkkk..']),
    thorns:sprite(['l..l.l..l','.lFFFFFl.','lFfffffFl','.FfFfFfF.','lFfffffFl','.FfFfFfF.','lFfffffFl','.lFFFFFl.','l..l.l..l']),
    shield:sprite(['kkkkkkkkk','kyyyyyyYk','kywyyyyYk','kyyyrYyYk','kyyrrrYYk','.kyyrYYk.','.kyyyYYk.','..kyYYk..','...kYk...','....k....']),
    boots:sprite(['.kkkk....','.knnk.c..','.knnkcc.c','.knnkccc.','.knnnk...','.knnnnkk.','knnnnnnnk','kNNNNNNNk','.kkkkkkk.']),
    berserk:sprite(['y.kkkkk.y','ykNnnnNky','.kneNenk.','.knnnnnk.','.kNwwwNk.','.kNrrrNk.','.knnnnnk.','.kNnnnNk.','..kkkkk..']),
    glass:sprite(['...kkk...','..kxxxk..','.kxxxxmk.','.kxxxmxk.','kxxxmxxxk','kxxmxxxxk','kxmxxxxxk','.kmxxxxk.','..kkkkk..']),
    clover:sprite(['....y....','..ryyyr..','.rroyorr.','rrooyoorr','.rroyorr.','..ryyyr..','....g....','..g.g.g..','...ggg...','....g....']),
    phoenix:sprite(['......oy','.....ooy','....oory','...oorro','..oorro.','.oorro..','.orro...','oyo.....','y.......']),
    shock:sprite(['.....yy..','....yy...','...yy....','..yyyyy..','....yy...','...yy....','..yy.....','.yy......','y........'],{pal:{y:'#fff27a'}}),
    anvil:sprite(['.........','kkkkkkkk.','kmmmmmmmk','.kkmmmkk.','...kmk...','...kmk...','..kmmmk..','.kmmmmmk.','kkkkkkkkk']),
    quiver:sprite(['..g.g.g..','..m.m.m..','.kkkkkkk.','.knnnnnk.','.knNnNnk.','.knnnnnk.','.knNnNnk.','.knnnnnk.','..kkkkk..']),
    mortar:sprite(['.f.....n.','..f...n..','...f.n...','kkkkkkkkk','kxxxxxxxk','.kxxxxxk.','..kxxxk..','...kkk...','..kkkkk..']),
    wax:sprite(['....y....','...yoy...','....k....','...www...','..wwwww..','.wwwwwww.','..wwwww..','...www...','.........']),
    rune:sprite(['..kkkkk..','.kdddddk.','kddoddddk','kdddoddDk','kddododDk','kddddoDDk','kdddoDDDk','.kDDDDDk.','..kkkkk..'],{pal:{o:'#ff9a3c'}}),
    witch:sprite(['..g.g.g..','...g.g...','kkkkkkkkk','.kgggggk.','kdgggggdk','kdddddddk','kdddddddk','.kdddddk.','..k...k..'],{pal:{g:'#9dff6a'}}),
    club:sprite(['......nnn','.....nnnn','....nNnnn','....nnNn.','...nnn...','..nn.....','.nn......','nn.......','n........'],{pal:{n:'#c8a878',N:'#7a6e58'}}),
    comb:sprite(['.........','.kkkkkkk.','kcwwwwwck','kcCCCCCck','c.c.c.c.c','c.c.c.c.c','c.c.c.c.c','.........','.........'],{pal:{c:'#6fd0e0',C:'#3f8a9a'}}),
    crown:sprite(['.........','y...y...y','yy.yyy.yy','yyyyyyyyy','ygyyryygy','yyyyyyyyy','YYYYYYYYY','.........','.........']),
    needle:sprite(['........y','.......yk','......mk.','.....mk..','....mk...','...mk....','..mk.....','.mk......','m........']),
    smith:sprite(['.........','.........','kkkkkkkk.','kmmmmmmmk','.kmmmmmk.','...kmk...','...kmk...','.kkmmmkk.','.kkkkkkk.']),
    shrine:sprite(['...kyk...','..kyyyk..','..knnnk..','..knenk..','..knnnk..','..kNnNk..','..knnnk..','.kkkkkkk.','kxxxxxxxk'],{pal:{e:'#ffd45e'}}),
    armor:sprite(['.kkkkkkk.','kmmmmmmmk','kmMmMmMmk','kmmmmmmmk','kmMmMmMmk','.kmmmmmk.','.kmMmMmk.','..kmmmk..','...kkk...']),
    library:sprite(['.........','.kkkkkkk.','kxxxkxxxk','kxXxkxXxk','kxxxkxxxk','kxXxkxXxk','kxxxkxxxk','.kkkkkkk.','.........']),
    altar:sprite(['....y....','...yoy...','....w....','....w....','...kwk...','.kkkkkkk.','kDDDDDDDk','kDdDdDdDk','kkkkkkkkk']),
    herb:sprite(['.f..f..f.','..f.f.f..','...fff...','..kkkkk..','.knnnnnk.','.knNnNnk.','.knnnnnk.','..knnnk..','...kkk...']),
    eye:sprite(['.........','..kkkkk..','.kwwwwwk.','kwweeewwk','kwekkkewk','kwweeewwk','.kwwwwwk.','..kkkkk..','.........'],{pal:{e:'#b06ad8'}})
  }
};
