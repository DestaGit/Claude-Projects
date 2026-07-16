import React, { useState, useEffect } from 'react';
import { MapPin, Search, Plus, Clock, Phone, AlertCircle, CheckCircle, Navigation, Users, Calendar, Info, Flag, Heart, Globe, Utensils, Bus, Baby, Leaf, Star, Download, Share2, Printer, X, Menu, ChevronDown, Camera, MessageSquare, TrendingUp } from 'lucide-react';

const FoodTracker = () => {
  const [resources, setResources] = useState([]);
  const [filteredResources, setFilteredResources] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState('all');
  const [showAddForm, setShowAddForm] = useState(false);
  const [userLocation, setUserLocation] = useState(null);
  const [sortBy, setSortBy] = useState('distance');
  const [language, setLanguage] = useState('en');
  const [favorites, setFavorites] = useState([]);
  const [showFavorites, setShowFavorites] = useState(false);
  const [offlineMode, setOfflineMode] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [quickFilters, setQuickFilters] = useState({
    openNow: false,
    noIdRequired: false,
    accessible: false,
    dietaryOptions: false
  });

  const translations = {
    en: {
      title: "FoodTrack Pro",
      subtitle: "Community Food Resources",
      addResource: "Add Resource",
      search: "Search by name, location, or items...",
      allTypes: "All Types",
      foodBank: "Food Banks",
      pantry: "Pantries",
      garden: "Gardens",
      store: "Stores",
      nearest: "Nearest",
      recent: "Recent",
      openNow: "Open Now",
      noIdRequired: "No ID Required",
      accessible: "Bus Accessible",
      dietary: "Dietary Options",
      needFoodNow: "🆘 NEED FOOD NOW",
      totalResources: "Total Resources",
      highAvailability: "High Availability",
      openNowCount: "Open Now",
      noIdCount: "No ID Required",
      noResults: "No resources found",
      adjustFilters: "Try adjusting your search or filters",
      details: "Details",
      hide: "Hide",
      navigate: "Navigate",
      call: "Call",
      share: "Share",
      print: "Print",
      addToFavorites: "Save",
      removeFromFavorites: "Saved",
      favorites: "My Favorites",
      help: "Help",
      about: "About",
      offline: "Offline Mode",
      online: "Online",
      updatedAgo: "Updated",
      ago: "ago",
      waitTime: "Wait Time",
      serves: "Serves",
      people: "people",
      visitFrequency: "Visit",
      eligibility: "Eligibility",
      transportation: "Transportation",
      dietaryInfo: "Dietary Options",
      updateStatus: "Update Availability Status",
      high: "High",
      medium: "Medium",
      low: "Low",
      reportIssue: "Report Issue",
      confirmAccurate: "Confirm Accurate",
      lastVerified: "Last verified",
      specialPrograms: "Special Programs",
      photoUpload: "Add Photo",
      leaveReview: "Leave Review",
      reviews: "Reviews",
      getDirections: "Get Directions",
      callNow: "Call Now",
      shareResource: "Share This Resource",
      emergency247: "24/7 Emergency",
      noWait: "No Wait",
      limitedSupply: "Limited Supply",
      newResource: "New!",
      verified: "Verified",
      needHelp: "Need help using this app?",
      watchTutorial: "Watch Tutorial",
      contactSupport: "Contact Support",
      privacyPolicy: "Privacy Policy"
    },
    es: {
      title: "FoodTrack Pro",
      subtitle: "Recursos Alimentarios Comunitarios",
      addResource: "Agregar Recurso",
      search: "Buscar por nombre, ubicación o artículos...",
      allTypes: "Todos los Tipos",
      foodBank: "Bancos de Alimentos",
      pantry: "Despensas",
      garden: "Jardines",
      store: "Tiendas",
      nearest: "Más Cerca",
      recent: "Reciente",
      openNow: "Abierto Ahora",
      noIdRequired: "Sin ID",
      accessible: "Bus Accesible",
      dietary: "Opciones Dietéticas",
      needFoodNow: "🆘 NECESITO COMIDA AHORA",
      totalResources: "Total de Recursos",
      highAvailability: "Alta Disponibilidad",
      openNowCount: "Abierto Ahora",
      noIdCount: "Sin ID",
      noResults: "No se encontraron recursos",
      adjustFilters: "Intente ajustar su búsqueda o filtros",
      details: "Detalles",
      hide: "Ocultar",
      navigate: "Navegar",
      call: "Llamar",
      share: "Compartir",
      print: "Imprimir",
      addToFavorites: "Guardar",
      removeFromFavorites: "Guardado",
      favorites: "Mis Favoritos",
      help: "Ayuda",
      about: "Acerca de",
      offline: "Modo Sin Conexión",
      online: "En Línea",
      updatedAgo: "Actualizado",
      ago: "hace",
      waitTime: "Tiempo de Espera",
      serves: "Sirve",
      people: "personas",
      visitFrequency: "Visita",
      eligibility: "Elegibilidad",
      transportation: "Transporte",
      dietaryInfo: "Opciones Dietéticas",
      updateStatus: "Actualizar Estado",
      high: "Alto",
      medium: "Medio",
      low: "Bajo",
      reportIssue: "Reportar Problema",
      confirmAccurate: "Confirmar Exactitud",
      lastVerified: "Última verificación",
      specialPrograms: "Programas Especiales",
      photoUpload: "Agregar Foto",
      leaveReview: "Dejar Reseña",
      reviews: "Reseñas",
      getDirections: "Obtener Direcciones",
      callNow: "Llamar Ahora",
      shareResource: "Compartir Este Recurso",
      emergency247: "Emergencia 24/7",
      noWait: "Sin Espera",
      limitedSupply: "Suministro Limitado",
      newResource: "¡Nuevo!",
      verified: "Verificado",
      needHelp: "¿Necesita ayuda usando esta aplicación?",
      watchTutorial: "Ver Tutorial",
      contactSupport: "Contactar Soporte",
      privacyPolicy: "Política de Privacidad"
    }
  };

  const t = translations[language];

  // Initialize app
  useEffect(() => {
    initializeApp();
    checkOnlineStatus();
    loadFromStorage();
    getUserLocation();
  }, []);

  const initializeApp = () => {
    const savedLang = localStorage.getItem('foodtrack_language');
    const savedFavs = localStorage.getItem('foodtrack_favorites');
    
    if (savedLang) setLanguage(savedLang);
    if (savedFavs) setFavorites(JSON.parse(savedFavs));
    
    const stored = localStorage.getItem('foodtrack_resources');
    const savedResources = stored ? JSON.parse(stored) : getSampleData();
    setResources(savedResources);
  };

  const checkOnlineStatus = () => {
    setOfflineMode(!navigator.onLine);
    window.addEventListener('online', () => setOfflineMode(false));
    window.addEventListener('offline', () => setOfflineMode(true));
  };

  const loadFromStorage = () => {
    try {
      const cached = localStorage.getItem('foodtrack_cache');
      if (cached) {
        const data = JSON.parse(cached);
        if (Date.now() - data.timestamp < 86400000) {
          setResources(data.resources);
        }
      }
    } catch (e) {
      console.error('Storage error:', e);
    }
  };

  const saveToStorage = (data) => {
    try {
      localStorage.setItem('foodtrack_resources', JSON.stringify(data));
      localStorage.setItem('foodtrack_cache', JSON.stringify({
        resources: data,
        timestamp: Date.now()
      }));
    } catch (e) {
      console.error('Storage error:', e);
    }
  };

  const getUserLocation = () => {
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
  };

  useEffect(() => {
    filterResources();
  }, [searchTerm, selectedType, resources, sortBy, userLocation, quickFilters, showFavorites]);

  const filterResources = () => {
    let filtered = showFavorites 
      ? resources.filter(r => favorites.includes(r.id))
      : resources;

    if (quickFilters.openNow) {
      filtered = filtered.filter(r => isOpenNow(r.hours));
    }
    if (quickFilters.noIdRequired) {
      filtered = filtered.filter(r => r.eligibility?.noIdRequired);
    }
    if (quickFilters.accessible) {
      filtered = filtered.filter(r => r.transportation?.busAccessible);
    }
    if (quickFilters.dietaryOptions) {
      filtered = filtered.filter(r => r.dietary && r.dietary.length > 0);
    }

    if (searchTerm) {
      filtered = filtered.filter(r => 
        r.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.address.toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (r.availableItems && r.availableItems.some(item => 
          item.toLowerCase().includes(searchTerm.toLowerCase())
        ))
      );
    }

    if (selectedType !== 'all') {
      filtered = filtered.filter(r => r.type === selectedType);
    }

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
  };

  const isOpenNow = (hoursString) => {
    if (!hoursString) return false;
    const now = new Date();
    const currentDay = now.getDay();
    const currentHour = now.getHours();
    
    if (hoursString.includes('24/7') || hoursString.includes('24 hours')) return true;
    if (hoursString.includes('Daily') && currentHour >= 8 && currentHour < 20) return true;
    if (hoursString.includes('Mon-Fri') && currentDay >= 1 && currentDay <= 5 && currentHour >= 9 && currentHour < 17) return true;
    if (hoursString.includes('Sat') && currentDay === 6 && currentHour >= 10 && currentHour < 14) return true;
    if (hoursString.includes('Sun') && currentDay === 0 && currentHour >= 10 && currentHour < 14) return true;
    
    return false;
  };

  const getSampleData = () => [
    {
      id: '1',
      name: 'Central Community Food Bank',
      type: 'food_bank',
      address: '123 Main Street, Downtown',
      lat: 40.7128,
      lng: -74.0060,
      phone: '(555) 123-4567',
      hours: 'Mon-Fri: 9AM-5PM, Sat: 10AM-2PM',
      description: 'Full-service food bank with fresh produce, canned goods, dairy products, and essential items for families',
      availability: 'high',
      lastUpdated: new Date().toISOString(),
      lastVerified: new Date(Date.now() - 3600000).toISOString(),
      verificationCount: 15,
      availableItems: ['Fresh Produce', 'Canned Goods', 'Dairy', 'Bread', 'Frozen Meat', 'Baby Food'],
      waitTime: '10-15 min',
      serves: 5,
      frequency: 'Once per week',
      eligibility: {
        noIdRequired: true,
        incomeVerification: false,
        residencyRequired: false,
        restrictions: 'None - Open to all families in need'
      },
      transportation: {
        busAccessible: true,
        busRoutes: ['42', '15', '8', 'M103'],
        parking: true,
        delivery: false
      },
      dietary: ['Halal', 'Vegetarian', 'Gluten-Free', 'Diabetic-Friendly'],
      specialPrograms: ['Baby Food & Formula Available', 'Senior Priority Hours (8-9 AM)', 'Nutrition Counseling', 'Cooking Classes'],
      photos: [],
      reviews: [
        { rating: 5, comment: 'Very helpful staff, great variety of fresh produce', date: new Date(Date.now() - 86400000).toISOString() },
        { rating: 5, comment: 'No wait time, plenty of food available', date: new Date(Date.now() - 172800000).toISOString() }
      ],
      isNew: false,
      is247: false
    },
    {
      id: '2',
      name: 'Northside Food Pantry',
      type: 'pantry',
      address: '456 Oak Avenue, Northside',
      lat: 40.7580,
      lng: -73.9855,
      phone: '(555) 234-5678',
      hours: 'Wed & Sat: 10AM-3PM',
      description: 'Neighborhood pantry serving local families with non-perishable items and occasional fresh food',
      availability: 'medium',
      lastUpdated: new Date(Date.now() - 3600000).toISOString(),
      lastVerified: new Date(Date.now() - 7200000).toISOString(),
      verificationCount: 8,
      availableItems: ['Canned Goods', 'Pasta', 'Rice', 'Cereal', 'Peanut Butter'],
      waitTime: '5-10 min',
      serves: 4,
      frequency: 'Twice per month',
      eligibility: {
        noIdRequired: true,
        incomeVerification: false,
        residencyRequired: true,
        restrictions: 'Must live in zip codes 10001-10010'
      },
      transportation: {
        busAccessible: true,
        busRoutes: ['M15', '34'],
        parking: false,
        delivery: false
      },
      dietary: ['Kosher Options'],
      specialPrograms: ['Weekend Food Bags for Kids'],
      photos: [],
      reviews: [],
      isNew: false,
      is247: false
    },
    {
      id: '3',
      name: 'Community Garden Share',
      type: 'community_garden',
      address: '789 Garden Lane, Eastside',
      lat: 40.7489,
      lng: -73.9680,
      phone: '(555) 345-6789',
      hours: 'Daily: 8AM-Sunset',
      description: 'Fresh organic vegetables, herbs, and fruits from our community garden. Come pick what you need!',
      availability: 'high',
      lastUpdated: new Date(Date.now() - 7200000).toISOString(),
      lastVerified: new Date(Date.now() - 10800000).toISOString(),
      verificationCount: 22,
      availableItems: ['Fresh Vegetables', 'Herbs', 'Seasonal Fruits', 'Tomatoes', 'Lettuce', 'Peppers'],
      waitTime: 'No wait',
      serves: 3,
      frequency: 'Daily visits allowed',
      eligibility: {
        noIdRequired: true,
        incomeVerification: false,
        residencyRequired: false,
        restrictions: 'None - Open to all community members'
      },
      transportation: {
        busAccessible: false,
        busRoutes: [],
        parking: true,
        delivery: false
      },
      dietary: ['Vegan', 'Organic', 'Pesticide-Free'],
      specialPrograms: ['Free Gardening Classes Saturdays', 'Seeds & Seedlings Available', 'Composting Workshop'],
      photos: [],
      reviews: [
        { rating: 5, comment: 'Amazing fresh vegetables! Love the tomatoes', date: new Date(Date.now() - 259200000).toISOString() }
      ],
      isNew: false,
      is247: false
    },
    {
      id: '4',
      name: 'Emergency Food Distribution Center',
      type: 'food_bank',
      address: '321 Relief Road, Central District',
      lat: 40.7282,
      lng: -74.0776,
      phone: '(555) 911-FOOD',
      hours: '24/7 Emergency Access',
      description: 'Emergency food assistance available 24/7. No questions asked. Crisis counseling and additional services available.',
      availability: 'high',
      lastUpdated: new Date().toISOString(),
      lastVerified: new Date().toISOString(),
      verificationCount: 45,
      availableItems: ['Emergency Food Kits', 'Ready-to-Eat Meals', 'Baby Formula', 'Water', 'Diapers', 'Hygiene Items'],
      waitTime: 'Immediate service',
      serves: 6,
      frequency: 'As needed - no limits',
      eligibility: {
        noIdRequired: true,
        incomeVerification: false,
        residencyRequired: false,
        restrictions: 'None - Emergency access for all'
      },
      transportation: {
        busAccessible: true,
        busRoutes: ['All major lines nearby'],
        parking: true,
        delivery: true
      },
      dietary: ['All Options', 'Baby Food', 'Diabetic-Friendly', 'Low-Sodium', 'Halal', 'Kosher'],
      specialPrograms: ['24/7 Crisis Hotline', 'Emergency Counseling', 'Shelter Referrals', 'Medical Assistance', 'Job Placement Help'],
      photos: [],
      reviews: [
        { rating: 5, comment: 'Saved my family during a crisis. Staff were incredibly compassionate', date: new Date(Date.now() - 432000000).toISOString() },
        { rating: 5, comment: 'Open when we needed them most. Thank you!', date: new Date(Date.now() - 518400000).toISOString() }
      ],
      isNew: false,
      is247: true
    },
    {
      id: '5',
      name: 'Westside Mobile Food Pantry',
      type: 'pantry',
      address: 'Multiple Locations - See Schedule',
      lat: 40.7589,
      lng: -73.9851,
      phone: '(555) 567-8901',
      hours: 'Mon: Library 2-4PM, Thu: Park 3-5PM, Sat: Church 10AM-12PM',
      description: 'Mobile pantry serving multiple neighborhoods. Fresh food delivered directly to your community.',
      availability: 'high',
      lastUpdated: new Date(Date.now() - 1800000).toISOString(),
      lastVerified: new Date(Date.now() - 5400000).toISOString(),
      verificationCount: 12,
      availableItems: ['Fresh Produce', 'Meat', 'Dairy', 'Bread', 'Eggs', 'Canned Goods'],
      waitTime: '15-20 min',
      serves: 5,
      frequency: 'Once per week per location',
      eligibility: {
        noIdRequired: true,
        incomeVerification: false,
        residencyRequired: false,
        restrictions: 'Check schedule for your area'
      },
      transportation: {
        busAccessible: true,
        busRoutes: ['Varies by location'],
        parking: true,
        delivery: false
      },
      dietary: ['Vegetarian Options', 'Halal'],
      specialPrograms: ['Nutrition Education', 'Recipe Cards', 'Kids Activities'],
      photos: [],
      reviews: [],
      isNew: true,
      is247: false
    }
  ];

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

  const handleAddResource = (newResource) => {
    const resource = {
      ...newResource,
      id: Date.now().toString(),
      lastUpdated: new Date().toISOString(),
      lastVerified: new Date().toISOString(),
      verificationCount: 1,
      photos: [],
      reviews: [],
      isNew: true,
      is247: newResource.hours?.includes('24/7') || false
    };
    const updated = [...resources, resource];
    setResources(updated);
    saveToStorage(updated);
    setShowAddForm(false);
  };

  const updateAvailability = (id, newLevel) => {
    const updated = resources.map(r => 
      r.id === id ? { ...r, availability: newLevel, lastUpdated: new Date().toISOString() } : r
    );
    setResources(updated);
    saveToStorage(updated);
  };

  const verifyResource = (id) => {
    const updated = resources.map(r => 
      r.id === id ? { 
        ...r, 
        lastVerified: new Date().toISOString(),
        verificationCount: (r.verificationCount || 0) + 1
      } : r
    );
    setResources(updated);
    saveToStorage(updated);
  };

  const toggleFavorite = (id) => {
    const newFavorites = favorites.includes(id)
      ? favorites.filter(fid => fid !== id)
      : [...favorites, id];
    setFavorites(newFavorites);
    localStorage.setItem('foodtrack_favorites', JSON.stringify(newFavorites));
  };

  const toggleQuickFilter = (filter) => {
    setQuickFilters(prev => ({...prev, [filter]: !prev[filter]}));
  };

  const emergencyFilter = () => {
    setQuickFilters({
      openNow: true,
      noIdRequired: true,
      accessible: false,
      dietaryOptions: false
    });
    setSortBy('distance');
    setShowFavorites(false);
  };

  const switchLanguage = (lang) => {
    setLanguage(lang);
    localStorage.setItem('foodtrack_language', lang);
  };

  const shareResource = (resource) => {
    if (navigator.share) {
      navigator.share({
        title: resource.name,
        text: `${resource.description}\n${resource.address}`,
        url: window.location.href
      });
    } else {
      const text = `${resource.name}\n${resource.address}\n${resource.phone}`;
      navigator.clipboard.writeText(text);
      alert('Link copied to clipboard!');
    }
  };

  const printResource = (resource) => {
    const printWindow = window.open('', '', 'height=600,width=800');
    printWindow.document.write(`
      <html><head><title>${resource.name}</title>
      <style>body{font-family:Arial;padding:20px;}</style>
      </head><body>
      <h1>${resource.name}</h1>
      <p><strong>Address:</strong> ${resource.address}</p>
      <p><strong>Phone:</strong> ${resource.phone}</p>
      <p><strong>Hours:</strong> ${resource.hours}</p>
      <p><strong>Description:</strong> ${resource.description}</p>
      </body></html>
    `);
    printWindow.document.close();
    printWindow.print();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-purple-50">
      {/* Header */}
      <header className="bg-white shadow-md border-b-2 border-green-500 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-3 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 bg-gradient-to-br from-green-500 via-blue-500 to-purple-500 rounded-xl flex items-center justify-center shadow-lg">
                <MapPin className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-lg md:text-xl font-bold text-gray-900">{t.title}</h1>
                <p className="text-xs text-gray-600 hidden sm:block">{t.subtitle}</p>
              </div>
              {offlineMode && (
                <span className="ml-2 px-2 py-1 bg-yellow-100 text-yellow-800 text-xs rounded-full">
                  {t.offline}
                </span>
              )}
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => switchLanguage(language === 'en' ? 'es' : 'en')}
                className="flex items-center gap-1 px-3 py-2 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-lg hover:from-blue-600 hover:to-purple-600 transition text-sm font-semibold shadow-md"
              >
                <Globe className="w-4 h-4" />
                {language === 'en' ? 'ES' : 'EN'}
              </button>
              <button
                onClick={() => setShowAddForm(true)}
                className="hidden sm:flex items-center gap-2 bg-gradient-to-r from-green-500 to-blue-500 text-white px-3 py-2 rounded-lg hover:from-green-600 hover:to-blue-600 transition text-sm font-semibold shadow-md"
              >
                <Plus className="w-4 h-4" />
                {t.addResource}
              </button>
              <button
                onClick={() => setShowMenu(!showMenu)}
                className="sm:hidden p-2 hover:bg-gray-100 rounded-lg"
              >
                <Menu className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Menu */}
      {showMenu && (
        <div className="sm:hidden bg-white shadow-lg border-b border-gray-200 p-4">
          <button
            onClick={() => { setShowAddForm(true); setShowMenu(false); }}
            className="w-full flex items-center justify-center gap-2 bg-green-600 text-white px-4 py-3 rounded-lg hover:bg-green-700 mb-2"
          >
            <Plus className="w-5 h-5" />
            {t.addResource}
          </button>
          <button
            onClick={() => { setShowFavorites(!showFavorites); setShowMenu(false); }}
            className="w-full flex items-center justify-center gap-2 bg-purple-600 text-white px-4 py-3 rounded-lg hover:bg-purple-700 mb-2"
          >
            <Heart className="w-5 h-5" />
            {t.favorites} ({favorites.length})
          </button>
          <button
            onClick={() => { setShowHelp(true); setShowMenu(false); }}
            className="w-full flex items-center justify-center gap-2 bg-blue-600 text-white px-4 py-3 rounded-lg hover:bg-blue-700"
          >
            <Info className="w-5 h-5" />
            {t.help}
          </button>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-3 py-4">
        {/* Emergency Button */}
        <button
          onClick={emergencyFilter}
          className="w-full mb-4 bg-gradient-to-r from-red-600 via-orange-600 to-red-600 text-white px-4 py-4 md:py-5 rounded-xl hover:from-red-700 hover:via-orange-700 hover:to-red-700 transition shadow-2xl text-base md:text-lg font-bold flex items-center justify-center gap-3 animate-pulse"
        >
          <AlertCircle className="w-6 h-6 md:w-7 md:h-7" />
          {t.needFoodNow}
        </button>

        {/* Quick Actions Bar */}
        <div className="bg-white rounded-xl shadow-md p-3 mb-4 hidden sm:flex items-center justify-between">
          <button
            onClick={() => setShowFavorites(!showFavorites)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg transition ${
              showFavorites ? 'bg-purple-600 text-white' : 'bg-purple-50 text-purple-700 hover:bg-purple-100'
            }`}
          >
            <Heart className="w-4 h-4" />
            <span className="text-sm font-semibold">{t.favorites} ({favorites.length})</span>
          </button>
          <button
            onClick={() => setShowHelp(true)}
            className="flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition"
          >
            <Info className="w-4 h-4" />
            <span className="text-sm font-semibold">{t.help}</span>
          </button>
          <button
            onClick={() => window.print()}
            className="flex items-center gap-2 px-4 py-2 bg-gray-50 text-gray-700 rounded-lg hover:bg-gray-100 transition"
          >
            <Printer className="w-4 h-4" />
            <span className="text-sm font-semibold">{t.print}</span>
          </button>
        </div>

        {/* Quick Filters */}
        <div className="bg-white rounded-xl shadow-md p-3 mb-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
            <button
              onClick={() => toggleQuickFilter('openNow')}
              className={`flex items-center justify-center gap-2 px-3 py-3 rounded-lg transition ${
                quickFilters.openNow 
                  ? 'bg-green-600 text-white shadow-lg' 
                  : 'bg-green-50 text-green-700 hover:bg-green-100'
              }`}
            >
              <Clock className="w-4 h-4" />
              <span className="text-xs md:text-sm font-semibold">{t.openNow}</span>
            </button>
            <button
              onClick={() => toggleQuickFilter('noIdRequired')}
              className={`flex items-center justify-center gap-2 px-3 py-3 rounded-lg transition ${
                quickFilters.noIdRequired 
                  ? 'bg-blue-600 text-white shadow-lg' 
                  : 'bg-blue-50 text-blue-700 hover:bg-blue-100'
              }`}
            >
              <CheckCircle className="w-4 h-4" />
              <span className="text-xs md:text-sm font-semibold">{t.noIdRequired}</span>
            </button>
            <button
              onClick={() => toggleQuickFilter('accessible')}
              className={`flex items-center justify-center gap-2 px-3 py-3 rounded-lg transition ${
                quickFilters.accessible 
                  ? 'bg-purple-600 text-white shadow-lg' 
                  : 'bg-purple-50 text-purple-700 hover:bg-purple-100'
              }`}
            >
              <Bus className="w-4 h-4" />
              <span className="text-xs md:text-sm font-semibold">{t.accessible}</span>
            </button>
            <button
              onClick={() => toggleQuickFilter('dietaryOptions')}
              className={`flex items-center justify-center gap-2 px-3 py-3 rounded-lg transition ${
                quickFilters.dietaryOptions 
                  ? 'bg-orange-600 text-white shadow-lg' 
                  : 'bg-orange-50 text-orange-700 hover:bg-orange-100'
              }`}
            >
              <Utensils className="w-4 h-4" />
              <span className="text-xs md:text-sm font-semibold">{t.dietary}</span>
            </button>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="bg-white rounded-xl shadow-md p-4 mb-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="md:col-span-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder={t.search}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 text-sm"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                className="flex-1 px-3 py-2 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 text-sm font-medium"
              >
                <option value="all">{t.allTypes}</option>
                <option value="food_bank">{t.foodBank}</option>
                <option value="pantry">{t.pantry}</option>
                <option value="community_garden">{t.garden}</option>
                <option value="store">{t.store}</option>
              </select>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-3 py-2 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 text-sm font-medium"
              >
                <option value="distance">{t.nearest}</option>
                <option value="recent">{t.recent}</option>
              </select>
            </div>
          </div>
        </div>

        {/* Stats Dashboard */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
          <div className="bg-gradient-to-br from-gray-50 to-white rounded-xl shadow-md p-4 border-l-4 border-gray-500">
            <div className="text-xs text-gray-600 mb-1 font-semibold">{t.totalResources}</div>
            <div className="text-2xl md:text-3xl font-bold text-gray-900">{filteredResources.length}</div>
          </div>
          <div className="bg-gradient-to-br from-green-50 to-white rounded-xl shadow-md p-4 border-l-4 border-green-500">
            <div className="text-xs text-gray-600 mb-1 font-semibold">{t.highAvailability}</div>
            <div className="text-2xl md:text-3xl font-bold text-green-600">
              {filteredResources.filter(r => r.availability === 'high').length}
            </div>
          </div>
          <div className="bg-gradient-to-br from-blue-50 to-white rounded-xl shadow-md p-4 border-l-4 border-blue-500">
            <div className="text-xs text-gray-600 mb-1 font-semibold">{t.openNowCount}</div>
            <div className="text-2xl md:text-3xl font-bold text-blue-600">
              {filteredResources.filter(r => isOpenNow(r.hours)).length}
            </div>
          </div>
          <div className="bg-gradient-to-br from-purple-50 to-white rounded-xl shadow-md p-4 border-l-4 border-purple-500">
            <div className="text-xs text-gray-600 mb-1 font-semibold">{t.noIdCount}</div>
            <div className="text-2xl md:text-3xl font-bold text-purple-600">
              {filteredResources.filter(r => r.eligibility?.noIdRequired).length}
            </div>
          </div>
        </div>

        {/* Resource List */}
        <div className="space-y-3">
          {filteredResources.map((resource) => (
            <ResourceCard
              key={resource.id}
              resource={resource}
              userLocation={userLocation}
              onUpdateAvailability={updateAvailability}
              onVerify={verifyResource}
              onToggleFavorite={toggleFavorite}
              isFavorite={favorites.includes(resource.id)}
              onShare={shareResource}
              onPrint={printResource}
              translations={t}
              isOpenNow={isOpenNow}
            />
          ))}
          {filteredResources.length === 0 && (
            <div className="bg-white rounded-xl shadow-md p-12 text-center">
              <AlertCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-gray-900 mb-2">{t.noResults}</h3>
              <p className="text-gray-600 mb-4">{t.adjustFilters}</p>
              <button
                onClick={() => {
                  setSearchTerm('');
                  setSelectedType('all');
                  setQuickFilters({ openNow: false, noIdRequired: false, accessible: false, dietaryOptions: false });
                  setShowFavorites(false);
                }}
                className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
              >
                Clear All Filters
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Help Modal */}
      {showHelp && (
        <HelpModal onClose={() => setShowHelp(false)} translations={t} language={language} />
      )}

      {/* Add Resource Modal */}
      {showAddForm && (
        <AddResourceModal
          onClose={() => setShowAddForm(false)}
          onAdd={handleAddResource}
          translations={t}
        />
      )}

      {/* Footer */}
      <footer className="bg-gray-900 text-white mt-12 py-8">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <h3 className="text-lg font-bold mb-3">FoodTrack Pro</h3>
              <p className="text-gray-400 text-sm">Connecting communities with food resources. No one should go hungry.</p>
            </div>
            <div>
              <h4 className="font-semibold mb-3">Quick Links</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><a href="#" className="hover:text-white transition">About Us</a></li>
                <li><a href="#" className="hover:text-white transition">Contact Support</a></li>
                <li><a href="#" className="hover:text-white transition">Privacy Policy</a></li>
                <li><a href="#" className="hover:text-white transition">Terms of Service</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-3">Emergency Resources</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li>National Hunger Hotline: 1-866-3-HUNGRY</li>
                <li>Feeding America: FeedingAmerica.org</li>
                <li>211 for Local Resources</li>
              </ul>
            </div>
          </div>
          <div className="mt-8 pt-8 border-t border-gray-800 text-center text-sm text-gray-400">
            <p>© 2025 FoodTrack Pro. All rights reserved. Made with ❤️ for communities in need.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

const ResourceCard = ({ resource, userLocation, onUpdateAvailability, onVerify, onToggleFavorite, isFavorite, onShare, onPrint, translations: t, isOpenNow }) => {
  const [showDetails, setShowDetails] = useState(false);
  
  const distance = userLocation 
    ? calculateDistance(userLocation.lat, userLocation.lng, resource.lat, resource.lng)
    : null;

  const openNow = isOpenNow(resource.hours);

  const timeSince = (date) => {
    const seconds = Math.floor((new Date() - new Date(date)) / 1000);
    if (seconds < 60) return 'just now';
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ${t.ago}`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ${t.ago}`;
    const days = Math.floor(hours / 24);
    return `${days}d ${t.ago}`;
  };

  const getAvailabilityColor = (level) => {
    switch(level) {
      case 'high': return 'bg-green-500';
      case 'medium': return 'bg-yellow-500';
      case 'low': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  const getAvailabilityBadge = (level) => {
    switch(level) {
      case 'high': return 'bg-green-100 text-green-800 border-green-300';
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      case 'low': return 'bg-red-100 text-red-800 border-red-300';
      default: return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-md hover:shadow-xl transition-all overflow-hidden border-2 border-gray-100">
      <div className="p-4">
        {/* Header with badges */}
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-start gap-3 flex-1">
            <div className="text-3xl">
              {resource.type === 'food_bank' ? '🏦' : resource.type === 'pantry' ? '🏪' : '🌱'}
            </div>
            <div className="flex-1">
              <div className="flex items-start gap-2 mb-2 flex-wrap">
                <h3 className="text-lg font-bold text-gray-900">{resource.name}</h3>
                {openNow && (
                  <span className="px-3 py-1 bg-green-600 text-white text-xs font-bold rounded-full animate-pulse shadow-lg">
                    {t.openNow.toUpperCase()}
                  </span>
                )}
                {resource.is247 && (
                  <span className="px-3 py-1 bg-red-600 text-white text-xs font-bold rounded-full">
                    {t.emergency247}
                  </span>
                )}
                {resource.isNew && (
                  <span className="px-3 py-1 bg-blue-600 text-white text-xs font-bold rounded-full">
                    {t.newResource}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2 text-gray-600 text-xs mb-2">
                <MapPin className="w-3 h-3" />
                <span>{resource.address}</span>
                {distance && (
                  <span className="text-green-600 font-bold">• {distance.toFixed(1)} mi</span>
                )}
              </div>
              <p className="text-gray-700 text-sm leading-relaxed">{resource.description}</p>
            </div>
          </div>
          <div className="flex flex-col items-end gap-2">
            <div className={`w-4 h-4 rounded-full ${getAvailabilityColor(resource.availability)} shadow-lg`}></div>
            <button
              onClick={() => onToggleFavorite(resource.id)}
              className={`p-2 rounded-full transition ${
                isFavorite ? 'bg-red-100 text-red-600' : 'bg-gray-100 text-gray-400 hover:text-red-600'
              }`}
            >
              <Heart className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} />
            </button>
          </div>
        </div>

        {/* Quick Info Badges */}
        <div className="flex flex-wrap gap-2 mb-3">
          {resource.eligibility?.noIdRequired && (
            <span className="px-3 py-1 bg-blue-50 text-blue-700 text-xs rounded-full flex items-center gap-1 border border-blue-200 font-semibold">
              <CheckCircle className="w-3 h-3" />
              {t.noIdRequired}
            </span>
          )}
          {resource.transportation?.busAccessible && resource.transportation.busRoutes.length > 0 && (
            <span className="px-3 py-1 bg-purple-50 text-purple-700 text-xs rounded-full flex items-center gap-1 border border-purple-200 font-semibold">
              <Bus className="w-3 h-3" />
              Bus: {resource.transportation.busRoutes.slice(0, 2).join(', ')}
            </span>
          )}
          {resource.waitTime && (
            <span className="px-3 py-1 bg-orange-50 text-orange-700 text-xs rounded-full flex items-center gap-1 border border-orange-200 font-semibold">
              <Clock className="w-3 h-3" />
              {resource.waitTime}
            </span>
          )}
          {resource.serves && (
            <span className="px-3 py-1 bg-green-50 text-green-700 text-xs rounded-full flex items-center gap-1 border border-green-200 font-semibold">
              <Users className="w-3 h-3" />
              {t.serves} {resource.serves}
            </span>
          )}
          <span className={`px-3 py-1 text-xs rounded-full border font-semibold ${getAvailabilityBadge(resource.availability)}`}>
            {resource.availability === 'high' ? t.high : resource.availability === 'medium' ? t.medium : t.low} Availability
          </span>
        </div>

        {/* Available Items */}
        <div className="flex flex-wrap gap-1 mb-3">
          {resource.availableItems?.slice(0, 6).map((item, idx) => (
            <span key={idx} className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded font-medium">
              {item}
            </span>
          ))}
          {resource.availableItems?.length > 6 && (
            <span className="px-2 py-1 bg-gray-200 text-gray-700 text-xs rounded font-bold">
              +{resource.availableItems.length - 6} more
            </span>
          )}
        </div>

        {/* Dietary Options */}
        {resource.dietary && resource.dietary.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-3">
            {resource.dietary.map((diet, idx) => (
              <span key={idx} className="px-2 py-1 bg-indigo-50 text-indigo-700 text-xs rounded flex items-center gap-1 border border-indigo-200">
                <Leaf className="w-3 h-3" />
                {diet}
              </span>
            ))}
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex items-center justify-between pt-3 border-t border-gray-200">
          <div className="flex items-center gap-3 text-xs text-gray-600">
            <div className="flex items-center gap-1">
              <Clock className="w-3 h-3" />
              <span className="font-medium">{resource.hours}</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <a
              href={`tel:${resource.phone}`}
              className="px-3 py-1.5 bg-blue-600 text-white text-xs rounded-lg hover:bg-blue-700 transition flex items-center gap-1 font-semibold shadow-md"
            >
              <Phone className="w-3 h-3" />
              {t.call}
            </a>
            <button
              onClick={() => setShowDetails(!showDetails)}
              className="px-3 py-1.5 text-xs text-green-600 hover:bg-green-50 rounded-lg transition font-semibold"
            >
              {showDetails ? t.hide : t.details}
            </button>
            <a
              href={`https://www.google.com/maps/dir/?api=1&destination=${resource.lat},${resource.lng}`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-1.5 bg-green-600 text-white text-xs rounded-lg hover:bg-green-700 transition flex items-center gap-1 font-semibold shadow-md"
            >
              <Navigation className="w-3 h-3" />
              {t.navigate}
            </a>
          </div>
        </div>

        {/* Verification & Share Info */}
        <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-100">
          <div className="flex items-center gap-3 text-xs text-gray-500">
            <span className="flex items-center gap-1">
              <CheckCircle className="w-3 h-3 text-green-500" />
              {resource.verificationCount} {t.verified}
            </span>
            <span>{t.updatedAgo} {timeSince(resource.lastUpdated)}</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => onShare(resource)}
              className="p-2 hover:bg-gray-100 rounded-lg transition"
              title={t.share}
            >
              <Share2 className="w-4 h-4 text-gray-600" />
            </button>
            <button
              onClick={() => onPrint(resource)}
              className="p-2 hover:bg-gray-100 rounded-lg transition"
              title={t.print}
            >
              <Printer className="w-4 h-4 text-gray-600" />
            </button>
          </div>
        </div>

        {/* Reviews Preview */}
        {resource.reviews && resource.reviews.length > 0 && (
          <div className="mt-3 pt-3 border-t border-gray-100">
            <div className="flex items-center gap-2 mb-2">
              <Star className="w-4 h-4 text-yellow-500 fill-current" />
              <span className="text-sm font-semibold text-gray-900">
                {(resource.reviews.reduce((acc, r) => acc + r.rating, 0) / resource.reviews.length).toFixed(1)} / 5.0
              </span>
              <span className="text-xs text-gray-500">({resource.reviews.length} {t.reviews})</span>
            </div>
            <p className="text-xs text-gray-600 italic">"{resource.reviews[0].comment}"</p>
          </div>
        )}

        {/* Detailed Information */}
        {showDetails && (
          <DetailedInfo 
            resource={resource} 
            t={t} 
            onUpdateAvailability={onUpdateAvailability}
            onVerify={onVerify}
          />
        )}
      </div>
    </div>
  );
};

