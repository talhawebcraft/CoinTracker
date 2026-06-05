import React, { useState, useEffect, useCallback } from 'react';
import './App.css';

function App() {
  const [coins, setCoins] = useState([]); 
  const [search, setSearch] = useState(''); 
  const [loading, setLoading] = useState(true); 
  const [error, setError] = useState(''); 
  
  // Professional Features States
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'dark');
  const [favorites, setFavorites] = useState(JSON.parse(localStorage.getItem('favCoins')) || []);
  const [sortConfig, setSortConfig] = useState({ key: 'market_cap_rank', direction: 'ascending' });

  // 1. Theme Management
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => (prev === 'dark' ? 'light' : 'dark'));
  };

  // 2. Favorites LocalStorage Sync
  useEffect(() => {
    localStorage.setItem('favCoins', JSON.stringify(favorites));
  }, [favorites]);

  const toggleFavorite = (coinId) => {
    setFavorites(prev => 
      prev.includes(coinId) ? prev.filter(id => id !== coinId) : [...prev, coinId]
    );
  };

  // 3. API Fetching with useCallback (Clean & Optimized)
  const fetchCoins = useCallback(async (isSilent = false) => {
    try {
      if (!isSilent) setLoading(true);
      setError('');
      
      const response = await fetch(
        'https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=50&page=1&sparkline=false'
      );
      
      if (!response.ok) {
        throw new Error(response.status === 429 ? 'API limit reached. Retrying soon...' : 'Failed to fetch data.');
      }
      
      const data = await response.json();
      setCoins(data);
    } catch (err) {
      setError(err.message || 'Something went wrong. Check your connection.');
    } finally {
      setLoading(false);
    }
  }, []);

  // 4. Initial Load & Auto-Refresh (Every 60 seconds)
  useEffect(() => {
    fetchCoins();
    const interval = setInterval(() => {
      fetchCoins(true); // Silent refresh in background
    }, 15000);

    return () => clearInterval(interval);
  }, [fetchCoins]);

  // 5. Sorting Function
  const requestSort = (key) => {
    let direction = 'ascending';
    if (sortConfig.key === key && sortConfig.direction === 'ascending') {
      direction = 'descending';
    }
    setSortConfig({ key, direction });
  };

  // 6. Filtering & Sorting Logic Combined
  const processedCoins = React.useMemo(() => {
    // First, Filter by Search
    let result = coins.filter(coin =>
      coin.name.toLowerCase().includes(search.toLowerCase()) ||
      coin.symbol.toLowerCase().includes(search.toLowerCase())
    );

    // Second, Sort by selected column
    if (sortConfig.key) {
      result.sort((a, b) => {
        if (a[sortConfig.key] < b[sortConfig.key]) {
          return sortConfig.direction === 'ascending' ? -1 : 1;
        }
        if (a[sortConfig.key] > b[sortConfig.key]) {
          return sortConfig.direction === 'ascending' ? 1 : -1;
        }
        return 0;
      });
    }

    // Third, Put Favorites on top (Optional but highly premium feel)
    return result.sort((a, b) => {
      const aFav = favorites.includes(a.id);
      const bFav = favorites.includes(b.id);
      return bFav - aFav; 
    });
  }, [coins, search, sortConfig, favorites]);

  // Helper helper to show sort direction arrow
  const getSortIcon = (key) => {
    if (sortConfig.key !== key) return '↕️';
    return sortConfig.direction === 'ascending' ? '🔼' : '🔽';
  };

  return (
    <div className={`crypto-app ${theme}`}>
      <div className="container">
        <header className="crypto-header">
          <div className="brand">
            <h1>📊 CryptoPulse</h1>
            <span className="live-indicator">● Live</span>
          </div>
          <div className="header-actions">
            <button className="theme-toggle-btn" onClick={toggleTheme}>
              {theme === 'dark' ? '☀️ Light Mode' : '🌙 Dark Mode'}
            </button>
            <button className="refresh-btn" onClick={() => fetchCoins()} disabled={loading}>
              🔄 Refresh
            </button>
          </div>
        </header>

        {/* Global Stats Cards */}
        {!loading && !error && (
          <div className="stats-container">
            <div className="stat-card">
              <h3>Top Gainer</h3>
              <p className="positive">
                {coins.length > 0 ? 
                  `${[...coins].sort((a,b) => b.price_change_percentage_24h - a.price_change_percentage_24h)[0]?.name} ` +
                  `(+${[...coins].sort((a,b) => b.price_change_percentage_24h - a.price_change_percentage_24h)[0]?.price_change_percentage_24h.toFixed(2)}%)` 
                  : 'N/A'}
              </p>
            </div>
            <div className="stat-card">
              <h3>Watchlist Count</h3>
              <p>{favorites.length} Coins Saved</p>
            </div>
          </div>
        )}

        {/* Search Bar */}
        <div className="search-container">
          <input
            type="text"
            placeholder="Search by name or symbol (e.g., BTC, Solana)..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {/* Loading / Error States */}
        {loading && <div className="spinner-container"><div className="spinner"></div><p>Syncing secure ledger data...</p></div>}
        {error && <p className="error-text">❌ {error}</p>}

        {/* Crypto Data Table */}
        {!loading && !error && (
          <div className="table-container">
            <table className="crypto-table">
              <thead>
                <tr>
                  <th>Fav</th>
                  <th onClick={() => requestSort('market_cap_rank')} className="sortable">
                    Rank {getSortIcon('market_cap_rank')}
                  </th>
                  <th onClick={() => requestSort('name')} className="sortable">
                    Coin {getSortIcon('name')}
                  </th>
                  <th onClick={() => requestSort('current_price')} className="sortable">
                    Price (USD) {getSortIcon('current_price')}
                  </th>
                  <th onClick={() => requestSort('price_change_percentage_24h')} className="sortable">
                    24h Change {getSortIcon('price_change_percentage_24h')}
                  </th>
                  <th onClick={() => requestSort('market_cap')} className="sortable">
                    Market Cap {getSortIcon('market_cap')}
                  </th>
                </tr>
              </thead>
              <tbody>
                {processedCoins.map((coin) => {
                  const isPositive = coin.price_change_percentage_24h >= 0;
                  const isFav = favorites.includes(coin.id);
                  return (
                    <tr key={coin.id} className={isFav ? 'fav-row' : ''}>
                      <td className="fav-cell" onClick={() => toggleFavorite(coin.id)}>
                        <button className="star-btn">{isFav ? '⭐' : '☆'}</button>
                      </td>
                      <td className="rank">#{coin.market_cap_rank}</td>
                      <td className="coin-info">
                        <img src={coin.image} alt={coin.name} className="coin-img" />
                        <div>
                          <span className="coin-name">{coin.name}</span>
                          <span className="coin-symbol">{coin.symbol.toUpperCase()}</span>
                        </div>
                      </td>
                      <td className="coin-price">${coin.current_price.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                      <td className={`coin-change ${isPositive ? 'positive' : 'negative'}`}>
                        {isPositive ? '▲' : '▼'} {Math.abs(coin.price_change_percentage_24h || 0).toFixed(2)}%
                      </td>
                      <td className="coin-marketcap">${coin.market_cap.toLocaleString()}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            
            {processedCoins.length === 0 && (
              <p className="no-result">No digital assets match "{search}"</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default App;