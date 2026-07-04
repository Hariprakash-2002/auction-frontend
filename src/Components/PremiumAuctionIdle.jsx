import React, { useState, useEffect, useMemo } from 'react';
import './PremiumAuctionIdle.css';

export default function PremiumAuctionIdle({
  lastSoldPlayerObj,
  top5Players = [],
  upcomingPlayerObj,
  formatMoney,
  getPrice,
  allPlayers = []
}) {
  const [timeStr, setTimeStr] = useState('');

  // Clock mechanism for the TV style bottom telemetry strip
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTimeStr(now.toTimeString().split(' ')[0]);
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Compute the top 5 acquisitions, explicitly excluding Icon Players
  const resolvedTop5 = useMemo(() => {
    const sourceList = allPlayers && allPlayers.length > 0 ? allPlayers : top5Players;

    return sourceList
      .filter(p => {
        // Explicitly exclude Icon Players from the top 5 list
        if (p.isIconPlayer === true) return false;

        const status = (p.status || p.auctionStatus || '').toLowerCase();
        const hasPrice = getPrice(p) > 0;
        const isAcquired = status === 'sold' || status === 'retained';

        return isAcquired && hasPrice;
      })
      .sort((a, b) => getPrice(b) - getPrice(a))
      .slice(0, 5);
  }, [allPlayers, top5Players, getPrice]);

  return (
    <div className="fullscreen-container idle-broadcast-overlay-canvas">
      
      {/* Top 75% Transparent Area for Live Venue Video Feed */}
      <div className="idle-camera-safe-zone">
        <div className="broadcast-corner-decor tl"></div>
        <div className="broadcast-corner-decor tr"></div>
      </div>

      {/* Master console wrapping the HUD panels and the bottom telemetry bar */}
      <div className="idle-broadcast-master-console animate-hud">
        
        {/* Bottom 25% Broadcast Info Bar */}
        <div className="idle-broadcast-info-bar">
          
          {/* LEFT PANEL: Last Sold Player */}
          <div className="idle-panel-segment idle-left-sold">
            <span className="idle-panel-title">LAST SOLD PLAYER</span>
            {lastSoldPlayerObj ? (
              <div className="idle-sold-meta-strip">
                <strong className="idle-sold-pname">{lastSoldPlayerObj.playerName}</strong>
                <span className="idle-sold-team">{lastSoldPlayerObj.buyerTeam}</span>
                <div className="idle-sold-price-badge">
                  <span>FINAL VALUE</span>
                  <strong>{formatMoney(getPrice(lastSoldPlayerObj))}</strong>
                </div>
              </div>
            ) : (
              <div className="idle-no-data">No sales registered yet</div>
            )}
          </div>

          {/* CENTER PANEL: Dynamic Top 5 Leaderboard (Excluding Icons) */}
          <div className="idle-panel-segment idle-center-top5">
            <span className="idle-panel-title">TOP 5 EXPENSIVE ACQUISITIONS</span>
            <div className="idle-top5-table">
              {resolvedTop5.map((player, idx) => (
                <div key={player.id || idx} className="idle-top5-row">
                  <span className="top5-rank">#{idx + 1}</span>
                  <span className="top5-name">{player.playerName}</span>
                  <span className="top5-team">{player.buyerTeam}</span>
                  <strong className="top5-price">{formatMoney(getPrice(player))}</strong>
                </div>
              ))}
              {resolvedTop5.length === 0 && <div className="idle-no-data">No sales recorded</div>}
            </div>
          </div>

          {/* RIGHT PANEL: Upcoming Player Teaser */}
          <div className="idle-panel-segment idle-right-upcoming">
            <span className="idle-panel-title">NEXT NOMINATION</span>
            {upcomingPlayerObj ? (
              <div className="idle-upcoming-meta-strip">
                <strong className="idle-upcoming-pname">{upcomingPlayerObj.playerName}</strong>
                <span className="idle-upcoming-role">{upcomingPlayerObj.role || "ALL-ROUNDER"}</span>
                <div className="idle-upcoming-price">
                  <span>BASE</span>
                  <strong>{formatMoney(upcomingPlayerObj.basePrice || 2000)}</strong>
                </div>
              </div>
            ) : (
              <div className="idle-no-data">No upcoming nominations</div>
            )}
          </div>

        </div>

        {/* Lower Telemetry Strip */}
        <div className="broadcast-hud-telemetry-strip">
          <div className="telemetry-pill-group">
            <div className="live-pill">
              <span className="live-pulse-dot"></span>
              LIVE
            </div>
            <div className="tel-round">AUCTION VENUE ACTIVE</div>
          </div>
          
          <div className="telemetry-stats">
            <div className="stat-unit">
              <span className="stat-label">RECORDED SALES</span>
              <span className="stat-val">{resolvedTop5.length} / 5 LISTED</span>
            </div>
            <div className="stat-unit">
              <span className="stat-label">STATUS</span>
              <span className="stat-val highlight-cyan">NOMINATION STAGE</span>
            </div>
          </div>

          <div className="telemetry-clock">
            {timeStr || "12:00:00"}
          </div>
        </div>

      </div>
    </div>
  );
}