const DetailedInfo = ({ resource, t, onUpdateAvailability, onVerify }) => (
  <div className="mt-4 pt-4 border-t-2 border-gray-200 space-y-4">
    {/* Eligibility Requirements */}
    <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-4 rounded-lg border border-blue-200">
      <h4 className="font-bold text-gray-900 mb-3 text-sm flex items-center gap-2">
        <Info className="w-5 h-5 text-blue-600" />
        {t.eligibility}
      </h4>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div className="flex items-center gap-2">
          {resource.eligibility?.noIdRequired ? (
            <CheckCircle className="w-5 h-5 text-green-600" />
          ) : (
            <AlertCircle className="w-5 h-5 text-orange-600" />
          )}
          <span className="text-sm text-gray-700 font-medium">ID: {resource.eligibility?.noIdRequired ? 'Not Required ✓' : 'Required'}</span>
        </div>
        <div className="flex items-center gap-2">
          {resource.eligibility?.incomeVerification ? (
            <AlertCircle className="w-5 h-5 text-orange-600" />
          ) : (
            <CheckCircle className="w-5 h-5 text-green-600" />
          )}
          <span className="text-sm text-gray-700 font-medium">Income Check: {resource.eligibility?.incomeVerification ? 'Required' : 'Not Required ✓'}</span>
        </div>
        <div className="flex items-center gap-2">
          {resource.eligibility?.residencyRequired ? (
            <AlertCircle className="w-5 h-5 text-orange-600" />
          ) : (
            <CheckCircle className="w-5 h-5 text-green-600" />
          )}
          <span className="text-sm text-gray-700 font-medium">Residency: {resource.eligibility?.residencyRequired ? 'Required' : 'Not Required ✓'}</span>
        </div>
      </div>
      {resource.eligibility?.restrictions && resource.eligibility.restrictions !== 'None' && (
        <div className="mt-3 p-3 bg-white rounded-lg border border-blue-200">
          <strong className="text-sm text-gray-900">Requirements:</strong>
          <p className="text-sm text-gray-700 mt-1">{resource.eligibility.restrictions}</p>
        </div>
      )}
    </div>

    {/* Visit Information */}
    <div className="bg-gradient-to-r from-green-50 to-emerald-50 p-4 rounded-lg border border-green-200">
      <h4 className="font-bold text-gray-900 mb-3 text-sm flex items-center gap-2">
        <Calendar className="w-5 h-5 text-green-600" />
        Visit Information
      </h4>
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <Users className="w-4 h-4 text-green-600" />
          <span className="text-sm text-gray-700"><strong>Serves:</strong> {resource.serves} people per household</span>
        </div>
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4 text-green-600" />
          <span className="text-sm text-gray-700"><strong>Frequency:</strong> {resource.frequency}</span>
        </div>
        <div className="flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-green-600" />
          <span className="text-sm text-gray-700"><strong>Wait Time:</strong> {resource.waitTime}</span>
        </div>
      </div>
    </div>

    {/* Transportation */}
    <div className="bg-gradient-to-r from-purple-50 to-pink-50 p-4 rounded-lg border border-purple-200">
      <h4 className="font-bold text-gray-900 mb-3 text-sm flex items-center gap-2">
        <Bus className="w-5 h-5 text-purple-600" />
        {t.transportation}
      </h4>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        <div className="flex items-center gap-2">
          {resource.transportation?.busAccessible ? (
            <CheckCircle className="w-4 h-4 text-green-600" />
          ) : (
            <X className="w-4 h-4 text-gray-400" />
          )}
          <span className="text-sm text-gray-700 font-medium">Bus Access</span>
        </div>
        <div className="flex items-center gap-2">
          {resource.transportation?.parking ? (
            <CheckCircle className="w-4 h-4 text-green-600" />
          ) : (
            <X className="w-4 h-4 text-gray-400" />
          )}
          <span className="text-sm text-gray-700 font-medium">Parking</span>
        </div>
        <div className="flex items-center gap-2">
          {resource.transportation?.delivery ? (
            <CheckCircle className="w-4 h-4 text-green-600" />
          ) : (
            <X className="w-4 h-4 text-gray-400" />
          )}
          <span className="text-sm text-gray-700 font-medium">Delivery</span>
        </div>
      </div>
      {resource.transportation?.busRoutes && resource.transportation.busRoutes.length > 0 && (
        <div className="mt-3 p-3 bg-white rounded-lg border border-purple-200">
          <strong className="text-sm text-gray-900">Bus Routes:</strong>
          <p className="text-sm text-gray-700 mt-1">{resource.transportation.busRoutes.join(', ')}</p>
        </div>
      )}
    </div>

    {/* Special Programs */}
    {resource.specialPrograms && resource.specialPrograms.length > 0 && (
      <div className="bg-gradient-to-r from-pink-50 to-rose-50 p-4 rounded-lg border border-pink-200">
        <h4 className="font-bold text-gray-900 mb-3 text-sm flex items-center gap-2">
          <Heart className="w-5 h-5 text-pink-600" />
          {t.specialPrograms}
        </h4>
        <div className="space-y-2">
          {resource.specialPrograms.map((program, idx) => (
            <div key={idx} className="flex items-start gap-2">
              <Baby className="w-4 h-4 text-pink-600 mt-0.5" />
              <span className="text-sm text-gray-700">{program}</span>
            </div>
          ))}
        </div>
      </div>
    )}

    {/* Update Availability */}
    <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
      <h4 className="font-bold text-gray-900 mb-3 text-sm">{t.updateStatus}</h4>
      <div className="grid grid-cols-3 gap-2">
        <button
          onClick={() => onUpdateAvailability(resource.id, 'high')}
          className={`py-3 rounded-lg transition text-sm font-semibold ${
            resource.availability === 'high'
              ? 'bg-green-600 text-white shadow-lg'
              : 'bg-green-50 text-green-700 hover:bg-green-100 border-2 border-green-200'
          }`}
        >
          {t.high}
        </button>
        <button
          onClick={() => onUpdateAvailability(resource.id, 'medium')}
          className={`py-3 rounded-lg transition text-sm font-semibold ${
            resource.availability === 'medium'
              ? 'bg-yellow-600 text-white shadow-lg'
              : 'bg-yellow-50 text-yellow-700 hover:bg-yellow-100 border-2 border-yellow-200'
          }`}
        >
          {t.medium}
        </button>
        <button
          onClick={() => onUpdateAvailability(resource.id, 'low')}
          className={`py-3 rounded-lg transition text-sm font-semibold ${
            resource.availability === 'low'
              ? 'bg-red-600 text-white shadow-lg'
              : 'bg-red-50 text-red-700 hover:bg-red-100 border-2 border-red-200'
          }`}
        >
          {t.low}
        </button>
      </div>
    </div>

    {/* Community Actions */}
    <div className="flex gap-2">
      <button
        onClick={() => onVerify(resource.id)}
        className="flex-1 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition text-sm font-semibold flex items-center justify-center gap-2 shadow-md"
      >
        <CheckCircle className="w-4 h-4" />
        {t.confirmAccurate}
      </button>
      <button
        className="flex-1 py-3 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition text-sm font-semibold flex items-center justify-center gap-2 shadow-md"
      >
        <Flag className="w-4 h-4" />
        {t.reportIssue}
      </button>
    </div>

    {/* All Reviews */}
    {resource.reviews && resource.reviews.length > 0 && (
      <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200">
        <h4 className="font-bold text-gray-900 mb-3 text-sm flex items-center gap-2">
          <MessageSquare className="w-5 h-5 text-yellow-600" />
          Community Reviews
        </h4>
        <div className="space-y-3">
          {resource.reviews.map((review, idx) => (
            <div key={idx} className="bg-white p-3 rounded-lg border border-yellow-200">
              <div className="flex items-center gap-2 mb-2">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className={`w-4 h-4 ${i < review.rating ? 'text-yellow-500 fill-current' : 'text-gray-300'}`} />
                ))}
                <span className="text-xs text-gray-500 ml-2">{timeSince(review.date)}</span>
              </div>
              <p className="text-sm text-gray-700">{review.comment}</p>
            </div>
          ))}
        </div>
      </div>
    )}
  </div>
);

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

