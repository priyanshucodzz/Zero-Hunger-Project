import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { donationAPI } from '@/lib/api';
import { MapPin, Clock, Package, User } from 'lucide-react';
import { format } from 'date-fns';

export default function DonationDetails() {
  const { id } = useParams();
  const { t } = useTranslation();

  const { data, isLoading } = useQuery({
    queryKey: ['donation', id],
    queryFn: () => donationAPI.getById(id),
  });

  if (isLoading) {
    return <div className="container page-container text-center">{t('common.loading')}</div>;
  }

  const donation = data?.data;

  return (
    <div className="details-container">
      <div className="details-card">
        <div className="details-header">
          <h1 className="details-title">{donation.foodType}</h1>
          <span className={`details-status ${
            donation.status === 'open' ? 'status-open' :
            donation.status === 'delivered' ? 'status-delivered' :
            'status-claimed'
          }`}>
            {donation.status}
          </span>
        </div>

        <div className="details-grid">
          <div className="details-section">
            <div className="detail-item">
              <Package className="detail-icon" />
              <div>
                <p className="detail-label">Quantity</p>
                <p className="detail-value">{donation.quantityKg} kg</p>
              </div>
            </div>

            <div className="detail-item">
              <User className="detail-icon" />
              <div>
                <p className="detail-label">Servings</p>
                <p className="detail-value">{donation.servings || 'Not specified'}</p>
              </div>
            </div>

            <div>
              <p className="detail-label mb-1">Food Type</p>
              <div className="flex gap-2">
                <span className="badge">
                  {donation.veg ? '🥬 Vegetarian' : '🍗 Non-Vegetarian'}
                </span>
                {donation.packaged && (
                  <span className="badge">
                    📦 Packaged
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="details-section">
            <div className="detail-item-start">
              <MapPin className="detail-icon mt-1" />
              <div>
                <p className="detail-label">Pickup Address</p>
                <p className="detail-value">{donation.pickupAddress}</p>
              </div>
            </div>

            <div className="detail-item-start">
              <Clock className="detail-icon-orange mt-1" />
              <div>
                <p className="detail-label">Expires At</p>
                <p className="detail-value text-orange">
                  {format(new Date(donation.expiresAt), 'PPp')}
                </p>
              </div>
            </div>
          </div>
        </div>

        {donation.notes && (
          <div className="divider">
            <h3 className="section-title">Additional Notes</h3>
            <p className="text-gray">{donation.notes}</p>
          </div>
        )}

        <div className="divider">
          <h3 className="section-title">Donor Information</h3>
          <p className="text-gray">
            {donation.donor?.name} • {donation.donor?.phone}
          </p>
        </div>

        {donation.status === 'open' && (
          <div className="mt-8">
            <button className="claim-btn">
              Claim This Donation
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
