{
const CARDS=[
{"t": "パケット", "r": "packet（小包）", "c": "ネットワーク", "m": ["通信で送る小分けのデータ", "先頭に宛先などの情報を持つ"], "p": ["通信の観測はパケット単位"], "rel": ["IPアドレス", "TCP"], "s": "R4秋 問5"},
{"t": "IPアドレス", "r": "IP＝Internet Protocol（インターネットの通信規約）", "c": "ネットワーク", "m": ["ネットワーク上の住所の番号", "例：192.0.2.10"], "p": ["送信元と宛先の2つがある"], "rel": ["送信元IPアドレス", "宛先IPアドレス"], "s": "R4秋 問5"},
{"t": "送信元IPアドレス", "r": "source IP address", "c": "ネットワーク", "m": ["パケットを送った側の住所", "受け手はここへ返信する"], "p": ["偽装できる点が攻撃に悪用される"], "rel": ["IPスプーフィング"], "s": "R4秋 問5"},
{"t": "宛先IPアドレス", "r": "destination IP address", "c": "ネットワーク", "m": ["パケットを届ける先の住所"], "p": ["ダークネット宛は通常ありえない"], "rel": ["ダークネット"], "s": "R4秋 問5"},
{"t": "ポート番号", "r": "port number（港の番号）", "c": "ネットワーク", "m": ["1台の中のサービスの窓口番号", "例：80はHTTP、443はHTTPS"], "p": ["送信元ポートで応答したサービスがわかる"], "rel": ["80/tcp"], "s": "R4秋 問5"},
{"t": "80/tcp", "r": "HTTPの標準ポート／HTTP＝HyperText Transfer Protocol", "c": "ネットワーク", "m": ["TCPの80番ポート", "Webサーバの窓口"], "p": ["送信元が80/tcp＝Webサーバの応答"], "rel": ["ポート番号", "HTTP"], "s": "R4秋 問5"},
{"t": "TCP", "r": "Transmission Control Protocol（伝送制御プロトコル）", "c": "ネットワーク", "m": ["データを確実に届ける通信の約束事", "接続を確立してから送る"], "p": ["接続開始は3ウェイハンドシェイク"], "rel": ["UDP", "コネクション"], "s": "R4秋 問5"},
{"t": "コネクション", "r": "connection（接続）", "c": "ネットワーク", "m": ["通信する2台の間の接続", "TCPは通信の前に確立する"], "p": ["確立の要求はSYNパケット"], "rel": ["TCP", "SYN"], "s": "R4秋 問5"},
{"t": "クライアント", "r": "client（依頼人）", "c": "ネットワーク", "m": ["サービスを利用する側", "TCPの接続を開始する側"], "p": ["SYNを最初に送る側"], "rel": ["サーバ"], "s": "R4秋 問5"},
{"t": "サーバ", "r": "server（提供する者）", "c": "ネットワーク", "m": ["サービスを提供する側", "接続を受け付けて応答する側"], "p": ["SYNを受けてSYN/ACKを返す"], "rel": ["クライアント"], "s": "R4秋 問5"},
{"t": "TCPフラグ", "r": "TCP flag（目印の旗）", "c": "ネットワーク", "m": ["パケットの役割を示す印", "SYN・ACKなどがある"], "p": ["フラグの組合せで段階を判断"], "rel": ["SYN", "ACK"], "s": "R4秋 問5"},
{"t": "SYN", "r": "SYNchronize（同期する）", "c": "ネットワーク", "m": ["接続したいと伝えるパケット", "3ウェイハンドシェイクの1番目"], "p": ["大量送信がSYN flood攻撃"], "rel": ["SYN/ACK", "SYN flood攻撃"], "s": "R4秋 問5"},
{"t": "SYN/ACK", "r": "SYN＋ACK（同期＋確認応答）", "c": "ネットワーク", "m": ["SYNへの了解の返事", "3ウェイハンドシェイクの2番目"], "p": ["SYNを受けた側が送る", "送信元＝SYNを受けたホスト"], "rel": ["SYN", "ACK"], "s": "R4秋 問5"},
{"t": "ACK", "r": "ACKnowledgement（確認応答）", "c": "ネットワーク", "m": ["受け取ったという確認", "3ウェイハンドシェイクの3番目"], "p": ["来ないと接続待ちが残り続ける"], "rel": ["SYN/ACK"], "s": "R4秋 問5"},
{"t": "3ウェイハンドシェイク", "r": "3-way handshake（3回の握手）", "c": "ネットワーク", "m": ["TCP接続を始める3回のやり取り", "SYN→SYN/ACK→ACK"], "p": ["3回目が来ない状態を悪用＝SYN flood"], "rel": ["TCP", "SYN flood攻撃"], "s": "R4秋 問5"},
{"t": "シーケンス番号", "r": "sequence number（順序番号）", "c": "ネットワーク", "m": ["送るデータの通し番号", "受信側が順番を並べ直す"], "p": ["応答側は相手の番号＋1を返す"], "rel": ["確認応答番号"], "s": "R4秋 問5"},
{"t": "確認応答番号", "r": "acknowledgement number（ACK番号）", "c": "ネットワーク", "m": ["次に受け取りたいデータの番号", "受信済みの範囲を伝える"], "p": ["相手のシーケンス番号＋1"], "rel": ["シーケンス番号"], "s": "R4秋 問5"},
{"t": "ダークネット", "r": "darknet（暗いネット）／未使用のIPアドレス空間", "c": "セキュリティ", "m": ["誰にも割り当てていないIPの範囲", "届く通信はすべて異常"], "p": ["攻撃を観測するセンサーに使う"], "rel": ["バックスキャッタ"], "s": "R4秋 問5"},
{"t": "IPスプーフィング", "r": "IP spoofing（なりすまし）／送信元IPアドレスの偽装", "c": "セキュリティ", "m": ["送信元IPを偽って送ること", "攻撃元を隠せる"], "p": ["返信は偽装したIPへ届く", "偽装元ではTCP接続は完了しない"], "rel": ["SYN flood攻撃"], "s": "R4秋 問5"},
{"t": "DoS攻撃", "r": "DoS＝Denial of Service（サービス拒否）／サービス妨害攻撃", "c": "セキュリティ", "m": ["サービスを止める攻撃", "大量の通信などで負荷をかける"], "p": ["複数台から行うとDDoS攻撃"], "rel": ["DDoS攻撃", "SYN flood攻撃"], "s": "R4秋 問5"},
{"t": "SYN flood攻撃", "r": "SYN＋flood（洪水）／SYNを洪水のように送る", "c": "セキュリティ", "m": ["SYNを大量に送るDoS攻撃", "接続待ちで受付枠が埋まる"], "p": ["送信元IPの偽装とセット", "対策：SYN cookie"], "rel": ["DoS攻撃", "バックスキャッタ"], "s": "R4秋 問5"},
{"t": "バックスキャッタ", "r": "backscatter（後方散乱＝跳ね返り）", "c": "セキュリティ", "m": ["偽装の巻き添えで届く応答", "ダークネットで観測される"], "p": ["応答の送信元が攻撃の被害者"], "rel": ["ダークネット", "IPスプーフィング"], "s": "R4秋 問5"},
{"t": "パスワードリスト攻撃", "r": "list-based attack／リスト型攻撃", "c": "セキュリティ", "m": ["流出したIDとパスワードを使う", "他サイトへのログインを試す"], "p": ["原因はパスワードの使い回し", "対策：使い回し禁止・多要素認証"], "rel": ["ブルートフォース攻撃"], "s": "R4秋 問5"},
// __CARDS_END__
];
let view='notes';
const exs=[...document.querySelectorAll('section.ex')];
function srcLink(s){const e=exs.find(e=>e.dataset.k+' 問'+e.dataset.q===s);return e?'<a href="#'+e.id+'">解説：'+esc(s)+'</a>':esc(s||'')}
let known={};try{known=JSON.parse(localStorage.getItem('sc-known')||'{}')}catch(e){}
const save=()=>{try{localStorage.setItem('sc-known',JSON.stringify(known))}catch(e){}};
const $=id=>document.getElementById(id);
let list=[],i=0,flip=false;
const cats=['すべて',...new Set(CARDS.map(c=>c.c))];
$('cat').innerHTML=cats.map(c=>'<option>'+esc(c)+'</option>').join('');
function esc(s){return String(s).replace(/[&<>"]/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[ch]))}
function ul(a){return a&&a.length?'<ul>'+a.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>':''}
function build(){const c=$('cat').value,m=$('mode').value;list=CARDS.filter(x=>(c==='すべて'||x.c===c)&&(m==='all'||!known[x.t]));i=0;flip=false;show()}
function show(){const n=list.length,k=CARDS.filter(x=>known[x.t]).length;
$('cnt').textContent=(n?(i+1)+' / '+n:'0枚')+'（習得 '+k+' / '+CARDS.length+'）';
if(!n){$('card').innerHTML='<div class="sub">該当するカードなし</div>';return}
const x=list[i];
$('card').innerHTML=flip
?'<div class="back"><div class="term" style="font-size:20px">'+esc(x.t)+'</div>'+(x.r?'<div class="sub">'+esc(x.r)+'</div>':'')+'<h3>意味</h3>'+ul(x.m)+'<h3>試験のポイント</h3>'+ul(x.p)+(x.rel&&x.rel.length?'<h3>関連</h3>'+ul(x.rel):'')+'<div class="sub">'+srcLink(x.s)+'</div></div>'
:'<div class="term">'+esc(x.t)+'</div><div class="sub">'+esc(x.r||'')+'　'+esc(x.c)+(known[x.t]?'　✓習得':'')+'</div><div class="sub">タップで裏返す</div>'}
function go(d){if(!list.length)return;i=(i+d+list.length)%list.length;flip=false;show()}
$('card').onclick=e=>{if(e.target.closest('a'))return;flip=!flip;show()};
$('prev').onclick=()=>go(-1);$('next').onclick=()=>go(1);
$('ok').onclick=()=>{if(list[i]){known[list[i].t]=1;save();go(1)}};
$('ng').onclick=()=>{if(list[i]){delete known[list[i].t];save();go(1)}};
$('shuf').onclick=()=>{for(let a=list.length-1;a>0;a--){const b=Math.floor(Math.random()*(a+1));[list[a],list[b]]=[list[b],list[a]]}i=0;flip=false;show()};
$('cat').onchange=build;$('mode').onchange=build;
document.onkeydown=e=>{if(ixOn||view!=='cards')return;if(e.key===' '){e.preventDefault();flip=!flip;show()}else if(e.key==='ArrowRight')go(1);else if(e.key==='ArrowLeft')go(-1)};
const norm=s=>String(s).normalize('NFKC').toLowerCase().replace(/[\s・\-\/_]/g,'');
const dupc={};CARDS.forEach(x=>{const k=norm(x.t);dupc[k]=(dupc[k]||0)+1});
let ixOn=false;
function renderIndex(){const g={};CARDS.forEach((x,n)=>{(g[x.c]=g[x.c]||[]).push(n)});
$('index').innerHTML='<div class="ix">'+Object.keys(g).map(c=>'<h2>'+esc(c)+'（'+g[c].length+'語）</h2><ul>'+g[c].sort((a,b)=>CARDS[a].t.localeCompare(CARDS[b].t,'ja')).map(n=>{const x=CARDS[n];return '<li data-n="'+n+'"><span>'+(known[x.t]?'✓ ':'')+esc(x.t)+(dupc[norm(x.t)]>1?' <span class="dup">重複</span>':'')+'</span><span class="sub" style="margin:0">'+esc(x.s||'')+'</span></li>'}).join('')+'</ul>').join('')+'</div>'}
function toggleIx(on){ixOn=on;$('index').hidden=!on;$('card').hidden=on;document.querySelector('.nav').hidden=on;$('idx').textContent=on?'カードへ':'一覧';if(on)renderIndex()}
$('idx').onclick=()=>toggleIx(!ixOn);
$('index').onclick=e=>{const li=e.target.closest('li');if(!li)return;const x=CARDS[+li.dataset.n];$('cat').value='すべて';$('mode').value='all';list=CARDS.slice();i=list.indexOf(x);flip=false;toggleIx(false);show()};
function ykey(k){const m=String(k).match(/^([RH])(\d+)(春|秋)/);return m?((m[1]==='R'?2018:1988)+ +m[2])*2+(m[3]==='秋'?1:0):0}
function renderToc(){const g={};exs.forEach(e=>{(g[e.dataset.k]=g[e.dataset.k]||[]).push(e)});
const ks=Object.keys(g).sort((a,b)=>ykey(b)-ykey(a));
$('toc').innerHTML=ks.length?ks.map(k=>'<h2>'+esc(k)+'（'+g[k].length+'問）</h2><ul>'+g[k].sort((a,b)=>a.dataset.q-b.dataset.q).map(e=>'<li tabindex="0" data-id="'+esc(e.id)+'"><span>問'+esc(e.dataset.q)+'　'+esc(e.dataset.t)+'</span><span class="sub" style="margin:0">→</span></li>').join('')+'</ul>').join(''):'<p class="sub">まだ解説なし</p>'}
$('toc').onclick=e=>{const li=e.target.closest('li');if(li)location.hash=li.dataset.id};
$('toc').onkeydown=e=>{const li=e.target.closest('li');if(li&&e.key==='Enter')location.hash=li.dataset.id};
$('back').onclick=()=>{location.hash='notes'};
$('tabEx').onclick=()=>{location.hash='notes'};
$('tabCards').onclick=()=>{location.hash='cards'};
function route(){const h=location.hash.slice(1);view=h==='cards'?'cards':'notes';
$('cardView').hidden=view!=='cards';$('exView').hidden=view==='cards';
$('tabEx').setAttribute('aria-current',view==='notes');$('tabCards').setAttribute('aria-current',view==='cards');
const open=view==='notes'&&exs.some(e=>e.id===h)?h:null;
exs.forEach(e=>e.hidden=e.id!==open);$('toc').hidden=!!open;$('back').hidden=!open;window.scrollTo(0,0)}
window.addEventListener('hashchange',route);
renderToc();build();route();
}
