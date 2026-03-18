import React, { createContext, useContext, useState, useEffect } from 'react';
import { onAuthStateChange, getCurrentUser } from '../firebase/auth';

// Crear el contexto
const AuthContext = createContext({});

// Proveedor del contexto
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Verificar si ya hay un usuario autenticado de forma síncrona
    const currentUser = getCurrentUser();
    if (currentUser) {
      setUser(currentUser);
      setLoading(false);
      console.log('✅ Usuario autenticado encontrado:', currentUser.email);
    }

    // Escuchar cambios en el estado de autenticación
    const unsubscribe = onAuthStateChange((authUser) => {
      if (authUser) {
        setUser(authUser);
        console.log('✅ Usuario autenticado:', authUser.email);
      } else {
        setUser(null);
        console.log('❌ Usuario no autenticado');
      }
      setLoading(false);
    });

    // Timeout de seguridad: si no se actualiza en 3 segundos, establecer loading en false
    const timeoutId = setTimeout(() => {
      setLoading(false);
      console.log('⚠️ Timeout de autenticación completado');
    }, 3000);

    // Cleanup
    return () => {
      unsubscribe();
      clearTimeout(timeoutId);
    };
  }, []);

  // Valores que se proporcionarán a los componentes
  const value = {
    user,
    loading,
    isAuthenticated: !!user,
    userId: user?.uid || null,
    userEmail: user?.email || null,
    userName: user?.displayName || user?.email || null
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

// Hook personalizado para usar el contexto
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe ser usado dentro de AuthProvider');
  }
  return context;
};
