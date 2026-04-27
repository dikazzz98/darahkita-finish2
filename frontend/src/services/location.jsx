class LocationService {
  constructor() {
    this.currentPosition = null;
    this.watchId = null;
    this.geocoder = null;
  }

  // Initialize geocoder
  initGeocoder() {
    if (!this.geocoder && window.google) {
      this.geocoder = new window.google.maps.Geocoder();
    }
  }

  // Get current position
  getCurrentPosition(options = {}) {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error('Geolocation is not supported by this browser'));
        return;
      }

      const defaultOptions = {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0
      };

      navigator.geolocation.getCurrentPosition(
        (position) => {
          this.currentPosition = {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
            accuracy: position.coords.accuracy,
            altitude: position.coords.altitude,
            altitudeAccuracy: position.coords.altitudeAccuracy,
            heading: position.coords.heading,
            speed: position.coords.speed,
            timestamp: position.timestamp
          };
          resolve(this.currentPosition);
        },
        (error) => {
          let errorMessage = 'Unknown error';
          switch (error.code) {
            case error.PERMISSION_DENIED:
              errorMessage = 'User denied the request for geolocation';
              break;
            case error.POSITION_UNAVAILABLE:
              errorMessage = 'Location information is unavailable';
              break;
            case error.TIMEOUT:
              errorMessage = 'The request to get user location timed out';
              break;
          }
          reject(new Error(errorMessage));
        },
        { ...defaultOptions, ...options }
      );
    });
  }

  // Watch position
  watchPosition(callback, options = {}) {
    if (!navigator.geolocation) {
      throw new Error('Geolocation is not supported by this browser');
    }

    const defaultOptions = {
      enableHighAccuracy: true,
      timeout: 10000,
      maximumAge: 0
    };

    this.watchId = navigator.geolocation.watchPosition(
      (position) => {
        const location = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
          accuracy: position.coords.accuracy,
          timestamp: position.timestamp
        };
        this.currentPosition = location;
        callback(null, location);
      },
      (error) => {
        let errorMessage = 'Unknown error';
        switch (error.code) {
          case error.PERMISSION_DENIED:
            errorMessage = 'User denied the request for geolocation';
            break;
          case error.POSITION_UNAVAILABLE:
            errorMessage = 'Location information is unavailable';
            break;
          case error.TIMEOUT:
            errorMessage = 'The request to get user location timed out';
            break;
        }
        callback(new Error(errorMessage), null);
      },
      { ...defaultOptions, ...options }
    );

    return this.watchId;
  }

  // Clear watch
  clearWatch() {
    if (this.watchId) {
      navigator.geolocation.clearWatch(this.watchId);
      this.watchId = null;
    }
  }

  // Reverse geocoding (coordinates to address)
  reverseGeocode(lat, lng) {
    return new Promise((resolve, reject) => {
      this.initGeocoder();

      if (!this.geocoder) {
        // Fallback to OpenStreetMap Nominatim if Google Maps not available
        this.reverseGeocodeNominatim(lat, lng)
          .then(resolve)
          .catch(reject);
        return;
      }

      const latlng = { lat: parseFloat(lat), lng: parseFloat(lng) };

      this.geocoder.geocode({ location: latlng }, (results, status) => {
        if (status === 'OK' && results[0]) {
          const address = this.parseGoogleAddress(results[0]);
          resolve(address);
        } else {
          reject(new Error(`Geocoder failed: ${status}`));
        }
      });
    });
  }

  // Reverse geocoding using Nominatim (OpenStreetMap)
  async reverseGeocodeNominatim(lat, lng) {
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`
      );
      const data = await response.json();

      return {
        fullAddress: data.display_name,
        street: data.address.road || '',
        city: data.address.city || data.address.town || data.address.village || '',
        district: data.address.suburb || '',
        province: data.address.state || '',
        country: data.address.country || '',
        postalCode: data.address.postcode || '',
        latitude: lat,
        longitude: lng
      };
    } catch (error) {
      throw new Error(`Nominatim geocoding failed: ${error.message}`);
    }
  }

  // Geocoding (address to coordinates)
  geocode(address) {
    return new Promise((resolve, reject) => {
      this.initGeocoder();

      if (!this.geocoder) {
        this.geocodeNominatim(address)
          .then(resolve)
          .catch(reject);
        return;
      }

      this.geocoder.geocode({ address }, (results, status) => {
        if (status === 'OK' && results[0]) {
          resolve({
            lat: results[0].geometry.location.lat(),
            lng: results[0].geometry.location.lng(),
            formattedAddress: results[0].formatted_address
          });
        } else {
          reject(new Error(`Geocoder failed: ${status}`));
        }
      });
    });
  }

  // Geocoding using Nominatim
  async geocodeNominatim(address) {
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(address)}&limit=1`
      );
      const data = await response.json();

      if (data && data[0]) {
        return {
          lat: parseFloat(data[0].lat),
          lng: parseFloat(data[0].lon),
          formattedAddress: data[0].display_name
        };
      } else {
        throw new Error('Address not found');
      }
    } catch (error) {
      throw new Error(`Nominatim geocoding failed: ${error.message}`);
    }
  }

  // Parse Google Maps address
  parseGoogleAddress(result) {
    const address = {
      fullAddress: result.formatted_address,
      street: '',
      city: '',
      district: '',
      province: '',
      country: '',
      postalCode: '',
      latitude: result.geometry.location.lat(),
      longitude: result.geometry.location.lng()
    };

    result.address_components.forEach(component => {
      const types = component.types;

      if (types.includes('route')) {
        address.street = component.long_name;
      } else if (types.includes('locality')) {
        address.city = component.long_name;
      } else if (types.includes('administrative_area_level_2')) {
        address.district = component.long_name;
      } else if (types.includes('administrative_area_level_1')) {
        address.province = component.long_name;
      } else if (types.includes('country')) {
        address.country = component.long_name;
      } else if (types.includes('postal_code')) {
        address.postalCode = component.long_name;
      }
    });

    return address;
  }

  // Calculate distance between two coordinates (Haversine formula)
  calculateDistance(lat1, lon1, lat2, lon2) {
    const R = 6371; // Earth's radius in kilometers
    const dLat = this.toRad(lat2 - lat1);
    const dLon = this.toRad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.toRad(lat1)) * Math.cos(this.toRad(lat2)) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distance = R * c;

    return {
      kilometers: Math.round(distance * 10) / 10,
      meters: Math.round(distance * 1000)
    };
  }

  // Convert degrees to radians
  toRad(degrees) {
    return degrees * (Math.PI / 180);
  }

  // Get address from coordinates
  async getAddressFromCoords(lat, lng) {
    try {
      const address = await this.reverseGeocode(lat, lng);
      return address;
    } catch (error) {
      console.error('❌ Error getting address:', error);
      return null;
    }
  }

  // Get coordinates from address
  async getCoordsFromAddress(address) {
    try {
      const coords = await this.geocode(address);
      return coords;
    } catch (error) {
      console.error('❌ Error getting coordinates:', error);
      return null;
    }
  }

  // Get current city
  async getCurrentCity() {
    try {
      const position = await this.getCurrentPosition();
      const address = await this.reverseGeocode(position.lat, position.lng);
      return address.city || address.district;
    } catch (error) {
      console.error('❌ Error getting current city:', error);
      return null;
    }
  }

  // Check if user is within radius of a location
  isWithinRadius(userLat, userLng, targetLat, targetLng, radiusKm) {
    const distance = this.calculateDistance(userLat, userLng, targetLat, targetLng);
    return distance.kilometers <= radiusKm;
  }

  // Get nearby locations within radius
  getNearbyLocations(userLat, userLng, locations, radiusKm) {
    return locations
      .map(location => ({
        ...location,
        distance: this.calculateDistance(
          userLat,
          userLng,
          location.latitude,
          location.longitude
        ).kilometers
      }))
      .filter(location => location.distance <= radiusKm)
      .sort((a, b) => a.distance - b.distance);
  }

  // Get bounding box for radius
  getBoundingBox(lat, lng, radiusKm) {
    const latChange = radiusKm / 111.32; // 1 degree latitude = 111.32 km
    const lngChange = radiusKm / (111.32 * Math.cos(this.toRad(lat)));

    return {
      minLat: lat - latChange,
      maxLat: lat + latChange,
      minLng: lng - lngChange,
      maxLng: lng + lngChange
    };
  }

  // Format distance for display
  formatDistance(distance) {
    if (distance < 1) {
      return `${Math.round(distance * 1000)} m`;
    }
    return `${distance.toFixed(1)} km`;
  }

  // Get location permission status
  async getPermissionStatus() {
    if (!navigator.permissions) {
      return 'unknown';
    }

    try {
      const result = await navigator.permissions.query({ name: 'geolocation' });
      return result.state; // 'granted', 'prompt', or 'denied'
    } catch (error) {
      console.error('❌ Error getting permission status:', error);
      return 'unknown';
    }
  }

  // Check if location services are enabled
  async isLocationEnabled() {
    try {
      await this.getCurrentPosition({ timeout: 3000 });
      return true;
    } catch (error) {
      return false;
    }
  }
}

// Create singleton instance
const locationService = new LocationService();

export default locationService;