import { useState, useMemo, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { getUserStats } from '../firebase/activities';
import '../styles/Tips.css';

export default function TipsPage() {
  const { user } = useAuth();
  const [activeFilter, setActiveFilter] = useState('all');
  const [userCO2, setUserCO2] = useState(0);

  // Cargar CO2 del usuario
  useEffect(() => {
    const loadUserStats = async () => {
      if (!user) return;
      try {
        const stats = await getUserStats(user.uid);
        setUserCO2(stats.totalCO2Reduced || 0);
      } catch (error) {
        console.error('Error cargando estadísticas:', error);
        setUserCO2(0);
      }
    };
    loadUserStats();
  }, [user]);

  // Tips ecológicos - memo para evitar recreación en cada render
  const allTips = useMemo(() => [
    {
      id: 1,
      category: 'meals',
      title: 'Reduce el consumo de carne',
      description: 'Opta por comidas vegetarianas al menos 2-3 veces por semana. La producción de carne genera grandes cantidades de CO₂.',
      impact: '2.5 kg CO₂ por día',
      priority: 'high' // Alto impacto para quienes generan mucho
    },
    {
      id: 2,
      category: 'meals',
      title: 'Compra productos locales',
      description: 'Los alimentos locales tienen menor huella de carbono al evitar largos transportes. Visita mercados de agricultores.',
      impact: '1.8 kg CO₂ por semana',
      priority: 'medium'
    },
    {
      id: 3,
      category: 'meals',
      title: 'Evita el desperdicio de comida',
      description: 'Planifica tus comidas y utiliza las sobras creativamente. El desperdicio de alimentos genera metano en los vertederos.',
      impact: '1.2 kg CO₂ por semana',
      priority: 'low' // Mantenimiento para bajo CO2
    },
    {
      id: 4,
      category: 'transport',
      title: 'Usa la bicicleta',
      description: 'Para trayectos cortos, la bicicleta es perfecta. Es saludable, económica y cero emisiones.',
      impact: '3.5 kg CO₂ por día',
      priority: 'high'
    },
    {
      id: 5,
      category: 'transport',
      title: 'Transporte público',
      description: 'Utiliza metro, autobús o tren en lugar de tu coche. Es más eficiente y reduce significativamente las emisiones.',
      impact: '2.8 kg CO₂ por día',
      priority: 'high'
    },
    {
      id: 6,
      category: 'transport',
      title: 'Comparte coche',
      description: 'Si necesitas usar coche, compártelo con compañeros de trabajo o amigos. Menos coches, menos emisiones.',
      impact: '1.5 kg CO₂ por viaje',
      priority: 'medium'
    },
    {
      id: 7,
      category: 'energy',
      title: 'Apaga las luces',
      description: 'No dejes luces encendidas en habitaciones vacías. Un hábito simple que marca la diferencia.',
      impact: '0.8 kg CO₂ por mes',
      priority: 'low'
    },
    {
      id: 8,
      category: 'energy',
      title: 'Desenchufa dispositivos',
      description: 'Los aparatos en standby siguen consumiendo energía. Desenchúfalos cuando no los uses.',
      impact: '1.2 kg CO₂ por mes',
      priority: 'medium'
    },
    {
      id: 9,
      category: 'energy',
      title: 'Usa bombillas LED',
      description: 'Las bombillas LED consumen hasta 80% menos energía que las tradicionales y duran mucho más.',
      impact: '2.0 kg CO₂ por mes',
      priority: 'medium'
    },
    {
      id: 10,
      category: 'energy',
      title: 'Regula la calefacción',
      description: 'Baja 1°C la temperatura en invierno. Usa ropa abrigada en casa y ahorra energía significativamente.',
      impact: '3.5 kg CO₂ por mes',
      priority: 'high'
    },
    {
      id: 11,
      category: 'meals',
      title: 'Bebe agua del grifo',
      description: 'Evita el agua embotellada. Usa una botella reutilizable y ahorra plástico y transporte.',
      impact: '0.5 kg CO₂ por semana',
      priority: 'low'
    },
    {
      id: 12,
      category: 'transport',
      title: 'Camina más',
      description: 'Para distancias cortas, caminar es la mejor opción. Es saludable y totalmente sostenible.',
      impact: '2.0 kg CO₂ por día',
      priority: 'high'
    }
  ], []);

  // Memo para las etiquetas de categoría
  const getCategoryLabel = useMemo(() => {
    const labels = {
      meals: 'Comidas',
      transport: 'Transporte',
      energy: 'Energía'
    };
    return (category) => labels[category] || category;
  }, []);

  // Memo para el filtrado de tips - personalizado según CO2 del usuario
  const filteredTips = useMemo(() => {
    let tips = activeFilter === 'all' 
      ? allTips 
      : allTips.filter(tip => tip.category === activeFilter);

    // Definir prioridad de reorden según nivel de CO2
    const priorityOrder = {};
    if (userCO2 >= 15) {
      // Alto CO2: mostrar primero tips de alto impacto
      priorityOrder['high'] = 0;
      priorityOrder['medium'] = 1;
      priorityOrder['low'] = 2;
    } else if (userCO2 >= 5) {
      // CO2 moderado: balanceado
      priorityOrder['medium'] = 0;
      priorityOrder['high'] = 1;
      priorityOrder['low'] = 2;
    } else {
      // Bajo CO2: mostrar primero tips de mantenimiento
      priorityOrder['low'] = 0;
      priorityOrder['medium'] = 1;
      priorityOrder['high'] = 2;
    }

    // Reordenar tips según su prioridad relativa al nivel del usuario
    tips = tips.sort((a, b) => (priorityOrder[a.priority] || 3) - (priorityOrder[b.priority] || 3));

    // Limitar cantidad de consejos
    if (userCO2 < 5) {
      tips = tips.slice(0, 6); // Bajo: 6 consejos
    } else if (userCO2 < 15) {
      tips = tips.slice(0, 8); // Moderado: 8 consejos
    }
    // Alto: mostrar todos

    return tips;
  }, [activeFilter, allTips, userCO2]);

  return (
    <div className="page-content">
      <div className="page-header" data-aos="fade-down" data-aos-duration="800">
        <h1 data-aos="fade-up" data-aos-delay="200">💡 Consejos para Reducir tu Huella de Carbono</h1>
        <p data-aos="fade-up" data-aos-delay="300">Descubre acciones simples que marcan la diferencia para el planeta</p>
        <div className="co2-indicator" data-aos="fade-up" data-aos-delay="350" style={{
          backgroundColor: userCO2 < 5 ? '#d1fae5' : userCO2 < 15 ? '#fef3c7' : '#fee2e2',
          padding: '10px 15px',
          borderRadius: '8px',
          marginTop: '10px',
          fontSize: '14px',
          color: userCO2 < 5 ? '#065f46' : userCO2 < 15 ? '#92400e' : '#7f1d1d',
          display: 'inline-block'
        }}>
          {userCO2 < 5 ? '✨ ¡Excelente! Bajo CO₂ generado' : 
           userCO2 < 15 ? '⚠️ Moderado CO₂ - Más consejos para mejorar' : 
           '🔴 Alto CO₂ generado - Estos consejos te ayudarán'}
          {' '}({userCO2.toFixed(1)} kg)
        </div>
      </div>

      {/* Filter Tabs - Optimized animations */}
      <div className="filter-tabs" data-aos="fade-up" data-aos-delay="400">
        <button 
          className={`filter-btn ${activeFilter === 'all' ? 'active' : ''}`}
          onClick={() => setActiveFilter('all')}
          data-aos="zoom-in" 
          data-aos-delay="500"
          data-aos-duration="400"
        >
          Todos
        </button>
        <button 
          className={`filter-btn ${activeFilter === 'meals' ? 'active' : ''}`}
          onClick={() => setActiveFilter('meals')}
          data-aos="zoom-in" 
          data-aos-delay="550"
          data-aos-duration="400"
        >
          Comidas
        </button>
        <button 
          className={`filter-btn ${activeFilter === 'transport' ? 'active' : ''}`}
          onClick={() => setActiveFilter('transport')}
          data-aos="zoom-in" 
          data-aos-delay="600"
          data-aos-duration="400"
        >
          Transporte
        </button>
        <button 
          className={`filter-btn ${activeFilter === 'energy' ? 'active' : ''}`}
          onClick={() => setActiveFilter('energy')}
          data-aos="zoom-in" 
          data-aos-delay="650"
          data-aos-duration="400"
        >
          Energía
        </button>
      </div>

      {/* Tips Grid - Simplified animations for better performance */}
      <div className="tips-grid">
        {filteredTips.map((tip, index) => (
          <div 
            key={`${tip.id}-${activeFilter}`} // Key optimization for re-renders
            className="tip-card"
            data-aos="fade-up"
            data-aos-delay={Math.min(700 + (index * 50), 1200)} // Limit max delay
            data-aos-duration="500"
            data-aos-once="true" // Only animate once
          >
            <div className="tip-badge">{getCategoryLabel(tip.category)}</div>
            <h3 className="tip-title">{tip.title}</h3>
            <p className="tip-description">{tip.description}</p>
            <div className="tip-impact">💚 Ahorro: {tip.impact}</div>
          </div>
        ))}
      </div>
    </div>
  );
}