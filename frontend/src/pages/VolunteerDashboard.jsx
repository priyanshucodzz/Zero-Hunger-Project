import { useQuery } from '@tanstack/react-query';
import { deliveryAPI } from '@/lib/api';
import { Truck, CheckCircle, Clock } from 'lucide-react';

export default function VolunteerDashboard() {
  const { data: deliveries } = useQuery({
    queryKey: ['myDeliveries'],
    queryFn: () => deliveryAPI.getMyDeliveries(),
  });

  const activeDeliveries = deliveries?.data?.filter(d => 
    ['assigned', 'en_route', 'picked_up'].includes(d.status)
  ) || [];

  const completedDeliveries = deliveries?.data?.filter(d => 
    d.status === 'delivered'
  ) || [];

  return (
    <div className="volunteer-container">
      <h1 className="volunteer-title">Volunteer Dashboard 🚚</h1>

      {/* Active Deliveries */}
      <div className="mb-8">
        <h2 className="section-header">
          <Truck style={{color: '#16a34a'}} />
          Active Deliveries
        </h2>
        {activeDeliveries.length > 0 ? (
          <div className="grid md:grid-cols-2 gap-6">
            {activeDeliveries.map((delivery) => (
              <div key={delivery.id} className="delivery-card">
                <div className="delivery-header">
                  <div>
                    <h3 className="delivery-title">{delivery.donation?.foodType}</h3>
                    <p className="delivery-quantity">{delivery.donation?.quantityKg} kg</p>
                  </div>
                  <span className={`delivery-status ${
                    delivery.status === 'assigned' ? 'status-assigned' :
                    delivery.status === 'en_route' ? 'status-en-route' :
                    'status-picked-up'
                  }`}>
                    {delivery.status}
                  </span>
                </div>

                <div className="delivery-details">
                  <p><strong>Pickup:</strong> {delivery.donation?.pickupAddress}</p>
                  <p><strong>Deliver to:</strong> {delivery.claim?.organization?.name}</p>
                </div>

                <button className="delivery-action-btn">
                  View Details & Track
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="empty-state-box">
            <Clock size={48} className="empty-state-icon" />
            <p>No active deliveries. Check back soon for new assignments!</p>
          </div>
        )}
      </div>

      {/* Completed Deliveries */}
      <div>
        <h2 className="section-header">
          <CheckCircle style={{color: '#16a34a'}} />
          Completed Deliveries ({completedDeliveries.length})
        </h2>
        {completedDeliveries.length > 0 ? (
          <div className="completed-list">
            {completedDeliveries.slice(0, 5).map((delivery) => (
              <div key={delivery.id} className="completed-item">
                <div>
                  <p className="font-semibold">{delivery.donation?.foodType}</p>
                  <p className="text-sm text-gray-light">
                    {delivery.donation?.quantityKg} kg • {delivery.claim?.organization?.name}
                  </p>
                </div>
                <span className="completed-label">✓ Delivered</span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-light">No completed deliveries yet.</p>
        )}
      </div>
    </div>
  );
}
