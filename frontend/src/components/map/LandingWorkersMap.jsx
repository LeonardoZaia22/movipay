'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import api from '@/services/api';
import 'leaflet/dist/leaflet.css';

const DEFAULT_CENTER = [-23.706, -46.369];
const RADIUS_KM = 30;

function distanceKm([lat1, lon1], [lat2, lon2]) {
  const radians = value => value * Math.PI / 180;
  const dLat = radians(lat2 - lat1);
  const dLon = radians(lon2 - lon1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(radians(lat1)) * Math.cos(radians(lat2)) * Math.sin(dLon / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export default function LandingWorkersMap() {
  const elementRef = useRef(null);
  const mapRef = useRef(null);
  const layerRef = useRef(null);
  const leafletRef = useRef(null);
  const [center, setCenter] = useState(DEFAULT_CENTER);
  const [located, setLocated] = useState(false);
  const [status, setStatus] = useState('Carregando profissionais cadastrados...');
  const [workers, setWorkers] = useState([]);
  const [selected, setSelected] = useState(null);
  const [mapReady, setMapReady] = useState(false);

  useEffect(() => {
    let active = true;
    api.get('/workers').then(response => {
      if (active) setWorkers((response.data?.workers || []).filter(worker => Number.isFinite(Number(worker.lat)) && Number.isFinite(Number(worker.lng)) && worker.lat != null && worker.lng != null));
    }).catch(() => { if (active) setStatus('Não foi possível carregar os profissionais agora.'); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    let active = true;
    import('leaflet').then(module => {
      if (!active || !elementRef.current) return;
      const L = module.default || module;
      leafletRef.current = L;
      const map = L.map(elementRef.current, { zoomControl: false, scrollWheelZoom: false }).setView(DEFAULT_CENTER, 12);
      mapRef.current = map;
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '&copy; OpenStreetMap contributors',
      }).addTo(map);
      L.control.zoom({ position: 'bottomright' }).addTo(map);
      layerRef.current = L.layerGroup().addTo(map);
      setMapReady(true);
      setTimeout(() => { if (active) map.invalidateSize(); }, 100);
    }).catch(() => setStatus('O mapa está indisponível no momento.'));
    return () => { active = false; mapRef.current?.remove(); mapRef.current = null; };
  }, []);

  const nearby = workers.map(worker => ({ ...worker, distance: distanceKm(center, [Number(worker.lat), Number(worker.lng)]) }))
    .filter(worker => worker.distance <= RADIUS_KM).sort((a, b) => a.distance - b.distance);

  useEffect(() => {
    const L = leafletRef.current;
    const map = mapRef.current;
    const layer = layerRef.current;
    if (!L || !map || !layer) return;
    layer.clearLayers();
    L.circle(center, { radius: RADIUS_KM * 1000, color: '#66a046', fillColor: '#9cce78', fillOpacity: 0.07, weight: 1, interactive: false }).addTo(layer);
    L.circleMarker(center, { radius: 8, color: '#fff', weight: 3, fillColor: '#ef6b32', fillOpacity: 1 }).addTo(layer).bindTooltip(located ? 'Sua localização aproximada' : 'Região inicial: Ribeirão Pires');
    nearby.forEach(worker => {
      L.circleMarker([Number(worker.lat), Number(worker.lng)], { radius: 11, color: '#fff', weight: 3, fillColor: worker.is_available ? '#315b39' : '#77817a', fillOpacity: 1 })
        .addTo(layer).bindTooltip(worker.name || 'Profissional').on('click', () => setSelected(worker));
    });
    map.setView(center, located ? 11 : 12, { animate: true });
    setStatus(nearby.length ? `${nearby.length} profissional${nearby.length === 1 ? '' : 'is'} em até ${RADIUS_KM} km` : `Nenhum profissional cadastrado em até ${RADIUS_KM} km`);
  }, [workers, center, located, mapReady]);

  function locate() {
    if (!navigator.geolocation) { setStatus('Seu navegador não oferece geolocalização.'); return; }
    setStatus('Localizando você...');
    navigator.geolocation.getCurrentPosition(position => {
      setCenter([position.coords.latitude, position.coords.longitude]);
      setLocated(true);
      setSelected(null);
    }, () => setStatus('Localização não autorizada. Mostrando Ribeirão Pires.'), { enableHighAccuracy: false, timeout: 10000, maximumAge: 60000 });
  }

  return <div className="landing-map-stage">
    <div className="landing-map-halo" aria-hidden="true" />
    <div className="landing-map-shell">
      <div ref={elementRef} className="landing-map-canvas" role="application" aria-label="Mapa de profissionais cadastrados" />
      <div className="landing-radar-grid" aria-hidden="true" />
      <div className="landing-radar-sweep" aria-hidden="true" />
      <div className="landing-radar-dot" aria-hidden="true" />
    </div>
    <div className="landing-map-meta top">● RADAR DA VIZINHANÇA · MAPA REAL</div>
    <div className="landing-map-meta bottom"><span>{status}</span><button type="button" onClick={locate}>ME LOCALIZAR ↗</button></div>
    {selected && <div className="landing-map-selection"><strong>{selected.name}</strong><small>{selected.category || 'Profissional'} · {selected.distance.toFixed(1)} km</small><Link href="/register">Conhecer profissional ↗</Link></div>}
  </div>;
}
