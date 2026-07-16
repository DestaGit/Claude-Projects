import React, { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { TrendingUp, TrendingDown, DollarSign, Activity, BarChart3, Search } from 'lucide-react';

export default function StockAnalyzer() {
  const [symbol, setSymbol] = useState('AAPL');
  const [searchInput, setSearchInput] = useState('AAPL');
  const [timeframe, setTimeframe] = useState('1M');
  const [stockData, setStockData] = useState(null);
  const [loading, setLoading] = useState(false);

  // Simulated stock data generator
  const generateStockData = (sym, tf) => {
    const days = tf === '1W' ? 7 : tf === '1M' ? 30 : tf === '3M' ? 90 : tf === '1Y' ? 365 : 30;
    const basePrice = Math.random() * 200 + 50;
    const data = [];
    let currentPrice = basePrice;
    
    for (let i = 0; i < days; i++) {
      const change = (Math.random() - 0.48) * 5;
      currentPrice += change;
      const date = new Date();
      date.setDate(date.getDate() - (days - i));
      
      data.push({
        date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        price: parseFloat(currentPrice.toFixed(2)),
        volume: Math.floor(Math.random() * 50000000) + 10000000
      });
    }
    
    const openPrice = data[0].price;
    const closePrice = data[data.length - 1].price;
    const change = closePrice - openPrice;
    const changePercent = (change / openPrice) * 100;
    const high = Math.max(...data.map(d => d.price));
    const low = Math.min(...data.map(d => d.price));
    
    return {
      symbol: sym,
      currentPrice: closePrice,
      change: change,
      changePercent: changePercent,
      high: high,
      low: low,
      volume: data[data.length - 1].volume,
      marketCap: (closePrice * (Math.random() * 5000000000 + 1000000000)).toFixed(0),
      pe: (Math.random() * 40 + 5).toFixed(2),
      chartData: data,
      openPrice: openPrice
    };
  };

  useEffect(() => {
    loadStockData(symbol, timeframe);
  }, [symbol, timeframe]);

  const loadStockData = (sym, tf) => {
    setLoading(true);
    setTimeout(() => {
      const data = generateStockData(sym, tf);
      setStockData(data);
      setLoading(false);
    }, 500);
  };

  const handleSearch = () => {
    if (searchInput.trim()) {
      setSymbol(searchInput.toUpperCase());
    }
  };

  const formatNumber = (num) => {
    if (num >= 1000000000) return (num / 1000000000).toFixed(2) + 'B';
    if (num >= 1000000) return (num / 1000000).toFixed(2) + 'M';
    return num.toLocaleString();
  };

  if (loading || !stockData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="text-white text-xl">Loading stock data...</div>
      </div>
    );
  }

  const isPositive = stockData.change >= 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-2 flex items-center gap-3">
            <BarChart3 className="w-10 h-10" />
            Stock Analyzer
          </h1>
          <p className="text-purple-200">Real-time stock analysis and visualization</p>
        </div>

        {/* Search Bar */}
        <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 mb-6 border border-white/20">
          <div className="flex gap-3">
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              placeholder="Enter stock symbol (e.g., AAPL, GOOGL, TSLA)"
              className="flex-1 px-4 py-3 bg-white/20 border border-white/30 rounded-xl text-white placeholder-purple-200 focus:outline-none focus:ring-2 focus:ring-purple-400"
            />
            <button
              onClick={handleSearch}
              className="px-6 py-3 bg-purple-600 hover:bg-purple-700 rounded-xl text-white font-semibold flex items-center gap-2 transition-colors"
            >
              <Search className="w-5 h-5" />
              Analyze
            </button>
          </div>
        </div>

        {/* Main Stats Card */}
        <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 mb-6 border border-white/20">
          <div className="flex justify-between items-start mb-6">
            <div>
              <h2 className="text-5xl font-bold text-white mb-2">{stockData.symbol}</h2>
              <div className="flex items-baseline gap-4">
                <span className="text-4xl font-bold text-white">
                  ${stockData.currentPrice.toFixed(2)}
                </span>
                <span className={`text-2xl font-semibold flex items-center gap-1 ${isPositive ? 'text-green-400' : 'text-red-400'}`}>
                  {isPositive ? <TrendingUp className="w-6 h-6" /> : <TrendingDown className="w-6 h-6" />}
                  {isPositive ? '+' : ''}{stockData.change.toFixed(2)} ({isPositive ? '+' : ''}{stockData.changePercent.toFixed(2)}%)
                </span>
              </div>
            </div>
            
            {/* Timeframe Selector */}
            <div className="flex gap-2">
              {['1W', '1M', '3M', '1Y'].map((tf) => (
                <button
                  key={tf}
                  onClick={() => setTimeframe(tf)}
                  className={`px-4 py-2 rounded-lg font-semibold transition-colors ${
                    timeframe === tf
                      ? 'bg-purple-600 text-white'
                      : 'bg-white/20 text-purple-200 hover:bg-white/30'
                  }`}
                >
                  {tf}
                </button>
              ))}
            </div>
          </div>

          {/* Key Metrics Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-white/10 rounded-xl p-4 border border-white/20">
              <div className="flex items-center gap-2 mb-2">
                <DollarSign className="w-5 h-5 text-purple-400" />
                <span className="text-purple-200 text-sm">Market Cap</span>
              </div>
              <div className="text-2xl font-bold text-white">${formatNumber(stockData.marketCap)}</div>
            </div>
            
            <div className="bg-white/10 rounded-xl p-4 border border-white/20">
              <div className="flex items-center gap-2 mb-2">
                <TrendingUp className="w-5 h-5 text-purple-400" />
                <span className="text-purple-200 text-sm">Day High</span>
              </div>
              <div className="text-2xl font-bold text-white">${stockData.high.toFixed(2)}</div>
            </div>
            
            <div className="bg-white/10 rounded-xl p-4 border border-white/20">
              <div className="flex items-center gap-2 mb-2">
                <TrendingDown className="w-5 h-5 text-purple-400" />
                <span className="text-purple-200 text-sm">Day Low</span>
              </div>
              <div className="text-2xl font-bold text-white">${stockData.low.toFixed(2)}</div>
            </div>
            
            <div className="bg-white/10 rounded-xl p-4 border border-white/20">
              <div className="flex items-center gap-2 mb-2">
                <Activity className="w-5 h-5 text-purple-400" />
                <span className="text-purple-200 text-sm">P/E Ratio</span>
              </div>
              <div className="text-2xl font-bold text-white">{stockData.pe}</div>
            </div>
          </div>
        </div>

        {/* Price Chart */}
        <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 mb-6 border border-white/20">
          <h3 className="text-2xl font-bold text-white mb-4">Price Chart</h3>
          <ResponsiveContainer width="100%" height={400}>
            <AreaChart data={stockData.chartData}>
              <defs>
                <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.8}/>
                  <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff20" />
              <XAxis dataKey="date" stroke="#e9d5ff" />
              <YAxis stroke="#e9d5ff" domain={['auto', 'auto']} />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#1e1b4b', 
                  border: '1px solid #8b5cf6',
                  borderRadius: '8px',
                  color: '#fff'
                }}
              />
              <Area 
                type="monotone" 
                dataKey="price" 
                stroke="#8b5cf6" 
                strokeWidth={3}
                fillOpacity={1} 
                fill="url(#colorPrice)" 
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Volume Chart */}
        <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20">
          <h3 className="text-2xl font-bold text-white mb-4">Trading Volume</h3>
          <ResponsiveContainer width="100%" height={250}>
            <AreaChart data={stockData.chartData}>
              <defs>
                <linearGradient id="colorVolume" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.8}/>
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff20" />
              <XAxis dataKey="date" stroke="#e9d5ff" />
              <YAxis stroke="#e9d5ff" />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#1e1b4b', 
                  border: '1px solid #10b981',
                  borderRadius: '8px',
                  color: '#fff'
                }}
                formatter={(value) => formatNumber(value)}
              />
              <Area 
                type="monotone" 
                dataKey="volume" 
                stroke="#10b981" 
                strokeWidth={2}
                fillOpacity={1} 
                fill="url(#colorVolume)" 
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}