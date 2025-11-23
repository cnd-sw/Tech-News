import React from 'react'
import './SkeletonCard.css'

const SkeletonCard = () => {
    return (
        <div className="skeleton-card">
            <div className="skeleton-image"></div>
            <div className="skeleton-text skeleton-meta"></div>
            <div className="skeleton-text skeleton-title"></div>
            <div className="skeleton-text skeleton-title" style={{ width: '60%' }}></div>
            <div className="skeleton-text"></div>
            <div className="skeleton-text"></div>
            <div className="skeleton-text" style={{ width: '80%' }}></div>
        </div>
    )
}

export default SkeletonCard
