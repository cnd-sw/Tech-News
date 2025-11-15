import './NewsCard.css'

function NewsCard({ article }) {
  const formatDate = (dateString) => {
    if (!dateString) return 'Date unknown'
    const date = new Date(dateString)
    const now = new Date()
    const diffInHours = Math.floor((now - date) / (1000 * 60 * 60))
    
    if (diffInHours < 1) return 'Just now'
    if (diffInHours < 24) return `${diffInHours} hour${diffInHours > 1 ? 's' : ''} ago`
    
    const diffInDays = Math.floor(diffInHours / 24)
    if (diffInDays < 7) return `${diffInDays} day${diffInDays > 1 ? 's' : ''} ago`
    
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    })
  }

  return (
    <article className="news-card">
      {article.urlToImage && (
        <div className="news-card-image">
          <img 
            src={article.urlToImage} 
            alt={article.title}
            onError={(e) => {
              e.target.style.display = 'none'
            }}
          />
        </div>
      )}
      <div className="news-card-content">
        <div className="news-card-meta">
          <span className="news-source">{article.source}</span>
          <span className="news-date">{formatDate(article.publishedAt)}</span>
        </div>
        <h2 className="news-card-title">
          <a 
            href={article.url} 
            target="_blank" 
            rel="noopener noreferrer"
            className="news-card-link"
          >
            {article.title}
          </a>
        </h2>
        {article.description && (
          <p className="news-card-description">
            {article.description.length > 150 
              ? `${article.description.substring(0, 150)}...` 
              : article.description}
          </p>
        )}
        <div className="news-card-footer">
          {article.author && (
            <span className="news-author">By {article.author}</span>
          )}
          <a 
            href={article.url} 
            target="_blank" 
            rel="noopener noreferrer"
            className="read-more"
          >
            Read more →
          </a>
        </div>
      </div>
    </article>
  )
}

export default NewsCard

