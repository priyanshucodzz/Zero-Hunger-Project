import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { donationAPI } from '@/lib/api';

export default function CreateDonation() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  
  const [formData, setFormData] = useState({
    foodType: '',
    veg: true,
    quantityKg: '',
    servings: '',
    expiresAt: '',
    pickupAddress: '',
    geo: { lat: '', lng: '' },
    packaged: false,
    notes: '',
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const data = {
        ...formData,
        quantityKg: parseFloat(formData.quantityKg),
        servings: formData.servings ? parseInt(formData.servings) : undefined,
        geo: {
          lat: parseFloat(formData.geo.lat),
          lng: parseFloat(formData.geo.lng),
        },
      };

      await donationAPI.create(data);
      toast.success('Donation created successfully!');
      navigate('/dashboard');
    } catch (error) {
      toast.error(error.error?.message || 'Failed to create donation');
    } finally {
      setLoading(false);
    }
  };

  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setFormData({
            ...formData,
            geo: {
              lat: position.coords.latitude.toString(),
              lng: position.coords.longitude.toString(),
            },
          });
          toast.success('Location captured!');
        },
        () => toast.error('Failed to get location')
      );
    }
  };

  return (
    <div className="container page-container max-w-3xl">
      <h1 className="page-title">{t('donation.create')}</h1>

      <form onSubmit={handleSubmit} className="card space-y-6">
        <div className="form-group">
          <label className="form-label">{t('donation.foodType')} *</label>
          <input
            type="text"
            value={formData.foodType}
            onChange={(e) => setFormData({ ...formData, foodType: e.target.value })}
            placeholder="e.g., Rice & Curry, Biryani, Sandwiches"
            className="form-input"
            required
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="form-group">
            <label className="form-label">{t('donation.quantity')} *</label>
            <input
              type="number"
              step="0.1"
              value={formData.quantityKg}
              onChange={(e) => setFormData({ ...formData, quantityKg: e.target.value })}
              className="form-input"
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">{t('donation.servings')}</label>
            <input
              type="number"
              value={formData.servings}
              onChange={(e) => setFormData({ ...formData, servings: e.target.value })}
              className="form-input"
            />
          </div>
        </div>

        <div className="flex items-center space-x-6">
          <label className="flex items-center space-x-2">
            <input
              type="radio"
              checked={formData.veg}
              onChange={() => setFormData({ ...formData, veg: true })}
              className="form-radio"
            />
            <span>🥬 {t('donation.vegetarian')}</span>
          </label>
          <label className="flex items-center space-x-2">
            <input
              type="radio"
              checked={!formData.veg}
              onChange={() => setFormData({ ...formData, veg: false })}
              className="form-radio"
            />
            <span>🍗 {t('donation.nonVegetarian')}</span>
          </label>
        </div>

        <div>
          <label className="flex items-center space-x-2">
            <input
              type="checkbox"
              checked={formData.packaged}
              onChange={(e) => setFormData({ ...formData, packaged: e.target.checked })}
              className="form-checkbox"
            />
            <span>{t('donation.packaged')}</span>
          </label>
        </div>

        <div className="form-group">
          <label className="form-label">{t('donation.expiresAt')} *</label>
          <input
            type="datetime-local"
            value={formData.expiresAt}
            onChange={(e) => setFormData({ ...formData, expiresAt: e.target.value })}
            className="form-input"
            required
          />
        </div>

        <div className="form-group">
          <label className="form-label">{t('donation.pickupAddress')} *</label>
          <textarea
            value={formData.pickupAddress}
            onChange={(e) => setFormData({ ...formData, pickupAddress: e.target.value })}
            className="form-textarea"
            rows={2}
            required
          />
        </div>

        <div className="form-group">
          <label className="form-label mb-2">Location (Latitude, Longitude) *</label>
          <div className="grid grid-cols-2 gap-4">
            <input
              type="number"
              step="any"
              placeholder="Latitude"
              value={formData.geo.lat}
              onChange={(e) => setFormData({ ...formData, geo: { ...formData.geo, lat: e.target.value } })}
              className="form-input"
              required
            />
            <input
              type="number"
              step="any"
              placeholder="Longitude"
              value={formData.geo.lng}
              onChange={(e) => setFormData({ ...formData, geo: { ...formData.geo, lng: e.target.value } })}
              className="form-input"
              required
            />
          </div>
          <button
            type="button"
            onClick={getCurrentLocation}
            className="mt-2 auth-link text-sm"
          >
            📍 Use my current location
          </button>
        </div>

        <div className="form-group">
          <label className="form-label">{t('donation.notes')}</label>
          <textarea
            value={formData.notes}
            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            className="form-textarea"
            rows={3}
            maxLength={500}
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="btn btn-primary btn-full py-3"
        >
          {loading ? t('common.loading') : t('donation.submit')}
        </button>
      </form>
    </div>
  );
}
