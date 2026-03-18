import { 
  collection, 
  addDoc, 
  getDocs, 
  deleteDoc, 
  doc, 
  query, 
  orderBy,
  Timestamp,
  setDoc,
  getDoc,
  where
} from 'firebase/firestore';
import { db } from './config';
import { getCurrentUser } from './auth';

// Estructura: users/{userId}/activities/{activityId}
const USERS_COLLECTION = 'users';
const ACTIVITIES_SUBCOLLECTION = 'activities';

// Función para agregar una nueva actividad (estructura: users/{userId}/activities/{activityId})
export const addActivity = async (activityData) => {
  try {
    const currentUser = getCurrentUser();
    if (!currentUser) {
      throw new Error('Usuario no autenticado');
    }

    const userActivitiesRef = collection(db, USERS_COLLECTION, currentUser.uid, ACTIVITIES_SUBCOLLECTION);
    
    const docRef = await addDoc(userActivitiesRef, {
      ...activityData,
      createdAt: Timestamp.now(),
      userEmail: currentUser.email,
      userName: currentUser.displayName || currentUser.email
    });
    
    console.log('✅ Actividad agregada con ID:', docRef.id);
    return docRef.id;
  } catch (error) {
    console.error('❌ Error al agregar actividad:', error);
    throw error;
  }
};

// Función para obtener todas las actividades del usuario
export const getUserActivities = async (userId = null) => {
  try {
    const currentUser = getCurrentUser();
    const targetUserId = userId || (currentUser ? currentUser.uid : null);
    
    if (!targetUserId) {
      throw new Error('Usuario no autenticado');
    }

    const userActivitiesRef = collection(db, USERS_COLLECTION, targetUserId, ACTIVITIES_SUBCOLLECTION);
    
    const q = query(
      userActivitiesRef,
      orderBy('createdAt', 'desc')
    );
    
    const querySnapshot = await getDocs(q);
    const activities = [];
    
    querySnapshot.forEach((doc) => {
      activities.push({
        id: doc.id,
        ...doc.data()
      });
    });
    
    console.log(`✅ Se obtuvieron ${activities.length} actividades del usuario`);
    return activities;
  } catch (error) {
    console.error('❌ Error al obtener actividades:', error);
    throw error;
  }
};

// Función para eliminar una actividad
export const deleteActivity = async (activityId) => {
  try {
    const currentUser = getCurrentUser();
    if (!currentUser) {
      throw new Error('Usuario no autenticado');
    }

    const activityRef = doc(db, USERS_COLLECTION, currentUser.uid, ACTIVITIES_SUBCOLLECTION, activityId);
    await deleteDoc(activityRef);
    
    console.log('✅ Actividad eliminada:', activityId);
  } catch (error) {
    console.error('❌ Error al eliminar actividad:', error);
    throw error;
  }
};

// Función para calcular CO2 basado en categoría, tipo y cantidad
export const calculateCO2 = (category, type, quantity) => {
  const emissions = {
    meals: {
      'Carne': 1.8,
      'Pollo': 0.8,
      'Pescado': 0.6,
      'Vegetariana': 0.3,
      'Vegana': 0.1
    },
    transport: {
      'Auto': 0.2, // kg CO2 per km
      'Bus': 0.04,
      'Bicicleta': 0,
      'A pie': 0,
      'Moto': 0.1,
      'Taxi': 0.15
    },
    energy: {
      'Electricidad': 0.5, // kg CO2 per kWh
      'Gas': 2.0 // kg CO2 per m³
    }
  };

  console.log(`Calculando CO2 para: categoría=${category}, tipo=${type}, cantidad=${quantity}`);
  const result = emissions[category]?.[type] ? emissions[category][type] * quantity : 0;
  console.log(`Resultado CO2: ${result} kg`);
  return result;
};

// Función para calcular el CO2 total del usuario
export const calculateTotalCO2 = async (userId = null) => {
  try {
    const currentUser = getCurrentUser();
    const targetUserId = userId || (currentUser ? currentUser.uid : null);
    
    if (!targetUserId) {
      throw new Error('Usuario no autenticado');
    }

    const activities = await getUserActivities(targetUserId);
    const totalCO2 = activities.reduce((sum, activity) => sum + (activity.co2 || 0), 0);
    
    console.log(`✅ CO2 total del usuario: ${totalCO2.toFixed(2)} kg`);
    return totalCO2;
  } catch (error) {
    console.error('❌ Error al calcular CO2 total:', error);
    throw error;
  }
};

