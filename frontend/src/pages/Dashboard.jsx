import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { metricsAPI, donationAPI } from '@/lib/api';
import useAuthStore from '@/store/authStore';
import { Package, Users, TrendingUp, Leaf } from 'lucide-react';

export default function Dashboard() {
  const { t } = useTranslation();
  const { user } = useAuthStore();

  const { data: metrics } = useQuery({
    queryKey: ['metrics', user?.id],
    queryFn: () => metricsAPI.getSummary({ userId: user?.id }),
  });

  const { data: myDonations } = useQuery({
    queryKey: ['myDonations'],
    queryFn: () => donationAPI.getAll({ donorId: user?.id, limit: 5 }),
    enabled: user?.roles?.includes('donor'),
  });

  const stats = metrics?.data || {};

  return (
    <div className="container page-container">
      <h1 className="page-title">Welcome back, {user?.name}! 👋</h1>

      {/* Stats Grid */}
      <div className="grid grid-cols-4 mb-8">
        <div className="card">
          <div className="flex items-center justify-between mb-2">
            <Package style={{color: '#16a34a'}} size={32} />
            <span style={{fontSize: '1.5rem', fontWeight: 'bold'}}>{stats.kgSaved || 0}</span>
          </div>
          <p style={{color: '#6b7280'}}>{t('metrics.kgSaved')}</p>
        </div>

        <div className="card">
          <div className="flex items-center justify-between mb-2">
            <Users style={{color: '#2563eb'}} size={32} />
            <span style={{fontSize: '1.5rem', fontWeight: 'bold'}}>{stats.peopleFed || 0}</span>
          </div>
          <p style={{color: '#6b7280'}}>{t('metrics.peopleFed')}</p>
        </div>

        <div className="card">
          <div className="flex items-center justify-between mb-2">
            <Leaf style={{color: '#16a34a'}} size={32} />
            <span style={{fontSize: '1.5rem', fontWeight: 'bold'}}>{stats.co2ReducedKg || 0}</span>
          </div>
          <p style={{color: '#6b7280'}}>{t('metrics.co2Reduced')}</p>
        </div>

        <div className="card">
          <div className="flex items-center justify-between mb-2">
            <TrendingUp style={{color: '#ea580c'}} size={32} />
            <span style={{fontSize: '1.5rem', fontWeight: 'bold'}}>{stats.totalDonations || 0}</span>
          </div>
          <p style={{color: '#6b7280'}}>{t('metrics.donations')}</p>
        </div>
      </div>

      {/* Recent Donations */}
      {user?.roles?.includes('donor') && (
        <div className="card">
          <h2 style={{fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '1rem'}}>Your Recent Donations</h2>
          {myDonations?.data?.length > 0 ? (
            <div className="space-y-4">
              {myDonations.data.map((donation) => (
                <div key={donation.id} style={{borderLeft: '4px solid #16a34a', paddingLeft: '1rem', paddingTop: '0.5rem', paddingBottom: '0.5rem'}}>
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 style={{fontWeight: 600}}>{donation.foodType}</h3>
                      <p style={{fontSize: '0.875rem', color: '#6b7280'}}>
                        {donation.quantityKg} kg • {donation.veg ? '🥬 Veg' : '🍗 Non-Veg'}
                      </p>
                    </div>
                    <span className={`donation-status status-${donation.status}`} style={{borderRadius: '9999px'}}>
                      {donation.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p style={{color: '#6b7280'}}>No donations yet. Start making a difference!</p>
          )}
        </div>
      )}

      {/* Badges */}
      {stats.badges?.length > 0 && (
        <div className="card mt-8">
          <h2 style={{fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '1rem'}}>Your Badges 🏆</h2>
          <div className="flex flex-wrap gap-4">
            {stats.badges.map((badge, idx) => (
              <div key={idx} style={{background: 'linear-gradient(to right, #facc15, #f97316)', color: 'white', padding: '0.5rem 1rem', borderRadius: '9999px'}}>
                {badge.name}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
