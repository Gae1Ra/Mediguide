import { useState } from 'react';
import '../App.css';
import logo from '../assets/logoMedguide_transparent.png';
import ResetPassword from './resetpassword';
import API_URL from '../utils/api';

function UserInfo({ onAuthSuccess }) {
  const [isLogin, setIsLogin] = useState(true);
  const [showReset, setShowReset] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [formData, setFormData] = useState({
    username: '', email: '', password: '', confirmPassword: ''
  });
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const toggleMode = () => {
    setIsLogin(!isLogin);
    setFormData({ username: '', email: '', password: '', confirmPassword: '' });
    setMessage('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      if (isLogin) {
        const response = await fetch(`${API_URL}/api/users/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username: formData.username, password: formData.password })
        });

        const text = await response.text();
        if (!text) { setMessage('Error: Servidor no respondió'); return; }
        const data = JSON.parse(text);

        if (response.ok) {
          setMessage('¡Bienvenido de vuelta!');
          setTimeout(() => onAuthSuccess(data), 1000);
        } else {
          setMessage(`Error: ${data.error}`);
        }

      } else {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(formData.email)) {
          setMessage('Por favor ingresa un correo electrónico válido');
          return;
        }
        if (formData.password !== formData.confirmPassword) {
          setMessage('Las contraseñas no coinciden');
          return;
        }

        const response = await fetch(`${API_URL}/api/users/signup`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            username: formData.username,
            email: formData.email,
            password: formData.password
          })
        });

        const text = await response.text();
        if (!text) { setMessage('Error: Servidor no respondió'); return; }
        const data = JSON.parse(text);

        if (response.ok) {
          setMessage('¡Cuenta creada exitosamente! Iniciando sesión...');
          setTimeout(() => onAuthSuccess(data), 1000);
        } else {
          setMessage(`Error: ${data.error}`);
        }
      }
    } catch (error) {
      setMessage(`Error de conexión: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const isError = message.includes('Error') || message.includes('no coinciden') || message.includes('válido');

  return (
    <>
      {showReset ? (
        <ResetPassword onBack={() => setShowReset(false)} />
      ) : (
        <div className="auth-container">
          <div className="auth-card">
            <img src={logo} alt='Mediguide Logo' className="auth-logo" />
            <p className="auth-tagline">Donde la salud del usuario es nuestra prioridad</p>

            <div className="auth-toggle">
              <button
                type='button' onClick={() => !loading && toggleMode()}
                className="auth-toggle-btn" disabled={loading}
                style={{ backgroundColor: isLogin ? '#0066cc' : 'transparent', color: isLogin ? 'white' : '#333' }}
              >
                Iniciar Sesión
              </button>
              <button
                type='button' onClick={() => !loading && toggleMode()}
                className="auth-toggle-btn" disabled={loading}
                style={{ backgroundColor: !isLogin ? '#0066cc' : 'transparent', color: !isLogin ? 'white' : '#333' }}
              >
                Registrarse
              </button>
            </div>

            {message && (
              <p className="auth-message" style={{
                color: isError ? '#d32f2f' : '#4CAF50',
                backgroundColor: isError ? '#ffebee' : '#e8f5e9'
              }}>
                {message}
              </p>
            )}

            <form onSubmit={handleSubmit}>
              <div className="auth-form-group">
                <label htmlFor='UserName' className="auth-label">Nombre de Usuario</label>
                <input type='text' name='username' id='UserName' value={formData.username}
                  onChange={handleChange} required className="auth-input"
                  placeholder='Ingresa tu nombre de usuario' />
              </div>

              {!isLogin && (
                <div className="auth-form-group">
                  <label htmlFor='Email' className="auth-label">Correo Electrónico</label>
                  <input type='email' name='email' id='Email' value={formData.email}
                    onChange={handleChange} required={!isLogin} className="auth-input"
                    placeholder='Ingresa tu correo electrónico' />
                </div>
              )}

              <div className="auth-form-group">
                <label htmlFor='Password' className="auth-label">Contraseña</label>
                <div className="password-wrapper">
                  <input type={showPassword ? 'text' : 'password'} name='password' id='Password'
                    value={formData.password} onChange={handleChange} required
                    className="auth-input" placeholder='Ingresa tu contraseña' />
                  <button type='button' onClick={() => setShowPassword(!showPassword)}
                    className="show-btn">
                    {showPassword ? 'Ocultar' : 'Mostrar'}
                  </button>
                </div>
              </div>

              {!isLogin && (
                <div className="auth-form-group">
                  <label htmlFor='ConfirmPassword' className="auth-label">Confirmar Contraseña</label>
                  <div className="password-wrapper">
                    <input type={showConfirmPassword ? 'text' : 'password'} name='confirmPassword'
                      id='ConfirmPassword' value={formData.confirmPassword} onChange={handleChange}
                      required={!isLogin} className="auth-input" placeholder='Confirma tu contraseña' />
                    <button type='button' onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="show-btn">
                      {showConfirmPassword ? 'Ocultar' : 'Mostrar'}
                    </button>
                  </div>
                </div>
              )}

              <button type='submit' disabled={loading} className="auth-submit-btn"
                style={{ backgroundColor: loading ? '#ccc' : '#0066cc' }}>
                {loading ? 'Cargando...' : (isLogin ? 'Iniciar Sesión' : 'Registrarse')}
              </button>
            </form>

            {isLogin && (
              <div className="auth-forgot-password">
                <button type='button' onClick={() => setShowReset(true)} className="auth-forgot-link">
                  ¿Olvidaste tu contraseña?
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}

export default UserInfo;