// Función para obtener estadísticas del usuario (para Profile)
export const getUserStats = async (userId = null) => {
  try {
    const currentUser = getCurrentUser();
    const targetUserId = userId || (currentUser ? currentUser.uid : null);
    
    if (!targetUserId) {
      throw new Error('Usuario no autenticado');
    }

    const activities = await getUserActivities(targetUserId);
    
    // Calcular días activos (días únicos con actividades)
    const activeDays = new Set();
    activities.forEach(activity => {
      if (activity.createdAt) {
        const date = activity.createdAt.toDate().toDateString();
        activeDays.add(date);
      }
    });

    const totalCO2 = activities.reduce((sum, activity) => sum + (activity.co2 || 0), 0);
    
    // Obtener primer día de actividad
    const firstActivityDate = activities.length > 0 
      ? activities[activities.length - 1].createdAt.toDate()
      : new Date();

    const stats = {
      totalDays: activeDays.size,
      totalActivities: activities.length,
      totalCO2Reduced: parseFloat(totalCO2.toFixed(2)),
      memberSince: firstActivityDate,
      averageCO2PerDay: activeDays.size > 0 ? parseFloat((totalCO2 / activeDays.size).toFixed(2)) : 0
    };

    console.log('✅ Estadísticas del usuario:', stats);
    return stats;
  } catch (error) {
    console.error('❌ Error al obtener estadísticas:', error);
    throw error;
  }
};

// Función para agregar un amigo
export const addFriend = async (friendEmail) => {
  try {
    const currentUser = getCurrentUser();
    if (!currentUser) {
      throw new Error('Usuario no autenticado');
    }

    // 1. Buscar el userId del usuario con ese email
    const usersRef = collection(db, USERS_COLLECTION);
    const q = query(usersRef, where('email', '==', friendEmail));
    const querySnapshot = await getDocs(q);
    
    if (querySnapshot.empty) {
      throw new Error('Usuario con ese email no encontrado');
    }
    
    const friendDoc = querySnapshot.docs[0];
    const friendUserId = friendDoc.id;
    
    // 2. Guardar la solicitud en la colección del usuario que la RECIBE
    // Así solo el usuario que recibe la solicitud verá "Aceptar" en su perfil
    const friendsRef = collection(db, USERS_COLLECTION, friendUserId, 'friends');
    
    await addDoc(friendsRef, {
      friendEmail: currentUser.email, // Email de quien ENVÍA la solicitud
      senderId: currentUser.uid,
      friendUserId: friendUserId,
      type: 'incoming', // incoming = yo la recibí, outgoing = yo la envié
      status: 'pending', // pending, accepted, blocked
      sentAt: Timestamp.now()
    });

    console.log('✅ Solicitud de amistad enviada a:', friendEmail);
  } catch (error) {
    console.error('❌ Error al agregar amigo:', error);
    throw error;
  }
};

// Función para obtener lista de amigos del usuario
export const getFriends = async (userId = null) => {
  try {
    const currentUser = getCurrentUser();
    const targetUserId = userId || (currentUser ? currentUser.uid : null);
    
    if (!targetUserId) {
      throw new Error('Usuario no autenticado');
    }

    const friendsRef = collection(db, USERS_COLLECTION, targetUserId, 'friends');
    const querySnapshot = await getDocs(friendsRef);
    
    const friends = [];
    for (const friendDoc of querySnapshot.docs) {
      const friendData = friendDoc.data();
      if (friendData.status === 'accepted') {
        friends.push({
          id: friendDoc.id,
          ...friendData
        });
      }
    }

    console.log(`✅ Se obtuvieron ${friends.length} amigos`);
    return friends;
  } catch (error) {
    console.error('❌ Error al obtener amigos:', error);
    throw error;
  }
};

// Función para obtener el ranking de amigos (quién tiene menos CO2)
export const getFriendRanking = async (userId = null) => {
  try {
    const currentUser = getCurrentUser();
    const targetUserId = userId || (currentUser ? currentUser.uid : null);
    
    if (!targetUserId) {
      throw new Error('Usuario no autenticado');
    }

    // Obtener datos del usuario actual
    const currentUserStats = await getUserStats(targetUserId);
    const currentUserProfile = await getUserProfile(targetUserId);
    
    const ranking = [];
    
    // ✨ NUEVO: Agregar al usuario actual en el ranking
    ranking.push({
      userId: targetUserId,
      email: currentUserProfile?.email || currentUser.email || 'Mi Usuario',
      co2Reduced: currentUserStats.totalCO2Reduced,
      totalActivities: currentUserStats.totalActivities,
      avgCO2PerDay: currentUserStats.averageCO2PerDay,
      isYou: true
    });

    // Obtener amigos del usuario
    const friends = await getFriends(targetUserId);

    // Para cada amigo, obtener su CO2 total
    for (const friend of friends) {
      try {
        // Buscar usuario por email
        const usersRef = collection(db, USERS_COLLECTION);
        const q = query(usersRef, where('email', '==', friend.friendEmail));
        const querySnapshot = await getDocs(q);

        if (!querySnapshot.empty) {
          const friendUserId = querySnapshot.docs[0].id;
          const friendStats = await getUserStats(friendUserId);
          
          ranking.push({
            userId: friendUserId,
            email: friend.friendEmail,
            co2Reduced: friendStats.totalCO2Reduced,
            totalActivities: friendStats.totalActivities,
            avgCO2PerDay: friendStats.averageCO2PerDay,
            isYou: false
          });
        }
      } catch (error) {
        console.warn(`⚠️ No se pudo obtener datos de ${friend.friendEmail}:`, error);
      }
    }

    // Ordenar por CO2 (menor a mayor - quien menos ha generado va primero)
    ranking.sort((a, b) => a.co2Reduced - b.co2Reduced);

    // Agregar posición (rank) a cada usuario
    const rankedFriends = ranking.map((friend, index) => ({
      ...friend,
      rank: index + 1
    }));

    console.log('✅ Ranking de amigos (incluyéndote a ti):', rankedFriends);
    return rankedFriends;
  } catch (error) {
    console.error('❌ Error al obtener ranking:', error);
    throw error;
  }
};

