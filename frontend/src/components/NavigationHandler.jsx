import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export default function NavigationHandler() {
  const navigate = useNavigate();

  useEffect(() => {
    const handleNavigation = (e) => {
      const { page, location } = e.detail;
      const routes = {
        'Dashboard': '/',
        'Predict Traffic': '/predict',
        'Route Planner': '/route-planner',
        'Activity History': '/history',
        'My Profile': '/profile'
      };

      if (routes[page]) {
        navigate(routes[page], { state: { voiceLocation: location } });
      }
    };

    window.addEventListener('changePage', handleNavigation);
    return () => window.removeEventListener('changePage', handleNavigation);
  }, [navigate]);

  return null;
}
