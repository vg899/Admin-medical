import React, { useState, useEffect, useRef } from 'react';
import { MapContainer, TileLayer, FeatureGroup, Polygon, Marker, Popup } from 'react-leaflet';
// @ts-ignore
import { EditControl } from 'react-leaflet-draw';
import { collection, onSnapshot, addDoc, updateDoc, doc, deleteDoc, getDocs } from 'firebase/firestore';
import { db } from '../lib/firebase';
import 'leaflet/dist/leaflet.css';
import 'leaflet-draw/dist/leaflet.draw.css';
import L from 'leaflet';

// Fix for default marker icons in leaflet for Vite
// @ts-ignore
import icon from 'leaflet/dist/images/marker-icon.png';
// @ts-ignore
import iconShadow from 'leaflet/dist/images/marker-shadow.png';
// @ts-ignore
import iconRetina from 'leaflet/dist/images/marker-icon-2x.png';

let DefaultIcon = L.icon({
  iconUrl: icon,
  shadowUrl: iconShadow,
  iconRetinaUrl: iconRetina,
  iconSize: [25, 41],
  iconAnchor: [12, 41]
});

L.Marker.prototype.options.icon = DefaultIcon;

export default function MapComponent() {
  const [areas, setAreas] = useState<any[]>([]);
  const featureGroupRef = useRef<any>(null);

  useEffect(() => {
    const unsub = onSnapshot(collection(db, 'service_areas'), (snap) => {
      const fetchedAreas = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setAreas(fetchedAreas);
    });
    return () => unsub();
  }, []);

  const onCreated = async (e: any) => {
    const { layerType, layer } = e;
    if (layerType === 'polygon' || layerType === 'rectangle') {
      const latlngs = layer.getLatLngs()[0];
      const areaPoints = latlngs.map((l: any) => ({ lat: l.lat, lng: l.lng }));
      try {
        await addDoc(collection(db, 'service_areas'), { 
          points: areaPoints,
          type: layerType
        });
      } catch (err) {
        console.error("Error adding area", err);
      }
      // Remove layer added by EditControl since we render it via state -> Polygon components
      if (featureGroupRef.current) {
        featureGroupRef.current.removeLayer(layer);
      }
    }
  };
  
  const onDeleted = async (e: any) => {
    const layers = e.layers;
    layers.eachLayer(async (layer: any) => {
      if (layer.options.dbId) {
        try {
          await deleteDoc(doc(db, 'service_areas', layer.options.dbId));
        } catch (err) {
          console.error("Error deleting area", err);
        }
      }
    });
  };

  const onEdited = async (e: any) => {
    const layers = e.layers;
    layers.eachLayer(async (layer: any) => {
      if (layer.options && layer.options.dbId) {
        const latlngs = layer.getLatLngs()[0];
        const areaPoints = latlngs.map((l: any) => ({ lat: l.lat, lng: l.lng }));
        try {
          await updateDoc(doc(db, 'service_areas', layer.options.dbId), { points: areaPoints });
        } catch (err) {
          console.error("Error updating area", err);
        }
      }
    });
  };

  return (
    <div className="w-full h-full rounded-xl overflow-hidden border border-slate-300">
      <MapContainer 
        center={[19.0760, 72.8777]} // Mumbai roughly
        zoom={11} 
        style={{ height: '100%', width: '100%' }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <FeatureGroup ref={featureGroupRef}>
          <EditControl
            position="topright"
            onCreated={onCreated}
            onDeleted={onDeleted}
            onEdited={onEdited}
            draw={{
              rectangle: true,
              circle: false,
              circlemarker: false,
              marker: false,
              polyline: false,
              polygon: true,
            }}
            edit={{
              edit: true,
              remove: true
            }}
          />
          {areas.map((area, index) => (
            area.points && <Polygon key={area.id || index} positions={area.points.map((p: any) => [p.lat, p.lng])} pathOptions={{ dbId: area.id } as any} />
          ))}
        </FeatureGroup>
      </MapContainer>
    </div>
  );
}
