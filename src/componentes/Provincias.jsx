import React from 'react';
import { GeoJSON } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';


const ProvinciasLayer = ({ data }) => { 
  const style = {
    color: '#333',
    weight: 2,
    fillOpacity: 0
  };

  return data ? <GeoJSON data={data} style={style} /> : null;
}; 

export default ProvinciasLayer;