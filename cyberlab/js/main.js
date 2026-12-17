// Hero terminal: types a harmless demo session against a lab machine
(function(){
  var el=document.getElementById('term'); if(!el) return;
  var steps=[
    ['<span class="p">student@lab01:~$</span> ping -c1 10.10.10.5\n',300],
    ['<span class="dim">64 bytes from 10.10.10.5: time=0.4 ms</span>\n\n',500],
    ['<span class="p">student@lab01:~$</span> nmap -sV 10.10.10.5\n',300],
    ['<span class="dim">PORT      STATE  SERVICE  VERSION</span>\n',250],
    ['22/tcp    open   ssh      OpenSSH 8.2\n',250],
    ['80/tcp    open   http     Apache 2.4.41\n',250],
    ['3306/tcp  <span class="bad">open</span>   mysql    <span class="bad">exposed to network</span>\n\n',500],
    ['<span class="ok">Finding logged:</span> database port reachable from outside.\n',300],
    ['<span class="ok">Fix:</span> bind MySQL to 127.0.0.1 and add a firewall rule.\n\n',400],
    ['<span class="p">student@lab01:~$</span> <span class="cursor"></span>',0]
  ];
  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var html='',i=0;
  function next(){ if(i>=steps.length) return; html+=steps[i][0]; el.innerHTML=html; var d=steps[i][1]; i++; if(reduce){next();}else{setTimeout(next,d);} }
  next();
})();

// Contact form (sends to PHP via fetch)
(function(){
  var f=document.getElementById('contact'); if(!f) return;
  var msg=document.getElementById('msg');
  f.addEventListener('submit',function(e){
    e.preventDefault();
    if(!f.checkValidity()){ msg.className='bad'; msg.textContent='Please fill in your name, a valid email and a message.'; return; }
    msg.className='dim'; msg.textContent='Sending…';
    fetch(f.action,{method:'POST',body:new FormData(f)})
      .then(function(r){return r.json();})
      .then(function(d){ msg.className=d.ok?'ok':'bad'; msg.textContent=d.message; if(d.ok) f.reset(); })
      .catch(function(){ msg.className='bad'; msg.textContent='Could not send. Run this site on a PHP server and try again.'; });
  });
})();
