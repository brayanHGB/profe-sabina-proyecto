import React, { useState, useEffect } from 'react';
import { MdEmail, MdLock, MdLockOpen, MdPerson, MdLogin } from 'react-icons/md';
import { FcGoogle } from 'react-icons/fc';
import { useNavigate } from 'react-router-dom';
import '../styles/form.css';
import { 
  loginWithEmail, 
  registerWithEmail, 
  loginWithGoogle, 
  logout,
  onAuthStateChange,
  getCurrentUser 
} from '../firebase/auth';

const AuthForm = () => {
  const navigate = useNavigate();
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState(null);
  const [formData, setFormData] = useState({
    nombre: '',
    correo: '',
    password: ''
  });

  // Verificar estado de autenticación al cargar
  useEffect(() => {
    const unsubscribe = onAuthStateChange((currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        console.log('Usuario autenticado:', currentUser.email);
        // Si ya está autenticado, redireccionar al home
        console.log('Usuario ya autenticado, redirigiendo al home...');
        navigate('/');
      }
    });

    return () => unsubscribe();
  }, [navigate]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (isLogin) {
        // Iniciar sesión
        const result = await loginWithEmail(formData.correo, formData.password);
        if (result.success) {
          alert(`¡Bienvenido! ${result.message}`);
          setFormData({ nombre: '', correo: '', password: '' });
          // Redireccionar después del login exitoso
          setTimeout(() => navigate('/'), 1000);
        } else {
          alert(`Error: ${result.message}`);
        }
      } else {
        // Registrar nuevo usuario
        if (!formData.nombre) {
          alert('Por favor ingresa tu nombre completo');
          setLoading(false);
          return;
        }
        
        const result = await registerWithEmail(formData.correo, formData.password, formData.nombre);
        if (result.success) {
          alert(`¡Registro exitoso! ${result.message}`);
          setFormData({ nombre: '', correo: '', password: '' });
          setIsLogin(true); // Cambiar a vista de login
          // Redireccionar después del registro exitoso
          setTimeout(() => navigate('/'), 1500);
        } else {
          alert(`Error: ${result.message}`);
        }
      }
    } catch (error) {
      alert('Error inesperado. Intenta nuevamente.');
      console.error('Error en autenticación:', error);
    }

    setLoading(false);
  };

  const handleGoogleLogin = async () => {
    setLoading(true);
    try {
      const result = await loginWithGoogle();
      if (result.success) {
        alert(`¡Bienvenido! ${result.message}`);
        // Redireccionar después del login con Google
        setTimeout(() => navigate('/'), 1000);
      } else {
        alert(`Error: ${result.message}`);
      }
    } catch (error) {
      alert('Error al iniciar sesión con Google');
      console.error('Error Google login:', error);
    }
    setLoading(false);
  };

  const handleLogout = async () => {
    setLoading(true);
    try {
      const result = await logout();
      if (result.success) {
        alert(result.message);
        setFormData({ nombre: '', correo: '', password: '' });
        setIsLogin(true);
      } else {
        alert('Error al cerrar sesión');
      }
    } catch (error) {
      alert('Error al cerrar sesión');
      console.error('Error logout:', error);
    }
    setLoading(false);
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  const switchToLogin = () => {
    setIsLogin(true);
    setFormData({ nombre: '', correo: '', password: '' });
    setShowPassword(false);
  };

  const switchToRegister = () => {
    setIsLogin(false);
    setFormData({ nombre: '', correo: '', password: '' });
    setShowPassword(false);
  };

  // Si el usuario está autenticado, mostrar panel de usuario
  if (user) {
    return (
      <div className="auth-container">
        <div className="auth-card">
          <h2 className="auth-title">Usuario Autenticado</h2>
          <div className="user-info">
            <div className="user-avatar">
              {user.photoURL ? (
                <img src={user.photoURL} alt="Avatar" className="avatar-img" />
              ) : (
                <MdPerson className="avatar-icon" />
              )}
            </div>
            <div className="user-details">
              <p className="user-name">{user.displayName || 'Usuario'}</p>
              <p className="user-email">{user.email}</p>
              <p className="user-id">ID: {user.uid}</p>
            </div>
          </div>
          
          <div className="user-actions">
            <button 
              onClick={handleLogout} 
              className="auth-button logout-btn"
              disabled={loading}
            >
              {loading ? 'Cerrando sesión...' : 'Cerrar Sesión'}
            </button>
            <p className="navigation-hint">
              Ahora puedes navegar a <strong>Actividades</strong> para registrar tus datos.
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Formulario de login/registro
  return (
    <div className="auth-container">
      <div className="auth-card">
        {/* Tabs superiores */}
        <div className="auth-tabs">
          <button
            className={`auth-tab ${isLogin ? 'active' : ''}`}
            onClick={switchToLogin}
          >
            <MdLogin className="tab-icon" /> Iniciar Sesión
          </button>
          <button
            className={`auth-tab ${!isLogin ? 'active' : ''}`}
            onClick={switchToRegister}
          >
            <MdPerson className="tab-icon" /> Registrarse
          </button>
        </div>

        {/* Título */}
        <h2 className="auth-title">
          {isLogin ? 'Iniciar Sesión' : 'Crear Cuenta'}
        </h2>

        {/* Formulario */}
        <form className="auth-form" onSubmit={handleSubmit}>
          {/* Campo Nombre - solo en registro */}
          {!isLogin && (
            <div className="form-group">
              <label className="form-label">NOMBRE COMPLETO</label>
              <div className="input-wrapper">
                <MdPerson className="input-icon" />
                <input
                  type="text"
                  name="nombre"
                  value={formData.nombre}
                  onChange={handleInputChange}
                  placeholder="Ingresa tu nombre completo"
                  className="form-input"
                  required={!isLogin}
                  disabled={loading}
                />
              </div>
            </div>
          )}

          {/* Campo Email */}
          <div className="form-group">
            <label className="form-label">CORREO ELECTRÓNICO</label>
            <div className="input-wrapper">
              <MdEmail className="input-icon" />
              <input
                type="email"
                name="correo"
                value={formData.correo}
                onChange={handleInputChange}
                placeholder="ejemplo@correo.com"
                className="form-input"
                required
                disabled={loading}
              />
            </div>
          </div>

          {/* Campo Contraseña */}
          <div className="form-group">
            <label className="form-label">CONTRASEÑA</label>
            <div className="input-wrapper">
              {showPassword ? (
                <MdLockOpen 
                  className="input-icon clickable" 
                  onClick={togglePasswordVisibility} 
                />
              ) : (
                <MdLock 
                  className="input-icon clickable" 
                  onClick={togglePasswordVisibility} 
                />
              )}
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                value={formData.password}
                onChange={handleInputChange}
                placeholder="Mínimo 6 caracteres"
                className="form-input"
                required
                disabled={loading}
                minLength="6"
              />
            </div>
          </div>

          {/* Botón Submit */}
          <button 
            type="submit" 
            className="auth-button"
            disabled={loading}
          >
            <MdLogin className="button-icon" /> 
            {loading ? (isLogin ? 'Iniciando...' : 'Registrando...') : (isLogin ? 'Acceder' : 'Registrarse')}
          </button>
        </form>

        {/* Separador */}
        <div className="auth-separator">
          <span>o continúa con</span>
        </div>

        {/* Botón de Google */}
        <button 
          onClick={handleGoogleLogin}
          className="google-button"
          disabled={loading}
        >
          <FcGoogle className="google-icon" />
          {loading ? 'Conectando...' : 'Continuar con Google'}
        </button>

        {/* Texto informativo */}
        <div className="auth-info">
          <p>
            {isLogin ? '¿No tienes cuenta?' : '¿Ya tienes cuenta?'}{' '}
            <span 
              className="auth-link"
              onClick={isLogin ? switchToRegister : switchToLogin}
            >
              {isLogin ? 'Regístrate aquí' : 'Inicia sesión aquí'}
            </span>
          </p>
        </div>
      </div>
    </div>
  );
};

export default AuthForm;