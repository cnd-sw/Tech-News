import React from 'react'
import './LoadingSpinner.css'

const LoadingSpinner = () => {
    return (
        <div className="spinner-container">
            <div className="spinner"></div>
            <p className="loading-text">Curating the latest tech stories...</p>
        </div>
    )
}

export default LoadingSpinner
