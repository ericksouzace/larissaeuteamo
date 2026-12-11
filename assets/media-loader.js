/* Dois Improváveis — reconstrói as mídias guardadas em base64 (assets/media-*.js)
   como Blob URLs e troca os caminhos nos dados dos capítulos, de forma
   transparente para o restante do código: fotos, vídeos e música funcionam
   exatamente como na versão com arquivos binários. */
(function(){
'use strict';
var M = window.__DI_MEDIA__ || {};
var TYPES = {jpg:'image/jpeg', jpeg:'image/jpeg', png:'image/png',
             webp:'image/webp', mp4:'video/mp4', mp3:'audio/mpeg'};
var urls = {}, kinds = {};
function toURL(path){
  if (urls[path]) return urls[path];
  var b64 = M[path];
  if (!b64) return path;
  var bin = atob(b64), bytes = new Uint8Array(bin.length);
  for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  var ext = path.split('.').pop().toLowerCase();
  var url = URL.createObjectURL(new Blob([bytes],
    {type: TYPES[ext] || 'application/octet-stream'}));
  urls[path] = url; kinds[url] = ext;
  delete M[path]; /* libera a string base64 da memória */
  return url;
}
window.__mediaURL = toURL;
var fin = [], seen = {};
function walk(v){
  if (Array.isArray(v)) { for (var i = 0; i < v.length; i++) v[i] = walk(v[i]); return v; }
  if (v && typeof v === 'object') { for (var k in v) v[k] = walk(v[k]); return v; }
  if (typeof v === 'string' && /^assets\/(img|video|audio)\//.test(v) && (M[v] || urls[v])) {
    var isImg = /^assets\/img\//.test(v), u = toURL(v);
    if (isImg && !seen[u]) { seen[u] = 1; fin.push(u); }
    return u;
  }
  return v;
}
if (window.STORY_CHAPTERS) walk(window.STORY_CHAPTERS);
window.__mediaImageURLs = function(){ return fin.slice(); };
window.__mediaKind = function(u){ return kinds[u]; };
})();