// Función para guardar un perfil de usuario
export const saveUserProfile = async (profileData) => {
  try {
    const currentUser = getCurrentUser();
    if (!currentUser) {
      throw new Error('Usuario no autenticado');
    }

    const userRef = doc(db, USERS_COLLECTION, currentUser.uid);
    
    await setDoc(userRef, {
      ...profileData,
      email: currentUser.email,
      uid: currentUser.uid,
      updatedAt: Timestamp.now()
    }, { merge: true });

    console.log('✅ Perfil del usuario guardado');
  } catch (error) {
    console.error('❌ Error al guardar perfil:', error);
    throw error;
  }
};

// Función para obtener perfil del usuario
export const getUserProfile = async (userId = null) => {
  try {
    const currentUser = getCurrentUser();
    const targetUserId = userId || (currentUser ? currentUser.uid : null);
    
    if (!targetUserId) {
      throw new Error('Usuario no autenticado');
    }

    const userRef = doc(db, USERS_COLLECTION, targetUserId);
    const userSnap = await getDoc(userRef);

    if (userSnap.exists()) {
      console.log('✅ Perfil del usuario:', userSnap.data());
      return userSnap.data();
    } else {
      console.log('⚠️ Perfil del usuario no existe');
      return null;
    }
  } catch (error) {
    console.error('❌ Error al obtener perfil:', error);
    throw error;
  }
};

// Función para obtener solicitudes de amistad pendientes (SOLO las que yo recibí)
export const getPendingFriendRequests = async (userId = null) => {
  try {
    const currentUser = getCurrentUser();
    const targetUserId = userId || (currentUser ? currentUser.uid : null);
    
    if (!targetUserId) {
      throw new Error('Usuario no autenticado');
    }

    const friendsRef = collection(db, USERS_COLLECTION, targetUserId, 'friends');
    // Solo solicitudes de tipo 'incoming' (que yo recibí) y status 'pending'
    const q = query(friendsRef, where('type', '==', 'incoming'), where('status', '==', 'pending'));
    const querySnapshot = await getDocs(q);
    
    const pendingRequests = [];
    querySnapshot.forEach((doc) => {
      pendingRequests.push({
        id: doc.id,
        ...doc.data()
      });
    });

    console.log(`✅ Se obtuvieron ${pendingRequests.length} solicitudes pendientes recibidas`);
    return pendingRequests;
  } catch (error) {
    console.error('❌ Error al obtener solicitudes pendientes:', error);
    throw error;
  }
};

// Función para aceptar una solicitud de amistad
export const acceptFriendRequest = async (friendId) => {
  try {
    const currentUser = getCurrentUser();
    if (!currentUser) {
      throw new Error('Usuario no autenticado');
    }

    // Actualizar el estado a "accepted" en la colección del usuario actual
    const friendRef = doc(db, USERS_COLLECTION, currentUser.uid, 'friends', friendId);
    await setDoc(friendRef, {
      status: 'accepted',
      acceptedAt: Timestamp.now()
    }, { merge: true });

    console.log('✅ Solicitud de amistad aceptada');
  } catch (error) {
    console.error('❌ Error al aceptar solicitud de amistad:', error);
    throw error;
  }
};

// Función para rechazar una solicitud de amistad
export const rejectFriendRequest = async (friendId) => {
  try {
    const currentUser = getCurrentUser();
    if (!currentUser) {
      throw new Error('Usuario no autenticado');
    }

    // Actualizar el estado a "blocked" o borrar
    const friendRef = doc(db, USERS_COLLECTION, currentUser.uid, 'friends', friendId);
    await setDoc(friendRef, {
      status: 'blocked',
      blockedAt: Timestamp.now()
    }, { merge: true });

    console.log('✅ Solicitud de amistad rechazada');
  } catch (error) {
    console.error('❌ Error al rechazar solicitud de amistad:', error);
    throw error;
  }
};

// Función para removr un amigo (unfriend)
export const removeFriend = async (friendId) => {
  try {
    const currentUser = getCurrentUser();
    if (!currentUser) {
      throw new Error('Usuario no autenticado');
    }

    const friendRef = doc(db, USERS_COLLECTION, currentUser.uid, 'friends', friendId);
    await deleteDoc(friendRef);

    console.log('✅ Amigo removido');
  } catch (error) {
    console.error('❌ Error al remover amigo:', error);
    throw error;
  }
};
