# 📊 CryptoPulse - Live Crypto Tracker Dashboard

## 🔗 Live Demo: [(https://coin-tracker-eta-blue.vercel.app/)]
CryptoPulse is a professional, high-performance web application built with **React.js** that tracks real-time cryptocurrency data. It fetches live market prices, market caps, ranks, and 24-hour price changes using the CoinGecko API. 

The project is optimized for speed, utilizes advanced React hooks for state management, and offers a premium user experience with real-time updates and personalization.

---

## ✨ Key Features

* **⚡ Live Data Auto-Sync:** Automatically refreshes cryptocurrency rates in the background every 2 seconds to keep data fresh and real-time.
* **🌓 Dual Theme Mode:** Seamlessly switch between Dark Mode and Light Mode (User preference is saved via `localStorage`).
* **⭐ Watchlist / Favorites System:** Users can bookmark their favorite coins. Bookmarked coins are automatically pinned to the top of the dashboard.
* **🔍 Instant Filter & Search:** Real-time search functionality by coin name or ticker symbol (e.g., BTC, ETH).
* **↕️ Advanced Column Sorting:** Interactive table headers allowing users to sort assets by Rank, Name, Price, 24h Change, or Market Cap.
* **📊 Dynamic Stats Cards:** Displays global market insights instantly, including the top-gaining asset and total items in the watchlist.

---

## 🛠️ Tech Stack & Optimization

* **Frontend:** React.js (Functional Components, Hooks)
* **Styling:** Custom Responsive CSS (with CSS variables for dynamic theming)
* **API Integration:** Fetch API via CoinGecko REST Endpoints
* **Performance Optimizations:** * `useMemo` utilized for computational heavy filtering and sorting.
    * `useCallback` used to prevent unnecessary function re-creations and optimize render cycles.
    * `localStorage` integration for state persistence (Theme & Watchlist).

---

## 🚀 How to Run Locally

Follow these steps to set up the project on your local machine:

1. **Clone the repository:**
   ```bash
   git clone [https://github.com/talhawebcraft/CoinTracker.git](https://github.com/talhawebcraft/CoinTracker.git)
