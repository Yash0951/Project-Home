import { useEffect, useState } from 'react';
import ClassicApp from './ClassicApp';
import AnniversaryPage from './components/anniversary/AnniversaryPage';

function isClassicPath(pathname: string): boolean {
  const clean = pathname.replace(/\/+$/, '') || '/';
  return clean === '/classic';
}

export default function App() {
  const [classicRoute, setClassicRoute] = useState<boolean>(() =>
    isClassicPath(window.location.pathname)
  );

  useEffect(() => {
    const handlePopState = () => {
      setClassicRoute(isClassicPath(window.location.pathname));
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigateToClassic = () => {
    window.history.pushState({}, '', '/classic');
    setClassicRoute(true);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const navigateToAnniversary = () => {
    window.history.pushState({}, '', '/');
    setClassicRoute(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  if (classicRoute) {
    return <ClassicApp onNavigateAnniversary={navigateToAnniversary} />;
  }

  return <AnniversaryPage onNavigateClassic={navigateToClassic} />;
}
