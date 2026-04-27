class StorageService {
  constructor() {
    this.storage = window.localStorage;
    this.sessionStorage = window.sessionStorage;
  }

  // Local Storage Methods

  // Set item in local storage
  set(key, value, expireIn = null) {
    try {
      const item = {
        value: value,
        timestamp: Date.now()
      };

      if (expireIn) {
        item.expireAt = Date.now() + expireIn * 1000; // expireIn in seconds
      }

      this.storage.setItem(key, JSON.stringify(item));
      return true;
    } catch (error) {
      console.error('❌ Error setting item in storage:', error);
      return false;
    }
  }

  // Get item from local storage
  get(key, defaultValue = null) {
    try {
      const item = this.storage.getItem(key);
      
      if (!item) {
        return defaultValue;
      }

      const parsed = JSON.parse(item);

      // Check if item has expired
      if (parsed.expireAt && Date.now() > parsed.expireAt) {
        this.remove(key);
        return defaultValue;
      }

      return parsed.value;
    } catch (error) {
      console.error('❌ Error getting item from storage:', error);
      return defaultValue;
    }
  }

  // Remove item from local storage
  remove(key) {
    try {
      this.storage.removeItem(key);
      return true;
    } catch (error) {
      console.error('❌ Error removing item from storage:', error);
      return false;
    }
  }

  // Clear all local storage
  clear() {
    try {
      this.storage.clear();
      return true;
    } catch (error) {
      console.error('❌ Error clearing storage:', error);
      return false;
    }
  }

  // Check if key exists in local storage
  has(key) {
    return this.storage.getItem(key) !== null;
  }

  // Get all keys from local storage
  keys() {
    return Object.keys(this.storage);
  }

  // Get storage size
  size() {
    return this.storage.length;
  }

  // Get storage usage in bytes
  getUsage() {
    let total = 0;
    for (let key in this.storage) {
      if (Object.prototype.hasOwnProperty.call(this.storage, key)) {
        total += (this.storage[key].length + key.length) * 2; // UTF-16 uses 2 bytes per character
      }
    }
    return total;
  }

  // Session Storage Methods

  // Set item in session storage
  setSession(key, value) {
    try {
      this.sessionStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (error) {
      console.error('❌ Error setting item in session storage:', error);
      return false;
    }
  }

  // Get item from session storage
  getSession(key, defaultValue = null) {
    try {
      const item = this.sessionStorage.getItem(key);
      return item ? JSON.parse(item) : defaultValue;
    } catch (error) {
      console.error('❌ Error getting item from session storage:', error);
      return defaultValue;
    }
  }

  // Remove item from session storage
  removeSession(key) {
    try {
      this.sessionStorage.removeItem(key);
      return true;
    } catch (error) {
      console.error('❌ Error removing item from session storage:', error);
      return false;
    }
  }

  // Clear session storage
  clearSession() {
    try {
      this.sessionStorage.clear();
      return true;
    } catch (error) {
      console.error('❌ Error clearing session storage:', error);
      return false;
    }
  }

  // Cookie Methods

  // Set cookie
  setCookie(name, value, days = 7, path = '/') {
    try {
      const expires = new Date();
      expires.setTime(expires.getTime() + days * 24 * 60 * 60 * 1000);
      document.cookie = `${name}=${JSON.stringify(value)};expires=${expires.toUTCString()};path=${path}`;
      return true;
    } catch (error) {
      console.error('❌ Error setting cookie:', error);
      return false;
    }
  }

  // Get cookie
  getCookie(name) {
    try {
      const value = `; ${document.cookie}`;
      const parts = value.split(`; ${name}=`);
      if (parts.length === 2) {
        return JSON.parse(parts.pop().split(';').shift());
      }
      return null;
    } catch (error) {
      console.error('❌ Error getting cookie:', error);
      return null;
    }
  }

  // Delete cookie
  deleteCookie(name, path = '/') {
    try {
      document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=${path};`;
      return true;
    } catch (error) {
      console.error('❌ Error deleting cookie:', error);
      return false;
    }
  }

  // Utility Methods

  // Set item with encryption
  setSecure(key, value) {
    try {
      const encrypted = btoa(JSON.stringify(value)); // Simple base64 encoding
      return this.set(key, encrypted);
    } catch (error) {
      console.error('❌ Error setting secure item:', error);
      return false;
    }
  }

  // Get item with decryption
  getSecure(key, defaultValue = null) {
    try {
      const encrypted = this.get(key);
      if (!encrypted) return defaultValue;
      return JSON.parse(atob(encrypted));
    } catch (error) {
      console.error('❌ Error getting secure item:', error);
      return defaultValue;
    }
  }

  // Set item with version
  setWithVersion(key, value, version = '1.0') {
    return this.set(key, {
      data: value,
      version: version,
      timestamp: Date.now()
    });
  }

  // Get item with version check
  getWithVersion(key, currentVersion = '1.0', defaultValue = null) {
    const item = this.get(key);
    
    if (!item) return defaultValue;
    
    // Check if version matches
    if (item.version !== currentVersion) {
      this.remove(key);
      return defaultValue;
    }
    
    return item.data;
  }

  // Get multiple items
  getMultiple(keys) {
    return keys.reduce((acc, key) => {
      acc[key] = this.get(key);
      return acc;
    }, {});
  }

  // Set multiple items
  setMultiple(items) {
    return Object.entries(items).every(([key, value]) => this.set(key, value));
  }

  // Remove multiple items
  removeMultiple(keys) {
    return keys.every(key => this.remove(key));
  }

  // Get items by prefix
  getByPrefix(prefix) {
    return this.keys()
      .filter(key => key.startsWith(prefix))
      .reduce((acc, key) => {
        acc[key] = this.get(key);
        return acc;
      }, {});
  }

  // Remove items by prefix
  removeByPrefix(prefix) {
    this.keys()
      .filter(key => key.startsWith(prefix))
      .forEach(key => this.remove(key));
  }

  // Check if storage is available
  isStorageAvailable(type = 'local') {
    try {
      const storage = type === 'local' ? this.storage : this.sessionStorage;
      const testKey = '__storage_test__';
      storage.setItem(testKey, 'test');
      storage.removeItem(testKey);
      return true;
    } catch (error) {
      return false;
    }
  }

  // Get remaining storage space (estimate)
  getRemainingSpace() {
    const maxSize = 5 * 1024 * 1024; // 5MB typical limit
    const used = this.getUsage();
    return maxSize - used;
  }

  // Check if near storage limit
  isNearLimit(threshold = 0.9) {
    const used = this.getUsage();
    const maxSize = 5 * 1024 * 1024; // 5MB
    return used / maxSize >= threshold;
  }

  // Clean expired items
  cleanExpired() {
    this.keys().forEach(key => {
      this.get(key); // This will auto-remove expired items
    });
  }
}

// Create singleton instance
const storageService = new StorageService();

export default storageService;