// Papo de Catástrofe (usa $, rpc, act, on, esc, say, view e sb do index.html)
let pid=null,ptimer=null,pkey='',pbusy=false;
const host=()=>admin;
async function enterPapo(code){const id=await rpc('papo_join',{p_code:code});localStorage.setItem('papo_code',code.toUpperCase());view('papo');watchPapo(id)}
function watchPapo(id){pid=id;pkey='';clearInterval(ptimer);ptimer=setInterval(ppoll,1500);ppoll()}
function leave(){clearInterval(ptimer);pid=null;on('ptv',false);view(host()?'admin':'hub')}
async function ppoll(){if(pbusy||!pid)return;pbusy=true;try{draw(await rpc('papo_state',{p_room:pid}))}catch(e){say(e.message)}pbusy=false}
const face=p=>`<div style="text-align:center"><img class="av" src="${esc(p.avatar||'icon-192.png')}" alt=""><div>${p.done?'✅ ':''}${esc(p.name)}</div><b>${p.score}</b></div>`;
function draw(s){
 const tv=host(),box=$(tv?'ptv':'papo'),secs=s.ends_at?Math.max(0,Math.ceil((new Date(s.ends_at)-new Date(s.now))/1000)):0;
 if(tv)on('ptv',true);
 const clock=box.querySelector('.clock');
 // redesenha só quando algo muda, para não apagar o texto que está sendo digitado
 const k=JSON.stringify([s.status,s.round,s.answers,s.players,s.mine]);
 if(k===pkey){if(clock)clock.textContent=secs+'s';return}
 const typed=$('atext')?.value||'';pkey=k;
 const sit=`<div class="panel"><div class="mut">Rodada ${s.round} de 3${s.round===3?' • PONTOS EM DOBRO':''}</div><h2 style="font-size:clamp(22px,4vw,44px)">${esc(s.situation)}</h2></div>`;
 const time=`<div class="big clock">${secs}s</div>`;
 const rank=`<div class="cards">${[...s.players].sort((a,b)=>b.score-a.score).map(face).join('')}</div>`;
 let h='';
 if(s.status==='lobby')h=`<h1>💥 Papo de Catástrofe</h1><div class="big">${esc(s.code)}</div>${tv?'<div id="pqr" style="background:#fff;padding:10px;border-radius:12px"></div>':'<p>Você está dentro! Aguarde o apresentador.</p>'}${rank}`;
 if(s.status==='write')h=sit+time+(tv?'<p>O que de pior poderia acontecer? Escrevam no celular!</p>'+rank:s.mine?'<h2>Enviado! 😈</h2>':'<textarea id="atext" rows="4" maxlength="140" placeholder="Escreva o pior final possível"></textarea><button id="send">Enviar</button>');
 if(s.status==='vote')h=sit+time+(tv?'':s.mine?'<h2>Voto registrado!</h2>':'<p>Vote na mais trágica:</p>')+`<div class="cards">${s.answers.map(a=>tv||s.mine||a.own?`<div class="ans">${esc(a.text)}</div>`:`<button class="ans" data-a="${a.id}">${esc(a.text)}</button>`).join('')}</div>`;
 if(s.status==='result'){const top=Math.max(0,...s.answers.map(a=>a.votes));h=sit+`<div class="cards">${s.answers.map(a=>`<div class="ans ${top&&a.votes===top?'win':''}">${top&&a.votes===top?'👑<br>':''}${esc(a.text)}<div>${esc(a.name)} • ${a.votes} voto(s)</div></div>`).join('')||'<h2>Ninguém respondeu!</h2>'}</div>`+rank}
 if(s.status==='end'){const best=Math.max(...s.players.map(p=>p.score),0);h=`<h1>🏆 Mestre da catástrofe</h1><div class="cards">${s.players.filter(p=>p.score===best).map(face).join('')}</div><h2>Placar final</h2>${rank}`}
 if(tv&&s.status!=='end')h+=`<button id="next" class="gold">${s.status==='lobby'?'Começar':'Avançar'}</button>`;
 h+='<button id="pback" class="sec">'+(tv?'Voltar ao painel':'Voltar ao início')+'</button>';
 box.innerHTML=h;
 if($('atext'))$('atext').value=typed;
 if($('pqr'))new QRCode($('pqr'),{text:location.origin+location.pathname+'?papo='+s.code,width:200,height:200});
 $('pback').onclick=leave;
 if($('send'))act('send',async()=>{await rpc('papo_answer',{p_room:pid,p_text:$('atext').value});await ppoll()});
 if($('next'))act('next',async()=>{await rpc('papo_next',{p_room:pid});await ppoll()});
 box.querySelectorAll('[data-a]').forEach(b=>b.onclick=async()=>{try{await rpc('papo_vote',{p_room:pid,p_answer:b.dataset.a});await ppoll()}catch(e){say(e.message)}});
 if((s.status==='result'||s.status==='end')&&window.confetti)confetti({particleCount:150,spread:100,zIndex:20});
}
act('goPapo',()=>enterPapo($('pcode').value.trim()));
act('pcreate',async()=>{const id=await rpc('papo_create',{p_theme:$('theme').value});localStorage.setItem('papo_host',id);document.documentElement.requestFullscreen?.().catch(()=>{});watchPapo(id)});
act('presume',async()=>{const id=localStorage.getItem('papo_host');if(!id)throw Error('Nenhuma sala aberta neste aparelho.');watchPapo(id)});
