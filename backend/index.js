import http from '@google-cloud/functions-framework';
import pg from 'pg';

const { Pool } = pg;

const pool = new Pool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 5432),
  database: process.env.DB_NAME || 'casablanca_encuestas',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD,
  ssl: { rejectUnauthorized: false }
});

http.http('guardarEncuestaSQL', async (req, res) => {
  res.set('Access-Control-Allow-Origin', '*');
  res.set('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.set('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(204).send('');
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método no permitido' });
  }

  const { nacionalidad, rangoEtario, genero, motivacion = '' } = req.body || {};
  if (!nacionalidad?.trim() || !rangoEtario?.trim() || !genero?.trim()) {
    return res.status(400).json({ error: 'Faltan campos obligatorios' });
  }

  try {
    const query = `
      INSERT INTO encuestas_visitantes (nacionalidad, id_rango, id_genero, motivacion)
      SELECT $1, r.id_rango, g.id_genero, $4
      FROM cat_rango_etario r
      CROSS JOIN cat_genero g
      WHERE r.descripcion = $2 AND g.descripcion = $3
      RETURNING id_encuesta, fecha_registro;
    `;
    const values = [
      nacionalidad.trim().slice(0, 80),
      rangoEtario.trim(),
      genero.trim(),
      String(motivacion).trim().slice(0, 120)
    ];

    const { rows } = await pool.query(query, values);
    if (rows.length === 0) {
      return res.status(400).json({ error: 'Catálogo inválido' });
    }

    return res.status(201).json({ ok: true, idEncuesta: rows[0].id_encuesta });
  } catch (err) {
    console.error('Error al insertar en PostgreSQL:', err);
    return res.status(500).json({ error: 'Error interno al guardar encuesta' });
  }
});