import { useEffect, useState } from 'react';
import { Circle, CircleMarker, GeoJSON, Marker, TileLayer, Tooltip, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import type { FeatureCollection, Geometry } from 'geojson';

export type MapStyle = 'street' | 'satellite' | 'hybrid';
export type CurrentLocation = { lat: number; lng: number; accuracy: number };
type Province = { name: string; code: string; lat: number; lng: number };
const labelIcon = L.divIcon({ className: 'province-label-anchor', html: '', iconSize: [0, 0] });
const eoxAttribution = '<a href="https://cloudless.eox.at">EOxCloudless</a> by EOX IT Services GmbH (contains modified Copernicus Sentinel data 2023)';

export function MapLayers({ style, historic, location, onError, mapTilerKey }: { style: MapStyle; historic: boolean; location: CurrentLocation | null; onError: (message: string) => void; mapTilerKey: string }) {
  const [data, setData] = useState<FeatureCollection<Geometry, Province> | null>(null);
  const [zoom, setZoom] = useState(5);
  const map = useMapEvents({ zoomend: () => setZoom(map.getZoom()) });
  useEffect(() => {
    if (!historic || data) return;
    const controller = new AbortController();
    fetch(`${import.meta.env.BASE_URL}map-data/vn-63-natural-earth-5.1.1.geojson`, { signal: controller.signal })
      .then(response => { if (!response.ok) throw new Error('Không tải được dữ liệu'); return response.json(); })
      .then(setData)
      .catch(error => { if (error.name !== 'AbortError') onError('Không tải được lớp địa giới 63 tỉnh. Hãy tải lại trang.'); });
    return () => controller.abort();
  }, [historic, data, onError]);
  return <>
    {style === 'street' ? <TileLayer key="street" attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" /> : mapTilerKey ? <TileLayer key={'maptiler-' + mapTilerKey} attribution='&copy; <a href="https://www.maptiler.com/copyright/">MapTiler</a> &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' url={'https://api.maptiler.com/tiles/satellite-v2/{z}/{x}/{y}.jpg?key=' + encodeURIComponent(mapTilerKey)} maxNativeZoom={19} maxZoom={19} eventHandlers={{ tileerror: () => onError('Không tải được ảnh MapTiler. Kiểm tra kết nối, khóa API hoặc hạn mức miễn phí.') }} /> : <TileLayer key="satellite" attribution={eoxAttribution} url="https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless-2023_3857/default/g/{z}/{y}/{x}.jpg" maxNativeZoom={14} maxZoom={19} />}
    {style === 'hybrid' && <TileLayer key="labels" attribution='Labels: data &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors and others, rendering &copy; EOX' url="https://tiles.maps.eox.at/wmts/1.0.0/overlay_bright_3857/default/g/{z}/{y}/{x}.png" maxNativeZoom={18} maxZoom={19} />}
    {historic && data && <><GeoJSON data={data} interactive={false} style={{ color: '#ffca36', weight: 2.3, opacity: 0.95, fillOpacity: 0, dashArray: '6 3' }} />{zoom >= 6 && zoom <= 10 && data.features.map(feature => <Marker key={feature.properties.code} position={[feature.properties.lat, feature.properties.lng]} icon={labelIcon} interactive={false}><Tooltip permanent direction="center" className="province-map-label">{feature.properties.name}</Tooltip></Marker>)}</>}
    {location && <><Circle center={[location.lat, location.lng]} radius={location.accuracy} pathOptions={{ color: '#1675ed', fillColor: '#1675ed', fillOpacity: 0.12, weight: 1 }} interactive={false}/><CircleMarker center={[location.lat, location.lng]} radius={7} pathOptions={{ color: '#fff', fillColor: '#1675ed', fillOpacity: 1, weight: 3 }}><Tooltip>Vị trí ước tính (±{Math.round(location.accuracy)} m)</Tooltip></CircleMarker></>}
  </>;
}
