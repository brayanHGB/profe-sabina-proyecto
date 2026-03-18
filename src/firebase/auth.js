import { auth } from './config';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  signOut,
  signInWithPopup,
  updateProfile,
  onAuthStateChanged 
} from 'firebase/auth';
import { googleProvider } from './config';
import { db } from './config';
import { doc, setDoc, Timestamp } from 'firebase/firestore';

// Función para convertir códigos de error a mensajes amigables
const getErrorMessage = (errorCode) => {
  switch (errorCode) {
    case 'auth/user-not-found':
      return 'No existe un usuario con este email';
    case 'auth/wrong-password':
      return 'Contraseña incorrecta';
    case 'auth/invalid-credential':
      return 'Email o contraseña incorrectos. Verifica tus datos.';
    case 'auth/email-already-in-use':
      return 'Este email ya está registrado';
    case 'auth/weak-password':
      return 'La contraseña debe tener al menos 6 caracteres';
    case 'auth/invalid-email':
      return 'El email no es válido';
    case 'auth/user-disabled':
      return 'Esta cuenta ha sido deshabilitada';
    case 'auth/too-many-requests':
      return 'Demasiados intentos fallidos. Intenta más tarde';
    case 'auth/popup-closed-by-user':
      return 'Ventana de Google cerrada por el usuario';
    case 'auth/operation-not-allowed':
      return 'Esta operación no está permitida. Contacta al administrador.';
    case 'auth/invalid-api-key':
      return 'Error de configuración. Contacta al administrador.';
    default:
      return 'Error en la autenticación. Intenta nuevamente';
  }
};

export const registerWithEmail = async (email, password, displayName) => {
  try {
    const result = await createUserWithEmailAndPassword(auth, email, password);
    
    // Actualizar el perfil con el nombre del usuario
    if (displayName) {
      await updateProfile(result.user, { displayName });
    }
    
    // ✨ NUEVO: Crear documento de usuario en Firestore con todos los datos
    try {
      const userRef = doc(db, 'users', result.user.uid);
      await setDoc(userRef, {
        uid: result.user.uid,
        email: email,
        fullName: displayName || email,
        emailNotifications: true,
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now()
      }, { merge: true });
      console.log('✅ Documento de usuario creado en Firestore:', result.user.uid);
    } catch (firestoreError) {
      console.error('⚠️ Error creando documento de usuario en Firestore:', firestoreError);
      // No lanzar error aquí, el registro en Auth fue exitoso
    }
    
    return {
      success: true,
      user: result.user,
      message: 'Usuario registrado exitosamente'
    };
  } catch (error) {
    console.error('Error al registrar usuario:', error);
    return {
      success: false,
      error: error.code,
      message: getErrorMessage(error.code)
    };
  }
};

// Iniciar sesión con email y password
export const loginWithEmail = async (email, password) => {
  try {
    const result = await signInWithEmailAndPassword(auth, email, password);
    return {
      success: true,
      user: result.user,
      message: 'Sesión iniciada exitosamente'
    };
  } catch (error) {
    console.error('Error al iniciar sesión:', error);
    return {
      success: false,
      error: error.code,
      message: getErrorMessage(error.code)
    };
  }
};

// Iniciar sesión con Google
export const loginWithGoogle = async () => {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    
    // ✨ NUEVO: Crear/actualizar documento de usuario en Firestore
    try {
      const userRef = doc(db, 'users', result.user.uid);
      await setDoc(userRef, {
        uid: result.user.uid,
        email: result.user.email,
        fullName: result.user.displayName || result.user.email,
        emailNotifications: true,
        photoURL: result.user.photoURL || '',
        updatedAt: Timestamp.now()
      }, { merge: true });
      console.log('✅ Documento de usuario Google actualizado en Firestore:', result.user.uid);
    } catch (firestoreError) {
      console.error('⚠️ Error actualizando documento de usuario en Firestore:', firestoreError);
      // No lanzar error aquí, el login con Google fue exitoso
    }
    
    return {
      success: true,
      user: result.user,
      message: 'Sesión iniciada con Google exitosamente'
    };
  } catch (error) {
    console.error('Error al iniciar sesión con Google:', error);
    return {
      success: false,
      error: error.code,
      message: getErrorMessage(error.code)
    };
  }
};

// Cerrar sesión
export const logout = async () => {
  try {
    await signOut(auth);
    return {
      success: true,
      message: 'Sesión cerrada exitosamente'
    };
  } catch (error) {
    console.error('Error al cerrar sesión:', error);
    return {
      success: false,
      error: error.code,
      message: 'Error al cerrar sesión'
    };
  }
};

// Obtener usuario actual
export const getCurrentUser = () => {
  return auth.currentUser;
};

// Observador de cambios de autenticación
export const onAuthStateChange = (callback) => {
  return onAuthStateChanged(auth, callback);
};
