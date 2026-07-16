import React, { useState, useEffect } from 'react';
import { MapPin, Search, Plus, Clock, Phone, AlertCircle, CheckCircle, Filter, Navigation } from 'lucide-react';

const FoodTracker = () => {
  const [resources, setResources] = useState([]);
  const [filteredResources, setFilteredResources] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState('all');
  const [showAddForm, setShowAddForm] = useState(false);
  const [userLocation, setUserLocation] = useState(null);
  const [sortBy, setSortBy] = useState('distance');

  // Initialize with sample data and load from storage
  useEffect(() => {
    const stored = window.storage || {};
    const savedResources = stored.resources || getSampleData();
    setResources(savedResources);
    setFilteredResources(savedResources);
    
    // Get user location
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
        },
        (error) => console.log('Location access denied')
      );
    }
  }, []);

  // Filter and search logic
  useEffect(() => {
    let filtered = resources;

    if (searchTerm) {
      filtered = filtered.filter(r => 
        r.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.address.toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.description.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (selectedType !== 'all') {
      filtered = filtered.filter(r => r.type === selectedType);
    }

    // Sort by distance if location available
    if (sortBy === 'distance' && userLocation) {
      filtered = [...filtered].sort((a, b) => {
        const distA = calculateDistance(userLocation.lat, userLocation.lng, a.lat, a.lng);
        const distB = calculateDistance(userLocation.lat, userLocation.lng, b.lat, b.lng);
        return distA - distB;
      });
    } else if (sortBy === 'recent') {
      filtered = [...filtered].sort((a, b) => new Date(b.lastUpdated) - new Date(a.lastUpdated));
    }

    setFilteredResources(filtered);
  }, [searchTerm, selectedType, resources, sortBy, userLocation]);

  const getSampleData = () => [
    {
      id: '1',
      name: 'Central Community Food Bank',
      type: 'food_bank',
      address: '123 Main Street',
      lat: 40.7128,
      lng: -74.0060,
      phone: '(555) 123-4567',
      hours: 'Mon-Fri: 9AM-5PM, Sat: 10AM-2PM',
      description: 'Full-service food bank with fresh produce, canned goods, and dairy products',
      availability: 'high',
      lastUpdated: new Date().toISOString(),
      availableItems: ['Fresh Produce', 'Canned Goods', 'Dairy', 'Bread']
    },
    {
      id: '2',
      name: 'Northside Food Pantry',
      type: 'pantry',
      address: '456 Oak Avenue',
      lat: 40.7580,
      lng: -73.9855,
      phone: '(555) 234-5678',
      hours: 'Wed & Sat: 10AM-3PM',
      description: 'Neighborhood pantry serving families in need',
      availability: 'medium',
      lastUpdated: new Date(Date.now() - 3600000).toISOString(),
      availableItems: ['Canned Goods', 'Pasta', 'Rice']
    },
    {
      id: '3',
      name: 'Community Garden Share',
      type: 'community_garden',
      address: '789 Garden Lane',
      lat: 40.7489,
      lng: -73.9680,
      phone: '(555) 345-6789',
      hours: 'Daily: 8AM-Sunset',
      description: 'Fresh vegetables and herbs available for community members',
      availability: 'high',
      lastUpdated: new Date(Date.now() - 7200000).toISOString(),
      availableItems: ['Fresh Vegetables', 'Herbs', 'Fruits']
    }
  ];

  const calculateDistance = (lat1, lon1, lat2, lon2) => {
    const R = 3959; // Radius of Earth in miles
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
              Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
              Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  };

  const getAvailabilityColor = (level) => {
    switch(level) {
      case 'high': return 'text-green-600 bg-green-50';
      case 'medium': return 'text-yellow-600 bg-yellow-50';
      case 'low': return 'text-red-600 bg-red-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const getTypeIcon = (type) => {
    const icons = {
      food_bank: '🏦',
      pantry: '🏪',
      community_garden: '🌱',
      store: '🛒',
      other: '📍'
    };
    return icons[type] || '📍';
  };

  const handleAddResource = (newResource) => {
    const resource = {
      ...newResource,
      id: Date.now().toString(),
      lastUpdated: new Date().toISOString()
    };
    const updated = [...resources, resource];
    setResources(updated);
    if (!window.storage) window.storage = {};
    window.storage.resources = updated;
    setShowAddForm(false);
  };

  const updateAvailability = (id, newLevel) => {
    const updated = resources.map(r => 
      r.id === id ? { ...r, availability: newLevel, lastUpdated: new Date().toISOString() } : r
    );
    setResources(updated);
    if (!window.storage) window.storage = {};
    window.storage.resources = updated;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-blue-500 rounded-lg flex items-center justify-center">
                <MapPin className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">FoodTrack</h1>
                <p className="text-sm text-gray-600">Community Food Resources</p>
              </div>
            </div>
            <button
              onClick={() => setShowAddForm(true)}
              className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition"
            >
              <Plus className="w-5 h-5" />
              Add Resource
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Search and Filters */}
        <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Search by name, location, or items..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              >
                <option value="all">All Types</option>
                <option value="food_bank">Food Banks</option>
                <option value="pantry">Pantries</option>
                <option value="community_garden">Gardens</option>
                <option value="store">Stores</option>
              </select>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              >
                <option value="distance">Nearest</option>
                <option value="recent">Recent</option>
              </select>
            </div>
          </div>

          <div className="flex items-center gap-4 mt-4 text-sm text-gray-600">
            <span className="flex items-center gap-2">
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
              High Availability
            </span>
            <span className="flex items-center gap-2">
              <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
              Medium Availability
            </span>
            <span className="flex items-center gap-2">
              <div className="w-3 h-3 bg-red-500 rounded-full"></div>
              Low Availability
            </span>
          </div>
        </div>

        {/* Stats Dashboard */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-white rounded-lg shadow-sm p-4">
            <div className="text-sm text-gray-600 mb-1">Total Resources</div>
            <div className="text-3xl font-bold text-gray-900">{resources.length}</div>
          </div>
          <div className="bg-white rounded-lg shadow-sm p-4">
            <div className="text-sm text-gray-600 mb-1">High Availability</div>
            <div className="text-3xl font-bold text-green-600">
              {resources.filter(r => r.availability === 'high').length}
            </div>
          </div>
          <div className="bg-white rounded-lg shadow-sm p-4">
            <div className="text-sm text-gray-600 mb-1">Medium Availability</div>
            <div className="text-3xl font-bold text-yellow-600">
              {resources.filter(r => r.availability === 'medium').length}
            </div>
          </div>
          <div className="bg-white rounded-lg shadow-sm p-4">
            <div className="text-sm text-gray-600 mb-1">Low Availability</div>
            <div className="text-3xl font-bold text-red-600">
              {resources.filter(r => r.availability === 'low').length}
            </div>
          </div>
        </div>

        {/* Resource List */}
        <div className="space-y-4">
          {filteredResources.map((resource) => (
            <ResourceCard
              key={resource.id}
              resource={resource}
              userLocation={userLocation}
              onUpdateAvailability={updateAvailability}
            />
          ))}
          {filteredResources.length === 0 && (
            <div className="bg-white rounded-xl shadow-sm p-12 text-center">
              <AlertCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No resources found</h3>
              <p className="text-gray-600">Try adjusting your search or filters</p>
            </div>
          )}
        </div>
      </div>

      {/* Add Resource Modal */}
      {showAddForm && (
        <AddResourceModal
          onClose={() => setShowAddForm(false)}
          onAdd={handleAddResource}
        />
      )}
    </div>
  );
};

const ResourceCard = ({ resource, userLocation, onUpdateAvailability }) => {
  const [showDetails, setShowDetails] = useState(false);
  
  const distance = userLocation 
    ? calculateDistance(userLocation.lat, userLocation.lng, resource.lat, resource.lng)
    : null;

  const getAvailabilityColor = (level) => {
    switch(level) {
      case 'high': return 'bg-green-500';
      case 'medium': return 'bg-yellow-500';
      case 'low': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  const getAvailabilityText = (level) => {
    switch(level) {
      case 'high': return 'High Availability';
      case 'medium': return 'Medium Availability';
      case 'low': return 'Low Availability';
      default: return 'Unknown';
    }
  };

  const timeSince = (date) => {
    const seconds = Math.floor((new Date() - new Date(date)) / 1000);
    if (seconds < 60) return 'just now';
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
  };

  return (
    <div className="bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow overflow-hidden">
      <div className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-start gap-4 flex-1">
            <div className="text-4xl">{resource.type === 'food_bank' ? '🏦' : resource.type === 'pantry' ? '🏪' : '🌱'}</div>
            <div className="flex-1">
              <h3 className="text-xl font-bold text-gray-900 mb-1">{resource.name}</h3>
              <div className="flex items-center gap-2 text-gray-600 text-sm mb-2">
                <MapPin className="w-4 h-4" />
                <span>{resource.address}</span>
                {distance && (
                  <span className="text-green-600 font-semibold">• {distance.toFixed(1)} mi</span>
                )}
              </div>
              <p className="text-gray-700 text-sm">{resource.description}</p>
            </div>
          </div>
          <div className={`w-3 h-3 rounded-full ${getAvailabilityColor(resource.availability)}`}></div>
        </div>

        <div className="flex flex-wrap gap-2 mb-4">
          {resource.availableItems?.map((item, idx) => (
            <span key={idx} className="px-3 py-1 bg-green-50 text-green-700 text-sm rounded-full">
              {item}
            </span>
          ))}
        </div>

        <div className="flex items-center justify-between pt-4 border-t border-gray-100">
          <div className="flex items-center gap-4 text-sm text-gray-600">
            <div className="flex items-center gap-1">
              <Clock className="w-4 h-4" />
              <span>{resource.hours}</span>
            </div>
            <div className="flex items-center gap-1">
              <Phone className="w-4 h-4" />
              <span>{resource.phone}</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-500">Updated {timeSince(resource.lastUpdated)}</span>
            <button
              onClick={() => setShowDetails(!showDetails)}
              className="px-4 py-2 text-sm text-green-600 hover:bg-green-50 rounded-lg transition"
            >
              {showDetails ? 'Hide' : 'Details'}
            </button>
            <a
              href={`https://www.google.com/maps/dir/?api=1&destination=${resource.lat},${resource.lng}`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 bg-green-600 text-white text-sm rounded-lg hover:bg-green-700 transition flex items-center gap-2"
            >
              <Navigation className="w-4 h-4" />
              Navigate
            </a>
          </div>
        </div>

        {showDetails && (
          <div className="mt-4 pt-4 border-t border-gray-100">
            <h4 className="font-semibold text-gray-900 mb-3">Update Availability Status</h4>
            <div className="flex gap-2">
              <button
                onClick={() => onUpdateAvailability(resource.id, 'high')}
                className={`flex-1 py-2 rounded-lg transition ${
                  resource.availability === 'high'
                    ? 'bg-green-600 text-white'
                    : 'bg-green-50 text-green-700 hover:bg-green-100'
                }`}
              >
                High
              </button>
              <button
                onClick={() => onUpdateAvailability(resource.id, 'medium')}
                className={`flex-1 py-2 rounded-lg transition ${
                  resource.availability === 'medium'
                    ? 'bg-yellow-600 text-white'
                    : 'bg-yellow-50 text-yellow-700 hover:bg-yellow-100'
                }`}
              >
                Medium
              </button>
              <button
                onClick={() => onUpdateAvailability(resource.id, 'low')}
                className={`flex-1 py-2 rounded-lg transition ${
                  resource.availability === 'low'
                    ? 'bg-red-600 text-white'
                    : 'bg-red-50 text-red-700 hover:bg-red-100'
                }`}
              >
                Low
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

const AddResourceModal = ({ onClose, onAdd }) => {
  const [formData, setFormData] = useState({
    name: '',
    type: 'food_bank',
    address: '',
    lat: '',
    lng: '',
    phone: '',
    hours: '',
    description: '',
    availability: 'medium',
    availableItems: ''
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onAdd({
      ...formData,
      lat: parseFloat(formData.lat) || 40.7128,
      lng: parseFloat(formData.lng) || -74.0060,
      availableItems: formData.availableItems.split(',').map(i => i.trim()).filter(i => i)
    });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Add Food Resource</h2>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Resource Name</label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                placeholder="e.g., Downtown Food Bank"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Type</label>
              <select
                value={formData.type}
                onChange={(e) => setFormData({...formData, type: e.target.value})}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
              >
                <option value="food_bank">Food Bank</option>
                <option value="pantry">Food Pantry</option>
                <option value="community_garden">Community Garden</option>
                <option value="store">Store</option>
                <option value="other">Other</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Address</label>
              <input
                type="text"
                required
                value={formData.address}
                onChange={(e) => setFormData({...formData, address: e.target.value})}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                placeholder="123 Main Street"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Latitude</label>
                <input
                  type="number"
                  step="any"
                  value={formData.lat}
                  onChange={(e) => setFormData({...formData, lat: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                  placeholder="40.7128"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Longitude</label>
                <input
                  type="number"
                  step="any"
                  value={formData.lng}
                  onChange={(e) => setFormData({...formData, lng: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                  placeholder="-74.0060"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Phone</label>
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({...formData, phone: e.target.value})}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                placeholder="(555) 123-4567"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Hours</label>
              <input
                type="text"
                value={formData.hours}
                onChange={(e) => setFormData({...formData, hours: e.target.value})}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                placeholder="Mon-Fri: 9AM-5PM"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Description</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({...formData, description: e.target.value})}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                rows="3"
                placeholder="Brief description of services..."
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Available Items (comma-separated)</label>
              <input
                type="text"
                value={formData.availableItems}
                onChange={(e) => setFormData({...formData, availableItems: e.target.value})}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                placeholder="Fresh Produce, Canned Goods, Dairy"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Initial Availability</label>
              <select
                value={formData.availability}
                onChange={(e) => setFormData({...formData, availability: e.target.value})}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
              >
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>

            <div className="flex gap-3 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
              >
                Add Resource
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const R = 3959;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
            Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
};

export default FoodTracker;