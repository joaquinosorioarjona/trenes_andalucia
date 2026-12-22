import React, { useState } from 'react';
import { MapContainer, TileLayer } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';

import useCapas from '../useCapas';
import ControlTitulo from './Titulo';
import Norte from './Norte';
import Leyenda from './Leyenda';
import ControlEscala from './Escala';
import ControlCapas from './ControlCapas';
import Filtro from './Filtro';

import Popups from './Popups';

import EstacionesLayer from './Estaciones';
import AltaVelocidadLayer from './Ave';
import MediaDistanciaLayer from './Mediadistancia';
import CercaniasLayer from './Cercanias';
import ProvinciasLayer from './Provincias';

const Mapa = () => {
  const [selectedLine, setSelectedLine] = useState('Todos');
  const { capas, error } = useCapas();

  if (error) return <p>No se han podido cargar los datos del mapa.</p>;
  if (!capas) return <p>Cargando mapa…</p>;

  return (
    <MapContainer
      center={[37.15, -4.65]}
      zoom={8}
      style={{ height: '910px', width: '100%' }}
    >
      <ControlTitulo
        title="La red ferroviaria de Andalucía en la actualidad"
        subtitle="El desmantelamiento de la red de Media Distancia y la simplificación por el AVE"
		autor="Autor: Joaquín Osorio Arjona (Departamento de Geografía UNED)"
      />

       <ControlCapas>
        <ControlCapas.BaseLayer checked name="ArcGIS fondo claro">
          <TileLayer
            url="https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}"
            attribution='&copy; <a href="https://www.esri.com/">Esri</a>, USGS, NOAA'
          />
        </ControlCapas.BaseLayer>

        <ControlCapas.BaseLayer name="ArcGIS fondo oscuro">
          <TileLayer
            url="https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}"
            attribution='&copy; <a href="https://www.esri.com/">Esri</a>, USGS, NOAA'
          />
        </ControlCapas.BaseLayer>

        <ControlCapas.BaseLayer name="OpenStreetMap">
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          />
        </ControlCapas.BaseLayer>

        <ControlCapas.Overlay name="AVE">
          <AltaVelocidadLayer data={capas.lineas} />
        </ControlCapas.Overlay>

        <ControlCapas.Overlay checked name="Media Distancia">
          <MediaDistanciaLayer data={capas.lineas} />
        </ControlCapas.Overlay>

        <ControlCapas.Overlay name="Cercanías">
          <CercaniasLayer data={capas.lineas} />
        </ControlCapas.Overlay>

        <ControlCapas.Overlay name="Provincias">
          <ProvinciasLayer data={capas.provincias} />
        </ControlCapas.Overlay>

        <ControlCapas.Overlay checked name="Estaciones">
          <EstacionesLayer data={capas.estaciones} selectedLine={selectedLine} />
        </ControlCapas.Overlay>

      </ControlCapas>

      <Popups />

      <ControlEscala />

      <Leyenda />

      <Norte />

      <Filtro selectedLine={selectedLine} onChange={setSelectedLine} />
	  
    </MapContainer>
  );
};

export default Mapa;