const HelpModal = ({ onClose, translations: t, language }) => (
  <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 overflow-y-auto">
    <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full my-8">
      <div className="p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Info className="w-7 h-7 text-blue-600" />
            {t.help}
          </h2>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg">
            <X className="w-6 h-6" />
          </button>
        </div>
        
        <div className="space-y-6">
          <div className="bg-gradient-to-r from-red-50 to-orange-50 p-4 rounded-lg border-l-4 border-red-500">
            <h3 className="font-bold text-red-900 mb-2 flex items-center gap-2">
              <AlertCircle className="w-5 h-5" />
              Emergency: Need Food Right Now?
            </h3>
            <ol className="text-sm text-gray-700 space-y-2 ml-6 list-decimal">
              <li>Click the big red <strong>"🆘 NEED FOOD NOW"</strong> button at the top</li>
              <li>See only resources that are open RIGHT NOW and don't require ID</li>
              <li>Click <strong>"Navigate"</strong> to get directions</li>
              <li>Call ahead if needed using the phone number</li>
            </ol>
          </div>

          <div className="bg-blue-50 p-4 rounded-lg border-l-4 border-blue-500">
            <h3 className="font-bold text-blue-900 mb-2">How to Use Quick Filters:</h3>
            <ul className="text-sm text-gray-700 space-y-2 ml-6 list-disc">
              <li><strong>Open Now:</strong> Shows only resources accepting people right now</li>
              <li><strong>No ID Required:</strong> Walk in, no paperwork needed</li>
              <li><strong>Bus Accessible:</strong> Easy to reach by public transit</li>
              <li><strong>Dietary Options:</strong> Special dietary needs (Halal, Kosher, etc.)</li>
            </ul>
          </div>

          <div className="bg-green-50 p-4 rounded-lg border-l-4 border-green-500">
            <h3 className="font-bold text-green-900 mb-2">Understanding Resource Cards:</h3>
            <ul className="text-sm text-gray-700 space-y-2 ml-6 list-disc">
              <li><strong>Green dot:</strong> High availability - plenty of food</li>
              <li><strong>Yellow dot:</strong> Medium availability - moderate supply</li>
              <li><strong>Red dot:</strong> Low availability - limited supply</li>
              <li>Click <strong>"Details"</strong> to see full information</li>
              <li>Click the heart ❤️ to save your favorite locations</li>
            </ul>
          </div>

          <div className="bg-purple-50 p-4 rounded-lg border-l-4 border-purple-500">
            <h3 className="font-bold text-purple-900 mb-2">Language Support:</h3>
            <p className="text-sm text-gray-700">
              Click the <strong>EN/ES</strong> button in the top right to switch between English and Spanish. 
              The entire interface will change languages.
            </p>
          </div>

          <div className="bg-yellow-50 p-4 rounded-lg border-l-4 border-yellow-500">
            <h3 className="font-bold text-yellow-900 mb-2">Privacy & Safety:</h3>
            <ul className="text-sm text-gray-700 space-y-2 ml-6 list-disc">
              <li>No login or personal information required</li>
              <li>Your location is only used to show nearby resources</li>
              <li>All resources are verified by the community</li>
              <li><strong>You should NEVER be asked to pay for food</strong></li>
            </ul>
          </div>

          <div className="bg-gray-50 p-4 rounded-lg">
            <h3 className="font-bold text-gray-900 mb-2">National Resources:</h3>
            <ul className="text-sm text-gray-700 space-y-1">
              <li>📞 <strong>National Hunger Hotline:</strong> 1-866-3-HUNGRY (1-866-348-6479)</li>
              <li>🌐 <strong>Feeding America:</strong> FeedingAmerica.org</li>
              <li>📱 <strong>Local Resources:</strong> Dial 211</li>
            </ul>
          </div>
        </div>

        <div className="mt-6 pt-6 border-t border-gray-200">
          <button
            onClick={onClose}
            className="w-full py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition font-semibold"
          >
            Got It!
          </button>
        </div>
      </div>
    </div>
  </div>
);

