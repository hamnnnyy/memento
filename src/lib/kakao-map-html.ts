import { MementoStatus } from '@/types';
import { KAKAO_SDK_INLINE } from './kakao-sdk-bundle';

const PIN_COLOR: Record<MementoStatus, string> = {
  locked: '#8B92A5',
  discovered: '#34C759',
  mine: '#FF9500',
};

const PIN_ICON: Record<MementoStatus, string> = {
  locked: '🔒',
  discovered: '📍',
  mine: '🌟',
};

export function generateKakaoMapHtml(jsApiKey: string, isDark: boolean): string {
  const bg = isDark ? '#1a1a2e' : '#eaeaea';
  const textColor = isDark ? '#fff' : '#111';

  const noKeyHtml = !jsApiKey
    ? `<div id="no-key" style="
        position:fixed;inset:0;display:flex;align-items:center;justify-content:center;
        flex-direction:column;gap:12px;background:${bg};color:${textColor};
        font-family:-apple-system,sans-serif;text-align:center;padding:24px;">
        <div style="font-size:40px">🗺️</div>
        <div style="font-size:17px;font-weight:700">Kakao JS API 키 필요</div>
        <div style="font-size:13px;opacity:0.6">.env.local의<br>EXPO_PUBLIC_KAKAO_JS_KEY를 설정하세요</div>
      </div>`
    : '';

  const sdkScript = jsApiKey
    ? `<script>
/* Step 1: exact loader preamble from dapi.kakao.com/v2/maps/sdk.js */
window.kakao=window.kakao||{};window.kakao.maps=window.kakao.maps||{};
window.daum&&window.daum.maps?window.kakao.maps=window.daum.maps:(window.daum=window.daum||{},window.daum.maps=window.kakao.maps);
/* Step 2: loader IIFE state setup (all 18 URI_FUNC entries, version, readyState) */
(function(){
var e=kakao.maps=kakao.maps||{};
if(void 0===e.readyState){e.onloadcallbacks=[];e.readyState=0}
e.URI_FUNC={
ROADMAP:function(t,a,n){return"mts.daumcdn.net/api/v1/tile/PNGSD02/v20_9nuhw/latest/"+n+"/"+a+"/"+t+".png"},
HYBRID:function(t,a,n){return"mts.daumcdn.net/api/v1/tile/PNGSD_SKYH02/v20_wqtn0/latest/"+n+"/"+a+"/"+t+".png"},
ROADVIEW:function(t,a,n){return"mts.daumcdn.net/api/v1/tile/PNGSD_RV02/v17_svw4z/latest/"+n+"/"+a+"/"+t+".png"},
BICYCLE:function(t,a,n){return"mts.daumcdn.net/api/v1/tile/PNGSD_BIKE02/v08_b2d2y/latest/"+n+"/"+a+"/"+t+".png"},
USE_DISTRICT:function(t,a,n){return"mts.daumcdn.net/api/v1/tile/PNGSD_CAD02/v18_juunh/latest/"+n+"/"+a+"/"+t+".png"},
SR:function(t,a,n){return"mts.daumcdn.net/api/v1/tile/PNGSD_SR02/v20_emdgs/latest/"+n+"/"+a+"/"+t+".png"},
BBOUND:function(t,a,n){return"mts.daumcdn.net/api/v1/tile/PNGSD_BBOUND02/v18_dmdul/latest/"+n+"/"+a+"/"+t+".png"},
HBOUND:function(t,a,n){return"mts.daumcdn.net/api/v1/tile/PNGSD_HBOUND02/v18_sssvr/latest/"+n+"/"+a+"/"+t+".png"},
TRAFFIC:function(t,a,n){return"ctt-image.kakao.com/mapserver/file/realtimeroad/L"+n+"/"+a+"/"+t+".png"},
ROADMAP_HD:function(t,a,n){return"mts.daumcdn.net/api/v1/tile/PNG02/v20_vwhzl/latest/"+n+"/"+a+"/"+t+".png"},
HYBRID_HD:function(t,a,n){return"mts.daumcdn.net/api/v1/tile/PNG_SKYH02/v20_lwa5h/25/"+n+"/"+a+"/"+t+".png"},
ROADVIEW_HD:function(t,a,n){return"mts.daumcdn.net/api/v1/tile/PNG_RV02/v17_ftuah/latest/"+n+"/"+a+"/"+t+".png"},
BICYCLE_HD:function(t,a,n){return"mts.daumcdn.net/api/v1/tile/PNG_BIKE02/v08_oxzbx/latest/"+n+"/"+a+"/"+t+".png"},
USE_DISTRICT_HD:function(t,a,n){return"mts.daumcdn.net/api/v1/tile/PNG_CAD02/v18_02whi/latest/"+n+"/"+a+"/"+t+".png"},
SR_HD:function(t,a,n){return"mts.daumcdn.net/api/v1/tile/PNG_SR02/v20_108ht/latest/"+n+"/"+a+"/"+t+".png"},
BBOUND_HD:function(t,a,n){return"mts.daumcdn.net/api/v1/tile/PNG_BBOUND02/v18_fvyfm/latest/"+n+"/"+a+"/"+t+".png"},
HBOUND_HD:function(t,a,n){return"mts.daumcdn.net/api/v1/tile/PNG_HBOUND02/v18_eqeiy/latest/"+n+"/"+a+"/"+t+".png"},
TRAFFIC_HD:function(t,a,n){return"ctt-image.kakao.com/mapserver/file/realtimeroad_hd/L"+n+"/"+a+"/"+t+".png"}
};
e.VERSION={ROADMAP_SUFFIX:"",SKYVIEW_VERSION:"160114",SKYVIEW_HD_VERSION:"160107"};
e.RESOURCE_PATH={ROADVIEW_CSS:"//t1.daumcdn.net/roadviewjscore/core/openapi/standard/1.17.1/roadview.js"};
e.apikey="${jsApiKey}";e.version="4.5.13";
var c=e.onloadcallbacks;
function run(){for(;c[0];)c.shift()();e.readyState=2}
e.load=function(a){c.push(a);if(e.readyState===2)run()};
})();
/* Step 3: execute main SDK inline */
try{
${KAKAO_SDK_INLINE}
}catch(err){window.__sdkError=String(err)}
/* Step 4: mark SDK as ready and flush any queued callbacks */
(function(){
if(!window.__sdkError){
var e=kakao.maps;e.readyState=2;
var c=e.onloadcallbacks||[];for(;c[0];)c.shift()();
}
})();
</script>`
    : '';

  const initScript = jsApiKey
    ? `
(function initMap() {
  if (window.__sdkError) { rn({ type: 'MAP_ERROR', msg: 'SDK load failed: ' + window.__sdkError }); return; }
  if (!kakao.maps.Map) { rn({ type: 'MAP_ERROR', msg: 'kakao.maps.Map not defined' }); return; }
  kakao.maps.load(function() {
    try {
      var container = document.getElementById('map');
      _map = new kakao.maps.Map(container, {
        center: new kakao.maps.LatLng(37.5665, 126.9780),
        level: 6
      });
      kakao.maps.event.addListener(_map, 'idle', function() {
        var c = _map.getCenter();
        rn({ type: 'MAP_IDLE', coords: { latitude: c.getLat(), longitude: c.getLng() }, level: _map.getLevel() });
      });
      _ready = true;
      rn({ type: 'MAP_READY' });
      _pending.forEach(proc);
      _pending = [];
    } catch(e) {
      rn({ type: 'MAP_ERROR', msg: 'Map() threw: ' + String(e) });
    }
  });
})();`
    : '';

  return `<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="utf-8"/>
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no"/>
${sdkScript}
<style>
*{margin:0;padding:0;box-sizing:border-box}
html,body,#map{width:100%;height:100%;background:${bg}}
.mpin{display:flex;flex-direction:column;align-items:center;cursor:pointer;position:relative;-webkit-tap-highlight-color:transparent}
.mpin:active{transform:scale(0.88)}
.mpin-circle{width:40px;height:40px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:18px;box-shadow:0 2px 8px rgba(0,0,0,0.3)}
.mpin-tail{width:0;height:0;border-left:5px solid transparent;border-right:5px solid transparent;border-top-width:7px;border-top-style:solid;margin-top:-1px}
.mpin-hot{position:absolute;top:-5px;right:-5px;width:18px;height:18px;border-radius:50%;background:#FF3B30;display:flex;align-items:center;justify-content:center;font-size:9px;z-index:1}
.udot{width:16px;height:16px;border-radius:50%;background:#208AEF;box-shadow:0 0 0 3px rgba(32,138,239,0.3);animation:pulse 2s infinite}
@keyframes pulse{0%{box-shadow:0 0 0 0 rgba(32,138,239,0.5)}70%{box-shadow:0 0 0 10px rgba(32,138,239,0)}100%{box-shadow:0 0 0 0 rgba(32,138,239,0)}}
</style>
</head>
<body>
<div id="map"></div>
${noKeyHtml}
<script>
var _map=null,_overlays={},_userOv=null,_accOv=null,_pending=[],_ready=false;
var COLORS=${JSON.stringify(PIN_COLOR)};
var ICONS=${JSON.stringify(PIN_ICON)};

function rn(d){try{window.ReactNativeWebView&&window.ReactNativeWebView.postMessage(JSON.stringify(d))}catch(e){}}
window.onerror=function(msg,src,line){rn({type:'MAP_ERROR',msg:msg+' @ '+src+':'+line});return false};

/* DEBUG: tile intercept — remove after diagnosis */
(function(){
  var _desc=Object.getOwnPropertyDescriptor(Image.prototype,'src');
  var _reported=0;
  Object.defineProperty(Image.prototype,'src',{
    get:_desc.get,
    set:function(v){
      _desc.set.call(this,v);
      if(_reported<3&&v&&(v.indexOf('daumcdn')>-1||v.indexOf('kakao')>-1)){
        _reported++;
        rn({type:'MAP_ERROR',msg:'TILE_REQ['+_reported+']: '+v.slice(0,80)});
        this.addEventListener('error',function(){rn({type:'MAP_ERROR',msg:'TILE_ERR: '+v.slice(0,80)})},{ once:true });
      }
    }
  });
  rn({type:'MAP_ERROR',msg:'DEBUG: tile interceptor installed, proto='+window.location.protocol});
})();

function handle(e){
  var raw=e.data;
  if(typeof raw!=='string')return;
  var m;try{m=JSON.parse(raw)}catch(e){return}
  if(!_ready){_pending.push(m);return}
  proc(m);
}
document.addEventListener('message',handle);
window.addEventListener('message',handle);

function proc(m){
  if(m.type==='UPDATE_MEMENTOS')setMementos(m.mementos);
  if(m.type==='UPDATE_LOCATION')setUser(m.coords,m.accuracy);
  if(m.type==='MOVE_TO')moveTo(m.coords,m.level);
}

function onPin(id){rn({type:'MARKER_PRESS',id:id})}

function pinHtml(status,cnt,id){
  var c=COLORS[status]||'#8B92A5';
  var i=ICONS[status]||'📍';
  var hot=cnt>=10;
  return '<div class="mpin" data-id="'+id+'" onclick="onPin(this.dataset.id)">'
    +(hot?'<div class="mpin-hot">🔥</div>':'')
    +'<div class="mpin-circle" style="background:'+c+'">'+i+'</div>'
    +'<div class="mpin-tail" style="border-top-color:'+c+'"></div>'
    +'</div>';
}

function setMementos(ms){
  if(!_map)return;
  var seen={};
  ms.forEach(function(m){
    seen[m.id]=1;
    var pos=new kakao.maps.LatLng(m.location.latitude,m.location.longitude);
    var html=pinHtml(m.status,m.discoveredCount,m.id);
    if(_overlays[m.id]){_overlays[m.id].setContent(html);_overlays[m.id].setPosition(pos)}
    else{_overlays[m.id]=new kakao.maps.CustomOverlay({map:_map,position:pos,content:html,yAnchor:1.0,zIndex:3})}
  });
  Object.keys(_overlays).forEach(function(id){
    if(!seen[id]){_overlays[id].setMap(null);delete _overlays[id]}
  });
}

function mpp(lvl){return[0.6,1.2,2.5,5,10,20,40,80,160,320,640,1280,2560,5120][lvl]||5}

function setUser(c,acc){
  if(!_map||!c)return;
  var ll=new kakao.maps.LatLng(c.latitude,c.longitude);
  if(!_userOv){_userOv=new kakao.maps.CustomOverlay({map:_map,position:ll,content:'<div class="udot"></div>',yAnchor:0.5,zIndex:10})}
  else{_userOv.setPosition(ll)}
  var a=acc||100;
  var px=Math.round(a/mpp(_map.getLevel()));
  if(px>4){
    var sz=px*2+'px';
    var html='<div style="position:absolute;border-radius:50%;background:rgba(32,138,239,0.12);border:1px solid rgba(32,138,239,0.35);width:'+sz+';height:'+sz+';transform:translate(-50%,-50%)"></div>';
    if(!_accOv){_accOv=new kakao.maps.CustomOverlay({map:_map,position:ll,content:html,yAnchor:0.5,zIndex:1})}
    else{_accOv.setPosition(ll);_accOv.setContent(html)}
  }
}

function moveTo(c,lvl){
  if(!_map)return;
  if(lvl)_map.setLevel(lvl);
  _map.panTo(new kakao.maps.LatLng(c.latitude,c.longitude));
}

${initScript}
</script>
</body>
</html>`;
}
