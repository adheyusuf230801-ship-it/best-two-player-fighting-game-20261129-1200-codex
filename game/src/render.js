import { ARENA, MOVES, PALETTE } from './config.js';
import { phase } from './fighters.js';

export function createRenderer(canvas) {
  const g = canvas.getContext('2d');
  canvas.width = ARENA.width; canvas.height = ARENA.height;
  const fill = (x, y, w, h, color) => { g.fillStyle = color; g.fillRect(x, y, w, h); };
  function poly(points, color, stroke, width = 1) {
    g.beginPath(); points.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y));
    g.closePath(); if (color) { g.fillStyle = color; g.fill(); }
    if (stroke) { g.strokeStyle = stroke; g.lineWidth = width; g.stroke(); }
  }
  function stroke(points, color, width = 1) {
    g.beginPath(); points.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y));
    g.strokeStyle = color; g.lineWidth = width; g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke();
  }
  function circle(x, y, r, color) {
    g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fillStyle = color; g.fill();
  }
  function label(str, x, y, size = 16, color = PALETTE.cream, align = 'left', weight = 400, face = 'Arial, sans-serif') {
    g.font = `${weight} ${size}px ${face}`; g.textAlign = align; g.textBaseline = 'alphabetic';
    g.fillStyle = color; g.fillText(str, x, y);
  }
  function diamond(x, y, r, color) { poly([[x, y-r],[x+r, y],[x, y+r],[x-r, y]], color); }
  function backdrop(s) {
    const sky = g.createLinearGradient(0, 0, 0, 720);
    sky.addColorStop(0, '#111e26'); sky.addColorStop(.48, '#283437'); sky.addColorStop(.78, '#754b3a'); sky.addColorStop(1, '#181b1c');
    fill(0, 0, 1280, 720, sky);
    const glow = g.createRadialGradient(654, 328, 20, 654, 328, 430);
    glow.addColorStop(0, '#ffc27638'); glow.addColorStop(1, '#ff9a5500'); fill(0, 30, 1280, 570, glow);
    circle(654, 224, 100, '#b8b49a12'); circle(654, 224, 73, '#d6c69a12');
    // The foundry's sawtooth roof and the distant slag mountain establish the arena.
    poly([[0,397],[115,341],[211,370],[291,277],[399,365],[491,334],[582,385],[710,287],[799,365],[934,277],[1050,354],[1160,249],[1280,339],[1280,570],[0,570]], '#17252b');
    for (let i = 0; i < 10; i++) {
      const x = -40 + i * 145, top = 350 + (i % 3) * 14;
      fill(x, top, 111, 18, '#101d23'); fill(x + 7, top + 18, 15, 180, '#19262b');
      fill(x + 89, top + 18, 16, 180, '#19262b');
      g.beginPath(); g.arc(x + 56, top + 80, 34, Math.PI, 0); g.lineWidth = 16; g.strokeStyle = '#1b292e'; g.stroke();
      fill(x + 27, top + 82, 58, 88, '#121e23');
      fill(x + 40, top + 103, 32, 59, '#ca744432');
    }
    // Hanging banners, chain lines and riveted pillars.
    for (const x of [93, 1187]) {
      fill(x - 25, 106, 50, 422, '#101c21'); fill(x - 39, 151, 78, 12, '#53605e');
      fill(x - 34, 516, 68, 20, '#0c171b');
      stroke([[x,0],[x,109],[x-9,120]], '#8b8b7966', 2);
      poly([[x-23,121],[x+24,121],[x+17,273],[x,259],[x-21,276]], x < 640 ? '#762f40' : '#22645a');
      diamond(x, 170, 10, '#d8b478');
      for (let y=300; y<493; y+=42) circle(x - 20, y, 2, '#8b8d7b');
    }
    // Furnace-lit floor, iron lip and individual basalt slabs.
    fill(0, 552, 1280, 168, '#11191c');
    const lava = g.createLinearGradient(0, 568, 0, 720);
    lava.addColorStop(0, '#e68145'); lava.addColorStop(.2, '#823a2b'); lava.addColorStop(1, '#251f20');
    fill(0, 573, 1280, 147, lava);
    poly([[0,630],[127,610],[286,651],[417,615],[554,668],[710,613],[865,647],[1049,612],[1191,639],[1280,620],[1280,720],[0,720]], '#141b1e');
    poly([[0,553],[1280,553],[1265,582],[1205,605],[72,605],[13,583]], '#354145');
    fill(40, 553, 1200, 4, '#c5a77a'); fill(47, 567, 1186, 8, '#202c30');
    for (let i=0; i<12; i++) {
      const x=50+i*102;
      poly([[x,581],[x+94,581],[x+83,603],[x+8,603]], i%2 ? '#252f32' : '#2e3738');
      circle(x+8, 587, 2, '#ad9271'); circle(x+81, 588, 2, '#ad9271');
    }
    g.save(); g.translate(640, 556); g.scale(1, .16);
    g.beginPath(); g.ellipse(0,0,180,83,0,0,Math.PI*2); g.strokeStyle='#e1b66d66';g.lineWidth=6;g.stroke();
    poly([[-83,0],[0,-61],[83,0],[0,61]],null,'#d1ae7666',5); g.restore();
    const t = s.clock / 60;
    for (let i=0;i<42;i++) {
      const x = (i*137.3 + Math.sin(i*4)*29 + t*(11+i%5)) % 1280;
      const y = 575 - ((i*47 + t*(22+i%7)) % 460);
      g.globalAlpha = .16 + (Math.sin(i+t*3)+1)*.13;
      fill(x,y,i%5===0?3:2,i%3===0?5:2,'#ffc47a');
    }
    g.globalAlpha=1;
    const shade = g.createRadialGradient(640,350,210,640,350,790);
    shade.addColorStop(0,'#07101500');shade.addColorStop(1,'#071015bc');fill(0,0,1280,720,shade);
  }
  function weapon(f, handX, handY, action) {
    g.save(); g.translate(handX, handY);
    const active = action === 'active', wind = action === 'wind';
    g.rotate(wind && f.id === 0 ? -1.7 : f.guard ? -1.25 : active ? -.08 : .55);
    if (f.id === 0) {
      stroke([[-16,0],[12,0]], '#c4aa78', 7);
      poly([[7,-7],[64,-12],[88,-3],[72,5],[7,5]], '#eee2c2');
      stroke([[17,-3],[66,-7]], '#c24d56', 3);
    } else {
      stroke([[-30,0],[48,0]], '#b3c9b2', 5);
      poly([[43,-8],[76,-16],[66,-1],[82,10],[44,7]], '#a7efc9');
      diamond(49,0,5,'#fff0cb');
    }
    g.restore();
  }
  function fighter(f, clock) {
    g.save(); g.translate(f.x, f.y); g.scale(f.face,1);
    const action=phase(f), active=action==='active', wind=action==='wind', heavy=f.attack?.kind==='heavy';
    const bob=f.grounded ? Math.sin(clock*.06+f.id*2)*2 : 0;
    g.globalAlpha=.35;g.beginPath();g.ellipse(0,3,49,9,0,0,Math.PI*2);g.fillStyle='#000';g.fill();g.globalAlpha=1;
    if (!f.hp) { g.translate(0,-14);g.rotate(-f.face*1.18);g.globalAlpha=.64; }
    g.translate(f.stun ? -6 : 0, bob);
    const ink='#192a30', cloth=f.flash ? '#fff2cf' : f.color, step=f.grounded&&!f.attack&&!f.guard ? Math.sin(f.stride*4)*9 : 0;
    // Coat tails carry a distinct silhouette for each fighter.
    if (!f.id) {
      poly([[-14,-128],[-42,-103],[-56,-27],[-31,-38],[-12,-18],[14,-70]],'#773343');
      poly([[-36,-102],[-66,-50],[-45,-61],[-53,-23],[-20,-43]],'#bb4956');
      stroke([[-29,-90],[-44,-42]],'#e68a7f66',2);
    } else {
      poly([[-17,-121],[-42,-54],[-35,-14],[-12,-43],[1,-90]],'#226256');
      poly([[12,-104],[31,-48],[16,-8],[4,-58]],'#398b73');
      stroke([[-21,-95],[-30,-39]],'#9df0c155',2);
    }
    // Boots, wrapped greaves and long coat hem.
    stroke([[-12,-66],[-23-step,-30],[-29-step,-8]],ink,18);
    stroke([[13,-66],[26+step,-31],[34+step,-8]],'#22343a',19);
    poly([[-42-step,-15],[-19-step,-15],[-14-step,-2],[-45-step,-2]],'#0c171b');
    poly([[22+step,-15],[41+step,-15],[53+step,-2],[21+step,-2]],'#0c171b');
    stroke([[22+step,-23],[36+step,-23]],cloth,4);
    // Torso armor, sash, shoulder and a contrasting inlaid chest panel.
    poly([[-25,-124],[15,-128],[29,-82],[14,-57],[-20,-62],[-31,-90]],'#17272d',cloth,2);
    poly([[-25,-123],[13,-128],[21,-105],[-29,-99]],f.shade);
    poly([[-19,-113],[3,-116],[12,-81],[-8,-86]],cloth);
    poly([[-21,-73],[23,-73],[22,-64],[-23,-64]],'#c7a36a');
    diamond(2,-68,6,'#fff1c8');
    // Rear arm bends beneath shoulder armor.
    stroke([[-22,-111],[-36,-85],[-22,-68]],'#16262b',16);
    if (!f.id) poly([[-35,-125],[-8,-131],[-3,-107],[-31,-101],[-42,-113]],cloth);
    else poly([[-27,-126],[-14,-143],[-2,-122],[-7,-108],[-34,-110]],cloth);
    // Head wraps, face slit, and distinctive crest.
    stroke([[0,-124],[0,-139]],'#d5b99c',11);
    if (!f.id) {
      poly([[-19,-163],[9,-167],[24,-151],[18,-132],[-12,-133],[-24,-147]],'#25363b');
      poly([[-20,-160],[0,-175],[20,-163],[26,-151],[-25,-149]],'#a93d4e');
      poly([[-20,-158],[-47,-168],[-60,-158],[-27,-150]],'#d55560');
      stroke([[4,-148],[20,-149]],'#ffe9b0',3);
    } else {
      poly([[-18,-166],[4,-173],[22,-159],[17,-136],[-11,-136],[-22,-151]],'#1c3437');
      poly([[-16,-162],[-10,-184],[5,-202],[10,-171],[25,-157]],'#68cfaa');
      poly([[-17,-155],[20,-157],[17,-145],[-10,-142]],'#317568');
      stroke([[5,-154],[21,-155]],'#e4ffcf',3);
    }
    let hx=36, hy=-87;
    if (f.guard) { hx=31;hy=-132; }
    if (wind) { hx=heavy?-39:13;hy=heavy?-146:-108; }
    if (active) { hx=heavy?91:77;hy=-91; }
    if (action==='recover') { hx=heavy?55:42;hy=-82; }
    stroke([[20,-110],[hx*.6,-98],[hx,hy]],f.shade,17);circle(hx,hy,7,'#dfc39d');
    weapon(f,hx,hy,action);
    // The tell arc appears only during the committed live frames.
    if (f.attack && (active || action==='recover' && f.attack.age < MOVES[f.attack.kind].wind+MOVES[f.attack.kind].live+7)) {
      const move=MOVES[f.attack.kind], fade=active?1:1-(f.attack.age-move.wind-move.live)/7;
      g.save();g.translate(0,-87);g.globalAlpha=fade;
      g.beginPath();g.ellipse(0,0,move.range+24,heavy?73:35,0,-1.08,1.08);
      g.strokeStyle=heavy?'#ffd487':f.color;g.lineWidth=heavy?8:5;g.stroke();
      g.beginPath();g.ellipse(0,0,move.range+18,heavy?65:29,0,-1.02,1.02);
      g.strokeStyle='#fff2d4';g.lineWidth=2;g.stroke();g.restore();
    }
    if (wind && heavy) { g.globalAlpha=.65;circle(hx,hy,12+Math.sin(clock*.4)*3,'#ffe095');g.globalAlpha=1; }
    if (f.guard) {
      g.beginPath();g.ellipse(34,-101,31,64,-.12,-1.3,1.3);g.strokeStyle='#d9f7db';g.lineWidth=4;g.stroke();
      g.beginPath();g.ellipse(34,-101,38,70,-.12,-1.22,1.22);g.strokeStyle='#72dfbb55';g.lineWidth=7;g.stroke();
    }
    if (f.flash) {
      const flare=g.createRadialGradient(20,-87,2,20,-87,54);
      flare.addColorStop(0,'#fff6d6dd');flare.addColorStop(1,'#ffae5000');circle(20,-87,54,flare);
      poly([[20,-128],[28,-99],[50,-116],[35,-92],[63,-84],[33,-79],[40,-56],[20,-73],[0,-54],[8,-79],[-18,-91],[10,-98]],'#ffcf76');
      poly([[20,-115],[26,-93],[42,-84],[25,-79],[20,-60],[14,-81],[-3,-88],[14,-94]],'#fff9e8');
    }
    g.restore();
  }
  function healthbar(f, left) {
    const x=left?62:746, y=72, w=472;
    fill(x,y,w,23,'#070e12');fill(x+3,y+3,w-6,17,'#3e3432');
    const amount=(w-6)*f.hp/100, trail=(w-6)*f.ghost/100;
    if (left) { fill(x+3,y+3,trail,17,'#e5bf7a77');fill(x+3,y+3,amount,17,f.color); }
    else { fill(x+3+(w-6)-trail,y+3,trail,17,'#e5bf7a77');fill(x+3+(w-6)-amount,y+3,amount,17,f.color); }
    for(let i=1;i<10;i++) fill(x+3+i*(w-6)/10,y+3,1,17,'#121d21aa');
    fill(x+3,y+3,amount,3,'#ffffff3d');
    label(f.name,left?62:1218,49,25,f.color,left?'left':'right',800,'Arial, sans-serif');
    label(f.title,left?202:1078,48,10,PALETTE.muted,left?'left':'right',700,'Arial, sans-serif');
    label(f.hp+' HP',left?62:1218,115,10,PALETTE.cream,left?'left':'right',700,'monospace');
    for(let i=0;i<2;i++) {
      const px=left?76+i*25:1204-i*25;
      diamond(px,112,9,'#9f8359'); diamond(px,112,7,i<(left?f.wins[0]:f.wins[1])?'#edc77c':'#132126');
      if(i<(left?f.wins[0]:f.wins[1])) diamond(px,112,3,'#fff3d1');
    }
  }
  function hud(s) {
    fill(0,0,1280,137,'#0b151be8');
    label('THE LAST FOUNDRY',640,22,10,PALETTE.gold,'center',700,'monospace');
    healthbar({ ...s.fighters[0], wins:s.wins },true);
    healthbar({ ...s.fighters[1], wins:s.wins },false);
    poly([[582,40],[698,40],[685,106],[595,106]],'#1b292d','#987b52',1);
    label(String(Math.ceil(s.remaining/60)).padStart(2,'0'),640,87,42,PALETTE.cream,'center',800,'Arial, sans-serif');
    label(`ROUND ${String(s.round).padStart(2,'0')}`,640,128,10,PALETTE.gold,'center',700,'monospace');
    // Thin, contextual action callouts point the eye back toward the last exchange.
    if(s.callAge>0 && s.screen==='fight') {
      g.globalAlpha=Math.min(1,s.callAge/12);
      fill(491,151,298,31,'#0c171bdc');
      label(s.callout,640,172,12,s.callout.startsWith('GUARD')?'#b5f1d2':PALETTE.gold,'center',800,'monospace');
      g.globalAlpha=1;
    }
    stroke([[63,643],[1217,643]],'#8f9b8c3a',1);
    label('A D  MOVE     W  JUMP     S  GUARD     F  LIGHT     G  HEAVY',63,669,10,'#acb6ae','left',700,'monospace');
    label('← →  MOVE     ↑  JUMP     ↓  GUARD     K  LIGHT     L  HEAVY',1217,669,10,'#acb6ae','right',700,'monospace');
    label('EMBERFALL / DUEL',63,698,9,PALETTE.gold,'left',700,'monospace');
    label('FIRST TO TWO  ·  ACTIVE 60-SECOND ROUNDS',640,698,9,PALETTE.muted,'center',400,'monospace');
    label('P / ESC  PAUSE  ·  M  SOUND',1217,698,9,PALETTE.gold,'right',700,'monospace');
  }
  function keycap(str,x,y,w=29) {
    fill(x,y,w,27,'#203238');g.strokeStyle='#667a75';g.lineWidth=1;g.strokeRect(x+.5,y+.5,w,27);
    label(str,x+w/2,y+18,12,PALETTE.cream,'center',700,'monospace');
  }
  function controls(x,y,id) {
    fill(x,y,315,110,'#0a171ddf');fill(x,y,3,110,id?'#72dfbb':'#ef6870');
    label(id?'02 / VIREO':'01 / SABLE',x+17,y+21,12,id?'#72dfbb':'#ef6870','left',800,'monospace');
    (id?['←','→','↑','↓']:['A','D','W','S']).forEach((v,i)=>keycap(v,x+17+i*34,y+34));
    label('MOVE / JUMP / GUARD',x+17,y+87,9,PALETTE.muted,'left',700,'monospace');
    keycap(id?'K':'F',x+185,y+34);keycap(id?'L':'G',x+224,y+34);
    label('LIGHT / HEAVY',x+185,y+87,9,PALETTE.muted,'left',700,'monospace');
  }
  function title(s) {
    const veil=g.createLinearGradient(0,0,1100,0);
    veil.addColorStop(0,'#0a171ff5');veil.addColorStop(.53,'#0a171fed');veil.addColorStop(1,'#0a171f05');fill(0,0,1280,720,veil);
    label('A LOCAL TWO-PLAYER FIGHTING GAME',64,57,10,PALETTE.gold,'left',700,'monospace');
    stroke([[64,77],[125,77]],PALETTE.gold,2);diamond(135,77,3,PALETTE.gold);
    label('EMBERFALL',59,183,80,PALETTE.cream,'left',800,'Arial, sans-serif');
    label('D U E L',64,247,56,PALETTE.gold,'left',700,'Arial, sans-serif');
    label('Two rivals. One dying flame.',66,291,18,PALETTE.cream,'left',400,'Arial, sans-serif');
    label('Clash at the edge of the last foundry.',66,317,13,PALETTE.muted,'left',400,'Arial, sans-serif');
    fill(65,341,274,47,'#d6b274');label('ENTER  /  START DUEL',202,371,13,'#182529','center',800,'monospace');
    label(`[ 1 ]   ${s.cpu?'SOLO / VS CPU':'LOCAL / TWO PLAYERS'}`,65,415,11,PALETTE.cream,'left',800,'monospace');
    label('First to two rounds. Make each opening count.',65,438,10,PALETTE.muted,'left',400,'Arial, sans-serif');
    controls(65,462,0);controls(397,462,1);
    label('NO RETREAT. ONLY EMBERS.',1215,54,9,PALETTE.gold,'right',700,'monospace');
    label('SABLE',825,340,11,'#ef6870','center',800,'monospace');
    label('VIREO',1090,322,11,'#72dfbb','center',800,'monospace');
    label('VS',958,460,17,PALETTE.gold,'center',800,'monospace');
    label('THE LAST FOUNDRY',1215,619,11,PALETTE.cream,'right',800,'monospace');
    label('ASHEN HIGHLANDS / ARENA 01',1215,639,9,PALETTE.muted,'right',400,'monospace');
    stroke([[65,668],[1215,668]],'#d9b17a35',1);
    label('HEADPHONES OPTIONAL. A WORTHY RIVAL RECOMMENDED.',65,691,8,PALETTE.muted,'left',400,'monospace');
    label('ORIGINAL CANVAS COMBAT / 2026',1215,691,8,PALETTE.muted,'right',400,'monospace');
  }
  function banner(s) {
    const match=s.screen==='matchEnd', draw=s.winner===null;
    fill(0,177,1280,310,'#07141bea');stroke([[0,178],[1280,178]],'#c49b6666',1);stroke([[0,486],[1280,486]],'#c49b6666',1);
    label(s.reason,640,216,11,PALETTE.gold,'center',800,'monospace');
    label(draw?'HONORS EVEN':`${s.fighters[s.winner].name} WINS`,640,293,58,draw?PALETTE.cream:s.fighters[s.winner].color,'center',800,'Arial, sans-serif');
    label(match?'THE FOUNDRY HAS A CHAMPION':draw?'THE FLAME FAVORS NEITHER':'ROUND SECURED',640,329,12,PALETTE.cream,'center',700,'monospace');
    label(`${s.wins[0]}   —   ${s.wins[1]}`,640,385,30,PALETTE.gold,'center',800,'Arial, sans-serif');
    label(match?'ENTER  /  REMATCH':'ENTER  /  NEXT ROUND',640,447,12,PALETTE.cream,'center',800,'monospace');
  }
  function draw(s) {
    g.setTransform(1,0,0,1,0,0);backdrop(s);g.save();
    if(s.shake>.1) g.translate(Math.sin(s.tick*19)*s.shake,Math.cos(s.tick*13)*s.shake*.4);
    if(s.screen==='title') {
      fighter({ ...s.fighters[0],x:825,y:566 },s.clock);fighter({ ...s.fighters[1],x:1090,y:566 },s.clock);
    } else {
      s.fighters.forEach(f=>fighter(f,s.clock));
      for(const p of s.particles) {
        g.globalAlpha=Math.min(1,(p.life-p.age)/8);
        stroke([[p.x,p.y],[p.x-p.vx*.018,p.y-p.vy*.018]],p.blocked?'#b9f3de':'#ffdc94',p.size);
      }
      g.globalAlpha=1;
    }
    g.restore();
    if(s.screen==='title') title(s);
    else {
      hud(s);
      if(s.screen==='roundEnd'||s.screen==='matchEnd') banner(s);
      else if(s.intro>0) {
        fill(415,244,450,120,'#08141bdc');
        const go=s.intro<=30;
        label(go?'FIGHT!':`ROUND ${s.round}`,640,312,go?61:44,go?PALETTE.cream:PALETTE.gold,'center',800,'Arial, sans-serif');
        label(go?'LET THE EMBERS FALL':'READY YOUR BLADE',640,344,11,PALETTE.gold,'center',700,'monospace');
      }
      if(s.paused) {
        fill(0,136,1280,501,'#07121be8');
        label('PAUSED',640,337,58,PALETTE.cream,'center',800,'Arial, sans-serif');
        label('P / ESC / ENTER  TO RESUME',640,383,12,PALETTE.gold,'center',800,'monospace');
      }
    }
  }
  return { draw };
}
