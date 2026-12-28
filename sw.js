// Şifre sayfası internetsiz de açılsın diye saklanır; yeni sürüm arkada indirilir.
var K='kabuk-1',D=['./','manifest.json','simge-180.png','simge-192.png','simge-512.png'];
addEventListener('install',function(e){e.waitUntil(caches.open(K).then(function(c){return c.addAll(D)}).then(function(){return skipWaiting()}))});
addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(a){return Promise.all(a.filter(function(x){return x.indexOf('kabuk-')==0&&x!=K}).map(function(x){return caches.delete(x)}))}).then(function(){return clients.claim()}))});
addEventListener('fetch',function(e){
  var u=new URL(e.request.url),s=u.pathname.split('/').pop();
  if(e.request.method!='GET'||u.origin!=location.origin||s=='surum.json'||/\.bin$/.test(s))return;
  var ad=e.request.mode=='navigate'?'./':e.request;
  e.respondWith(new Promise(function(y,n){
    var bitti=0,t=setTimeout(sakli,3000);
    function sakli(){caches.open(K).then(function(c){return c.match(ad)}).then(function(r){if(r&&!bitti){bitti=1;y(r)}})}
    fetch(e.request).then(function(r){clearTimeout(t);if(r.ok){var k=r.clone();caches.open(K).then(function(c){c.put(ad,k)})}if(!bitti){bitti=1;y(r)}},
      function(x){clearTimeout(t);caches.open(K).then(function(c){return c.match(ad)}).then(function(r){if(bitti)return;bitti=1;r?y(r):n(x)})});
  }));
});
addEventListener('message',function(e){
  var m=e.data;if(!m||!/^atlas-\w+\.bin$/.test(m.dosya))return;
  e.waitUntil(fetch(m.dosya).then(function(r){if(!r.ok)throw 1;return r.arrayBuffer()}).then(function(b){
    if(b.byteLength!=m.boy)throw 1;
    return caches.open('veri').then(function(c){return c.put(m.dosya,new Response(b)).then(function(){return c.put('surum',new Response(JSON.stringify(m)))}).then(function(){return c.keys()}).then(function(a){return Promise.all(a.filter(function(q){return !q.url.endsWith('/'+m.dosya)&&!q.url.endsWith('/surum')}).map(function(q){return c.delete(q)}))})});
  }).catch(function(){}));
});
