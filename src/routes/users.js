import { Router } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import pool from '../../db.js';

const router = Router();
const SALT_ROUNDS = 10;

//Registro 

router.post('/signup', async (req, res) => {
  try {
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
      return res.status(400).json({ error: 'Todos los campos son requeridos' });
    }

    const { rows } = await pool.query(
      `SELECT username, email FROM users WHERE username = $1 OR email = $2`,
      [username, email]
    );

    if (rows.length > 0) {
      const campo = rows[0].username === username ? 'Usuario' : 'Correo';
      return res.status(400).json({ error: `${campo} ya está registrado` });
    }

    const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

    const { rows: inserted } = await pool.query(
      `INSERT INTO users (username, email, password, created_at)
       VALUES ($1, $2, $3, NOW())
       RETURNING id, username`,
      [username, email, hashedPassword]
    );

    const user = inserted[0];
    const token = jwt.sign({ id: user.id, username: user.username }, process.env.JWT_SECRET, { expiresIn: '7d' });

    console.log(`[auth] Usuario registrado: id=${user.id}`);
    return res.status(201).json({ message: 'Usuario registrado exitosamente', token, userId: user.id, username: user.username });
  } catch (error) {
    console.error('[auth] Error en registro:', error.message);
    return res.status(500).json({ error: 'Error interno del servidor' });
  }
});

//Login

router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ error: 'Usuario y contraseña requeridos' });
    }

    const { rows } = await pool.query(
      `SELECT id, username, password FROM users WHERE username = $1`,
      [username]
    );

    if (rows.length === 0) {
      return res.status(401).json({ error: 'Usuario o contraseña incorrectos' });
    }

    const user = rows[0];
    const passwordMatch = await bcrypt.compare(password, user.password);

    if (!passwordMatch) {
      return res.status(401).json({ error: 'Usuario o contraseña incorrectos' });
    }

    const token = jwt.sign({ id: user.id, username: user.username }, process.env.JWT_SECRET, { expiresIn: '7d' });

    console.log(`[auth] Login exitoso: id=${user.id}`);
    return res.json({ message: 'Inicio de sesión exitoso', token, userId: user.id, username: user.username });
  } catch (error) {
    console.error('[auth] Error en login:', error.message);
    return res.status(500).json({ error: 'Error interno del servidor' });
  }
});

//Solicitar código de recuperación 

router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ error: 'Correo requerido' });
    }

    const { rows } = await pool.query(
      `SELECT id FROM users WHERE email = $1`,
      [email]
    );

    if (rows.length === 0) {
      return res.json({ message: 'Si el correo existe, recibirás un código de recuperación' });
    }

    const resetCode = Math.random().toString().substring(2, 8);
    const expiry = new Date(Date.now() + 30 * 60 * 1000); // 30 minutos

    await pool.query(
      `UPDATE users SET reset_code = $1, reset_code_expiry = $2 WHERE id = $3`,
      [resetCode, expiry, rows[0].id]
    );

    if (process.env.NODE_ENV !== 'production') {
      console.log(`[dev] Código de recuperación para ${email}: ${resetCode}`);
    }

    return res.json({ message: 'Si el correo existe, recibirás un código de recuperación' });
  } catch (error) {
    console.error('[auth] Error en recuperación:', error.message);
    return res.status(500).json({ error: 'Error interno del servidor' });
  }
});

//Verificar código

router.post('/verify-reset-code', async (req, res) => {
  try {
    const { email, resetCode } = req.body;

    if (!email || !resetCode) {
      return res.status(400).json({ error: 'Correo y código requeridos' });
    }

    const { rows } = await pool.query(
      `SELECT id, reset_code_expiry FROM users WHERE email = $1 AND reset_code = $2`,
      [email, resetCode]
    );

    if (rows.length === 0) {
      return res.status(401).json({ error: 'Código de recuperación inválido' });
    }

    if (new Date(rows[0].reset_code_expiry) < new Date()) {
      return res.status(401).json({ error: 'El código de recuperación ha expirado' });
    }

    console.log(`[auth] Código verificado: id=${rows[0].id}`);
    return res.json({ message: 'Código verificado exitosamente', userId: rows[0].id });
  } catch (error) {
    console.error('[auth] Error al verificar código:', error.message);
    return res.status(500).json({ error: 'Error interno del servidor' });
  }
});

//Restablecer contraseña

router.post('/reset-password', async (req, res) => {
  try {
    const { email, resetCode, newPassword } = req.body;

    if (!newPassword || newPassword.length < 6) {
      return res.status(400).json({ error: 'La contraseña debe tener al menos 6 caracteres' });
    }

    const { rows } = await pool.query(
      `SELECT id, reset_code_expiry FROM users WHERE email = $1 AND reset_code = $2`,
      [email, resetCode]
    );

    if (rows.length === 0) {
      return res.status(401).json({ error: 'Código de recuperación inválido' });
    }

    if (new Date(rows[0].reset_code_expiry) < new Date()) {
      return res.status(401).json({ error: 'El código de recuperación ha expirado' });
    }

    const hashedPassword = await bcrypt.hash(newPassword, SALT_ROUNDS);

    const { rows: updated } = await pool.query(
      `UPDATE users
       SET password = $1, reset_code = NULL, reset_code_expiry = NULL
       WHERE email = $2
       RETURNING id, username`,
      [hashedPassword, email]
    );

    console.log(`[auth] Contraseña restablecida: id=${updated[0].id}`);
    return res.json({ message: 'Contraseña actualizada exitosamente', userId: updated[0].id, username: updated[0].username });
  } catch (error) {
    console.error('[auth] Error al restablecer contraseña:', error.message);
    return res.status(500).json({ error: 'Error interno del servidor' });
  }
});

export default router;