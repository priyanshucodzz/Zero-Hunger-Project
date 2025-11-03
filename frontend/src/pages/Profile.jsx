import useAuthStore from '@/store/authStore';
import { useTranslation } from 'react-i18next';

export default function Profile() {
  const { user } = useAuthStore();
  const { t } = useTranslation();

  return (
    <div className="container page-container max-w-3xl">
      <h1 className="page-title">{t('nav.profile')}</h1>

      <div className="card space-y-6">
        <div>
          <label className="form-label" style={{color: '#6b7280'}}>Name</label>
          <p style={{fontSize: '1.125rem', fontWeight: 600}}>{user?.name}</p>
        </div>

        <div>
          <label className="form-label" style={{color: '#6b7280'}}>Phone</label>
          <p style={{fontSize: '1.125rem'}}>{user?.phone}</p>
        </div>

        {user?.email && (
          <div>
            <label className="form-label" style={{color: '#6b7280'}}>Email</label>
            <p style={{fontSize: '1.125rem'}}>{user?.email}</p>
          </div>
        )}

        <div>
          <label className="form-label" style={{color: '#6b7280'}}>Roles</label>
          <div className="flex gap-2">
            {user?.roles?.map((role) => (
              <span key={role} style={{padding: '0.25rem 0.75rem', backgroundColor: '#dcfce7', color: '#166534', borderRadius: '9999px', fontSize: '0.875rem'}}>
                {role}
              </span>
            ))}
          </div>
        </div>

        <div>
          <label className="form-label" style={{color: '#6b7280'}}>Language</label>
          <p style={{fontSize: '1.125rem', textTransform: 'capitalize'}}>{user?.language}</p>
        </div>

        <div style={{borderTop: '1px solid #e5e7eb', paddingTop: '1.5rem'}}>
          <h3 style={{fontWeight: 600, marginBottom: '1rem'}}>Your Impact</h3>
          <div className="grid grid-cols-2 gap-4">
            <div style={{backgroundColor: '#f9fafb', padding: '1rem', borderRadius: '0.5rem'}}>
              <p style={{fontSize: '1.5rem', fontWeight: 'bold', color: '#16a34a'}}>{user?.stats?.donationsCount || 0}</p>
              <p style={{fontSize: '0.875rem', color: '#6b7280'}}>Donations</p>
            </div>
            <div style={{backgroundColor: '#f9fafb', padding: '1rem', borderRadius: '0.5rem'}}>
              <p style={{fontSize: '1.5rem', fontWeight: 'bold', color: '#16a34a'}}>{user?.stats?.kgDonated || 0}</p>
              <p style={{fontSize: '0.875rem', color: '#6b7280'}}>Kg Donated</p>
            </div>
            <div style={{backgroundColor: '#f9fafb', padding: '1rem', borderRadius: '0.5rem'}}>
              <p style={{fontSize: '1.5rem', fontWeight: 'bold', color: '#16a34a'}}>{user?.stats?.peopleFed || 0}</p>
              <p style={{fontSize: '0.875rem', color: '#6b7280'}}>People Fed</p>
            </div>
            <div style={{backgroundColor: '#f9fafb', padding: '1rem', borderRadius: '0.5rem'}}>
              <p style={{fontSize: '1.5rem', fontWeight: 'bold', color: '#16a34a'}}>{user?.stats?.deliveriesCount || 0}</p>
              <p style={{fontSize: '0.875rem', color: '#6b7280'}}>Deliveries</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
