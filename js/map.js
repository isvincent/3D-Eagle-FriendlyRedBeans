// MapLibre GL JS：老鷹紅豆相關地點（底圖為國土測繪中心 WMTS，需要網路）
import { PLACES } from './content.js';
let map = null;
const css = h => new Promise((ok, no) => { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = h; l.onload = ok; l.onerror = no; document.head.append(l); });
const js = s => new Promise((ok, no) => { const e = document.createElement('script'); e.src = s; e.onload = ok; e.onerror = no; document.head.append(e); });

export async function openMap(el, list, note) {
  if (map) { map.resize(); return map; }
  if (!window.maplibregl) await Promise.all([css('vendor/maplibre/maplibre-gl.css'), js('vendor/maplibre/maplibre-gl.js')]);
  const ml = window.maplibregl, wm = l => [`https://wmts.nlsc.gov.tw/wmts/${l}/default/GoogleMapsCompatible/{z}/{y}/{x}`];
  map = new ml.Map({ container: el, center: [120.52, 22.54], zoom: 10.6, pitch: 48, bearing: -14, maxZoom: 17, attributionControl: false,
    style: { version: 8, sources: { emap: { type: 'raster', tiles: wm('EMAP'), tileSize: 256, maxzoom: 19, attribution: '內政部國土測繪中心' }, photo: { type: 'raster', tiles: wm('PHOTO2'), tileSize: 256, maxzoom: 19, attribution: '內政部國土測繪中心' } },
      layers: [{ id: 'bg', type: 'background', paint: { 'background-color': '#dbe6e2' } }, { id: 'emap', type: 'raster', source: 'emap' }, { id: 'photo', type: 'raster', source: 'photo', layout: { visibility: 'none' } }] } });
  map.addControl(new ml.AttributionControl({ compact: true })); map.addControl(new ml.NavigationControl({ visualizePitch: true }), 'top-right');
  let bad = 0; map.on('error', () => { if (++bad === 3) note.textContent = '底圖沒有載入，可能是離線或網路受限。下方清單仍可閱讀。'; });
  PLACES.forEach((p, i) => {
    const d = document.createElement('button'); d.className = 'pin ' + p.k; d.type = 'button'; d.innerHTML = `<span>${p.n}</span>`; d.setAttribute('aria-label', p.n);
    const pop = new ml.Popup({ offset: 22, closeButton: false, maxWidth: '240px' }).setHTML(`<strong>${p.n}</strong><p>${p.t}</p>`); new ml.Marker({ element: d, anchor: 'bottom' }).setLngLat(p.c).setPopup(pop).addTo(map);
    const li = document.createElement('li'), b = document.createElement('button'); b.type = 'button'; b.innerHTML = `<strong>${p.n}</strong><span>${p.t}</span>`; b.onclick = () => { map.flyTo({ center: p.c, zoom: 12.6, pitch: 55, duration: matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 1800 }); if (!pop.isOpen()) pop.setLngLat(p.c).addTo(map); }; li.append(b); list.append(li);
  });
  return map;
}
export const setBase = n => map && ['emap', 'photo'].forEach(l => map.setLayoutProperty(l, 'visibility', l === n ? 'visible' : 'none'));
export const wholeTaiwan = () => map && map.flyTo({ center: [121, 23.7], zoom: 6.9, pitch: 0, bearing: 0 });
export const pingtung = () => map && map.flyTo({ center: [120.52, 22.54], zoom: 10.6, pitch: 48, bearing: -14 });
