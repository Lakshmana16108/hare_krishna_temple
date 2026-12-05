import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Clock,
  Sparkles,
  Calendar,
  BookOpen,
  Bell,
  ScrollText,
  MapPin,
  Languages,
  Image,
  Settings,
  LogOut,
  ExternalLink,
  Menu,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import OverviewTab from './tabs/OverviewTab';
import DarshanTab from './tabs/DarshanTab';
import SundayTab from './tabs/SundayTab';
import FestivalsTab from './tabs/FestivalsTab';
import ClassesTab from './tabs/ClassesTab';
import AnnouncementsTab from './tabs/AnnouncementsTab';
import PrabhupadaTab from './tabs/PrabhupadaTab';
import ContactTab from './tabs/ContactTab';
import TranslationsTab from './tabs/TranslationsTab';
import MediaTab from './tabs/MediaTab';
import SettingsTab from './tabs/SettingsTab';

const MODULES = [
  { id: 'overview', label: 'Dashboard Overview', icon: LayoutDashboard },
  { id: 'darshan', label: 'Daily Darshan Timings', icon: Clock },
  { id: 'sunday', label: 'Sunday Love Feast', icon: Sparkles },
  { id: 'festivals', label: 'Festival Management', icon: Calendar },
  { id: 'classes', label: 'Spiritual Classes', icon: BookOpen },
  { id: 'announcements', label: 'Announcements', icon: Bell },
  { id: 'prabhupada', label: 'Śrīla Prabhupāda Content', icon: ScrollText },
  { id: 'contact', label: 'Temple Contact Details', icon: MapPin },
  { id: 'translations', label: 'Website Language Content', icon: Languages },
  { id: 'media', label: 'Image Management', icon: Image },
  { id: 'settings', label: 'Admin Account Settings', icon: Settings },
];

export default function AdminDashboardPage() {
  const { admin, loading, logout } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!loading && !admin) {
      navigate('/admin/login', { replace: true });
    }
  }, [admin, loading, navigate]);

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login', { replace: true });
  };

  if (loading || !admin) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-temple-bg text-temple-grey">
        Checking administrator session...
      </div>
    );
  }

  const renderTab = () => {
    switch (activeTab) {
      case 'overview':
        return <OverviewTab onSelectTab={setActiveTab} />;
      case 'darshan':
        return <DarshanTab />;
      case 'sunday':
        return <SundayTab />;
      case 'festivals':
        return <FestivalsTab />;
      case 'classes':
        return <ClassesTab />;
      case 'announcements':
        return <AnnouncementsTab />;
      case 'prabhupada':
        return <PrabhupadaTab />;
      case 'contact':
        return <ContactTab />;
      case 'translations':
        return <TranslationsTab />;
      case 'media':
        return <MediaTab />;
      case 'settings':
        return <SettingsTab />;
      default:
        return <OverviewTab onSelectTab={setActiveTab} />;
    }
  };

  return (
    <div className="min-h-screen bg-temple-bg flex flex-col">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-white border-b border-temple-border px-4 sm:px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="lg:hidden p-2 rounded-lg border border-temple-border text-temple-brown cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
          <div>
            <h1 className="text-base sm:text-lg font-bold text-temple-brown">
              Hare Krishna Temple Tirunelveli — Admin
            </h1>
            <p className="text-xs text-temple-grey hidden sm:block">
              Signed in as {admin.full_name} ({admin.role})
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-temple-border text-xs sm:text-sm font-medium text-temple-brown hover:bg-temple-cream"
          >
            <span>View Website</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-temple-cream text-temple-brown border border-temple-border text-xs sm:text-sm font-medium hover:text-red-700 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </header>

      <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Sidebar Navigation */}
        <aside
          className={`lg:col-span-3 devotional-card p-3 space-y-1 ${
            mobileMenuOpen ? 'block' : 'hidden lg:block'
          }`}
        >
          {MODULES.map((mod) => {
            const Icon = mod.icon;
            const active = activeTab === mod.id;
            return (
              <button
                key={mod.id}
                type="button"
                onClick={() => {
                  setActiveTab(mod.id);
                  setMobileMenuOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors text-left cursor-pointer ${
                  active
                    ? 'bg-temple-saffron text-white'
                    : 'text-temple-brown hover:bg-temple-cream'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{mod.label}</span>
              </button>
            );
          })}
        </aside>

        {/* Active Admin Module */}
        <main className="lg:col-span-9 min-w-0">{renderTab()}</main>
      </div>
    </div>
  );
}
