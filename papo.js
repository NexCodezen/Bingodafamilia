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
 if(tv){box.classList.add('tvp');on('ptv',true)}
 // no celular, quem envia não redesenha a tela dos outros (senão o teclado fecha)
 const k=JSON.stringify([s.status,s.round,s.answers,s.mine,s.vote,tv||s.status!=='write'?s.players:0]);
 if(k===pkey){const c=box.querySelector('.clock');if(c)c.textContent=secs+'s';return}
 const typed=$('atext')?.value||'';pkey=k;
 const sit=`<div class="panel"><div class="mut">Rodada ${s.round} de 10</div><h2 style="font-size:clamp(22px,3.5vw,44px)">${esc(s.situation)}</h2></div>`;
 const time=`<div class="big clock">${secs}s</div>`;
 const sorted=[...s.players].sort((a,b)=>b.score-a.score);
 const rank='<h2>🏆 Ranking</h2>'+sorted.map((p,i)=>`<div class="line"><span>${i+1}º</span><img class="av" src="${esc(p.avatar||'icon-192.png')}" alt=""><span>${p.done?'✅ ':''}${esc(p.name)}</span><b>${p.score}</b></div>`).join('');
 let h='';
 if(s.status==='lobby')h=`<h1>💥 Papo de Catástrofe</h1><div class="big">${esc(s.code)}</div>${tv?'<div id="pqr" style="background:#fff;padding:10px;border-radius:12px"></div>':'<p>Você está dentro! Aguarde o apresentador.</p>'}`;
 if(s.status==='write')h=sit+time+(tv?'<p>O que de pior poderia acontecer? Escrevam no celular!</p>':s.mine?'<h2>Enviado! 😈</h2><p>As respostas aparecem quando o tempo acabar.</p>':'<textarea id="atext" rows="4" maxlength="140" placeholder="Escreva o pior final possível"></textarea><button id="send">Enviar</button>');
 if(s.status==='vote')h=sit+time+(tv?'<p>Votem no celular!</p>':'<p>Toque na mais trágica. Dá para trocar até o tempo acabar.</p>')+`<div class="cards">${s.answers.map(a=>tv?`<div class="ans">${esc(a.text)}</div>`:a.own?`<div class="ans" style="opacity:.55">${esc(a.text)}<div>(sua resposta)</div></div>`:`<button class="ans ${s.vote===a.id?'sel':''}" data-a="${a.id}">${esc(a.text)}</button>`).join('')}</div>`;
 if(s.status==='result'){const top=Math.max(0,...s.answers.map(a=>a.votes));h=sit+`<div class="cards">${s.answers.filter(a=>top&&a.votes===top).map(a=>`<div class="ans win">👑 A escolhida<br>${esc(a.text)}<div>${esc(a.name)} • ${a.votes} voto(s)</div></div>`).join('')||'<h2>Ninguém foi votado nesta rodada.</h2>'}</div>`}
 if(s.status==='end')h=`<h1>🏆 Mestre da catástrofe</h1><h1>${sorted.filter(p=>p.score===sorted[0].score).map(p=>esc(p.name)).join(' e ')}</h1>`;
 if(tv&&(s.status==='lobby'||s.status==='result'))h+=`<button id="next" class="gold">${s.status==='lobby'?'Começar':s.round<10?'Próxima rodada':'Ver campeão'}</button>`;
 h+='<button id="pback" class="sec">'+(tv?'Voltar ao painel':'Voltar ao início')+'</button>';
 box.innerHTML=tv?`<div class="tvmain">${h}</div><aside class="side">${rank}</aside>`:h+(s.status==='result'||s.status==='end'?`<div class="panel">${rank}</div>`:'');
 if($('atext'))$('atext').value=typed;
 if($('pqr'))new QRCode($('pqr'),{text:location.origin+location.pathname+'?papo='+s.code,width:220,height:220});
 $('pback').onclick=leave;
 if($('send'))act('send',async()=>{await rpc('papo_answer',{p_room:pid,p_text:$('atext').value});await ppoll()});
 if($('next'))act('next',async()=>{await rpc('papo_next',{p_room:pid});await ppoll()});
 box.querySelectorAll('[data-a]').forEach(b=>b.onclick=async()=>{try{await rpc('papo_vote',{p_room:pid,p_answer:b.dataset.a});await ppoll()}catch(e){say(e.message)}});
 if((s.status==='result'||s.status==='end')&&window.confetti)confetti({particleCount:150,spread:100,zIndex:20});
}
act('goPapo',()=>enterPapo($('pcode').value.trim()));
act('pcreate',async()=>{const id=await rpc('papo_create',{p_theme:$('theme').value});localStorage.setItem('papo_host',id);document.documentElement.requestFullscreen?.().catch(()=>{});watchPapo(id)});
act('presume',async()=>{const id=localStorage.getItem('papo_host');if(!id)throw Error('Nenhuma sala aberta neste aparelho.');watchPapo(id)});
