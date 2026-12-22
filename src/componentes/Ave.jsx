import React from 'react';
import { GeoJSON } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';


const AltaVelocidadLayer = ({ data }) => {

  const aveLines = [
    'Línea de Alta Velocidad Española'
  ];

  const filteredFeatures = data.features.filter(
    feature => aveLines.includes(feature.properties.linea)
  );

  const style = () => ({
    color: '#00008B',
    weight: 7
  });

  return (
    <GeoJSON
      data={{ ...data, features: filteredFeatures }}
      style={style}
    />
  );
};

export default AltaVelocidadLayer;
