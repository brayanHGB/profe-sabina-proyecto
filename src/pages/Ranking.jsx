import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { addFriend, getFriendRanking, getUserStats } from '../firebase/activities';
import '../styles/Ranking.css';

export default function RankingMobile() {
  const { user } = useAuth();
  const [friendEmail, setFriendEmail] = useState('');
  const [friendsRanking, setFriendsRanking] = useState([]);
  const [yourPosition, setYourPosition] = useState({
    rank: '-',
    name: 'Tu Nombre',
    co2Reduced: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Cargar ranking de amigos
  useEffect(() => {
    const loadRanking = async () => {
      try {
        if (!user) return;

        // Obtener datos del usuario actual
        const stats = await getUserStats(user.uid);
        setYourPosition({
          rank: '-',
          name: user.displayName || user.email || 'Tu Nombre',
          co2Reduced: stats.totalCO2Reduced
        });

        // Obtener ranking de amigos
        const ranking = await getFriendRanking(user.uid);
        setFriendsRanking(ranking);
        setLoading(false);
      } catch (error) {
        console.error('Error cargando ranking:', error);
        setError('Error al cargar el ranking');
        setLoading(false);
      }
    };

    loadRanking();
  }, [user]);

  const handleInviteSubmit = async (e) => {
    e.preventDefault();
    if (!friendEmail.trim()) {
      alert('Por favor ingresa un email válido');
      return;
    }

    try {
      if (!user) {
        alert('Debes estar autenticado');
        return;
      }

      await addFriend(friendEmail);
      alert(`Invitación enviada a ${friendEmail}`);
      setFriendEmail('');

      // Recargar ranking
      const ranking = await getFriendRanking(user.uid);
      setFriendsRanking(ranking);
    } catch (error) {
      console.error('Error al agregar amigo:', error);
      alert('Error al enviar la invitación');
    }
  };

  // Desafíos semanales
  const challenges = [
    {
      id: 1,
      icon: '🚴',
      title: 'Ciclo Semanal',
      description: 'Usa la bicicleta 5 días esta semana',
      progress: 60
    },
    {
      id: 2,
      icon: '♻️',
      title: 'Maestro del Reciclaje',
      description: 'Recicla 10 items diferentes',
      progress: 30
    },
    {
      id: 3,
      icon: '💧',
      title: 'Ahorro de Agua',
      description: 'Reduce tu consumo de agua un 20%',
      progress: 75
    }
  ];

  return (
    <>
      

      <div className="ranking-app">

        {/* Mobile Content */}
        <div className="mobile-content">
          {/* Main Content */}
          <main className="ranking-main">
            <div className="page-header">
              <h1>Ranking de Amigos</h1>
              <p>¿Quién es el más verde de todos?</p>
            </div>

            {/* Your Position */}
            <div className="your-position">
              <div className="position-card">
                <div className="position-badge">{yourPosition.rank}</div>
                <div className="position-info">
                  <p className="position-label">Tu Posición</p>
                  <p className="position-name">{yourPosition.name}</p>
                  <p className="position-co2">{yourPosition.co2Reduced} kg CO₂ reducidos</p>
                </div>
              </div>
            </div>

            {/* Leaderboard - Ahora incluye al usuario actual */}
            <div className="leaderboard-card">
              <h2>🏆 Eco-Campeones</h2>
              <div className="leaderboard-list">
                {loading ? (
                  <div className="empty-state">
                    <p>Cargando ranking...</p>
                  </div>
                ) : friendsRanking.length === 0 ? (
                  <div className="empty-state">
                    <div className="empty-state-icon">🌿</div>
                    <p>Aún no hay amigos en el ranking</p>
                    <p className="invite-note">Invita a tus amigos para competir juntos</p>
                  </div>
                ) : (
                  friendsRanking.map((friend, index) => (
                    <div 
                      key={friend.userId} 
                      className={`ranking-item ${friend.isYou ? 'user-highlight' : ''}`}
                      style={friend.isYou ? {
                        backgroundColor: '#ecfdf5',
                        borderLeft: '4px solid #10b981',
                        fontWeight: '600'
                      } : {}}
                    >
                      <div className="ranking-position">{index + 1}</div>
                      <div className="ranking-info">
                        <p className="ranking-name">
                          {friend.isYou ? `🌟 ${friend.email} (Tú)` : friend.email}
                        </p>
                        <p className="ranking-co2">{friend.co2Reduced} kg CO₂ reducidos</p>
                      </div>
                      <div className="ranking-medal">
                        {index === 0 && '🥇'}
                        {index === 1 && '🥈'}
                        {index === 2 && '🥉'}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Challenges */}
            <div className="challenges-section">
              <h2>Desafíos Semanales</h2>
              <div className="challenges-grid">
                {challenges.map(challenge => (
                  <div key={challenge.id} className="challenge-card">
                    <div className="challenge-icon">{challenge.icon}</div>
                    <h3 className="challenge-title">{challenge.title}</h3>
                    <p className="challenge-description">{challenge.description}</p>
                    <div className="challenge-progress">
                      <div 
                        className="challenge-progress-bar" 
                        style={{width: `${challenge.progress}%`}}
                      ></div>
                    </div>
                    <div className="challenge-status">{challenge.progress}% completado</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Add Friend */}
            <div className="add-friend-section">
              <div className="add-friend-card">
                <h2>Invitar Amigos</h2>
                <p>Comparte EcoTracker con tus amigos y compitan juntos</p>
                <form onSubmit={handleInviteSubmit}>
                  <div className="form-group">
                    <label className="form-label">Email del Amigo</label>
                    <input 
                      type="email" 
                      className="form-input" 
                      placeholder="tu-amigo@ejemplo.com"
                      value={friendEmail}
                      onChange={(e) => setFriendEmail(e.target.value)}
                      required
                    />
                  </div>
                  <button type="submit" className="btn btn-primary">
                    Enviar Invitación
                  </button>
                </form>
              </div>
            </div>
          </main>
        </div>
      </div>
    </>
  );
}