# 🧹 Limpiar Base de Datos

## Opción 1: Desde la Consola del Navegador (Más Fácil)

1. Abre tu navegador y va a `http://localhost:5173` (o donde esté tu proyecto)
2. Presiona `F12` para abrir la consola del desarrollador
3. Copia y pega uno de estos comandos:

### Limpiar TODA la base de datos
```javascript
await ecoTrackerCleanup.cleanAll()
```

### Limpiar solo las actividades de un usuario
```javascript
// Reemplaza 'USER_ID' con el UID real del usuario
await ecoTrackerCleanup.cleanUserActivities('USER_ID')
```

### Limpiar solo la colección vieja 'activities'
```javascript
await ecoTrackerCleanup.cleanOldActivities()
```

---

## Opción 2: Desde Código (Componente React)

Si quieres limpiar desde un componente o página:

```jsx
import { cleanAllDatabase } from '../firebase/cleanup';

export default function MyPage() {
  const handleReset = async () => {
    try {
      await cleanAllDatabase();
      alert('✅ Base de datos limpiada');
    } catch (error) {
      alert('❌ Error: ' + error.message);
    }
  };

  return (
    <div>
      <button onClick={handleReset} style={{ backgroundColor: 'red', color: 'white' }}>
        🧹 Limpiar Base de Datos
      </button>
    </div>
  );
}
```

---

## ⚠️ Precauciones

- ✅ Solo funciona si estás autenticado
- ✅ Verifica que tengas permisos en Firebase Security Rules
- ❌ **NO hay vuelta atrás** - Los datos se borran permanentemente
- ❌ Usa SOLO en desarrollo, NUNCA en producción

---

## 📊 Funciones Disponibles

| Función | Descripción | Parámetros |
|---------|-------------|-----------|
| `cleanAllDatabase()` | Limpia TODA la BD | Ninguno |
| `cleanUserActivities(userId)` | Limpia actividades de un usuario | `userId` (string) |
| `cleanOldActivitiesCollection()` | Limpia colección vieja | Ninguno |

---

## 🔍 Ver qué se va a borrar ANTES de confirmar

Si quieres ver qué datos existen antes de limpiar:

```javascript
import { getUserActivities } from './src/firebase/activities';

// Ver actividades del usuario actual
const activities = await getUserActivities();
console.log(`Se van a borrar ${activities.length} actividades`);
console.log(activities);
```

