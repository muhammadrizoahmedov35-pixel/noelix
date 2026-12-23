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
export function maze(seed,n=13){const r=rng(seed),grid=Array.from({length:n},()=>Array(n).fill(1));grid[1][1]=0;const stack=[[1,1]];while(stack.length){let [x,z]=stack.at(-1),d=shuffle([[2,0],[-2,0],[0,2],[0,-2]],r).find(([dx,dz])=>x+dx>0&&z+dz>0&&x+dx<n-1&&z+dz<n-1&&grid[z+dz][x+dx]);if(!d){stack.pop();continue}let [dx,dz]=d;grid[z+dz/2][x+dx/2]=0;grid[z+dz][x+dx]=0;stack.push([x+dx,z+dz])}const mid=Math.floor(n/2)%2?Math.floor(n/2):Math.floor(n/2)-1,goal=[mid,mid],cells=[];for(let z=1;z<n-1;z++)for(let x=1;x<n-1;x++)if(!grid[z][x]&&(x!==1||z!==1)&&(x!==goal[0]||z!==goal[1]))cells.push([x,z]);return {grid,goal,cells:shuffle(cells,r)}}
export function protectionPrice(type){return [0,5,10,15][type]??0}
export function applyNpcRaid(p,status,choice){if(status!=='open'){addStars(p,-1);return {ok:false,restart:p.stars===0}}if(choice==='destroy')return {ok:true,complete:false};p.parts.push(['Archa','O‘yinchoqlar','Yulduz'][p.parts.length]);if(p.parts.length===3){p.wins++;p.parts=[];return {ok:true,complete:true}}return {ok:true,complete:false}}
