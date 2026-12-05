import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTranslation } from '../../context/LanguageContext';
import { useTheme } from '../../context/ThemeContext';

const SECTION_LABEL_KEYS: Record<string, string> = {
  dashboard: 'nav.dashboard',
  catalogue: 'nav.catalogue',
  acquisitions: 'nav.acquisitions',
  students: 'nav.students',
  circulation: 'nav.circulation',
  visits: 'nav.visits',
  reports: 'nav.reports',
  settings: 'nav.settings',
};

export default function TopBar({ currentSection }: { currentSection: string }) {
  const { t } = useTranslation();
  const { theme, setTheme } = useTheme();
  const { language, setLanguage } = useTranslation();
  const { staff, signOut, lock, setupRequired } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    navigate('/sign-in');
  };

  const handleLock = async () => {
    await lock();
    navigate('/sign-in');
  };

  const isSetup = setupRequired === null && !staff;

  const toggleTheme = () => {
    setTheme(theme === 'light' ? 'dark' : 'light');
  };

  return (
    <header className="topbar">
      <div className="topbar-left">
        <div className="section-title">
          {t(SECTION_LABEL_KEYS[currentSection] ?? 'nav.dashboard')}
        </div>
        <div className="search-wrap">
          <input
            className="search-input"
            type="search"
            placeholder={t('nav.searchPlaceholder')}
            aria-label={t('nav.ariaSearch')}
          />
        </div>
      </div>
      <div className="topbar-right">
        <div className="theme-lang-wrap">
          <button className="btn-icon" title={t('common.theme')} onClick={toggleTheme}>
            {theme === 'light' ? '🌙' : '☀️'}
          </button>
          <button
            className="btn-icon"
            title={t('common.language')}
            onClick={() => {
              const next = language === 'en' ? 'fr' : 'en';
              setLanguage(next);
            }}
          >
            {language === 'en' ? 'EN' : 'FR'}
          </button>
        </div>
        {isSetup ? (
          <>
            <button className="btn-primary" onClick={() => navigate('/setup')}>
              {t('setup.title')}
            </button>
          </>
        ) : staff ? (
          <>
            <div className="staff-note">
              {staff.full_name} ({staff.role})
            </div>
            <button
              className="btn-icon"
              title={t('common.lock')}
              onClick={handleLock}
              style={{ marginLeft: 6 }}
            >
              {t('common.lock')}
            </button>
            <button
              className="btn-icon"
              title={t('common.signOut')}
              onClick={handleSignOut}
              style={{ marginLeft: 6 }}
            >
              {t('common.signOut')}
            </button>
          </>
        ) : (
          <button className="btn-primary" onClick={() => navigate('/sign-in')}>
            {t('common.signIn')}
          </button>
        )}
      </div>
    </header>
  );
}
