import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Heart, Users, TrendingUp, MapPin } from 'lucide-react';

export default function Home() {
  const { t } = useTranslation();

  return (
    <div>
      {/* Hero Section */}
      <section className="hero">
        <div className="container">
          <h1 className="hero-title">{t('app.name')}</h1>
          <p className="hero-subtitle">{t('app.tagline')}</p>
          <div className="hero-buttons">
            <Link to="/register" className="btn btn-secondary btn-large">
              Get Started
            </Link>
            <Link to="/browse" className="btn btn-outline btn-large">
              Browse Donations
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="features">
        <div className="container">
          <h2 className="features-title">How It Works</h2>
          <div className="grid grid-cols-3">
            <div className="feature-item">
              <div className="feature-icon">
                <Heart size={32} />
              </div>
              <h3 className="feature-title">Donate Food</h3>
              <p className="feature-description">Restaurants, hotels, and individuals donate surplus food</p>
            </div>
            <div className="feature-item">
              <div className="feature-icon">
                <Users size={32} />
              </div>
              <h3 className="feature-title">NGOs Claim</h3>
              <p className="feature-description">Verified NGOs and shelters claim donations near them</p>
            </div>
            <div className="feature-item">
              <div className="feature-icon">
                <MapPin size={32} />
              </div>
              <h3 className="feature-title">Volunteers Deliver</h3>
              <p className="feature-description">Volunteers pick up and deliver food with live tracking</p>
            </div>
          </div>
        </div>
      </section>

      {/* Impact Stats */}
      <section className="stats">
        <div className="container">
          <h2 className="stats-title">Our Impact</h2>
          <div className="grid grid-cols-4">
            <div className="stat-item">
              <div className="stat-number">10K+</div>
              <div className="stat-label">Kg Food Saved</div>
            </div>
            <div className="stat-item">
              <div className="stat-number">20K+</div>
              <div className="stat-label">People Fed</div>
            </div>
            <div className="stat-item">
              <div className="stat-number">43K+</div>
              <div className="stat-label">Kg CO₂ Reduced</div>
            </div>
            <div className="stat-item">
              <div className="stat-number">500+</div>
              <div className="stat-label">Active Volunteers</div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="cta">
        <div className="container">
          <h2 className="cta-title">Join the Movement</h2>
          <p className="cta-subtitle">Together, we can end hunger in our communities</p>
          <Link to="/register" className="btn btn-secondary btn-large">
            Sign Up Now
          </Link>
        </div>
      </section>
    </div>
  );
}
