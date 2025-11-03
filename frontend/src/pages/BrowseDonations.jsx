import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { donationAPI } from '@/lib/api';
import { MapPin, Clock } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

export default function BrowseDonations() {
  const { t } = useTranslation();
  const [filters, setFilters] = useState({
    status: 'open',
    veg: undefined,
  });

  const { data, isLoading } = useQuery({
    queryKey: ['donations', filters],
    queryFn: () => donationAPI.getAll(filters),
  });

  return (
    <div className="container page-container">
      <h1 className="page-title">Browse Food Donations</h1>

      {/* Filters */}
      <div className="filters">
        <select
          value={filters.status}
          onChange={(e) => setFilters({ ...filters, status: e.target.value })}
          className="form-select"
        >
          <option value="open">Open</option>
          <option value="claimed">Claimed</option>
          <option value="assigned">Assigned</option>
          <option value="delivered">Delivered</option>
        </select>

        <select
          value={filters.veg ?? ''}
          onChange={(e) => setFilters({ ...filters, veg: e.target.value === '' ? undefined : e.target.value === 'true' })}
          className="form-select"
        >
          <option value="">All Food Types</option>
          <option value="true">Vegetarian Only</option>
          <option value="false">Non-Vegetarian</option>
        </select>
      </div>

      {/* Donations Grid */}
      {isLoading ? (
        <div className="loading">{t('common.loading')}</div>
      ) : (
        <div className="grid grid-cols-3">
          {data?.data?.map((donation) => (
            <Link
              key={donation.id}
              to={`/donations/${donation.id}`}
              className="card-link donation-card"
            >
              <div className="donation-card-content">
                <div className="donation-header">
                  <h3 className="donation-title">{donation.foodType}</h3>
                  <span className={`donation-status status-${donation.status}`}>
                    {donation.status}
                  </span>
                </div>

                <div className="donation-details">
                  <p className="donation-detail-item">
                    <span style={{fontWeight: 600}}>{donation.quantityKg} kg</span>
                    <span>•</span>
                    <span>{donation.veg ? '🥬 Veg' : '🍗 Non-Veg'}</span>
                    {donation.packaged && <span>• 📦 Packaged</span>}
                  </p>

                  <p className="donation-detail-item donation-location">
                    <MapPin size={14} />
                    {donation.distanceKm ? `${donation.distanceKm.toFixed(1)} km away` : 'Location available'}
                  </p>

                  <p className="donation-detail-item donation-expiry">
                    <Clock size={14} />
                    Expires {formatDistanceToNow(new Date(donation.expiresAt), { addSuffix: true })}
                  </p>

                  <p className="donation-donor">
                    By {donation.donorName || 'Anonymous'}
                  </p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}

      {data?.data?.length === 0 && (
        <div className="empty-state">
          No donations found. Try adjusting your filters.
        </div>
      )}
    </div>
  );
}
