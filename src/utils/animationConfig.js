/**
 * Configuración centralizada de animaciones AOS
 * Proporciona consistencia y precisión en todas las animaciones
 */

export const ANIMATION_CONFIG = {
    // Duraciones base (en ms)
    DURATION_FAST: 500,
    DURATION_NORMAL: 800,
    DURATION_SLOW: 1000,
    
    // Delays para secuencias (en ms)
    DELAY_BASE: 0,
    DELAY_SMALL: 50,
    DELAY_MEDIUM: 100,
    DELAY_LARGE: 150,
    
    // Easing functions predefinidas
    EASING_SMOOTH: 'ease-in-out-quart',
    EASING_SMOOTH_IN: 'ease-in-quart',
    EASING_SMOOTH_OUT: 'ease-out-quart',
    
    // Offset para trigger de animaciones
    OFFSET_TOP: 30,
    OFFSET_CENTER: 50,
    OFFSET_BOTTOM: 100,
};

/**
 * Calcular delay progresivo para elementos en secuencia
 * @param {number} index - Índice del elemento
 * @param {number} increment - Incremento de delay entre elementos (default 75ms)
 * @returns {number} delay en ms
 */
export const getProgressiveDelay = (index, increment = 75) => {
    return index * increment;
};

/**
 * Calcular delay escalonado para grillas
 * @param {number} row - Fila del elemento
 * @param {number} col - Columna del elemento
 * @param {number} cols - Número total de columnas
 * @returns {number} delay en ms
 */
export const getGridDelay = (row, col, cols) => {
    return (row * cols + col) * 50;
};

/**
 * Obtener configuración optimizada para entrada de página
 */
export const getPageAnimationConfig = () => ({
    duration: ANIMATION_CONFIG.DURATION_NORMAL,
    easing: ANIMATION_CONFIG.EASING_SMOOTH,
    offset: ANIMATION_CONFIG.OFFSET_BOTTOM,
    delay: ANIMATION_CONFIG.DELAY_BASE,
});

/**
 * Obtener configuración optimizada para cards
 */
export const getCardAnimationConfig = (index) => ({
    duration: ANIMATION_CONFIG.DURATION_NORMAL,
    easing: ANIMATION_CONFIG.EASING_SMOOTH,
    offset: ANIMATION_CONFIG.OFFSET_CENTER,
    delay: getProgressiveDelay(index),
});

/**
 * Obtener configuración optimizada para textos
 */
export const getTextAnimationConfig = (index) => ({
    duration: ANIMATION_CONFIG.DURATION_FAST,
    easing: ANIMATION_CONFIG.EASING_SMOOTH_OUT,
    offset: ANIMATION_CONFIG.OFFSET_TOP,
    delay: getProgressiveDelay(index, 50),
});

export default ANIMATION_CONFIG;
