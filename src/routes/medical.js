import { Router } from 'express';
import pool from '../../db.js';
import auth from '../middleware/auth.js';
import { medicalSchema } from '../validators/medical.js';

const router = Router();

//Todas las rutas médicas requieren autenticación
router.use(auth);

//Guardar registro médico
router.post('/', async (req, res) => {
  try {
    const parsed = medicalSchema.safeParse(req.body);

    if (!parsed.success) {
      return res.status(400).json({ error: 'Datos médicos inválidos', detalles: parsed.error.flatten().fieldErrors });
    }

    const {
      userId, glucose, oxygenBlood, bloodPressureSystolic, bloodPressureDiastolic,
      temperature, age, height, weight, respiratoryRate, bloodType, heartRate,
    } = parsed.data;

    if (req.user.id !== userId) {
      return res.status(403).json({ error: 'No autorizado para guardar datos de otro usuario' });
    }

    const { rows } = await pool.query(
      `INSERT INTO medical_records
         (user_id, glucose, oxygen_blood, blood_pressure_systolic, blood_pressure_diastolic,
          temperature, age, height, weight, respiratory_rate, blood_type, heart_rate, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, NOW())
       RETURNING id`,
      [userId, glucose, oxygenBlood, bloodPressureSystolic, bloodPressureDiastolic,
       temperature, age, height, weight, respiratoryRate, bloodType, heartRate]
    );

    console.log(`[medical] Registro guardado: id=${rows[0].id}, userId=${userId}`);
    return res.status(201).json({ message: 'Registro médico guardado', id: rows[0].id });
  } catch (error) {
    console.error('[medical] Error al guardar registro:', error.message);
    return res.status(500).json({ error: 'Error interno del servidor' });
  }
});

//Obtener último registro médico

router.get('/latest', async (req, res) => {
  try {
    const { userId } = req.query;

    if (!userId) {
      return res.status(400).json({ error: 'userId es requerido' });
    }

    // Solo puedes consultar tus propios registros
    if (req.user.id !== Number(userId)) {
      return res.status(403).json({ error: 'No autorizado para consultar datos de otro usuario' });
    }

    const { rows } = await pool.query(
      `SELECT * FROM medical_records
       WHERE user_id = $1
       ORDER BY created_at DESC
       LIMIT 1`,
      [userId]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: 'No se encontraron registros médicos' });
    }

    return res.json(rows[0]);
  } catch (error) {
    console.error('[medical] Error al obtener registro:', error.message);
    return res.status(500).json({ error: 'Error interno del servidor' });
  }
});

export default router;