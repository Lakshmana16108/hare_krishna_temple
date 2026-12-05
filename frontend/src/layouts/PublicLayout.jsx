import { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { publicApi } from '../services/api';

export default function PublicLayout() {
  const { pathname } = useLocation();
  const [footerData, setFooterData] = useState({ contact: null, darshan: null });

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);

  useEffect(() => {
    let active = true;
    Promise.all([publicApi.getContact(), publicApi.getDarshan()])
      .then(([contactRes, darshanRes]) => {
        if (!active) return;
        setFooterData({
          contact: contactRes.contact,
          darshan: darshanRes.timings,
        });
      })
      .catch(() => {
        // Footer gracefully renders fallback address if backend is offline
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-temple-bg text-temple-brown">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer contact={footerData.contact} darshan={footerData.darshan} />
    </div>
  );
}
