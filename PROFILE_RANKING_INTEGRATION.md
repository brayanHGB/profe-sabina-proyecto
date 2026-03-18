# 🌿 Integración de Perfil y Ranking con Base de Datos

## 📋 Resumen de Cambios

Se ha completado la integración del módulo de Perfil y Ranking con Firebase, permitiendo que cada usuario tenga sus propias actividades y compita con sus amigos por quién genere menos CO2.

---

## 🔄 Cambios en `src/firebase/activities.js`

Se agregaron 6 nuevas funciones para gestionar perfil, amigos y ranking:

### 1. `getUserStats(userId?)`
- Obtiene estadísticas del usuario actual
- Retorna: `totalDays`, `totalActivities`, `totalCO2Reduced`, `memberSince`, `averageCO2PerDay`
- Se usa para cargar datos reales en el Perfil

### 2. `addFriend(friendEmail)`
- Agrega un amigo mediante su email
- Guarda en subcol: `users/{userId}/friends`
- Estado inicial: `pending`

### 3. `getFriends(userId?)`
- Obtiene lista de amigos "aceptados" del usuario
- Retorna array de amigos

### 4. `getFriendRanking(userId?)`
- Obtiene ranking de amigos **ordenado por CO2 (menor a mayor)**
- El usuario más "eco-friendly" (menos CO2) aparece primero
- Retorna: `userId`, `email`, `co2Reduced`, `totalActivities`, `rank`

### 5. `saveUserProfile(profileData)`
- Guarda datos del perfil del usuario en Firestore
- Estructura: `users/{userId}`
- Campos: `fullName`, `emailNotifications`, y campos de Firebase auto-generados

### 6. `getUserProfile(userId?)`
- Obtiene el perfil guardado del usuario

---

## 👤 Cambios en `src/pages/Profile.jsx`

### Funcionalidades Nuevas:

✅ **Carga de datos reales desde Firebase**
- Nombre: Se obtiene del perfil guardado o del displayName de Auth
- Email: Se obtiene de la autenticación
- Estadísticas: Se cargan dinámicamente desde las actividades

✅ **Estadísticas Dinámicas**
```
- Días Activo: Días únicos en los que registró actividades
- Actividades: Total de actividades registradas
- CO₂ Registrado: Total de CO2 reducido en kg
- Logros: Calculado como Math.floor(CO2 / 10)
```

✅ **Logros Dinámicos Basados en CO2**
- **Primera Actividad** (≥ 0 kg): Desbloqueado con primera actividad
- **Ciclista** (≥ 5 kg): Desbloqueado con 5 kg de CO2
- **Reciclador Pro** (≥ 10 kg)
- **Ahorrador de Agua** (≥ 15 kg)
- **Eco Warrior** (≥ 25 kg)
- **Campeón Verde** (≥ 50 kg)
- **Energía Limpia** (≥ 100 kg)
- **Guardián del Planeta** (≥ 200 kg)

✅ **Guardado de Cambios**
- El usuario puede editar su nombre completo
- Los cambios se guardan en Firebase automáticamente

---

## 🏆 Cambios en `src/pages/Ranking.jsx`

### Funcionalidades Nuevas:

✅ **Ranking de Amigos en Tiempo Real**
- Carga automáticamente al montar el componente
- Se ordena de **menor a mayor CO2** (más eco-friendly primero)
- Muestra: Posición, email del amigo, CO2 reducido, y medallas (🥇 🥈 🥉)

✅ **Sistema de Competencia**
- Los amigos compiten por quién tiene **menos CO2 generado**
- El ranking es dinámico y se actualiza en tiempo real

✅ **Agregar Amigos**
- Input para agregar amigos por email
- La solicitud se guarda en Firebase con estado `pending`

✅ **Posición del Usuario Actual**
- Muestra nombre del usuario autenticado
- Muestra su CO2 total
- Posición relativa entre amigos

---

## 🗂️ Estructura de Base de Datos

```
users/
├── {userId}/
│   ├── email: string
│   ├── uid: string
│   ├── fullName: string (opcional)
│   ├── emailNotifications: boolean (opcional)
│   ├── updatedAt: timestamp
│   ├── activities/
│   │   └── {activityId}/
│   │       ├── type: string
│   │       ├── category: string
│   │       ├── co2: number
│   │       ├── createdAt: timestamp
│   │       └── ... (otros campos de la actividad)
│   └── friends/
│       └── {friendId}/
│           ├── friendEmail: string
│           ├── addedAt: timestamp
│           └── status: 'pending' | 'accepted' | 'blocked'
```

---

## 📱 Flujo de Usuario

### En el Perfil:
1. Usuario se autentica
2. Se cargan automáticamente sus estadísticas
3. Se muestran logros desbloqueados según CO2
4. Puede editar su nombre y preferencias
5. Los cambios se guardan en Firebase

### En el Ranking:
1. Se cargan los amigos del usuario
2. Se ordena por CO2 (menor primero = más ecológico)
3. Se muestran con medallas (Top 3)
4. Puede agregar nuevos amigos por email
5. El ranking se actualiza dinámicamente

---

## 🎯 Funciones Disponibles

Todo está exportado desde `src/firebase/activities.js`:

```javascript
import {
  getUserStats,
  addFriend,
  getFriends,
  getFriendRanking,
  saveUserProfile,
  getUserProfile,
  // ... y también todas las funciones previas
  getUserActivities,
  addActivity,
  deleteActivity,
  calculateCO2,
  calculateTotalCO2
} from '../firebase/activities';
```

---

## ✅ Verificación

- ✅ Compilación exitosa sin errores
- ✅ Imports correctamente configurados
- ✅ Integraciones con AuthContext funcionales
- ✅ Datos reales desde Firebase
- ✅ Estilos CSS agregados para ranking

---

## 🚀 Próximos Pasos (Sugeridos)

1. **Aceptar/Rechazar solicitudes de amistad**: Agregar UI para manejar solicitudes `pending`
2. **Historial de Actividades**: Mostrar últimas actividades en el perfil
3. **Estadísticas Semanales**: Gráficos de CO2 reducido por semana
4. **Retos Personalizados**: Desafíos basados en preferencias del usuario
5. **Notificaciones**: Cuando amigos registran nuevas actividades

---

## 📝 Notas

- La estructura de base de datos es **escalable** y permite agregar más funcionalidades
- El ranking se calcula en **tiempo real** sin necesidad de actualizaciones manuales
- Los logros se desbloquean **automáticamente** según el CO2 reducido
- La competencia es sana: **quién genera MENOS CO2 es el ganador** 🌍

