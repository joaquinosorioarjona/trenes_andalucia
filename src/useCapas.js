import { useEffect, useState } from 'react';

const pedir = async (capa) => {
  const r = await fetch(`/api/${capa}`);
  if (!r.ok) throw new Error(`${capa}: ${r.status}`);
  return r.json();
};

// Carga las tres capas a la vez para conservar el orden de dibujo del mapa
export default function useCapas() {
  const [capas, setCapas] = useState(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    Promise.all(['lineas', 'estaciones', 'provincias'].map(pedir))
      .then(([lineas, estaciones, provincias]) => setCapas({ lineas, estaciones, provincias }))
      .catch((e) => { console.error(e); setError(true); });
  }, []);

  return { capas, error };
}
