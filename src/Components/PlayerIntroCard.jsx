import React from 'react';
import './PlayerIntroCard.css';

export default function PlayerIntroCard({
  activePlayer,
  getLocalPlayerPhoto,
  handleImageError,
  isForeignPlayer,
  formatMoney
}) {
  if (!activePlayer) return null;

  // Programmatically split name: First Name (White) / Last Name (Gold)
  const nameParts = (activePlayer.playerName || "").trim().split(" ");
  const firstName = nameParts[0] || "";
  const lastName = nameParts.slice(1).join(" ") || "";

  return (
    <div className="fullscreen-container player-intro-screen">
      
      {/* Cinematic Stadium Lighting Layer */}
      <div className="intro-stadium-bg">
        <div className="stadium-spotlight left-beam"></div>
        <div className="stadium-spotlight right-beam"></div>
        <div className="ambient-blue-glow"></div>
      </div>

      <div className="intro-graphics-wrapper">
        
        {/* LEFT 42% - Player Portrait inside Asymmetrical Gold Frame */}
        <div className="intro-image-container">
          <div className="skewed-image-wrap">
            {/* Watermark silhouette pattern behind the image */}
            <div className="silhouette-watermark">MPL</div>
            <img 
              src={getLocalPlayerPhoto(activePlayer.playerName)} 
              alt={activePlayer.playerName} 
              className="intro-img-element animate-pop-in" 
              onError={handleImageError}
            />
          </div>
        </div>

        {/* RIGHT 58% - Typography & Information Sections */}
        <div className="intro-details-container">
          
          {/* Top: Small Metallic Ribbon */}
          <div className="tv-tag animate-slide-right">MPL AUCTION 2026</div>
          
          {/* Center: Split-colored name */}
          <h1 className="tv-player-name animate-slide-right">
            <span className="first-name-matte">{firstName}</span>
            {lastName && <span className="last-name-gold"> {lastName}</span>}
          </h1>
          
          {/* Bottom: One premium three-section plate */}
          <div className="tv-info-strip animate-fade-in-delayed">
            
            {/* Section 1: Role */}
            <div className="info-block">
              <span className="info-title">ROLE</span>
              <span className="info-value role-width">
                {activePlayer.role || 'ALL-ROUNDER'}
              </span>
            </div>
            
            {/* Section 2: Nationality */}
            <div className="info-block">
              <span className="info-title">NATIONALITY</span>
              <span 
                className="info-value village-width" 
                style={{ color: isForeignPlayer(activePlayer.nationality) ? '#fb7185' : 'inherit' }}
              >
                {isForeignPlayer(activePlayer.nationality) ? 'FOREIGN (AGP)' : (activePlayer.nationality || 'INDIA')}
              </span>
            </div>
            
            {/* Section 3: Base Price */}
            <div className="info-block highlight-gold">
              <span className="info-title">BASE PRICE</span>
              <span className="info-value base-width">
                {formatMoney(activePlayer.basePrice || 2000)}
              </span>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
}