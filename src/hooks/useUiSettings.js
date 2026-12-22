import { useCallback, useEffect, useState } from 'react';
import { readStorage, writeStorage } from '../utils/storage.js';

const MOBILE_QUERY = '(max-width: 767px)';

/** Theme and sidebar state. */
export function useUiSettings() {
  const [theme, setTheme] = useState(() => (readStorage('theme', 'dark') === 'light' ? 'light' : 'dark'));
  const [isMobile, setIsMobile] = useState(() => window.matchMedia(MOBILE_QUERY).matches);
  const [sidebarOpen, setSidebarOpen] = useState(
    () => !window.matchMedia(MOBILE_QUERY).matches && readStorage('sidebarOpen', true),
  );

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    writeStorage('theme', theme);
  }, [theme]);

  // On mobile the sidebar is a drawer that starts closed.
  useEffect(() => {
    const query = window.matchMedia(MOBILE_QUERY);
    const handleChange = () => {
      setIsMobile(query.matches);
      setSidebarOpen(!query.matches && readStorage('sidebarOpen', true));
    };
    query.addEventListener('change', handleChange);
    return () => query.removeEventListener('change', handleChange);
  }, []);

  const toggleTheme = useCallback(() => setTheme((current) => (current === 'dark' ? 'light' : 'dark')), []);

  const toggleSidebar = useCallback(() => {
    if (!isMobile) writeStorage('sidebarOpen', !sidebarOpen);
    setSidebarOpen(!sidebarOpen);
  }, [isMobile, sidebarOpen]);

  const closeDrawer = useCallback(() => {
    if (isMobile) setSidebarOpen(false);
  }, [isMobile]);

  return { theme, toggleTheme, isMobile, sidebarOpen, toggleSidebar, closeDrawer };
}
