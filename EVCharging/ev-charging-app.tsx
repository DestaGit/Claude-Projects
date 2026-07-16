import React, { useState } from 'react';
import { MapPin, Zap, Clock, DollarSign, Navigation, Filter, User, Calendar, Bell, Star, CreditCard, Search, AlertCircle, ChevronRight, Battery, Navigation2, Phone, Shield, Lock, Database, Download, Trash2, Settings, Eye, EyeOff, Smartphone, Key, Award, TrendingUp, Users, Activity } from 'lucide-react';

const EVChargingApp = () => {
  const [activeTab, setActiveTab] = useState('map');
  const [activeSubTab, setActiveSubTab] = useState(null);
  const [selectedStation, setSelectedStation] = useState(null);
  const [reservationStep, setReservationStep] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterOpen, setFilterOpen] = useState(false);
  const [filters, setFilters] = useState({
    connectorType: 'all',
    chargingSpeed: 'all',
    availability: 'all',
    price: 'all'
  });

  const stations = [
    {
      id: 1,
      name: 'Downtown EV Hub',
      address: '123 Main St, Columbus, OH',
      distance: 0.8,
      available: 3,
      total: 8,
      waitTime: 0,
      price: 0.35,
      speed: 'DC Fast',
      connectors: ['CCS', 'CHAdeMO', 'Tesla'],
      rating: 4.8,
      reviews: 342,
      amenities: ['WiFi', 'Restrooms', 'Cafe'],
      queue: 0,
      avgChargeTime: 25
    },
    {
      id: 2,
      name: 'Mall Plaza Charging',
      address: '456 Shopping Blvd, Columbus, OH',
      distance: 2.3,
      available: 0,
      total: 6,
      waitTime: 18,
      price: 0.29,
      speed: 'DC Fast',
      connectors: ['CCS', 'Tesla'],
      rating: 4.5,
      reviews: 189,
      amenities: ['Shopping', 'Food Court', 'WiFi'],
      queue: 3,
      avgChargeTime: 30
    },
    {
      id: 3,
      name: 'Airport Supercharger',
      address: '789 Terminal Way, Columbus, OH',
      distance: 5.1,
      available: 12,
      total: 20,
      waitTime: 0,
      price: 0.42,
      speed: 'DC Ultra Fast',
      connectors: ['CCS', 'Tesla'],
      rating: 4.9,
      reviews: 567,
      amenities: ['24/7', 'Security', 'Covered'],
      queue: 0,
      avgChargeTime: 18
    },
    {
      id: 4,
      name: 'Green Valley Station',
      address: '321 Oak Street, Columbus, OH',
      distance: 3.5,
      available: 2,
      total: 4,
      waitTime: 8,
      price: 0.25,
      speed: 'Level 2',
      connectors: ['J1772', 'Tesla'],
      rating: 4.3,
      reviews: 94,
      amenities: ['Park', 'WiFi'],
      queue: 1,
      avgChargeTime: 120
    }
  ];

  const reservations = [
    {
      id: 101,
      station: 'Downtown EV Hub',
      date: 'Today',
      time: '2:30 PM - 3:00 PM',
      status: 'confirmed',
      charger: 'Stall #4',
      address: '123 Main St'
    },
    {
      id: 102,
      station: 'Airport Supercharger',
      date: 'Tomorrow',
      time: '9:00 AM - 9:30 AM',
      status: 'upcoming',
      charger: 'Stall #12',
      address: '789 Terminal Way'
    }
  ];

  const notifications = [
    { id: 1, type: 'ready', message: 'Your charging spot is ready at Downtown Hub', time: '2 min ago' },
    { id: 2, type: 'reminder', message: 'Reservation at Mall Plaza in 15 minutes', time: '13 min ago' }
  ];

  // MAP VIEW
  const renderMap = () => (
    <div className="relative h-full bg-gradient-to-br from-blue-50 to-green-50">
      {/* Search Bar */}
      <div className="absolute top-4 left-4 right-4 z-10">
        <div className="bg-white rounded-xl shadow-lg p-3 flex items-center gap-2">
          <Search className="w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search stations or locations..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="flex-1 outline-none text-sm"
          />
          <button
            onClick={() => setFilterOpen(!filterOpen)}
            className={`p-2 rounded-lg transition-colors ${filterOpen ? 'bg-blue-600 text-white' : 'hover:bg-gray-100 text-gray-600'}`}
          >
            <Filter className="w-5 h-5" />
          </button>
        </div>
        
        {/* Filter Panel */}
        {filterOpen && (
          <div className="mt-2 bg-white rounded-xl shadow-lg p-4 animate-fadeIn">
            <h3 className="font-bold mb-3">Filters</h3>
            <div className="grid grid-cols-2 gap-3 mb-3">
              <div>
                <label className="text-xs font-medium text-gray-600 block mb-1">Connector</label>
                <select 
                  className="w-full text-sm border rounded-lg p-2 focus:ring-2 focus:ring-blue-500 outline-none"
                  value={filters.connectorType}
                  onChange={(e) => setFilters({...filters, connectorType: e.target.value})}
                >
                  <option value="all">All Types</option>
                  <option value="tesla">Tesla</option>
                  <option value="ccs">CCS</option>
                  <option value="chademo">CHAdeMO</option>
                  <option value="j1772">J1772</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600 block mb-1">Speed</label>
                <select 
                  className="w-full text-sm border rounded-lg p-2 focus:ring-2 focus:ring-blue-500 outline-none"
                  value={filters.chargingSpeed}
                  onChange={(e) => setFilters({...filters, chargingSpeed: e.target.value})}
                >
                  <option value="all">All Speeds</option>
                  <option value="ultra">Ultra Fast</option>
                  <option value="fast">DC Fast</option>
                  <option value="level2">Level 2</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600 block mb-1">Status</label>
                <select 
                  className="w-full text-sm border rounded-lg p-2 focus:ring-2 focus:ring-blue-500 outline-none"
                  value={filters.availability}
                  onChange={(e) => setFilters({...filters, availability: e.target.value})}
                >
                  <option value="all">All Stations</option>
                  <option value="available">Available Now</option>
                  <option value="reserve">Reservable</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600 block mb-1">Price</label>
                <select 
                  className="w-full text-sm border rounded-lg p-2 focus:ring-2 focus:ring-blue-500 outline-none"
                  value={filters.price}
                  onChange={(e) => setFilters({...filters, price: e.target.value})}
                >
                  <option value="all">All Prices</option>
                  <option value="low">$ Budget</option>
                  <option value="mid">$$ Standard</option>
                  <option value="high">$$$ Premium</option>
                </select>
              </div>
            </div>
            <button
              onClick={() => setFilterOpen(false)}
              className="w-full bg-blue-600 text-white py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
            >
              Apply Filters
            </button>
          </div>
        )}
      </div>

      {/* Mock Map with Station Pins */}
      <div className="h-full flex items-center justify-center">
        <div className="relative w-full h-full">
          {stations.map((station, index) => (
            <div
              key={station.id}
              onClick={() => setSelectedStation(station)}
              className="absolute cursor-pointer transform -translate-x-1/2 -translate-y-full hover:scale-110 transition-transform"
              style={{
                left: `${20 + index * 20}%`,
                top: `${30 + index * 15}%`
              }}
            >
              <div className={`relative ${station.available > 0 ? 'text-green-600' : 'text-red-600'}`}>
                <MapPin className="w-10 h-10 drop-shadow-lg" fill="currentColor" />
                <span className="absolute top-1.5 left-1/2 transform -translate-x-1/2 text-white text-xs font-bold">
                  {station.available}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Station Cards at Bottom */}
      <div className="absolute bottom-0 left-0 right-0 overflow-x-auto pb-safe">
        <div className="flex gap-3 p-4">
          {stations.map((station) => (
            <div
              key={station.id}
              onClick={() => setSelectedStation(station)}
              className={`min-w-[300px] bg-white rounded-2xl shadow-lg p-4 cursor-pointer transition-all hover:shadow-xl ${
                selectedStation?.id === station.id ? 'ring-2 ring-blue-600 scale-105' : ''
              }`}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <h3 className="font-bold text-base mb-1">{station.name}</h3>
                  <p className="text-xs text-gray-500 flex items-center gap-1">
                    <Navigation className="w-3 h-3" />
                    {station.distance} mi away
                  </p>
                </div>
                <div className="flex items-center gap-1 bg-yellow-50 px-2 py-1 rounded-lg">
                  <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                  <span className="text-sm font-bold text-gray-800">{station.rating}</span>
                </div>
              </div>
              
              <div className="grid grid-cols-3 gap-2 mb-3 text-center">
                <div className={`p-2 rounded-lg ${station.available > 0 ? 'bg-green-50' : 'bg-red-50'}`}>
                  <Zap className={`w-5 h-5 mx-auto mb-1 ${station.available > 0 ? 'text-green-600' : 'text-red-600'}`} />
                  <p className="text-xs font-bold text-gray-800">{station.available}/{station.total}</p>
                  <p className="text-xs text-gray-500">Available</p>
                </div>
                <div className="p-2 rounded-lg bg-blue-50">
                  <Clock className="w-5 h-5 mx-auto mb-1 text-blue-600" />
                  <p className="text-xs font-bold text-gray-800">{station.waitTime === 0 ? 'Now' : `${station.waitTime}m`}</p>
                  <p className="text-xs text-gray-500">Wait</p>
                </div>
                <div className="p-2 rounded-lg bg-purple-50">
                  <DollarSign className="w-5 h-5 mx-auto mb-1 text-purple-600" />
                  <p className="text-xs font-bold text-gray-800">${station.price}</p>
                  <p className="text-xs text-gray-500">per kWh</p>
                </div>
              </div>

              <div className="flex flex-wrap gap-1 mb-3">
                {station.connectors.map((connector) => (
                  <span key={connector} className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded-full font-medium">
                    {connector}
                  </span>
                ))}
                <span className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded-full">
                  {station.speed}
                </span>
              </div>

              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedStation(station);
                  setReservationStep('details');
                }}
                className={`w-full py-2.5 rounded-lg text-sm font-semibold transition-colors ${
                  station.available > 0
                    ? 'bg-blue-600 text-white hover:bg-blue-700'
                    : station.queue < 5
                    ? 'bg-orange-500 text-white hover:bg-orange-600'
                    : 'bg-gray-300 text-gray-600 cursor-not-allowed'
                }`}
                disabled={station.available === 0 && station.queue >= 5}
              >
                {station.available > 0 ? 'Reserve Now' : station.queue < 5 ? 'Join Waitlist' : 'Fully Booked'}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  // RESERVATIONS VIEW
  const renderReservations = () => (
    <div className="p-4 overflow-y-auto h-full bg-gray-50">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-2xl font-bold text-gray-900">My Reservations</h2>
        <button className="text-blue-600 text-sm font-medium">View All</button>
      </div>
      
      {/* Active Reservations */}
      <div className="mb-6">
        <div className="flex items-center gap-2 mb-3">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
          <h3 className="text-sm font-bold text-gray-600 uppercase tracking-wide">Active Now</h3>
        </div>
        {reservations.filter(r => r.status === 'confirmed').map((res) => (
          <div key={res.id} className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-2xl p-5 mb-3 border-2 border-green-200 shadow-md">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="font-bold text-lg text-gray-900 mb-1">{res.station}</h3>
                <p className="text-sm text-gray-600 flex items-center gap-1">
                  <MapPin className="w-3 h-3" />
                  {res.address}
                </p>
              </div>
              <span className="bg-green-600 text-white text-xs px-3 py-1.5 rounded-full font-bold shadow-sm">
                ACTIVE
              </span>
            </div>
            
            <div className="bg-white bg-opacity-60 rounded-xl p-3 mb-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-gray-600" />
                  <div>
                    <p className="text-xs text-gray-500">Date</p>
                    <p className="text-sm font-bold text-gray-900">{res.date}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-gray-600" />
                  <div>
                    <p className="text-xs text-gray-500">Time</p>
                    <p className="text-sm font-bold text-gray-900">{res.time}</p>
                  </div>
                </div>
              </div>
              <div className="mt-3 pt-3 border-t border-gray-200">
                <p className="text-xs text-gray-500">Charging Stall</p>
                <p className="text-sm font-bold text-gray-900">{res.charger}</p>
              </div>
            </div>

            <div className="flex gap-2">
              <button className="flex-1 bg-blue-600 text-white py-2.5 rounded-xl text-sm font-semibold hover:bg-blue-700 transition-colors flex items-center justify-center gap-2">
                <Navigation2 className="w-4 h-4" />
                Navigate
              </button>
              <button className="flex-1 bg-white text-gray-700 py-2.5 rounded-xl text-sm font-semibold border-2 border-gray-200 hover:bg-gray-50 transition-colors">
                Modify
              </button>
              <button className="px-4 bg-red-50 text-red-600 py-2.5 rounded-xl text-sm font-semibold hover:bg-red-100 transition-colors border-2 border-red-200">
                Cancel
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Upcoming Reservations */}
      <div>
        <h3 className="text-sm font-bold text-gray-600 uppercase tracking-wide mb-3">Upcoming</h3>
        {reservations.filter(r => r.status === 'upcoming').map((res) => (
          <div key={res.id} className="bg-white rounded-2xl p-5 mb-3 border border-gray-200 shadow-sm">
            <div className="flex items-start justify-between mb-3">
              <div>
                <h3 className="font-bold text-base text-gray-900">{res.station}</h3>
                <p className="text-sm text-gray-500">{res.charger}</p>
              </div>
              <span className="bg-blue-100 text-blue-700 text-xs px-3 py-1 rounded-full font-bold">
                UPCOMING
              </span>
            </div>
            
            <div className="flex items-center gap-4 mb-4 text-sm">
              <div className="flex items-center gap-2 text-gray-700">
                <Calendar className="w-4 h-4" />
                <span className="font-medium">{res.date}</span>
              </div>
              <div className="flex items-center gap-2 text-gray-700">
                <Clock className="w-4 h-4" />
                <span className="font-medium">{res.time}</span>
              </div>
            </div>

            <div className="flex gap-2">
              <button className="flex-1 bg-gray-100 text-gray-700 py-2.5 rounded-xl text-sm font-semibold hover:bg-gray-200 transition-colors">
                View Details
              </button>
              <button className="flex-1 bg-white text-gray-700 py-2.5 rounded-xl text-sm font-semibold border border-gray-300 hover:bg-gray-50 transition-colors">
                Modify
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* History Link */}
      <button className="w-full mt-4 py-4 border-2 border-dashed border-gray-300 rounded-xl text-gray-600 text-sm font-semibold hover:bg-gray-50 transition-colors">
        📊 View Charging History
      </button>
    </div>
  );

  // PROFILE VIEW
  const renderProfile = () => {
    if (activeSubTab === 'security') {
      return renderSecurity();
    }

    return (
      <div className="p-4 overflow-y-auto h-full bg-gray-50">
        {/* User Header */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl p-6 mb-4 text-white shadow-lg">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center shadow-md">
              <User className="w-10 h-10 text-blue-600" />
            </div>
            <div className="flex-1">
              <h2 className="text-2xl font-bold mb-1">John Driver</h2>
              <p className="text-blue-100 text-sm flex items-center gap-2">
                <Award className="w-4 h-4" />
                Premium Member
              </p>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4 pt-4 border-t border-blue-400">
            <div>
              <p className="text-blue-100 text-xs mb-1">Sessions</p>
              <p className="text-2xl font-bold">127</p>
            </div>
            <div>
              <p className="text-blue-100 text-xs mb-1">kWh Charged</p>
              <p className="text-2xl font-bold">3.2k</p>
            </div>
            <div>
              <p className="text-blue-100 text-xs mb-1">CO₂ Saved</p>
              <p className="text-2xl font-bold">890kg</p>
            </div>
          </div>
        </div>

        {/* Vehicle Section */}
        <div className="mb-4">
          <h3 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
            <Zap className="w-5 h-5 text-blue-600" />
            My Vehicles
          </h3>
          <div className="bg-white rounded-2xl p-4 border border-gray-200 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-3">
                <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center shadow-md">
                  <Zap className="w-7 h-7 text-white" />
                </div>
                <div>
                  <h4 className="font-bold text-gray-900">Tesla Model 3</h4>
                  <p className="text-sm text-gray-500">75 kWh Battery • Long Range</p>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-gray-400" />
            </div>
            <div className="flex items-center gap-3 p-3 bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl border border-green-200">
              <Battery className="w-6 h-6 text-green-600" />
              <div className="flex-1">
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-gray-600 font-medium">Battery Level</span>
                  <span className="font-bold text-green-600">78%</span>
                </div>
                <div className="w-full bg-green-200 rounded-full h-2.5">
                  <div className="bg-gradient-to-r from-green-500 to-green-600 h-2.5 rounded-full shadow-sm" style={{width: '78%'}}></div>
                </div>
                <p className="text-xs text-gray-500 mt-1">~234 miles remaining</p>
              </div>
            </div>
          </div>
          <button className="w-full mt-3 py-3 border-2 border-dashed border-gray-300 rounded-xl text-sm text-gray-600 font-semibold hover:bg-gray-50 transition-colors">
            + Add Another Vehicle
          </button>
        </div>

        {/* Payment Methods */}
        <div className="mb-4">
          <h3 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-blue-600" />
            Payment Methods
          </h3>
          <div className="bg-white rounded-2xl p-4 border border-gray-200 shadow-sm mb-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-14 h-10 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center shadow-md">
                  <CreditCard className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className="font-bold text-gray-900">•••• 4242</p>
                  <p className="text-xs text-gray-500">Visa • Expires 12/25</p>
                </div>
              </div>
              <span className="text-xs bg-green-100 text-green-700 px-3 py-1 rounded-full font-bold">Default</span>
            </div>
          </div>
          <button className="w-full py-3 border-2 border-dashed border-gray-300 rounded-xl text-sm text-gray-600 font-semibold hover:bg-gray-50 transition-colors">
            + Add Payment Method
          </button>
        </div>

        {/* Settings */}
        <div>
          <h3 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
            <Settings className="w-5 h-5 text-blue-600" />
            Settings
          </h3>
          <div className="space-y-2">
            {[
              { icon: Bell, label: 'Notifications', value: 'On', color: 'text-blue-600' },
              { icon: Navigation2, label: 'Route Planning', value: 'Enabled', color: 'text-green-600' },
              { icon: AlertCircle, label: 'Low Battery Alert', value: '20%', color: 'text-orange-600' },
              { icon: Shield, label: 'Privacy & Security', value: '', color: 'text-purple-600', onClick: () => setActiveSubTab('security') },
              { icon: Phone, label: 'Help & Support', value: '', color: 'text-gray-600' }
            ].map((item, idx) => (
              <div 
                key={idx} 
                onClick={item.onClick}
                className="bg-white rounded-xl p-4 border border-gray-200 flex items-center justify-between cursor-pointer hover:shadow-md transition-all"
              >
                <div className="flex items-center gap-3">
                  <item.icon className={`w-5 h-5 ${item.color}`} />
                  <span className="font-semibold text-gray-900">{item.label}</span>
                </div>
                <div className="flex items-center gap-2">
                  {item.value && <span className="text-sm text-gray-500 font-medium">{item.value}</span>}
                  <ChevronRight className="w-5 h-5 text-gray-400" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  // SECURITY & PRIVACY VIEW
  const renderSecurity = () => (
    <div className="p-4 overflow-y-auto h-full bg-gray-50">
      {/* Back Button */}
      <button 
        onClick={() => setActiveSubTab(null)}
        className="flex items-center gap-2 text-blue-600 font-semibold mb-4 hover:gap-3 transition-all"
      >
        <ChevronRight className="w-5 h-5 rotate-180" />
        Back to Profile
      </button>

      <h2 className="text-2xl font-bold text-gray-900 mb-4">Privacy & Security</h2>

      {/* Security Status */}
      <div className="bg-gradient-to-r from-green-600 to-emerald-600 rounded-2xl p-5 mb-4 text-white shadow-lg">
        <div className="flex items-center gap-4 mb-4">
          <div className="w-16 h-16 bg-white bg-opacity-20 rounded-2xl flex items-center justify-center backdrop-blur-sm">
            <Shield className="w-8 h-8" />
          </div>
          <div>
            <h3 className="font-bold text-xl mb-1">Account Protected</h3>
            <p className="text-green-100 text-sm">2FA Enabled • End-to-End Encrypted</p>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-3 pt-4 border-t border-green-400">
          <div>
            <p className="text-green-100 text-xs mb-1">Last Login</p>
            <p className="text-base font-bold">2h ago</p>
          </div>
          <div>
            <p className="text-green-100 text-xs mb-1">Devices</p>
            <p className="text-base font-bold">3 Active</p>
          </div>
          <div>
            <p className="text-green-100 text-xs mb-1">Security</p>
            <p className="text-base font-bold">98/100</p>
          </div>
        </div>
      </div>

      {/* Privacy Controls */}
      <div className="mb-4">
        <h3 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
          <Eye className="w-5 h-5 text-blue-600" />
          Privacy Settings
        </h3>
        <div className="space-y-2">
          {[
            { label: 'Location Sharing', desc: 'Share real-time location with app only', value: true },
            { label: 'Usage Analytics', desc: 'Help improve app with anonymous data', value: true },
            { label: 'Marketing Emails', desc: 'Receive promotional communications', value: false },
            { label: 'Public Profile', desc: 'Show your profile to other users', value: false }
          ].map((item, idx) => (
            <div key={idx} className="bg-white rounded-xl p-4 border border-gray-200 shadow-sm">
              <div className="flex items-start justify-between">
                <div className="flex-1 pr-3">
                  <h4 className="font-semibold text-gray-900 mb-1">{item.label}</h4>
                  <p className="text-xs text-gray-500">{item.desc}</p>
                </div>
                <button className={`relative w-14 h-7 rounded-full transition-colors ${item.value ? 'bg-blue-600' : 'bg-gray-300'}`}>
                  <div className={`absolute top-0.5 w-6 h-6 bg-white rounded-full shadow-md transition-transform ${item.value ? 'translate-x-7' : 'translate-x-0.5'}`}></div>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Security Features */}
      <div className="mb-4">
        <h3 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
          <Lock className="w-5 h-5 text-blue-600" />
          Security
        </h3>
        <div className="space-y-2">
          <div className="bg-white rounded-xl p-4 border border-gray-200 shadow-sm flex items-center justify-between cursor-pointer hover:shadow-md transition-all">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                <Shield className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <h4 className="font-semibold text-gray-900">Two-Factor Authentication</h4>
                <p className="text-xs text-green-600 font-medium">✓ Enabled via SMS</p>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-gray-400" />
          </div>
          <div className="bg-white rounded-xl p-4 border border-gray-200 shadow-sm flex items-center justify-between cursor-pointer hover:shadow-md transition-all">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                <Smartphone className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <h4 className="font-semibold text-gray-900">Biometric Login</h4>
                <p className="text-xs text-gray-500">Face ID / Fingerprint</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-green-600 font-bold bg-green-50 px-2 py-1 rounded">ON</span>
              <ChevronRight className="w-5 h-5 text-gray-400" />
            </div>
          </div>
          <div className="bg-white rounded-xl p-4 border border-gray-200 shadow-sm flex items-center justify-between cursor-pointer hover:shadow-md transition-all">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
                <Key className="w-6 h-6 text-purple-600" />
              </div>
              <div>
                <h4 className="font-semibold text-gray-900">Change Password</h4>
                <p className="text-xs text-gray-500">Last changed 3 months ago</p>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-gray-400" />
          </div>
          <div className="bg-white rounded-xl p-4 border border-gray-200 shadow-sm flex items-center justify-between cursor-pointer hover:shadow-md transition-all">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center">
                <Activity className="w-6 h-6 text-orange-600" />
              </div>
              <div>
                <h4 className="font-semibold text-gray-900">Active Sessions</h4>
                <p className="text-xs text-gray-500">3 devices logged in</p>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-gray-400" />
          </div>
        </div>
      </div>

      {/* Data Management */}
      <div className="mb-4">
        <h3 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
          <Database className="w-5 h-5 text-blue-600" />
          Your Data
        </h3>
        <div className="space-y-2">
          <button className="w-full bg-white rounded-xl p-4 border border-gray-200 shadow-sm flex items-center justify-between hover:shadow-md transition-all">
            <div className="flex items-center gap-3 text-left">
              <Download className="w-5 h-5 text-blue-600" />
              <div>
                <h4 className="font-semibold text-gray-900">Download My Data</h4>
                <p className="text-xs text-gray-500">Get a copy of all your information</p>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-gray-400" />
          </button>
          <button className="w-full bg-white rounded-xl p-4 border border-gray-200 shadow-sm flex items-center justify-between hover:shadow-md transition-all">
            <div className="flex items-center gap-3 text-left">
              <Clock className="w-5 h-5 text-purple-600" />
              <div>
                <h4 className="font-semibold text-gray-900">Data Retention Policy</h4>
                <p className="text-xs text-gray-500">How long we keep your data</p>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-gray-400" />
          </button>
          <button className="w-full bg-red-50 rounded-xl p-4 border-2 border-red-200 shadow-sm flex items-center justify-between hover:bg-red-100 transition-all">
            <div className="flex items-center gap-3 text-left">
              <Trash2 className="w-5 h-5 text-red-600" />
              <div>
                <h4 className="font-semibold text-red-700">Delete Account</h4>
                <p className="text-xs text-red-600">Permanently remove all your data</p>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-red-400" />
          </button>
        </div>
      </div>

      {/* Compliance */}
      <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl p-5 border-2 border-blue-200 shadow-sm">
        <h3 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
          <Award className="w-5 h-5 text-blue-600" />
          Compliance & Certifications
        </h3>
        <div className="grid grid-cols-2 gap-2 mb-4">
          {['GDPR', 'CCPA', 'SOC 2', 'ISO 27001', 'PCI DSS'].map((cert) => (
            <div key={cert} className="bg-white rounded-lg p-2 flex items-center gap-2 shadow-sm">
              <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center flex-shrink-0">
                <span className="text-white text-xs font-bold">✓</span>
              </div>
              <span className="text-sm font-bold text-gray-900">{cert}</span>
            </div>
          ))}
        </div>
        <button className="text-blue-600 text-sm font-semibold hover:underline">
          View Privacy Policy →
        </button>
      </div>
    </div>
  );

  // RESERVATION FLOW
  const renderReservationFlow = () => {
    if (!selectedStation || !reservationStep) return null;

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-end animate-fadeIn">
        <div className="bg-white w-full rounded-t-3xl max-h-[90vh] overflow-y-auto shadow-2xl">
          <div className="sticky top-0 bg-white border-b p-4 flex items-center justify-between z-10">
            <h2 className="text-xl font-bold text-gray-900">Reserve Charging Spot</h2>
            <button
              onClick={() => {
                setReservationStep(null);
                setSelectedStation(null);
              }}
              className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors text-gray-500"
            >
              ✕
            </button>
          </div>

          <div className="p-4">
            {/* Station Summary */}
            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl p-4 mb-4 border border-blue-200">
              <h3 className="font-bold text-lg text-gray-900 mb-1">{selectedStation.name}</h3>
              <p className="text-sm text-gray-600 mb-3 flex items-center gap-1">
                <MapPin className="w-3 h-3" />
                {selectedStation.address}
              </p>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-1.5">
                  <Zap className="w-4 h-4 text-green-600" />
                  <span className="text-sm font-bold text-gray-900">{selectedStation.available} Available</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-gray-600" />
                  <span className="text-sm font-medium text-gray-700">{selectedStation.speed}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <DollarSign className="w-4 h-4 text-gray-600" />
                  <span className="text-sm font-medium text-gray-700">${selectedStation.price}/kWh</span>
                </div>
              </div>
            </div>

            {/* Time Selection */}
            <div className="mb-4">
              <label className="block font-bold text-gray-900 mb-2">Select Time Slot</label>
              <div className="grid grid-cols-3 gap-2">
                {['Now', '15 min', '30 min', '1 hour', '2 hours', 'Custom'].map((time) => (
                  <button
                    key={time}
                    className="py-3 border-2 border-gray-200 rounded-xl hover:border-blue-600 hover:bg-blue-50 transition-all font-semibold text-sm text-gray-700"
                  >
                    {time}
                  </button>
                ))}
              </div>
            </div>

            {/* Duration Selection */}
            <div className="mb-4">
              <label className="block font-bold text-gray-900 mb-2">Charging Duration</label>
              <div className="grid grid-cols-4 gap-2">
                {['15 min', '30 min', '45 min', '60 min'].map((duration) => (
                  <button
                    key={duration}
                    className="py-3 border-2 border-gray-200 rounded-xl hover:border-blue-600 hover:bg-blue-50 transition-all text-sm font-semibold text-gray-700"
                  >
                    {duration}
                  </button>
                ))}
              </div>
              <p className="text-xs text-gray-500 mt-2 flex items-center gap-1">
                <AlertCircle className="w-3 h-3" />
                Estimated: ~45 kWh ({selectedStation.avgChargeTime} min avg)
              </p>
            </div>

            {/* Connector Selection */}
            <div className="mb-4">
              <label className="block font-bold text-gray-900 mb-2">Select Connector</label>
              <div className="space-y-2">
                {selectedStation.connectors.map((connector) => (
                  <button
                    key={connector}
                    className="w-full p-4 border-2 border-gray-200 rounded-xl hover:border-blue-600 hover:bg-blue-50 transition-all text-left"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-bold text-gray-900">{connector}</div>
                        <div className="text-sm text-gray-600">Compatible with Tesla Model 3</div>
                      </div>
                      <Zap className="w-6 h-6 text-blue-600" />
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Pricing Estimate */}
            <div className="bg-gray-50 rounded-2xl p-4 mb-4 border border-gray-200">
              <div className="flex justify-between mb-2">
                <span className="text-gray-600">Energy Cost (est. 45 kWh)</span>
                <span className="font-bold text-gray-900">$15.75</span>
              </div>
              <div className="flex justify-between mb-2">
                <span className="text-gray-600">Reservation Fee</span>
                <span className="font-bold text-green-600">$0.00</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-gray-300">
                <span className="font-bold text-gray-900">Total Estimate</span>
                <span className="font-bold text-xl text-blue-600">$15.75</span>
              </div>
            </div>

            {/* Terms */}
            <div className="bg-yellow-50 border-2 border-yellow-200 rounded-xl p-3 mb-4 flex gap-2">
              <AlertCircle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
              <div className="text-sm text-gray-700">
                <strong>Cancellation Policy:</strong> Free cancellation up to 5 minutes before your slot. 
                No-shows may incur a $5 fee.
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3">
              <button
                onClick={() => setReservationStep(null)}
                className="flex-1 py-3 border-2 border-gray-300 rounded-xl font-semibold hover:bg-gray-50 transition-colors text-gray-700"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  setReservationStep(null);
                  setSelectedStation(null);
                  alert('✅ Reservation confirmed! Check your Reservations tab.');
                }}
                className="flex-1 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition-colors shadow-lg"
              >
                Confirm Reservation
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="flex flex-col h-screen bg-gray-50 max-w-md mx-auto shadow-2xl">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 via-blue-700 to-indigo-700 text-white p-4 shadow-lg">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <Zap className="w-7 h-7" />
              ChargeWise
            </h1>
            <p className="text-blue-100 text-sm font-medium">Smart EV Charging Network</p>
          </div>
          <div className="relative">
            <button className="relative p-2.5 hover:bg-blue-500 rounded-xl transition-colors">
              <Bell className="w-6 h-6" />
              {notifications.length > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white"></span>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-hidden">
        {activeTab === 'map' && renderMap()}
        {activeTab === 'reservations' && renderReservations()}
        {activeTab === 'profile' && renderProfile()}
      </div>

      {/* Bottom Navigation */}
      <div className="bg-white border-t border-gray-200 px-2 py-2 flex justify-around shadow-lg">
        <button
          onClick={() => {
            setActiveTab('map');
            setActiveSubTab(null);
          }}
          className={`flex flex-col items-center py-2 px-4 rounded-xl transition-all ${
            activeTab === 'map' ? 'text-blue-600 bg-blue-50 scale-105' : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          <MapPin className="w-6 h-6 mb-1" />
          <span className="text-xs font-bold">Map</span>
        </button>
        <button
          onClick={() => {
            setActiveTab('reservations');
            setActiveSubTab(null);
          }}
          className={`flex flex-col items-center py-2 px-4 rounded-xl transition-all relative ${
            activeTab === 'reservations' ? 'text-blue-600 bg-blue-50 scale-105' : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          <Calendar className="w-6 h-6 mb-1" />
          <span className="text-xs font-bold">Bookings</span>
          {reservations.filter(r => r.status === 'confirmed').length > 0 && (
            <span className="absolute top-1 right-2 w-2.5 h-2.5 bg-green-500 rounded-full border-2 border-white"></span>
          )}
        </button>
        <button
          onClick={() => {
            setActiveTab('profile');
            setActiveSubTab(null);
          }}
          className={`flex flex-col items-center py-2 px-4 rounded-xl transition-all ${
            activeTab === 'profile' ? 'text-blue-600 bg-blue-50 scale-105' : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          <User className="w-6 h-6 mb-1" />
          <span className="text-xs font-bold">Profile</span>
        </button>
      </div>

      {/* Reservation Flow Modal */}
      {renderReservationFlow()}
    </div>
  );
};

export default EVChargingApp;