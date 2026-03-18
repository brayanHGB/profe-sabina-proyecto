import { useState, useEffect } from 'react';
import { Icon } from '../components/SvgIcons';
import { useAuth } from '../contexts/AuthContext';
import { 
  getUserStats, 
  getUserProfile, 
  saveUserProfile,
  getPendingFriendRequests,
  acceptFriendRequest,
  rejectFriendRequest
} from '../firebase/activities';
import '../styles/Profile.css';

export default function ProfileMobile() {
  const { user, userName, userEmail } = useAuth();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [loading, setLoading] = useState(true);
  const [memberSince, setMemberSince] = useState('');
  const [pendingRequests, setPendingRequests] = useState([]);
  const [refreshingRequests, setRefreshingRequests] = useState(false);
  const [userStats, setUserStats] = useState({
    totalDays: 0,
    totalActivities: 0,
    totalCO2Reduced: 0,
    totalAchievements: 0,
    memberSince: new Date()
  });

  // Cargar datos del usuario desde Firebase
  useEffect(() => {
    const loadUserData = async () => {
      try {
        if (!user) return;

        // Cargar estadísticas
        const stats = await getUserStats(user.uid);
        const memberDate = stats.memberSince;
        const formatted = memberDate.toLocaleDateString('es-ES', { 
          year: 'numeric', 
          month: 'long', 
          day: 'numeric' 
        });

        setUserStats({
          totalDays: stats.totalDays,
          totalActivities: stats.totalActivities,
          totalCO2Reduced: stats.totalCO2Reduced,
          totalAchievements: Math.floor(stats.totalCO2Reduced / 10),
          memberSince: memberDate
        });

        setMemberSince(`Miembro desde ${formatted}`);

        // Cargar perfil del usuario
        const profile = await getUserProfile(user.uid);
        if (profile) {
          setFullName(profile.fullName || userName || 'Usuario EcoTracker');
          setEmail(profile.email || userEmail || '');
        } else {
          setFullName(userName || 'Usuario EcoTracker');
          setEmail(userEmail || '');
        }

        // Cargar solicitudes de amistad pendientes
        const requests = await getPendingFriendRequests(user.uid);
        setPendingRequests(requests);

        setLoading(false);
      } catch (error) {
        console.error('Error cargando datos del usuario:', error);
        setFullName(userName || 'Usuario EcoTracker');
        setEmail(userEmail || '');
        setMemberSince('Miembro desde hoy');
        setLoading(false);
      }
    };

    loadUserData();
  }, [user, userName, userEmail]);

  const achievements = [
    { id: 1, iconName: 'checkmark', name: 'Primera Actividad', locked: userStats.totalActivities < 1, minCO2: 0 },
    { id: 2, iconName: 'plant', name: 'Ciclista', locked: userStats.totalCO2Reduced < 5, minCO2: 5 },
    { id: 3, iconName: 'recycle', name: 'Reciclador Pro', locked: userStats.totalCO2Reduced < 10, minCO2: 10 },
    { id: 4, iconName: 'water', name: 'Ahorrador de Agua', locked: userStats.totalCO2Reduced < 15, minCO2: 15 },
    { id: 5, iconName: 'plant', name: 'Eco Warrior', locked: userStats.totalCO2Reduced < 25, minCO2: 25 },
    { id: 6, iconName: 'trophy', name: 'Campeón Verde', locked: userStats.totalCO2Reduced < 50, minCO2: 50 },
    { id: 7, iconName: 'energy', name: 'Energía Limpia', locked: userStats.totalCO2Reduced < 100, minCO2: 100 },
    { id: 8, iconName: 'earth', name: 'Guardián del Planeta', locked: userStats.totalCO2Reduced < 200, minCO2: 200 }
  ];

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    try {
      if (!user) {
        alert('Debes estar autenticado');
        return;
      }

      await saveUserProfile({
        fullName: fullName,
        emailNotifications: emailNotifications
      });

      alert('Configuración guardada exitosamente');
    } catch (error) {
      console.error('Error guardando configuración:', error);
      alert('Error al guardar la configuración');
    }
  };

  const handleAcceptRequest = async (requestId, friendEmail) => {
    try {
      if (!user) {
        alert('Debes estar autenticado');
        return;
      }

      await acceptFriendRequest(requestId);
      alert(`¡Ahora eres amigo de ${friendEmail}!`);
      
      // Recargar solicitudes
      const requests = await getPendingFriendRequests(user.uid);
      setPendingRequests(requests);
    } catch (error) {
      console.error('Error aceptando solicitud:', error);
      alert('Error al aceptar la solicitud');
    }
  };

  const handleRejectRequest = async (requestId, friendEmail) => {
    try {
      if (!user) {
        alert('Debes estar autenticado');
        return;
      }

      await rejectFriendRequest(requestId);
      alert(`Solicitud de ${friendEmail} rechazada`);
      
      // Recargar solicitudes
      const requests = await getPendingFriendRequests(user.uid);
      setPendingRequests(requests);
    } catch (error) {
      console.error('Error rechazando solicitud:', error);
      alert('Error al rechazar la solicitud');
    }
  };

  const handleRefreshRequests = async () => {
    try {
      if (!user) return;

      setRefreshingRequests(true);
      const requests = await getPendingFriendRequests(user.uid);
      setPendingRequests(requests);
      console.log('✅ Solicitudes actualizadas:', requests.length);
    } catch (error) {
      console.error('Error actualizando solicitudes:', error);
      alert('Error al actualizar solicitudes');
    } finally {
      setRefreshingRequests(false);
    }
  };

  const handleDeleteAccount = () => {
    if (window.confirm('¿Estás seguro de que quieres eliminar tu cuenta? Esta acción no se puede deshacer.')) {
      alert('Cuenta eliminada');
    }
  };

  const getInitial = (name) => {
    return name.charAt(0).toUpperCase();
  };

  return (
    <>

      <div className="profile-app">

        {/* Mobile Content */}
        <div className="mobile-content">

          {/* Main Content */}
          <main className="profile-main">
            {/* Profile Header */}
            <div className="profile-header">
              <div className="profile-avatar">
                <span>{getInitial(fullName)}</span>
              </div>
              <div className="profile-info">
                <h1>{fullName}</h1>
                <p>{email}</p>
                <p className="member-since">{memberSince}</p>
              </div>
            </div>

            {/* Friend Requests - PROMINENTLY PLACED */}
            {pendingRequests.length > 0 && (
              <div className="friend-requests-section" data-aos="fade-down">
                <div className="requests-header">
                  <div>
                    <h2>🔔 Solicitudes de Amistad ({pendingRequests.length})</h2>
                    <p className="requests-subtitle">Tienes solicitudes pendientes de amigos</p>
                  </div>
                  <button
                    className="btn-refresh"
                    onClick={handleRefreshRequests}
                    disabled={refreshingRequests}
                    title="Actualizar solicitudes"
                  >
                    {refreshingRequests ? '⟳' : '🔄'}
                  </button>
                </div>
                <div className="friend-requests-list">
                  {pendingRequests.map((request) => (
                    <div key={request.id} className="friend-request-card">
                      <div className="request-info">
                        <div className="request-avatar">
                          {request.friendEmail.charAt(0).toUpperCase()}
                        </div>
                        <div className="request-details">
                          <p className="request-email">{request.friendEmail}</p>
                          <p className="request-status">Solicitud pendiente de revisión</p>
                        </div>
                      </div>
                      <div className="request-actions">
                        <button
                          className="btn btn-accept"
                          onClick={() => handleAcceptRequest(request.id, request.friendEmail)}
                          title="Aceptar solicitud"
                        >
                          ✓
                        </button>
                        <button
                          className="btn btn-reject"
                          onClick={() => handleRejectRequest(request.id, request.friendEmail)}
                          title="Rechazar solicitud"
                        >
                          ✕
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Stats */}
            <div className="profile-stats">
              <div className="stat-item">
                <div className="stat-number">{userStats.totalDays}</div>
                <div className="stat-label">Días Activo</div>
              </div>
              <div className="stat-item">
                <div className="stat-number">{userStats.totalActivities}</div>
                <div className="stat-label">Actividades</div>
              </div>
              <div className="stat-item">
                <div className="stat-number">{userStats.totalCO2Reduced} kg</div>
                <div className="stat-label">CO₂ Registrado</div>
              </div>
              <div className="stat-item">
                <div className="stat-number">{userStats.totalAchievements}</div>
                <div className="stat-label">Logros</div>
              </div>
            </div>

            {/* Achievements */}
            <div className="achievements-section">
              <h2>Tus Logros</h2>
              <div className="achievements-grid">
                {achievements.map(achievement => (
                  <div 
                    key={achievement.id} 
                    className={`achievement-badge ${achievement.locked ? 'locked' : ''}`}
                  >
                    <div className="achievement-icon">
                      {achievement.locked ? (
                        <span style={{ fontSize: '1.5rem', opacity: 0.4 }}>🔒</span>
                      ) : (
                        <Icon name={achievement.iconName} size={24} className="eco" />
                      )}
                    </div>
                    <div className="achievement-name">{achievement.name}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Settings */}
            <div className="settings-section">
              <h2>Configuración</h2>
              <div className="settings-form">
                <div className="form-group">
                  <label className="form-label">Nombre Completo</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Email</label>
                  <input 
                    type="email" 
                    className="form-input" 
                    value={email}
                    disabled
                  />
                </div>

                <div className="form-group">
                  <label className="checkbox-label">
                    <input 
                      type="checkbox" 
                      checked={emailNotifications}
                      onChange={(e) => setEmailNotifications(e.target.checked)}
                    />
                    Recibir notificaciones por email
                  </label>
                </div>

                <button 
                  onClick={handleSaveSettings} 
                  className="btn btn-primary"
                >
                  Guardar Cambios
                </button>
              </div>
            </div>

            {/* Delete Account */}
            <div className="danger-section">
              <h2>Zona de Peligro</h2>
              <button 
                onClick={handleDeleteAccount} 
                className="btn btn-danger"
              >
                Eliminar Cuenta
              </button>
            </div>
          </main>
        </div>
      </div>
    </>
  );
}