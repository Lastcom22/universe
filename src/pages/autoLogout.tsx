import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { signOut } from 'next-auth/react';

const InactivityTimeout = 20; // 1 minuto en segundos

const AutoLogout: React.FC = () => {
  const [lastActivity, setLastActivity] = useState<number>(Date.now() / 1000);
  const router = useRouter();

  useEffect(() => {
    const resetTimer = () => {
      setLastActivity(Date.now() / 1000);
    };

    const checkInactivity = () => {
      const currentTime = Date.now() / 1000;
      const elapsedTime = currentTime - lastActivity;

      if (elapsedTime > InactivityTimeout) {
        signOut().catch((err) => console.error(err));
      }
    };

    const activityEvents = ['mousemove', 'keydown', 'mousedown', 'touchstart'];

    activityEvents.forEach((event) => {
      window.addEventListener(event, resetTimer);
    });

    const inactivityTimer = setInterval(checkInactivity, 1000); // Verificar cada segundo

    return () => {
      clearInterval(inactivityTimer);

      activityEvents.forEach((event) => {
        window.removeEventListener(event, resetTimer);
      });
    };
  }, [lastActivity, router]);

  return <></>; // Este componente no renderiza nada en la interfaz
};

export default AutoLogout;