const AddResourceModal = ({ onClose, onAdd, translations: t }) => {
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
    availableItems: '',
    waitTime: '',
    serves: '4',
    frequency: '',
    noIdRequired: true,
    incomeVerification: false,
    residencyRequired: false,
    restrictions: 'None',
    busAccessible: false,
    busRoutes: '',
    parking: false,
    delivery: false,
    dietary: '',
    specialPrograms: ''
  });

  const handleSubmit = () => {
    if (formData.name && formData.address) {
      onAdd({
        name: formData.name,
        type: formData.type,
        address: formData.address,
        lat: parseFloat(formData.lat) || 40.7128,
        lng: parseFloat(formData.lng) || -74.0060,
        phone: formData.phone,
        hours: formData.hours,
        description: formData.description,
        availability: formData.availability,
        availableItems: formData.availableItems.split(',').map(i => i.trim()).filter(i => i),
        waitTime: formData.waitTime,
        serves: parseInt(formData.serves) || 4,
        frequency: formData.frequency,
        eligibility: {
          noIdRequired: formData.noIdRequired,
          incomeVerification: formData.incomeVerification,
          residencyRequired: formData.residencyRequired,
          restrictions: formData.restrictions
        },
        transportation: {
          busAccessible: formData.busAccessible,
          busRoutes: formData.busRoutes.split(',').map(r => r.trim()).filter(r => r),
          parking: formData.parking,
          delivery: formData.delivery
        },
        dietary: formData.dietary.split(',').map(d => d.trim()).filter(d => d),
        specialPrograms: formData.specialPrograms.split(',').map(p => p.trim()).filter(p => p)
      });
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 overflow-y-auto">
      <div className="bg-white rounded-xl shadow-2xl max-w-4xl w-full my-8">
        <div className="p-6 max-h-[85vh] overflow-y-auto">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900">{t.addResource}</h2>
            <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg">
              <X className="w-6 h-6" />
            </button>
          </div>
          
          <div className="space-y-4">
            {/* Basic Info */}
            <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
              <h3 className="font-bold text-blue-900 mb-3">Basic Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Resource Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 text-sm"
                    placeholder="Downtown Food Bank"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Type *</label>
                  <select
                    value={formData.type}
                    onChange={(e) => setFormData({...formData, type: e.target.value})}
                    className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 text-sm"
                  >
                    <option value="food_bank">Food Bank</option>
                    <option value="pantry">Food Pantry</option>
                    <option value="community_garden">Community Garden</option>
                    <option value="store">Store</option>
                  </select>
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Address *</label>
                  <input
                    type="text"
                    required
                    value={formData.address}
                    onChange={(e) => setFormData({...formData, address: e.target.value})}
                    className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 text-sm"
                    placeholder="123 Main Street"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Phone *</label>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({...formData, phone: e.target.value})}
                    className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 text-sm"
                    placeholder="(555) 123-4567"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Hours *</label>
                  <input
                    type="text"
                    value={formData.hours}
                    onChange={(e) => setFormData({...formData, hours: e.target.value})}
                    className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 text-sm"
                    placeholder="Mon-Fri: 9AM-5PM or 24/7"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Description</label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({...formData, description: e.target.value})}
                    className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 text-sm"
                    rows="2"
                    placeholder="Brief description of services..."
                  />
                </div>
              </div>
            </div>

            {/* Service Details */}
            <div className="bg-green-50 p-4 rounded-lg border border-green-200">
              <h3 className="font-bold text-green-900 mb-3">Service Details</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Wait Time</label>
                  <input
                    type="text"
                    value={formData.waitTime}
                    onChange={(e) => setFormData({...formData, waitTime: e.target.value})}
                    className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 text-sm"
                    placeholder="10-15 min"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Serves (people)</label>
                  <input
                    type="number"
                    value={formData.serves}
                    onChange={(e) => setFormData({...formData, serves: e.target.value})}
                    className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 text-sm"
                    placeholder="4"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Visit Frequency</label>
                  <input
                    type="text"
                    value={formData.frequency}
                    onChange={(e) => setFormData({...formData, frequency: e.target.value})}
                    className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 text-sm"
                    placeholder="Once per week"
                  />
                </div>
              </div>
            </div>

            {/* Eligibility */}
            <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
              <h3 className="font-bold text-blue-900 mb-3">Eligibility Requirements</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-3">
                <label className="flex items-center gap-2 text-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.noIdRequired}
                    onChange={(e) => setFormData({...formData, noIdRequired: e.target.checked})}
                    className="w-4 h-4 text-green-600 rounded"
                  />
                  <span className="font-medium">No ID Required</span>
                </label>
                <label className="flex items-center gap-2 text-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.incomeVerification}
                    onChange={(e) => setFormData({...formData, incomeVerification: e.target.checked})}
                    className="w-4 h-4 text-green-600 rounded"
                  />
                  <span className="font-medium">Income Verification</span>
                </label>
                <label className="flex items-center gap-2 text-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.residencyRequired}
                    onChange={(e) => setFormData({...formData, residencyRequired: e.target.checked})}
                    className="w-4 h-4 text-green-600 rounded"
                  />
                  <span className="font-medium">Residency Required</span>
                </label>
              </div>
              <input
                type="text"
                value={formData.restrictions}
                onChange={(e) => setFormData({...formData, restrictions: e.target.value})}
                className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 text-sm"
                placeholder="Additional restrictions (if any)"
              />
            </div>

            {/* Transportation */}
            <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
              <h3 className="font-bold text-purple-900 mb-3">Transportation & Access</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-3">
                <label className="flex items-center gap-2 text-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.busAccessible}
                    onChange={(e) => setFormData({...formData, busAccessible: e.target.checked})}
                    className="w-4 h-4 text-purple-600 rounded"
                  />
                  <span className="font-medium">Bus Accessible</span>
                </label>
                <label className="flex items-center gap-2 text-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.parking}
                    onChange={(e) => setFormData({...formData, parking: e.target.checked})}
                    className="w-4 h-4 text-purple-600 rounded"
                  />
                  <span className="font-medium">Parking Available</span>
                </label>
                <label className="flex items-center gap-2 text-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.delivery}
                    onChange={(e) => setFormData({...formData, delivery: e.target.checked})}
                    className="w-4 h-4 text-purple-600 rounded"
                  />
                  <span className="font-medium">Delivery Option</span>
                </label>
              </div>
              <input
                type="text"
                value={formData.busRoutes}
                onChange={(e) => setFormData({...formData, busRoutes: e.target.value})}
                className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 text-sm"
                placeholder="Bus routes (comma-separated): 42, 15, 8"
              />
            </div>

            {/* Items & Options */}
            <div className="bg-orange-50 p-4 rounded-lg border border-orange-200">
              <h3 className="font-bold text-orange-900 mb-3">Available Items & Options</h3>
              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Available Items (comma-separated)</label>
                  <input
                    type="text"
                    value={formData.availableItems}
                    onChange={(e) => setFormData({...formData, availableItems: e.target.value})}
                    className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 text-sm"
                    placeholder="Fresh Produce, Canned Goods, Dairy, Bread"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Dietary Options (comma-separated)</label>
                  <input
                    type="text"
                    value={formData.dietary}
                    onChange={(e) => setFormData({...formData, dietary: e.target.value})}
                    className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 text-sm"
                    placeholder="Halal, Kosher, Vegetarian, Gluten-Free"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Special Programs (comma-separated)</label>
                  <input
                    type="text"
                    value={formData.specialPrograms}
                    onChange={(e) => setFormData({...formData, specialPrograms: e.target.value})}
                    className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 text-sm"
                    placeholder="Baby Food Available, Senior Priority Hours"
                  />
                </div>
              </div>
            </div>

            {/* Availability */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Initial Availability Status</label>
              <select
                value={formData.availability}
                onChange={(e) => setFormData({...formData, availability: e.target.value})}
                className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 text-sm font-medium"
              >
                <option value="high">High - Plenty of food available</option>
                <option value="medium">Medium - Moderate supply</option>
                <option value="low">Low - Limited supply</option>
              </select>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 px-4 py-3 border-2 border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition font-semibold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSubmit}
                className="flex-1 px-4 py-3 bg-gradient-to-r from-green-600 to-blue-600 text-white rounded-lg hover:from-green-700 hover:to-blue-700 transition font-semibold shadow-lg"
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