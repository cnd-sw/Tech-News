import { useState, useEffect } from 'react'
import axios from 'axios'
import './App.css'
import NewsCard from './components/NewsCard'
import SearchBar from './components/SearchBar'
import Header from './components/Header'
import LoadingSpinner from './components/LoadingSpinner'

function App() {
  const [articles, setArticles] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [category, setCategory] = useState('technology')

  useEffect(() => {
    fetchNews()
  }, [category])

  const fetchNews = async (query = '') => {
    setLoading(true)
    setError(null)
    
    try {
      const endpoint = query 
        ? `/api/news?search=${encodeURIComponent(query)}`
        : `/api/news/tech?page=1`
      
      const response = await axios.get(endpoint)
      
      if (response.data.message && response.data.message.includes('NEWS_API_KEY')) {
        setError('Please configure your NewsAPI key. See README for instructions.')
        setArticles([])
      } else if (response.data.error) {
        setError(response.data.message || response.data.error || 'Failed to fetch news.')
        setArticles([])
      } else {
        setArticles(response.data.articles || [])
      }
    } catch (err) {
      console.error('Error fetching news:', err)
      
      // More specific error messages
      if (err.code === 'ECONNREFUSED' || err.message.includes('Network Error')) {
        setError('Cannot connect to server. Make sure the backend server is running on port 5001.')
      } else if (err.response?.status === 401) {
        setError('Invalid API key. Please check your NewsAPI key in the .env file.')
      } else if (err.response?.status === 429) {
        setError('API rate limit exceeded. Please wait a moment and try again.')
      } else if (err.response?.data?.message) {
        setError(err.response.data.message)
      } else {
        setError(err.message || 'Failed to fetch news. Please try again.')
      }
      setArticles([])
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
    { id: 'technology', name: 'Technology' },
    { id: 'science', name: 'Science' },
    { id: 'business', name: 'Business Tech' }
  ]

  return (
    <div className="app">
      <Header />
      
      <div className="container">
        <div className="app-header">
          <h1 className="main-title">Tech News Aggregator</h1>
          <p className="subtitle">Stay updated with the latest in technology and IT industry</p>
        </div>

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

        {error && (
          <div className="error-message">
            <p><strong>Error:</strong> {error}</p>
            {error.includes('NEWS_API_KEY') || error.includes('API key') ? (
              <div className="error-hint">
                <p>Get your free API key from{' '}
                  <a href="https://newsapi.org" target="_blank" rel="noopener noreferrer">
                    newsapi.org
                  </a>
                  {' '}and add it to your .env file</p>
                <p className="error-steps">
                  <strong>Steps:</strong><br/>
                  1. Sign up at newsapi.org<br/>
                  2. Copy your API key<br/>
                  3. Add it to .env file: NEWS_API_KEY=your_key_here<br/>
                  4. Restart the server
                </p>
              </div>
            ) : error.includes('connect to server') ? (
              <div className="error-hint">
                <p><strong>Make sure the backend server is running:</strong></p>
                <p className="error-steps">
                  Run: <code>npm run server</code> in a terminal<br/>
                  Server should run on port 5001 (port 5000 is used by macOS AirPlay)
                </p>
              </div>
            ) : null}
          </div>
        )}

        {loading ? (
          <LoadingSpinner />
        ) : articles.length > 0 ? (
          <>
            <div className="results-info">
              <p>Found {articles.length} tech news articles</p>
            </div>
            <div className="news-grid">
              {articles.map((article, index) => (
                <NewsCard key={index} article={article} />
              ))}
            </div>
          </>
        ) : !error ? (
          <div className="no-results">
            <p>No tech news found. Try a different search term.</p>
          </div>
        ) : null}
      </div>
    </div>
  )
}

export default App

