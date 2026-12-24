export const stages=['Archani top','O‘yinchoq yig‘ish','Archani bezash','Yulduz ovi','G‘irromlik'];
export const ranks=[['Boshlovchi',0,0,5],['Bronza',1,0,5],['Kumush',3,5,4],['Oltin',5,9,3],['Platina',10,12,3],['Olmos',20,15,2],['Qirollik',35,17,2],['Afsonaviy',50,19,1]];
export const rooms=['Mehmonxona','Chordoq','Oshxona','O‘yinchoq ustaxonasi','Kutubxona'];
export const words={
 'Hayvonlar':'Maymun Quyon Tulki Ayiq Kiyik Bo‘ri Olmaxon Tipratikan Sher Qoplon Fil Jirafa Zebra Tuya Ot Eshak Sigir Qo‘y Echki Mushuk It Panda Kenguru Timsoh Delfin Pingvin Ilon Burgut Tuvaloq Chumoli',
 'Poytaxtlar':'Toshkent Ankara London Parij Rim Berlin Madrid Lissabon Oslo Stokgolm Xelsinki Kopengagen Dublin Varshava Praga Vena Bern Afina Sofiya Buxarest Riga Tallin Vilnyus Tokio Seul Pekin Bangkok Manila Xartum Qohira',
 'Yeguliklar':'Somsa Manti Palov Shashlik Lag‘mon Chuchvara Norin Mastava Shavla Sho‘rva Dimlama Katlama Gumma Patir Non Pechenye Shokolad Tort Pitsa Sendvich Salat Keks Vafli Blinchik Tvorog Qaymoq Yogurt Pishloq Makaron Biskvit',
 'Meva-sabzavot':'Anor Olma Nok Uzum Shaftoli O‘rik Gilos Olcha Behi Anjir Xurmo Banan Apelsin Mandarin Limon Mango Ananas Kivi Qulupnay Malina Tarvuz Qovun Sabzi Piyoz Kartoshka Pomidor Bodring Karam Lavlagi Qovoq',
 'Brendlar':'Samsung Lenovo Sony Asus Acer Nokia Canon Nikon Epson Philips Bosch Siemens Xiaomi Huawei Oppo Vivo Lego Adidas Reebok Puma Zara Uniqlo Panasonic Logitech Dell Toshiba Sharp Haier Casio Seiko',
 'Ismlar':'Ziyoda Dilnoza Madina Shahnoza Malika Sevara Nilufar Aziza Umida Mohira Nigora Ra’no Lola Munisa Saida Azizbek Jasurbek Sarvar Sardor Alisher Akmal Anvar Umid Otabek Bobur Shohruh Kamron Rustam Diyor Jamshid'
};
export const icons=['●','★','✿','▣','♬','❄'];
export function clamp(n,a,b){return Math.max(a,Math.min(b,n))}
export function rng(seed){let s=seed>>>0;return()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296}}
export function shuffle(a,r=Math.random){a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
export function rankFor(wins){return ranks.filter(r=>wins>=r[1]).at(-1)}
export const addStars=(p,n)=>{p.stars=clamp(p.stars+n,0,20);return p.stars};
export function makePlayer(name){return {name,stage:1,stars:15,wins:0,shield:0,parts:[],taken:[],bonuses:[],avatarSeed:Math.floor(Math.random()*4294967296),seed:Date.now()>>>0,remaining:300,room:0,category:'Hayvonlar',collected:[],placements:{},online:false,playerId:null,day:false,camera:0}}
export function splitWords(category){return words[category].split(' ').map((word,i)=>{const a=Array.from(word.toUpperCase());const n=Math.max(1,Math.floor(a.length/2));return {id:i,word,head:a.slice(0,n).join(''),tail:a.slice(n).join('')}})}
export function correctCount(pairs,placements){return Object.entries(placements).filter(([s,o])=>Number(s)<30&&pairs[Number(s)]?.tail===pairs[Number(o)]?.tail).length}
export function cosmicTypes(seed){return shuffle([...Array(70).fill('safe'),...Array(3).fill('severe'),...Array(5).fill('back1'),...Array(7).fill('back2'),...Array(10).fill('bonus1'),...Array(4).fill('bonus2'),'goal'],rng(seed))}
// A perfect maze with the central goal attached last as a single-entry room.
export function maze(seed,n=15,attempt=0){
 let state=(seed+Math.imul(attempt+1,0x9e3779b9))>>>0;
 const r=()=>{state=(state+0x6d2b79f5)>>>0;let t=state;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296};
 const grid=Array.from({length:n},()=>Array(n).fill(1));
 const mid=Math.floor(n/2)%2?Math.floor(n/2):Math.floor(n/2)-1,goal=[mid,mid],start=[1,1];
 const dirs=[[2,0],[-2,0],[0,2],[0,-2]],steps=[[1,0],[-1,0],[0,1],[0,-1]];
 const isGoal=(x,z)=>x===mid&&z===mid;
 grid[1][1]=0;grid[0][1]=0;const stack=[start];
 while(stack.length){const [x,z]=stack.at(-1),d=shuffle(dirs,r).find(([dx,dz])=>x+dx>0&&z+dz>0&&x+dx<n-1&&z+dz<n-1&&!isGoal(x+dx,z+dz)&&grid[z+dz][x+dx]===1);
 if(!d){stack.pop();continue}const [dx,dz]=d;grid[z+dz/2][x+dx/2]=0;grid[z+dz][x+dx]=0;stack.push([x+dx,z+dz])}
 const [dx,dz]=shuffle(dirs,r).find(([dx,dz])=>grid[mid+dz]?.[mid+dx]===0);
 grid[mid][mid]=0;grid[mid+dz/2][mid+dx/2]=0;
 const key=(x,z)=>x+','+z,parents=new Map([[key(...start),null]]),queue=[start];
 for(let i=0;i<queue.length;i++){const [x,z]=queue[i];for(const [dx,dz] of steps){const a=x+dx,b=z+dz,k=key(a,b);if(grid[b]?.[a]===0&&!parents.has(k)){parents.set(k,key(x,z));queue.push([a,b])}}}
 const safe=new Set();for(let k=key(...goal);k!==null;k=parents.get(k))safe.add(k);
 const cells=queue.filter(([x,z])=>z>0&&!isGoal(x,z)&&!(x===1&&z===1));
 const degree=(x,z)=>steps.filter(([dx,dz])=>grid[z+dz]?.[x+dx]===0).length;
 // Avoid the only route to the tree. Place hazards on three distinct wrong-turn corridors.
 const dead=shuffle(cells.filter(([x,z])=>!safe.has(key(x,z))&&degree(x,z)===1),r);
 const other=shuffle(cells.filter(([x,z])=>!safe.has(key(x,z))&&degree(x,z)!==1),r);
 if(dead.length<3&&attempt<100)return maze(seed,n,attempt+1);
 const hazards=[...dead,...other].slice(0,3);
 const reserved=new Set(hazards.map(v=>key(...v)));
 const bonuses=shuffle(cells.filter(([x,z])=>!reserved.has(key(x,z))),r).slice(0,4);
 return {grid,goal,start,hazards,bonuses,cells:shuffle(cells,r),safe:[...safe]};
}
export function protectionPrice(type){return [0,5,10,15][type]??0}
export function applyNpcRaid(p,status,choice){if(status!=='open'){addStars(p,-1);return {ok:false,restart:p.stars===0}}if(choice==='destroy')return {ok:true,complete:false};p.parts.push(['Archa','O‘yinchoqlar','Yulduz'][p.parts.length]);if(p.parts.length===3){p.wins++;p.parts=[];return {ok:true,complete:true}}return {ok:true,complete:false}}

export const levels=[{name:'Oddiy',count:30,reward:10},{name:'Kumush',count:50,reward:30},{name:'Oltin',count:70,reward:0}];
export function newPlayer(name){return {name,avatarSeed:Math.floor(Math.random()*4294967296),level:0,stage:1,stars:15,seed:Date.now()>>>0,remaining:300,category:'Hayvonlar',collected:[],placements:{},bonuses:[],passed:[],awards:[],day:true,done:false}}
export function award(p,record){if(p.awards.some(a=>a.level===p.level))return false;p.stars+=levels[p.level].reward;p.awards.push({...record,level:p.level,stars:p.stars});return true}
export function spend(p,cost){if(p.stars<cost)return false;p.stars-=cost;return true}
export function nextStep(p){if(p.stage===3&&p.level===2){p.done=true;return}if(p.stage===3){p.level++;p.stage=1}else p.stage++;p.seed=(p.seed+12345)>>>0;p.remaining=300;p.position=null;p.passed=[];if(p.stage!==3){p.collected=[];p.placements={}}}
const moreWords={"Hayvonlar": "Qunduz Qarg‘a Qaldirg‘och Turna Laylak Tovus Boyqush Qirg‘iy Lochin Qirg‘ovul Kaklik Bedana G‘oz O‘rdak Tovuq Kurka Chittak Sa’va Chayon Kapalak Ari Qo‘ng‘iz Chivin Chigirtka O‘rgimchak Qisqichbaqa Sakkizoyoq Kalmar Akula Kit Morj Tyulen Begemot Karkidon Kaltakesak Xameleon Qurbaqa Baqa Toshbaqa Yak", "Poytaxtlar": "Ottava Vashington Mexiko Lima Bogota Karakas Kito Montevideo Santyago Asunson Havana Kingston Nassau Reykjavik Lyuksemburg Bryussel Amsterdam Zagreb Sarayevo Belgrad Skopye Tirana Podgoritsa Kishinyov Kiyev Minsk Astana Bishkek Dushanbe Ashxobod Tbilisi Yerevan Boku Bag‘dod Bayrut Amman Doha Maskat Manama Riyod", "Yeguliklar": "Qazi Kabob Dolma Tukhumbarak Shilpildoq Halim Nisholda Sumalak Bo‘g‘irsoq Chakchak Halva Murabbo Jem Qovurma Qaynatma Kotlet Rulet Omlet Tuxum Sufle Kisel Puding Marmelad Pralin Medovik Ekler Kroasan Bulochka Baton Pirog Pirojki Ragu Lazanya Risotto Sushi Tost Burrito Tortilya Falafel Humus", "Meyva-sabzavot": "Papayya Avokado Greypfrut Pomelo Laym Kokos Marakuya Lichi Rambutan Mangostin Pitayya Guava Durian Feyxoa Klyukva Chernika Maymunjon Smorodina Tut Jiyda Do‘lana Na’matak Rukola Ismaloq Sholg‘om Turp Rediska Bryukva Brokkoli Gulkaram Selderey Petrushka Ukrop Rayhon Shivit Sarimsoq Qalampir Baqlajon Kabachki Porey", "Brendlar": "Microsoft Apple Google Intel AMD Nvidia HMD Honor Realme OnePlus Motorola ZTE Nothing Sanyo Sennheiser Bose JBL Yamaha Pioneer Onkyo Denon Marantz Fujifilm Olympus Pentax Leica Kodak Polaroid Hisense Miele Electrolux Tefal Rowenta Moulinex DeLonghi Kenwood Braun Remington Fila NewBalance", "Ismlar": "Sabrina Farida Fotima Zuhra Nargiza Sevinch Shirin Gulnoza Gulbahor Gulchehra Gulnora Dilrabo Dilfuza Dildora Durdona Maftuna Shahzoda Iroda Nafisa Mohinur Nodira Nilufer Zumrad Zebo Oydin Oygul Oysara Shahodat Saidahmad Otaboy Davron Javohir Bekzod Shavkat Shokir Shukur Shohrux Islom Ibrohim Yusuf"};
export function pairsFor(category,count){const all=[...new Set((words[category]+' '+moreWords[category]).split(' '))];return Array.from({length:count},(_,i)=>{const word=all[i%all.length],a=Array.from(word.toUpperCase()),n=Math.max(1,Math.floor(a.length/2));return {id:i,word,head:a.slice(0,n).join(''),tail:a.slice(n).join('')}})}
export function matchCount(pairs,placements){return Object.entries(placements).filter(([a,b])=>pairs[a]&&pairs[b]&&pairs[a].tail===pairs[b].tail).length}
