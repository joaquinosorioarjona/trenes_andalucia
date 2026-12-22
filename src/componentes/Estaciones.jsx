import React from 'react';
import { GeoJSON } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';


import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

delete L.Icon.Default.prototype._getIconUrl;

L.Icon.Default.mergeOptions({
  iconUrl: markerIcon,
  iconRetinaUrl: markerIcon2x,
  shadowUrl: markerShadow,
});

const LINEA_ELIMINADA =
  'Línea de Alta velocidad en vía internacional y ancha';

const pointToLayer = (feature, latlng) => {
  return L.circleMarker(latlng, {
    radius: 4,
    fillColor: '#8B0000',
    color: '#000000',
    weight: 2,
    opacity: 1,
    fillOpacity: 1
  });
};

const popup = (feature, layer) => {
  if (
    feature.properties &&
    feature.properties.nombre &&
    feature.properties.municipio &&
    feature.properties.linea
  ) {
    const popupContent = `
      <b>${feature.properties.nombre}</b><br>
      Municipio: ${feature.properties.municipio}<br>
      Línea: ${feature.properties.linea}
    `;

    layer.bindPopup(popupContent);
  }
};

const EstacionesLayer = ({ data, selectedLine }) => {

  const filteredData = data.features.filter(feature => {

    // Excluir todas las estaciones de ALVIA
    if (feature.properties.linea === LINEA_ELIMINADA) {
      return false;
    }

    // Mostrar todas las demás estaciones
    if (selectedLine === 'Todos') {
      return true;
    }

    // Aplicar el filtro seleccionado
    return feature.properties.linea === selectedLine;
  });

  return (
    <GeoJSON
      key={selectedLine}
      data={{
        type: 'FeatureCollection',
        features: filteredData
      }}
      pointToLayer={pointToLayer}
      onEachFeature={popup}
    />
  );
};

export default EstacionesLayer;
