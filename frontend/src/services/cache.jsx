class CacheService {
  constructor() {
    this.cache = new Map();
    this.timeouts = new Map();
    this.defaultTTL = 5 * 60 * 1000; // 5 minutes
    this.maxSize = 100; // Maximum number of items
  }

  // Set cache item
  set(key, value, ttl = this.defaultTTL) {
    // Check cache size
    if (this.cache.size >= this.maxSize) {
      this.evictLRU();
    }

    const expiresAt = Date.now() + ttl;

    this.cache.set(key, {
      value,
      expiresAt,
      hits: 0,
      lastAccessed: Date.now()
    });

    // Set timeout to auto-delete
    const timeout = setTimeout(() => {
      this.delete(key);
    }, ttl);

    this.timeouts.set(key, timeout);

    return true;
  }

  // Get cache item
  get(key) {
    const item = this.cache.get(key);

    if (!item) {
      return null;
    }

    // Check if expired
    if (Date.now() > item.expiresAt) {
      this.delete(key);
      return null;
    }

    // Update stats
    item.hits++;
    item.lastAccessed = Date.now();

    return item.value;
  }

  // Get multiple items
  getMany(keys) {
    return keys.reduce((acc, key) => {
      acc[key] = this.get(key);
      return acc;
    }, {});
  }

  // Set multiple items
  setMany(items, ttl = this.defaultTTL) {
    Object.entries(items).forEach(([key, value]) => {
      this.set(key, value, ttl);
    });
    return true;
  }

  // Check if key exists and not expired
  has(key) {
    const item = this.cache.get(key);
    if (!item) return false;
    
    if (Date.now() > item.expiresAt) {
      this.delete(key);
      return false;
    }
    
    return true;
  }

  // Delete cache item
  delete(key) {
    // Clear timeout
    if (this.timeouts.has(key)) {
      clearTimeout(this.timeouts.get(key));
      this.timeouts.delete(key);
    }
    
    return this.cache.delete(key);
  }

  // Delete multiple items
  deleteMany(keys) {
    keys.forEach(key => this.delete(key));
    return true;
  }

  // Delete by pattern
  deletePattern(pattern) {
    const regex = new RegExp(pattern);
    let deleted = 0;
    
    for (const key of this.cache.keys()) {
      if (regex.test(key)) {
        this.delete(key);
        deleted++;
      }
    }
    
    return deleted;
  }

  // Clear all cache
  clear() {
    // Clear all timeouts
    for (const timeout of this.timeouts.values()) {
      clearTimeout(timeout);
    }
    
    this.cache.clear();
    this.timeouts.clear();
    
    return true;
  }

  // Get cache size
  size() {
    return this.cache.size;
  }

  // Get all keys
  keys() {
    return Array.from(this.cache.keys());
  }

  // Get cache stats
  getStats() {
    const items = Array.from(this.cache.values());
    
    return {
      size: this.cache.size,
      totalHits: items.reduce((sum, item) => sum + item.hits, 0),
      averageHits: items.length ? items.reduce((sum, item) => sum + item.hits, 0) / items.length : 0,
      oldestItem: items.length ? Math.min(...items.map(item => item.lastAccessed)) : null,
      newestItem: items.length ? Math.max(...items.map(item => item.lastAccessed)) : null,
      memoryEstimate: this.getMemoryEstimate()
    };
  }

  // Get memory estimate
  getMemoryEstimate() {
    let total = 0;
    
    for (const [key, item] of this.cache.entries()) {
      total += key.length * 2; // String size estimate
      total += JSON.stringify(item.value).length * 2;
      total += 16; // Overhead
    }
    
    return total;
  }

  // Evict least recently used item
  evictLRU() {
    let oldestKey = null;
    let oldestAccess = Infinity;
    
    for (const [key, item] of this.cache.entries()) {
      if (item.lastAccessed < oldestAccess) {
        oldestAccess = item.lastAccessed;
        oldestKey = key;
      }
    }
    
    if (oldestKey) {
      this.delete(oldestKey);
      return true;
    }
    
    return false;
  }

  // Evict expired items
  evictExpired() {
    let evicted = 0;
    const now = Date.now();
    
    for (const [key, item] of this.cache.entries()) {
      if (now > item.expiresAt) {
        this.delete(key);
        evicted++;
      }
    }
    
    return evicted;
  }

  // Refresh TTL
  refresh(key, ttl = this.defaultTTL) {
    const item = this.cache.get(key);
    
    if (!item) return false;
    
    // Update expiration
    item.expiresAt = Date.now() + ttl;
    
    // Reset timeout
    if (this.timeouts.has(key)) {
      clearTimeout(this.timeouts.get(key));
    }
    
    const timeout = setTimeout(() => {
      this.delete(key);
    }, ttl);
    
    this.timeouts.set(key, timeout);
    
    return true;
  }

  // Get or set cache (memoize)
  async getOrSet(key, fn, ttl = this.defaultTTL) {
    const cached = this.get(key);
    
    if (cached !== null) {
      return cached;
    }
    
    const value = await fn();
    this.set(key, value, ttl);
    return value;
  }

  // Wrap async function with cache
  wrap(fn, keyPrefix = '', ttl = this.defaultTTL) {
    return async (...args) => {
      const key = `${keyPrefix}:${JSON.stringify(args)}`;
      return this.getOrSet(key, () => fn(...args), ttl);
    };
  }

  // Prefetch multiple items
  async prefetch(keys, fetcher, ttl = this.defaultTTL) {
    const missing = keys.filter(key => !this.has(key));
    
    if (missing.length > 0) {
      const values = await fetcher(missing);
      
      Object.entries(values).forEach(([key, value]) => {
        this.set(key, value, ttl);
      });
    }
    
    return this.getMany(keys);
  }

  // Touch key (update last accessed)
  touch(key) {
    const item = this.cache.get(key);
    
    if (item) {
      item.lastAccessed = Date.now();
      return true;
    }
    
    return false;
  }

  // Increment counter
  increment(key, amount = 1, ttl = this.defaultTTL) {
    let value = this.get(key) || 0;
    value += amount;
    this.set(key, value, ttl);
    return value;
  }

  // Decrement counter
  decrement(key, amount = 1, ttl = this.defaultTTL) {
    let value = this.get(key) || 0;
    value -= amount;
    this.set(key, value, ttl);
    return value;
  }

  // Push to array
  push(key, item, maxLength = null, ttl = this.defaultTTL) {
    let array = this.get(key) || [];
    array.push(item);
    
    if (maxLength && array.length > maxLength) {
      array = array.slice(-maxLength);
    }
    
    this.set(key, array, ttl);
    return array;
  }

  // Pop from array
  pop(key) {
    const array = this.get(key) || [];
    const item = array.pop();
    this.set(key, array);
    return item;
  }

  // LRU Cache implementation
  createLRUCache(maxSize = 100, ttl = this.defaultTTL) {
    return {
      cache: new Map(),
      
      get(key) {
        if (!this.cache.has(key)) return null;
        
        const item = this.cache.get(key);
        
        if (Date.now() > item.expiresAt) {
          this.cache.delete(key);
          return null;
        }
        
        // Move to end (most recent)
        this.cache.delete(key);
        this.cache.set(key, item);
        
        return item.value;
      },
      
      set(key, value) {
        if (this.cache.size >= maxSize) {
          // Remove oldest (first item)
          const firstKey = this.cache.keys().next().value;
          this.cache.delete(firstKey);
        }
        
        this.cache.set(key, {
          value,
          expiresAt: Date.now() + ttl
        });
      },
      
      has(key) {
        return this.cache.has(key);
      },
      
      delete(key) {
        return this.cache.delete(key);
      },
      
      clear() {
        this.cache.clear();
      },
      
      size() {
        return this.cache.size;
      }
    };
  }

  // Time-based cache
  createTimeCache(ttl = this.defaultTTL) {
    const cache = new Map();
    
    return {
      get(key) {
        const item = cache.get(key);
        if (!item) return null;
        
        if (Date.now() > item.expiresAt) {
          cache.delete(key);
          return null;
        }
        
        return item.value;
      },
      
      set(key, value) {
        cache.set(key, {
          value,
          expiresAt: Date.now() + ttl
        });
      },
      
      has(key) {
        const item = cache.get(key);
        if (!item) return false;
        
        if (Date.now() > item.expiresAt) {
          cache.delete(key);
          return false;
        }
        
        return true;
      },
      
      delete(key) {
        return cache.delete(key);
      },
      
      clear() {
        cache.clear();
      },
      
      cleanup() {
        const now = Date.now();
        for (const [key, item] of cache.entries()) {
          if (now > item.expiresAt) {
            cache.delete(key);
          }
        }
      }
    };
  }

  // Session storage cache
  createSessionCache() {
    return {
      get(key) {
        const item = sessionStorage.getItem(key);
        return item ? JSON.parse(item) : null;
      },
      
      set(key, value) {
        sessionStorage.setItem(key, JSON.stringify(value));
      },
      
      has(key) {
        return sessionStorage.getItem(key) !== null;
      },
      
      delete(key) {
        sessionStorage.removeItem(key);
      },
      
      clear() {
        sessionStorage.clear();
      }
    };
  }

  // Local storage cache
  createLocalCache() {
    return {
      get(key) {
        const item = localStorage.getItem(key);
        return item ? JSON.parse(item) : null;
      },
      
      set(key, value) {
        localStorage.setItem(key, JSON.stringify(value));
      },
      
      has(key) {
        return localStorage.getItem(key) !== null;
      },
      
      delete(key) {
        localStorage.removeItem(key);
      },
      
      clear() {
        localStorage.clear();
      }
    };
  }
}

// Create singleton instance
const cacheService = new CacheService();

export default cacheService;