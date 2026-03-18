// SVG Icons para reemplazar emojis
export const EcoIcons = {
  plant: (props) => (
    <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm3.5-9c.83 0 1.5-.67 1.5-1.5S16.33 8 15.5 8 14 8.67 14 9.5s.67 1.5 1.5 1.5zm-7 0c.83 0 1.5-.67 1.5-1.5S9.33 8 8.5 8 7 8.67 7 9.5 7.67 11 8.5 11zm3.5 6.5c2.33 0 4.31-1.46 5.11-3.5H6.89c.8 2.04 2.78 3.5 5.11 3.5z"/>
    </svg>
  ),

  earth: (props) => (
    <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
    </svg>
  ),

  energy: (props) => (
    <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>
    </svg>
  ),

  water: (props) => (
    <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.32 0z"/>
    </svg>
  ),

  recycle: (props) => (
    <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path d="M7 18c-1.1 0-1.99.9-1.99 2S5.9 22 7 22s2-.9 2-2-1-2-2-2zM1 12.5h8V11H1v1.5zm8-4H1v1.5h8V8.5zm7-6.5C9.5 2 7 4.5 7 8c0 3.5 2.5 6 6 6s6-2.5 6-6-2.5-6-6-6zm0 11c-2.8 0-5-2.2-5-5s2.2-5 5-5 5 2.2 5 5-2.2 5-5 5zm8-15v1.5h8V2h-8zm0 4h8V4.5h-8V6zm0 4h8V8.5h-8v1.5z"/>
    </svg>
  ),

  trophy: (props) => (
    <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path d="M19 5h-8V3H13V1h-2v2H9v2H5c-1.1 0-2 .9-2 2v6c0 2.55 1.92 4.71 4.39 4.94.63 1.91 2.34 3.35 4.39 3.5.04.01.09.01.13.01s.09 0 .13-.01c2.05-.15 3.76-1.59 4.39-3.5C19.08 17.71 21 15.55 21 13V7c0-1.1-.9-2-2-2zm0 8c0 2.2-1.8 4-4 4h-4c-2.2 0-4-1.8-4-4V7h16v6z"/>
    </svg>
  ),

  fire: (props) => (
    <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path d="M13.5.67s.74 2.65.74 4.8c0 2.06-1.35 3.73-3.41 3.73-2.07 0-3.63-1.67-3.63-3.73l.03-.36C5.21 7.51 4 10.62 4 14c0 4.42 3.58 8 8 8s8-3.58 8-8C20 8.61 17.41 2.08 13.5.67zM12 19c-3.35 0-6-2.57-6-6 0-1.25.25-2.45.75-3.51.32.36.75.59 1.26.59 1.66 0 3-1.34 3-3 0-.71-.29-1.36-.74-1.81 1.13.65 2.40 1.64 3.74 3.67 1.23 1.86 1.99 4.38 1.99 7.26 0 3.43-2.65 6-6 6z"/>
    </svg>
  ),

  checkmark: (props) => (
    <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z"/>
    </svg>
  ),

  chart: (props) => (
    <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path d="M5 9.2h3V19H5zM10.6 5h2.8v14h-2.8zm5.6 8H19v6h-2.8z"/>
    </svg>
  ),
};

// Componente que renderiza el SVG con estilos
export const Icon = ({ name, size = 24, className = "", ...props }) => {
  const icon = EcoIcons[name];
  if (!icon) return null;

  return (
    <span className={`svg-icon ${className}`} style={{ width: size, height: size, display: 'inline-flex', alignItems: 'center' }} {...props}>
      {icon({ width: '100%', height: '100%' })}
    </span>
  );
};

export default Icon;
