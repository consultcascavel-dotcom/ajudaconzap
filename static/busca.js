(function(){
  var input=document.getElementById("busca"),lista=document.getElementById("busca-resultados");
  if(!input||!lista)return;
  var dados=null,carregando=false;
  function norm(s){return(s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");}
  function carregar(){
    if(dados||carregando)return;carregando=true;
    fetch("/busca.json").then(function(r){return r.json();}).then(function(d){dados=d.map(function(i){return{t:i.t,u:i.u,s:i.s,x:i.x,nt:norm(i.t),nx:norm(i.x)};});mostrar();}).catch(function(){carregando=false;});
  }
  function limpar(){while(lista.firstChild)lista.removeChild(lista.firstChild);}
  function mostrar(){
    var q=norm(input.value).trim();limpar();
    if(!q||!dados){lista.hidden=true;return;}
    var termos=q.split(/\s+/);
    var achados=[];
    for(var i=0;i<dados.length;i++){
      var d=dados[i],pts=0,ok=true;
      for(var j=0;j<termos.length;j++){
        var t=termos[j];
        if(d.nt.indexOf(t)>=0)pts+=10;else if(d.nx.indexOf(t)>=0)pts+=1;else{ok=false;break;}
      }
      if(ok)achados.push({d:d,p:pts});
    }
    achados.sort(function(a,b){return b.p-a.p;});
    if(!achados.length){var v=document.createElement("li");v.className="vazio";v.textContent="Nada encontrado";lista.appendChild(v);lista.hidden=false;return;}
    achados.slice(0,12).forEach(function(a){
      var li=document.createElement("li"),link=document.createElement("a"),s=document.createElement("small");
      link.href=a.d.u;link.textContent=a.d.t;s.textContent=a.d.s;link.appendChild(s);li.appendChild(link);lista.appendChild(li);
    });
    lista.hidden=false;
  }
  input.addEventListener("focus",carregar);
  input.addEventListener("input",function(){carregar();mostrar();});
  input.addEventListener("keydown",function(e){
    if(e.key==="Escape"){input.value="";mostrar();}
    if(e.key==="Enter"){var p=lista.querySelector("a");if(p){window.location.href=p.getAttribute("href");}}
  });
  document.addEventListener("click",function(e){if(!e.target.closest||!e.target.closest(".busca"))lista.hidden=true;});
})();
