
// GET /api/lineas | /api/estaciones | /api/provincias
// Solo lectura

const { Pool } = require('pg');

const TABLAS = {
  lineas: 'lineas',
  estaciones: 'estaciones',
  provincias: 'provincias',
};

let pool;

module.exports = async (req, res) => {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Método no permitido' });
  }

  const { capa } = req.query;

  if (!Object.prototype.hasOwnProperty.call(TABLAS, capa)) {
    return res.status(404).json({ error: 'Capa desconocida' });
  }

  const tabla = TABLAS[capa];

  try {
    pool = pool || new Pool({
      connectionString: process.env.DATABASE_URL,
      max: 3,
    });

    // Detectar la columna geométrica
    const meta = await pool.query(
      `SELECT
         f_table_schema AS esquema,
         f_geometry_column AS columna,
         srid
       FROM geometry_columns
       WHERE f_table_name = $1
       ORDER BY (f_table_schema = 'public') DESC
       LIMIT 1`,
      [tabla]
    );

    if (!meta.rowCount) {
      const todas = await pool.query(
        `SELECT f_table_schema || '.' || f_table_name AS t
         FROM geometry_columns
         ORDER BY 1`
      );

      throw new Error(
        `No hay ninguna tabla espacial llamada "${tabla}". ` +
        `Tablas disponibles: ${
          todas.rows.map((r) => r.t).join(', ') || 'ninguna'
        }`
      );
    }

    const { esquema, columna, srid } = meta.rows[0];

    const q = (s) => `"${s.replace(/"/g, '""')}"`;

    // Leaflet necesita geometrías en WGS84 (EPSG:4326)
    const geom =
      srid && srid !== 4326
        ? `ST_Transform(t.${q(columna)}, 4326)`
        : `t.${q(columna)}`;

    // Construir GeoJSON
    const { rows } = await pool.query(
      `SELECT json_build_object(
        'type', 'FeatureCollection',
        'features',
        COALESCE(
          json_agg(
            json_build_object(
              'type', 'Feature',
              'geometry', ST_AsGeoJSON(${geom}, 6)::json,
              'properties',
              (
                CASE
                  WHEN jsonb_typeof(to_jsonb(t)) = 'object'
                  THEN to_jsonb(t) - $1::text
                  ELSE '{}'::jsonb
                END
              )
            )
          ),
          '[]'::json
        )
      ) AS geojson
      FROM ${q(esquema)}.${q(tabla)} AS t`,
      [columna]
    );

    // Caché de Vercel
    res.setHeader(
      'Cache-Control',
      's-maxage=300, stale-while-revalidate=86400'
    );

    return res.status(200).json(rows[0].geojson);

  } catch (error) {
    console.error(error);

    const detalle =
      process.env.VERCEL_ENV === 'production'
        ? undefined
        : error.message;

    return res.status(500).json({
      error: 'No se pudo leer la capa',
      detalle,
    });
  }
};
