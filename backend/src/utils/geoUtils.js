import { getDistance } from 'geolib';

/**
 * Calculate distance between two points in kilometers
 * @param {Object} point1 - {lat, lng}
 * @param {Object} point2 - {lat, lng}
 * @returns {Number} Distance in kilometers
 */
export const calculateDistance = (point1, point2) => {
  const distanceInMeters = getDistance(
    { latitude: point1.lat, longitude: point1.lng },
    { latitude: point2.lat, longitude: point2.lng }
  );
  return distanceInMeters / 1000; // Convert to km
};

/**
 * Convert {lat, lng} to MongoDB GeoJSON format
 * @param {Number} lat - Latitude
 * @param {Number} lng - Longitude
 * @returns {Object} GeoJSON Point
 */
export const toGeoJSON = (lat, lng) => {
  return {
    type: 'Point',
    coordinates: [lng, lat] // MongoDB uses [longitude, latitude]
  };
};

/**
 * Convert MongoDB GeoJSON to {lat, lng}
 * @param {Object} geoJSON - GeoJSON Point
 * @returns {Object} {lat, lng}
 */
export const fromGeoJSON = (geoJSON) => {
  if (!geoJSON || !geoJSON.coordinates) return null;
  return {
    lng: geoJSON.coordinates[0],
    lat: geoJSON.coordinates[1]
  };
};

/**
 * Calculate matching score for donation-receiver pair
 * @param {Object} donation - Donation object
 * @param {Object} receiver - Receiver/Organization object
 * @param {Number} distance - Distance in km
 * @returns {Number} Score (higher is better)
 */
export const calculateMatchScore = (donation, receiver, distance) => {
  let score = 0;

  // Distance factor (closer is better) - max 40 points
  const maxDistance = 50; // km
  const distanceScore = Math.max(0, 40 * (1 - distance / maxDistance));
  score += distanceScore;

  // Food type compatibility - 20 points
  if (receiver.foodTypes && receiver.foodTypes.includes('any')) {
    score += 20;
  } else if (donation.veg && receiver.foodTypes && receiver.foodTypes.includes('veg')) {
    score += 20;
  } else if (!donation.veg && receiver.foodTypes && receiver.foodTypes.includes('non-veg')) {
    score += 20;
  }

  // Capacity check - 20 points
  if (receiver.capacityPerDay && donation.quantityKg <= receiver.capacityPerDay) {
    score += 20;
  }

  // Urgency (time to expiry) - 20 points
  const hoursToExpiry = (new Date(donation.expiresAt) - new Date()) / (1000 * 60 * 60);
  if (hoursToExpiry <= 2) {
    score += 20; // Very urgent
  } else if (hoursToExpiry <= 4) {
    score += 15;
  } else if (hoursToExpiry <= 6) {
    score += 10;
  }

  return Math.round(score);
};
