import './LoadingSpinner.css'

function LoadingSpinner() {
    return (
        <div className="loading-container">
            <div className="spinner"></div>
            <p className="loading-text">Fetching the latest tech news...</p>
        </div>
    )
}

export default LoadingSpinner

