import { useEffect, useSyncExternalStore } from 'react';

/**
 * Logo navideño temporal. Se muestra hasta el 6 de enero de 2027 inclusive
 * (hora del centro de México, UTC-6). Desde el 7 vuelve solo el logo normal.
 * Para quitarlo del todo: borrar este archivo, public/logo/navidad y su uso
 * en components/Header.tsx y vite.config.ts (__BUILD_TIME__).
 */
export const NAVIDAD_FIN = Date.parse('2027-01-07T00:00:00-06:00');

export const LOGO_NAVIDAD = {
  src: '/logo/navidad/bigcat-logo-navidad.webp',
  srcSet: '/logo/navidad/bigcat-logo-navidad.webp 1x, /logo/navidad/bigcat-logo-navidad@2x.webp 2x',
  width: 290,
  height: 320,
  favicon: '/logo/navidad/bigcat-fav-navidad.png',
};

export const esNavidad = (ahora: number = Date.now()): boolean => ahora < NAVIDAD_FIN;

// Fecha del build (react-snap genera el HTML en ese momento): la primera
// hidratación usa este valor para coincidir con el HTML prerenderizado.
declare const __BUILD_TIME__: number;
const NAVIDAD_EN_BUILD = esNavidad(typeof __BUILD_TIME__ === 'number' ? __BUILD_TIME__ : Date.now());

const noSuscribir = () => () => {};

/** true mientras dure el logo navideño; si lo es, también cambia el favicon. */
export function useNavidad(): boolean {
  const navidad = useSyncExternalStore(noSuscribir, () => esNavidad(), () => NAVIDAD_EN_BUILD);

  useEffect(() => {
    // Durante el prerender de react-snap no: quedaría fijo en el HTML.
    if (!navidad || !esNavidad() || navigator.userAgent === 'ReactSnap') return;
    // Un <link> propio al final del <head>: el navegador usa el último ícono.
    const link = document.createElement('link');
    link.rel = 'icon';
    link.type = 'image/png';
    link.href = LOGO_NAVIDAD.favicon;
    document.head.appendChild(link);
    return () => link.remove();
  }, [navidad]);

  return navidad;
}
