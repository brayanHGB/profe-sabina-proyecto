import { db } from './config';
import { collection, getDocs, deleteDoc, doc, writeBatch } from 'firebase/firestore';

/**
 * ⚠️ FUNCIÓN DESTRUCTIVA - Limpia toda la base de datos
 * Solo usar en desarrollo
 */
export const cleanAllDatabase = async () => {
  try {
    console.log('🔄 Iniciando limpieza completa de la base de datos...');
    
    // 1. Limpiar colección 'activities' vieja
    await cleanCollection('activities');
    
    // 2. Limpiar colección 'users' (estructura nueva)
    const usersCollection = collection(db, 'users');
    const usersSnapshot = await getDocs(usersCollection);
    
    for (const userDoc of usersSnapshot.docs) {
      const userId = userDoc.id;
      
      // Limpiar subcollection 'activities'
      await cleanSubcollection('users', userId, 'activities');
      
      // Limpiar subcollection 'profile'
      await cleanSubcollection('users', userId, 'profile');
      
      // Limpiar el documento del usuario
      await deleteDoc(doc(db, 'users', userId));
    }
    
    console.log('✅ Base de datos limpiada completamente');
    return true;
  } catch (error) {
    console.error('❌ Error al limpiar la base de datos:', error);
    throw error;
  }
};

/**
 * Limpiar una colección específica
 */
const cleanCollection = async (collectionName) => {
  try {
    const collectionRef = collection(db, collectionName);
    const snapshot = await getDocs(collectionRef);
    
    const batch = writeBatch(db);
    snapshot.docs.forEach((doc) => {
      batch.delete(doc.ref);
    });
    
    await batch.commit();
    console.log(`✅ Colección "${collectionName}" limpiada (${snapshot.docs.length} documentos)`);
  } catch (error) {
    console.error(`❌ Error al limpiar "${collectionName}":`, error);
  }
};

/**
 * Limpiar una subcollection dentro de un documento
 */
const cleanSubcollection = async (parentCollection, parentId, subcollectionName) => {
  try {
    const subcollectionRef = collection(db, parentCollection, parentId, subcollectionName);
    const snapshot = await getDocs(subcollectionRef);
    
    if (snapshot.docs.length === 0) return;
    
    const batch = writeBatch(db);
    snapshot.docs.forEach((doc) => {
      batch.delete(doc.ref);
    });
    
    await batch.commit();
    console.log(`✅ Subcollection "${subcollectionName}" de usuario "${parentId}" limpiada (${snapshot.docs.length} documentos)`);
  } catch (error) {
    console.error(`❌ Error al limpiar subcollection "${subcollectionName}":`, error);
  }
};

/**
 * Limpiar solo las actividades de un usuario
 */
export const cleanUserActivities = async (userId) => {
  try {
    console.log(`🔄 Limpiando actividades del usuario ${userId}...`);
    await cleanSubcollection('users', userId, 'activities');
    console.log(`✅ Actividades del usuario ${userId} limpiadas`);
  } catch (error) {
    console.error(`❌ Error al limpiar actividades del usuario:`, error);
    throw error;
  }
};

/**
 * Limpiar solo la colección 'activities' vieja (migración)
 */
export const cleanOldActivitiesCollection = async () => {
  try {
    console.log('🔄 Limpiando colección "activities" vieja...');
    await cleanCollection('activities');
    console.log('✅ Colección vieja limpiada');
  } catch (error) {
    console.error('❌ Error al limpiar colección vieja:', error);
    throw error;
  }
};
