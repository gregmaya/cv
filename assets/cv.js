/* Comportamiento común de las dos versiones del CV.
 * Cada página define antes window.CVCONF = {ver, url, titulo}:
 *   ver    prefijo de la visita en GoatCounter ('cv' profesional, 'ac' académica, 'en' académica en inglés)
 *   url    dirección base de esa versión, para los enlaces del botón Compartir
 *   titulo título del enlace al compartir
 *   copiado (opcional) aviso al copiar el enlace; por defecto 'Enlace copiado'
 */

/* ---------- Cabecera fija y capítulos ---------- */
  (function(){
    var bar=document.getElementById('bar'), chips=[].slice.call(document.querySelectorAll('#chips a'));
    var secs=chips.map(function(a){return document.querySelector(a.getAttribute('href'))});
    var hero=document.querySelector('header');
    function setH(){var d=document.documentElement.style;d.setProperty('--bar-h', bar.offsetHeight+'px');d.setProperty('--bar-hc',(document.getElementById('chips').offsetHeight+41)+'px')}
    function active(id){
      chips.forEach(function(a){
        var on=a.getAttribute('href')==='#'+id;
        if(on && !a.classList.contains('on')){
          var nav=a.parentNode, x=a.offsetLeft-(nav.clientWidth-a.offsetWidth)/2;
          nav.scrollTo({left:x,behavior:'smooth'});
        }
        a.classList.toggle('on',on);
      });
    }
    function onScroll(){
      var y=window.scrollY;
      var compact = bar.getBoundingClientRect().top <= 1;
      if(compact!==bar.classList.contains('compact')){bar.classList.toggle('compact',compact);setTimeout(setH,260)}
      var line=bar.offsetHeight+60, cur=secs[0].id;
      secs.forEach(function(s){ if(s.getBoundingClientRect().top<=line) cur=s.id; });
      active(cur);
    }
    var lock=0;
    chips.forEach(function(a){a.addEventListener('click',function(){
      active(a.getAttribute('href').slice(1)); lock=Date.now()+900;
    })});
    window.addEventListener('scroll',function(){ if(Date.now()>lock) onScroll(); else {
      var c=bar.getBoundingClientRect().top<=1;
      if(c!==bar.classList.contains('compact')){bar.classList.toggle('compact',c);setTimeout(setH,260)} } },{passive:true});
    window.addEventListener('resize',function(){setH();onScroll()});
    setH(); onScroll();
  })();

/* ---------- Analítica (GoatCounter, sin cookies), huella y Compartir ---------- */
  (function(){
    var C = window.CVCONF || {ver: 'cv', url: 'https://gregmaya.github.io/cv/', titulo: 'Gregorio Maya · Hoja de vida'};
    var GC = 'https://gregmaya.goatcounter.com/count'; // cambia "gregmaya" si registras otro código
    var r = (new URLSearchParams(location.search).get('r') || '').toLowerCase().replace(/[^a-z0-9_.-]/g,'').slice(0,40);
    var tag = r ? '/r/' + r : '/sin-codigo';

    window.goatcounter = {no_onload: true};
    function hit(path, title, ev){
      if (window.goatcounter && window.goatcounter.count)
        window.goatcounter.count({path: path, title: title, event: !!ev});
    }
    var s = document.createElement('script');
    s.async = true; s.src = '//gc.zgo.at/count.js';
    s.setAttribute('data-goatcounter', GC);
    // Huella de la apertura: sistema, navegador, ancho de pantalla, idioma y zona horaria (sin cookies ni IP)
    function huella(){
      var ua = navigator.userAgent || '', so = 'otro', nav = 'otro';
      if (/Android/i.test(ua)) so = 'android'; else if (/iPhone|iPad|iPod/i.test(ua)) so = 'ios';
      else if (/Windows/i.test(ua)) so = 'windows'; else if (/Mac OS X|Macintosh/i.test(ua)) so = 'macos'; else if (/Linux/i.test(ua)) so = 'linux';
      if (/Edg\//.test(ua)) nav = 'edge'; else if (/SamsungBrowser/.test(ua)) nav = 'samsung'; else if (/Firefox\//.test(ua)) nav = 'firefox';
      else if (/Chrome\/|CriOS/.test(ua)) nav = 'chrome'; else if (/Safari\//.test(ua)) nav = 'safari';
      var w = (window.screen && screen.width) || 0;
      var lang = ((navigator.language || 'xx').slice(0, 2)).toLowerCase();
      var tz = 'na';
      try { tz = (Intl.DateTimeFormat().resolvedOptions().timeZone || 'na').split('/').pop().toLowerCase(); } catch (e) {}
      return [so, nav, w, lang, tz].join('-').replace(/[^a-z0-9_-]/g, '');
    }
    s.onload = function(){
      hit(C.ver + tag, 'Visita ' + C.ver.toUpperCase() + (r ? ' · ' + r : ''));
      hit('d/' + (r || 'sin-codigo') + '/' + huella(), 'Apertura · ' + (r || 'sin código'), true);
    };
    document.head.appendChild(s);

    // Compartir: cada clic genera un código hijo (k7 → k7.m3) para seguir la cadena de reenvíos
    var ABC = 'abcdefghjkmnpqrsuvwxyz23456789';
    function hijo(){
      var c = ''; for (var i = 0; i < 2; i++) c += ABC.charAt(Math.floor(Math.random() * ABC.length));
      return (r || 'o') + '.' + c;   // "o" = visitante sin código (orgánico)
    }
    function toast(t){
      var el = document.getElementById('toast'); el.textContent = t; el.classList.add('on');
      setTimeout(function(){ el.classList.remove('on'); }, 1800);
    }
    function copiar(url){
      function viejo(){
        var i = document.createElement('textarea'); i.value = url; document.body.appendChild(i); i.select();
        try { document.execCommand('copy'); } catch(e){} document.body.removeChild(i);
      }
      if (navigator.clipboard && navigator.clipboard.writeText)
        return navigator.clipboard.writeText(url).catch(viejo);
      viejo(); return Promise.resolve();
    }
    [].forEach.call(document.querySelectorAll('.js-share'), function(b){
      b.addEventListener('click', function(){
        var c = hijo(), url = C.url + '?r=' + c;
        hit('share/r/' + c, 'Compartir · ' + (r || 'sin código') + ' → ' + c, true);
        if (navigator.share) {
          navigator.share({title: C.titulo, url: url}).catch(function(){});
        } else {
          copiar(url).then(function(){ toast(C.copiado || 'Enlace copiado'); });
        }
      });
    });

    // Clics: descarga del PDF y contactos, ligados al código
    document.addEventListener('click', function(e){
      var a = e.target.closest('a'); if (!a) return;
      var what = a.id === 'pdf' ? 'pdf' : a.getAttribute('data-track');
      if (what) hit(what + tag, 'Clic ' + what + (r ? ' · ' + r : ''), true);
    });
  })();
