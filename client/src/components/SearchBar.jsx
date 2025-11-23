import React, { useState, useEffect } from 'react'
import { Search } from 'lucide-react'
import './SearchBar.css'

const SearchBar = ({ onSearch, searchQuery }) => {
  const [input, setInput] = useState(searchQuery)

  // Debounce search to avoid too many API calls
  useEffect(() => {
    const timer = setTimeout(() => {
      if (input !== searchQuery) {
        onSearch(input)
      }
    }, 600)

    return () => clearTimeout(timer)
  }, [input, onSearch, searchQuery])

  return (
    <div className="search-container">
      <Search className="search-icon" size={20} />
      <input
        type="text"
        className="search-input"
        placeholder="Search for topics (e.g., AI, Crypto, Apple)..."
        value={input}
        onChange={(e) => setInput(e.target.value)}
      />
    </div>
  )
}

export default SearchBar
