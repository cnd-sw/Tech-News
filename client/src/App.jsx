import { useState, useEffect } from 'react'
import axios from 'axios'
import { RefreshCw, WifiOff } from 'lucide-react'
import './App.css'
import NewsCard from './components/NewsCard'
import SearchBar from './components/SearchBar'

import SkeletonCard from './components/SkeletonCard'

function App() {
  const [articles, setArticles] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [category, setCategory] = useState('technology')

  // Determine API Base URL
  // For mobile (Capacitor), we need the full URL. For web, relative path works via proxy.
  // Users should set VITE_API_URL in .env for mobile devices to point to their PC's IP.
  const API_BASE_URL = import.meta.env.VITE_API_URL || '';

  // Fetch News Effect
  useEffect(() => {
    fetchNews()
  }, [category])

  const fetchNews = async (query = '') => {
    setLoading(true)
    setError(null)

    try {
      // Construct full URL
      const endpoint = `${API_BASE_URL}/api/news`
      const params = {
        category,
        search: query,
        page: 1
      }

      const response = await axios.get(endpoint, { params })

      if (response.data.articles) {
        setArticles(response.data.articles)
      } else {
        setArticles([])
      }
    } catch (err) {
      console.error('Error fetching news:', err)
      setError('Failed to fetch news. Please check your connection.')
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = (query) => {
    setSearchQuery(query)
    if (query.trim()) {
      fetchNews(query)
    } else {
      fetchNews()
    }
  }

  const categories = [
    { id: 'technology', name: 'ALL </>' },
    { id: 'science', name: 'SCIENCE </>' },
    { id: 'business', name: 'BUSINESS </>' },
    { id: 'ai', name: 'AI </>' },
    { id: 'crypto', name: 'CRYPTO </>' },
    { id: 'markets', name: 'MARKETS </>' }
  ]

  return (
    <div className="app">
      <div className="container">
        {/* Header Section */}
        <header className="app-header">
          <h1 className="main-title">PULSE_FEED<span>.</span> &lt;/&gt;</h1>
          <p className="subtitle">CURATED TECH NEWS STREAM</p>
        </header>

        {/* Controls Section */}
        <div className="controls-section">
          <SearchBar onSearch={handleSearch} searchQuery={searchQuery} />

          <div className="category-tabs">
            {categories.map(cat => (
              <button
                key={cat.id}
                className={`category-tab ${category === cat.id ? 'active' : ''}`}
                onClick={() => {
                  setCategory(cat.id)
                  setSearchQuery('')
                }}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        {/* Content Section */}
        {error ? (
          <div className="error-message">
            <WifiOff size={48} style={{ marginBottom: '1rem' }} />
            <p><strong>SYSTEM ERROR:</strong> {error}</p>
            <button className="btn" onClick={() => fetchNews(searchQuery)} style={{ marginTop: '1rem' }}>
              <RefreshCw size={16} /> RECONNECT
            </button>
          </div>
        ) : loading ? (
          <div className="news-grid">
            {[...Array(8)].map((_, i) => <SkeletonCard key={i} />)}
          </div>
        ) : (
          <>
            <div className="news-grid">
              {articles.map((article, index) => (
                <NewsCard key={`${article.url}-${index}`} article={article} />
              ))}
            </div>

            {articles.length === 0 && (
              <div className="error-message">
                <p>NO DATA FOUND. REVISE SEARCH PARAMETERS.</p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}

export default App
