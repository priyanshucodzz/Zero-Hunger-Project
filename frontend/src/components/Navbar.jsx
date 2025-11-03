import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Menu, X, User, LogOut } from 'lucide-react';
import { useState } from 'react';
import useAuthStore from '@/store/authStore';

export default function Navbar() {
  const { t, i18n } = useTranslation();
  const { isAuthenticated, user, logout } = useAuthStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const toggleLanguage = () => {
    const newLang = i18n.language === 'en' ? 'hi' : 'en';
    i18n.changeLanguage(newLang);
    localStorage.setItem('language', newLang);
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        {/* Logo */}
        <Link to="/" className="navbar-logo">
          <span className="navbar-logo-icon">🍲</span>
          <span className="navbar-logo-text">{t('app.name')}</span>
        </Link>

        {/* Desktop Menu */}
        <div className="navbar-menu">
          <Link to="/browse" className="navbar-link">{t('nav.browse')}</Link>
          
          {isAuthenticated ? (
            <>
              <Link to="/donate" className="navbar-link">{t('nav.donate')}</Link>
              <Link to="/volunteer" className="navbar-link">{t('nav.volunteer')}</Link>
              <Link to="/dashboard" className="navbar-link">{t('nav.dashboard')}</Link>
              <Link to="/profile" className="navbar-link navbar-user">
                <User size={18} />
                <span>{user?.name}</span>
              </Link>
              <button onClick={logout} className="navbar-logout">
                <LogOut size={18} />
                <span>{t('nav.logout')}</span>
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="navbar-link">{t('nav.login')}</Link>
              <Link to="/register" className="btn btn-primary">
                {t('nav.register')}
              </Link>
            </>
          )}
          
          <button onClick={toggleLanguage} className="navbar-lang-btn">
            {i18n.language === 'en' ? 'हिं' : 'EN'}
          </button>
        </div>

        {/* Mobile Menu Button */}
        <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="navbar-mobile-toggle">
          {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Menu */}
      <div className={`navbar-mobile-menu ${mobileMenuOpen ? 'active' : ''}`}>
        <div className="container">
          <Link to="/browse" className="navbar-link">{t('nav.browse')}</Link>
          {isAuthenticated ? (
            <>
              <Link to="/donate" className="navbar-link">{t('nav.donate')}</Link>
              <Link to="/volunteer" className="navbar-link">{t('nav.volunteer')}</Link>
              <Link to="/dashboard" className="navbar-link">{t('nav.dashboard')}</Link>
              <Link to="/profile" className="navbar-link">{t('nav.profile')}</Link>
              <button onClick={logout} className="navbar-logout">{t('nav.logout')}</button>
            </>
          ) : (
            <>
              <Link to="/login" className="navbar-link">{t('nav.login')}</Link>
              <Link to="/register" className="navbar-link">{t('nav.register')}</Link>
            </>
          )}
          <button onClick={toggleLanguage}>{i18n.language === 'en' ? 'हिंदी' : 'English'}</button>
        </div>
      </div>
    </nav>
  );
}
