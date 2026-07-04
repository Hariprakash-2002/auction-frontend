import React, { useEffect, useState } from 'react';
import './DisplayScreen.css';
import PremiumSoldCelebration from './Sold.jsx';
import PremiumAuctionIdle from './PremiumAuctionIdle';
import { FaCrown, FaStar } from 'react-icons/fa';

// Franchise Preset Logos
import VP_Logo from '../assets/Vipers_logo.png';
import BG_Logo from '../assets/Best_Friends_logo.png';
import FB_Logo from '../assets/Fire_Boys_logo.png';
import PB_Logo from '../assets/Pepsi_logo.png';
import Rain_Logo from '../assets/Rainbow_logo.png';
import SBCC_Logo from '../assets/SBCC_logo.png';
import SB_Logo from '../assets/Spark_Boys_logo.png';
import TSM_Logo from '../assets/Top_Star_logo.png';
import VM_Logo from '../assets/Vallarasu_Memorial_logo.png';
import Y11s_Logo from '../assets/Youngs_11_logo.png';
import Kalai_Logo from '../assets/Kalaipoonga_logo.png';
import LCC_Logo from '../assets/LCC_logo.png';

// Franchise Owner Portraits
import nirmal from '../assets/159.png';
import suriya from '../assets/3.png';
import sivaraj from '../assets/20.png';
import DINESH from '../assets/7.png';
import MUTHUSAMY from '../assets/14.png';
import KAMALANATHAN from '../assets/8.png';
import SAKTHIVEL from '../assets/5.png';
import PRAVEEN from '../assets/12.png';
import ARIVU from '../assets/13.png';
import KARTHIK from '../assets/4.png';
import SAMBU from '../assets/6.png';
import TAMILSELVAN from '../assets/9.png';
import NETHAJI from '../assets/11.png';
import KUMAR from '../assets/10.png';

// LIVE LOGO
import Live_Logo from '../assets/live_Logo.png';

const TEAMS_CONFIG = {
  'VIPERS': { logo: VP_Logo, color: '#26d4cc', owner: 'MR. NIRMAL RAJ' ,ownerPhoto:nirmal},
  'BEST FRIENDS': { logo: BG_Logo, color: '#F9CD05', owner: 'MR. SIVARAJ' ,ownerPhoto:sivaraj},
  'PEPSI': { logo: PB_Logo, color: '#ff007f', owner: 'MR. DINESH' ,ownerPhoto:DINESH},
  'LCC STARS': { logo: LCC_Logo, color: '#33df1c', owner: 'MR. MUTHUSAMY AND MR. SEAKAR',ownerPhoto:MUTHUSAMY },
  'TOP STAR': { logo: TSM_Logo, color: '#ff9800', owner: 'MR. KAMALANATHAN',ownerPhoto:KAMALANATHAN },
  'RAINBOW BOYS': { logo: Rain_Logo, color: '#eab308', owner: 'MR. SAKTHIVEL',ownerPhoto:SAKTHIVEL },
  'YOUNG 11': { logo: Y11s_Logo, color: '#10b981', owner: 'MR. SURYA',ownerPhoto:suriya },
  'SBCC': { logo: SBCC_Logo, color: '#8b5cf6', owner: 'MR. PRAVEEN',ownerPhoto:PRAVEEN },
  'NEASAVALI CC': { logo: VM_Logo, color: '#f43f5e', owner: 'MR. ARIVU' ,ownerPhoto:ARIVU},
  'KALAIPOONGA': { logo: Kalai_Logo, color: '#3b82f6', owner: 'MR. KARTHIK',ownerPhoto:KARTHIK },
  'SPARK BOYS': { logo: SB_Logo, color: '#ec4899', owner: 'MR. SAMBU DL TEX',ownerPhoto:SAMBU },
  'ROYAL KINGS': { logo: FB_Logo, color: '#f91616', owner: 'MR. TAMILSELVAN',ownerPhoto:TAMILSELVAN },
  'FUTURE CHAMPION': { logo: FB_Logo, color: '#0a2bbe', owner: 'MR. NETHAJI',ownerPhoto:NETHAJI },
  'FIRE BOYS': { logo: FB_Logo, color: '#f0763d', owner: 'MR. KUMAR' ,ownerPhoto:KUMAR},
};

// Dynamic base URL check
const API_BASE_URL = window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1"
  ? "http://localhost:8080"
  : `http://${window.location.hostname}:8080`;

const INITIAL_PURSE = 100000;

const getTeamColor = (teamName, dbColor) => {
  if (dbColor && dbColor.startsWith('#')) return dbColor;
  if (TEAMS_CONFIG[teamName]?.color) return TEAMS_CONFIG[teamName].color;
  
  let hash = 0;
  for (let i = 0; i < teamName.length; i++) {
    hash = teamName.charCodeAt(i) + ((hash << 5) - hash);
  }
  return '#' + ((hash & 0x00FFFFFF).toString(16) + '000000').substring(0, 6);
};

const getStatus = (player) => player.status || player.auctionStatus || 'Unprocessed';
const getPrice = (player) => player.soldPrice !== undefined ? player.soldPrice : (player.auctionPrice !== undefined ? player.auctionPrice : 0);

const formatMoney = (value) => {
  if (value >= 100000) return `₹${(value / 100000).toFixed(2)} L`;
  if (value >= 1000) return `₹${(value / 1000).toFixed(1)} K`;
  return `₹${value}`;
};

const formatPlayerName = (fullName) => {
  if (!fullName) return { first: '', last: '' };
  const parts = fullName.trim().split(' ');
  if (parts.length === 1) return { first: parts[0], last: '' };
  return { first: parts[0], last: parts.slice(1).join(' ') };
};

const getRoleAbbr = (role) => {
  if (!role) return 'BAT';
  const r = role.toLowerCase();
  if (r.includes('wicket') || r.includes('keeper') || r === 'wk') return 'WK';
  if (r.includes('all') || r.includes('rounder') || r === 'allrounder') return 'ALL';
  if (r.includes('bowl') || r.includes('bowler')) return 'BOWL';
  return 'BAT';
};

const getLocalPlayerPhoto = (playerName) => {
  if (!playerName) return "src/assets/players/user_not_found.png";
  const formattedName = playerName.trim().toLowerCase().replace(/\s+/g, '_');
  return `src/assets/players/${formattedName}`;
};

const getOwnerPhotoSrc = (teamName) => {
  return TEAMS_CONFIG[teamName]?.ownerPhoto || "src/assets/owners/owner_placeholder.png";
};

const getPlayerPhotoSrc = (player) => {
  if (!player) return "src/assets/players/user_not_found.png";
  if (player.photo && (player.photo.endsWith('.png') || player.photo.endsWith('.jpg') || player.photo.endsWith('.jpeg') || player.photo.endsWith('.webp'))) {
    return `src/assets/players/${player.photo}`;
  }
  return getLocalPlayerPhoto(player.playerName);
};

const getRoleCategory = (role) => {
  if (!role) return 'ALL-ROUNDERS';
  const r = role.toUpperCase();
  if (r.includes('BATSMAN') || r.includes('BAT')) return 'BATSMEN';
  if (r.includes('KEEPER') || r.includes('WK') || r.includes('KEEPR') || r.includes('KIPPER')) return 'WICKET-KEEPERS';
  if (r.includes('BOWL') || r.includes('bowler')) return 'BOWLERS';
  return 'ALL-ROUNDERS';
};

const isForeignPlayer = (nat) => {
  if (!nat) return false;
  const normalized = nat.trim().toLowerCase();
  return normalized === 'ariyagoundapatti' || 
         normalized === 'aariyagundapatti' || 
         normalized === 'foreign';
};

const DisplayScreen = () => {
  const [currentView, setCurrentView] = useState(localStorage.getItem('auction_view') || 'LEADERBOARD_PURSES');
  const [focusedTeamName, setFocusedTeamName] = useState(localStorage.getItem('focused_team_name') || '');
  const [showHighestInRole, setShowHighestInRole] = useState(localStorage.getItem('show_highest_in_role') === 'true');

  const [liveBidPlayerId, setLiveBidPlayerId] = useState(localStorage.getItem('active_bid_player_id') || '');
  const [liveBidAmount, setLiveBidAmount] = useState(localStorage.getItem('active_bid_amount') || '');
  const [liveBidTeam, setLiveBidTeam] = useState(localStorage.getItem('active_bid_team') || '');

  const [iconPlayersMap, setIconPlayersMap] = useState({});
  const [teams, setTeams] = useState([]);
  const [players, setPlayers] = useState([]);
  const [lastSoldPlayerId, setLastSoldPlayerId] = useState(localStorage.getItem('last_sold_player_id') || '');

  useEffect(() => {
    const styleEl = document.createElement("style");
    styleEl.id = "obs-forced-transparency";
    styleEl.innerHTML = `
      html, body, #root, #app {
        background: transparent !important;
        background-color: transparent !important;
      }
    `;
    document.head.appendChild(styleEl);

    return () => {
      const el = document.getElementById("obs-forced-transparency");
      if (el) el.remove();
    };
  }, []);

  const syncDatabaseState = async () => {
    try {
      const [teamsRes, playersRes] = await Promise.all([
        fetch(`${API_BASE_URL}/team/all`),
        fetch(`${API_BASE_URL}/player/all`)
      ]);

      if (!teamsRes.ok || !playersRes.ok) return;

      const teamsData = await teamsRes.json();
      const playersData = await playersRes.json();

      setTeams(teamsData);
      setPlayers(playersData);
    } catch (err) {
      console.warn("Display state sync error:", err);
    }
  };

  useEffect(() => {
    syncDatabaseState();

    // Standard Native EventSource subscription (No external library required)
    const es = new EventSource(`${API_BASE_URL}/player/stream`);
    const handleStreamUpdate = () => {
      syncDatabaseState();
    };
    es.addEventListener('auction_update', handleStreamUpdate);
    es.addEventListener('message', handleStreamUpdate);
    es.onerror = (e) => {
      console.warn("SSE stream error on DisplayScreen");
    };

    // Standard Native BroadcastChannel synchronization
    let bc = null;
    try {
      bc = new BroadcastChannel('mpl-sync');
      bc.onmessage = (msg) => {
        if (msg.data && msg.data.type === 'invalidate') {
          syncDatabaseState();
        }
      };
    } catch (e) {
      console.warn('BroadcastChannel failed initialization', e);
    }

    const handleStorageChange = () => {
      setCurrentView(localStorage.getItem('auction_view') || 'LEADERBOARD_PURSES');
      setFocusedTeamName(localStorage.getItem('focused_team_name') || '');
      setLiveBidPlayerId(localStorage.getItem('active_bid_player_id') || '');
      setLiveBidAmount(localStorage.getItem('active_bid_amount') || '');
      setLiveBidTeam(localStorage.getItem('active_bid_team') || '');
      setShowHighestInRole(localStorage.getItem('show_highest_in_role') === 'true');
      setLastSoldPlayerId(localStorage.getItem('last_sold_player_id') || '');
      try {
        setIconPlayersMap(JSON.parse(localStorage.getItem('icon_players_map')) || {});
      } catch (e) {
        setIconPlayersMap({});
      }
    };
    window.addEventListener('storage', handleStorageChange);

    const obsPollerInterval = setInterval(() => {
      const view = localStorage.getItem('auction_view') || 'LEADERBOARD_PURSES';
      const team = localStorage.getItem('focused_team_name') || '';
      const playerId = localStorage.getItem('active_bid_player_id') || '';
      const amount = localStorage.getItem('active_bid_amount') || '';
      const leadTeam = localStorage.getItem('active_bid_team') || '';
      const showRole = localStorage.getItem('show_highest_in_role') === 'true';
      const lastSoldId = localStorage.getItem('last_sold_player_id') || '';

      let localIcons = {};
      try {
        localIcons = JSON.parse(localStorage.getItem('icon_players_map')) || {};
      } catch(e){}
      setShowHighestInRole(prev => prev !== showRole ? showRole : prev);
      setCurrentView(prev => prev !== view ? view : prev);
      setFocusedTeamName(prev => prev !== team ? team : prev);
      setLiveBidPlayerId(prev => prev !== playerId ? playerId : prev);
      setLiveBidAmount(prev => prev !== amount ? amount : prev);
      setLiveBidTeam(prev => prev !== leadTeam ? leadTeam : prev);
      setIconPlayersMap(prev => JSON.stringify(prev) !== JSON.stringify(localIcons) ? localIcons : prev);
      setLastSoldPlayerId(prev => prev !== lastSoldId ? lastSoldId : prev);
    }, 300);

    return () => {
      try { es.close(); } catch (e) {}
      try { bc && bc.close(); } catch (e) {}
      window.removeEventListener('storage', handleStorageChange);
      clearInterval(obsPollerInterval);
    };
  }, []);

  const handleImageError = (e) => {
    e.target.onerror = null; 
    const localFallbackPath = "/src/assets/players/user_not_found.png";
    if (e.target.src !== window.location.origin + localFallbackPath) {
      e.target.src = localFallbackPath;
    }
  };

  const handleOwnerImageError = (e) => {
    e.target.onerror = null;
    const localFallbackPath = "/src/assets/owners/owner_placeholder.png";
    if (e.target.src !== window.location.origin + localFallbackPath) {
      e.target.src = localFallbackPath;
    }
  };

  let activePlayer = null;
  if (liveBidPlayerId) {
    activePlayer = players.find(p => p.id === Number(liveBidPlayerId));
  }
  if (!activePlayer) {
    activePlayer = players.find(p => getStatus(p).toLowerCase() === 'upcoming');
  }
  if (!activePlayer && players.length > 0) {
    const processed = players.filter(p => getStatus(p).toLowerCase() === 'sold' || getStatus(p).toLowerCase() === 'retained');
    if (processed.length > 0) {
      activePlayer = processed[processed.length - 1];
    }
  }

  const dynamicBidAmount = liveBidAmount ? Number(liveBidAmount) : (activePlayer ? (getPrice(activePlayer) || activePlayer.basePrice || 2000) : 2000);
  const dynamicBuyerTeam = liveBidTeam ? liveBidTeam : (activePlayer ? activePlayer.buyerTeam : 'None');

  const focusedTeamObj = teams.find(t => t.name === focusedTeamName);

  let teamPlayersList = [];
  if (focusedTeamObj) {
    teamPlayersList = players.filter(p => 
      p.buyerTeam && 
      p.buyerTeam.toLowerCase() === focusedTeamObj.name.toLowerCase() &&
      (getStatus(p).toLowerCase() === 'sold' || getStatus(p).toLowerCase() === 'retained')
    );
  }

  useEffect(() => {
    if (!activePlayer) return;

    const autoTransitionTimer = setTimeout(() => {
      const currentStoredView = localStorage.getItem('auction_view');
      if (currentStoredView === 'PLAYER_INTRO') {
        localStorage.setItem('auction_view', 'BIDDING_HUD');
        setCurrentView('BIDDING_HUD');
        window.dispatchEvent(new Event('storage'));
      }
    }, 7000);

    return () => {
      clearTimeout(autoTransitionTimer);
    };
  }, [activePlayer?.id]);

  const runningBudgetText = teams.map(team => {
    const teamPlayersList = players.filter(p => 
      p.buyerTeam && 
      p.buyerTeam.toLowerCase() === team.name?.toLowerCase() &&
      (getStatus(p).toLowerCase() === 'sold' || getStatus(p).toLowerCase() === 'retained')
    );
    const dynamicSpent = teamPlayersList.reduce((sum, p) => sum + getPrice(p), 0);
    const remainingPurse = INITIAL_PURSE - dynamicSpent;
    return `${team.name}: ${formatMoney(remainingPurse)}`;
  }).join("   •   ");

  const upcomingPlayerObj = players.find(p => getStatus(p).toLowerCase() === 'upcoming');
  const upcomingText = upcomingPlayerObj 
    ? `NEXT UP: ${upcomingPlayerObj.playerName.toUpperCase()} (${upcomingPlayerObj.role?.toUpperCase()}) - BASE: ${formatMoney(upcomingPlayerObj.basePrice || 2000)}` 
    : '';

  const lastSoldPlayerObj = lastSoldPlayerId 
    ? players.find(p => p.id === Number(lastSoldPlayerId)) 
    : null;

  const lastSoldText = lastSoldPlayerObj 
    ? `LAST SOLD: ${lastSoldPlayerObj.playerName.toUpperCase()} TO ${lastSoldPlayerObj.buyerTeam.toUpperCase()} FOR ${formatMoney(getPrice(lastSoldPlayerObj))}` 
    : '';

  let plateLabel = "AUCTION LIVE";
  if (currentView === 'PLAYER_INTRO') plateLabel = "NEW NOMINATION";
  else if (currentView === 'BIDDING_HUD') plateLabel = "LIVE BIDDING";
  else if (currentView === 'SOLD_CELEBRATION') plateLabel = "JUST SOLD";

  const otherSoldPlayers = players.filter(p => 
    p.id !== activePlayer?.id && 
    (getStatus(p).toLowerCase() === 'sold' || getStatus(p).toLowerCase() === 'retained')
  );

  const highestPreviousPrice = otherSoldPlayers.length > 0 
    ? Math.max(...otherSoldPlayers.map(p => getPrice(p))) 
    : 0;

  const currentPriceNum = activePlayer ? getPrice(activePlayer) : 0;

  const isRecordBuy = activePlayer && 
    (getStatus(activePlayer).toLowerCase() === 'sold' || getStatus(activePlayer).toLowerCase() === 'retained') &&
    currentPriceNum > highestPreviousPrice && 
    currentPriceNum > 2000;

  const activeRole = activePlayer ? activePlayer.role : null;
  const topRolePlayers = players
    .filter(p => p.role === activeRole && (getStatus(p).toLowerCase() === 'sold' || getStatus(p).toLowerCase() === 'retained'))
    .sort((a, b) => getPrice(b) - getPrice(a))
    .slice(0, 3);

  const top5Players = players
    .filter(p => {
      if (p.isIconPlayer === true) return false;
      const status = getStatus(p).toLowerCase();
      return (status === 'sold' || status === 'retained') && getPrice(p) > 0;
    })
    .sort((a, b) => getPrice(b) - getPrice(a))
    .slice(0, 5);

  return (
    <div className="obs-canvas">

      {/* ================== DYNAMIC TV CHANNEL WATERMARK ================== */}
      <div className="broadcast-channel-watermark">
        <img 
          src={Live_Logo} 
          alt="League Logo" 
          className="channel-watermark-logo" 
        />
        <span className="live-watermark-dot">LIVE</span>
      </div>

      {/* ================== VIEW 1: PLAYER ENTRANCE CARD ================== */}
      {currentView === 'PLAYER_INTRO' && activePlayer && (
        <div className="fullscreen-container player-intro-screen">
          <div className="intro-graphics-wrapper">
            <div className="intro-image-container">
              <div className="skewed-image-wrap">
                <img 
                  src={getPlayerPhotoSrc(activePlayer)} 
                  alt={activePlayer.playerName} 
                  className="intro-img-element animate-pop-in" 
                  onError={handleImageError}
                />
              </div>
            </div>
            <div className="intro-details-container">
              <div className="tv-tag animate-slide-right">MPL AUCTION 2026</div>
              <h1 className="tv-player-name animate-slide-right">{activePlayer.playerName}</h1>
              <div className="tv-info-strip animate-fade-in-delayed">
                <div className="info-block">
                  <span className="info-title">ROLE</span>
                  <span className="info-value role-width">{activePlayer.role || 'ALL-ROUNDER'}</span>
                </div>
                <div className="info-block">
                  <span className="info-title">NATIONALITY</span>
                  <span className="info-value village-width" style={{ color: isForeignPlayer(activePlayer.nationality) ? '#fb7185' : 'inherit' }}>
                    {isForeignPlayer(activePlayer.nationality) ? 'FOREIGN (AGP)' : (activePlayer.nationality || 'INDIA')}
                  </span>
                </div>
                <div className="info-block highlight-gold">
                  <span className="info-title">BASE PRICE</span>
                  <span className="info-value base-width">{formatMoney(activePlayer.basePrice || 2000)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================== VIEW 2: LIVE HUD OVERLAY ================== */}
      {currentView === 'BIDDING_HUD' && activePlayer && (
        <div className="bidding-hud-overlay">
          <div className="ipl-hud-bar animate-hud">
            <div className="hud-panel base-panel">
              <span className="hud-lbl">BASE PRICE</span>
              <span className="hud-val">{formatMoney(activePlayer.basePrice || 2000)}</span>
            </div>
            
            <div className="hud-player-center">
              <div className="hud-avatar-skew">
                <img 
                  src={getPlayerPhotoSrc(activePlayer)} 
                  alt="" 
                  className="hud-avatar-img" 
                  onError={handleImageError}
                />
              </div>
              <div className="hud-player-meta">
                <span className="hud-player-name">{activePlayer.playerName}</span>
                <span className="hud-player-sub">
                  {activePlayer.role || 'ALL-ROUNDER'} • {isForeignPlayer(activePlayer.nationality) ? 'FOREIGN PLAYER (AGP)' : (activePlayer.nationality || 'INDIA')}
                </span>
              </div>
            </div>

            <div className="hud-panel bid-panel">
              <span className="hud-lbl">CURRENT VALUE</span>
              <span className="hud-val glow-text keyframe-pulsate">
                {formatMoney(dynamicBidAmount)}
              </span>
            </div>

            {dynamicBuyerTeam && dynamicBuyerTeam !== 'None' && dynamicBuyerTeam !== '' && (
              <div 
                className="hud-team-indicator animated-slide-left" 
                style={{ borderLeftColor: getTeamColor(dynamicBuyerTeam, teams.find(t => t.name === dynamicBuyerTeam)?.colorCode) }}
              >
                <span className="hud-lbl">LEADING FRANCHISE</span>
                <span className="hud-team-name" style={{ color: getTeamColor(dynamicBuyerTeam, teams.find(t => t.name === dynamicBuyerTeam)?.colorCode) }}>
                  {dynamicBuyerTeam}
                </span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ================== VIEW 3: PREMIUM SOLD CELEBRATION CARD ================== */}
      {currentView === 'SOLD_CELEBRATION' && activePlayer && (
        <PremiumSoldCelebration
          activePlayer={activePlayer}
          isRecordBuy={isRecordBuy}
          dynamicBuyerTeam={dynamicBuyerTeam}
          dynamicBidAmount={dynamicBidAmount}
          teams={teams}
          getTeamColor={getTeamColor}
          getLocalPlayerPhoto={getLocalPlayerPhoto}
          handleImageError={handleImageError}
          formatMoney={formatMoney}
        />
      )}

      {/* ================== VIEW 4: FRANCHISE LEADERBOARD ================== */}
      {currentView === 'LEADERBOARD_PURSES' && (
        <div className="fullscreen-container info-screen">
          <div className="tv-header-strip">
            <span className="event-label">MPL AUCTION 2026</span>
            <h1 className="large-screen-title">FRANCHISE BUDGET STANDINGS</h1>
          </div>
          
          <div className="broadcast-leaderboard-grid">
            {teams.map((team, index) => {
              const teamPlayersList = players.filter(p => 
                p.buyerTeam && 
                p.buyerTeam.toLowerCase() === team.name?.toLowerCase() &&
                (getStatus(p).toLowerCase() === 'sold' || getStatus(p).toLowerCase() === 'retained')
              );
              
              const dynamicSpent = teamPlayersList.reduce((sum, p) => sum + getPrice(p), 0);
              const remainingPurse = INITIAL_PURSE - dynamicSpent;
              
              const overseasCount = teamPlayersList.filter(p => 
                p.nationality?.toLowerCase() !== 'murungapatti' && 
                p.nationality?.toLowerCase() === 'ariyagoundampatty' || p.nationality?.toLowerCase() === 'kullanampatty'
              ).length;
              
              const totalPlayersCount = teamPlayersList.length;
              const teamColor = getTeamColor(team.name, team.colorCode);

              return (
                <div 
                  key={team.id || team.name} 
                  className="leaderboard-card-wrapper" 
                  style={{ backgroundColor: teamColor, animationDelay: `${index * 0.03}s` }}
                >
                  <div className="leaderboard-logo-circle">
                    <img 
                      src={TEAMS_CONFIG[team.name]?.logo || team.logoUrl || team.logo} 
                      alt="" 
                      className="leaderboard-logo-img" 
                    />
                  </div>

                  <h3 className="leaderboard-team-name">{team.name}</h3>
                  
                  <div className="leaderboard-funds-section">
                    <span className="funds-label">Funds Remaining</span>
                    <strong className="funds-value">{formatMoney(remainingPurse)}</strong>
                  </div>
                  
                  <div className="leaderboard-stats-row">
                    <div className="stat-col">
                      <span className="stat-lbl">Overseas Players</span>
                      <strong className="stat-val">{overseasCount} / 2</strong>
                    </div>
                    <div className="stat-col">
                      <span className="stat-lbl">Total Players</span>
                      <strong className="stat-val">{totalPlayersCount}</strong>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ================== VIEW 5: SINGLE TEAM SQUAD POSTER DISPLAY ================== */}
      {currentView === 'SINGLE_TEAM_SQUAD' && focusedTeamObj && (
        <div className="fullscreen-container info-screen squad-poster-view">
          <div className="squad-poster-wrapper">
            <div className="squad-poster-grid-overlay" />
            
            <div 
              className="squad-poster-banner" 
              style={{ backgroundColor: getTeamColor(focusedTeamObj.name, focusedTeamObj.colorCode) }} 
            />

            <div className="squad-poster-content">
              <div className="squad-poster-meta">
                <h1 className="squad-poster-team-name">{focusedTeamObj.name}</h1>
                <p className="squad-poster-team-subtitle">
                  {teamPlayersList[0]?.season || "MPL 2026"} SQUAD
                </p>
              </div>

              <div className="squad-poster-brand">
                <img 
                  src={TEAMS_CONFIG[focusedTeamObj.name]?.logo || focusedTeamObj.logoUrl} 
                  alt="" 
                  className="squad-poster-brand-logo" 
                />
              </div>

              {/* Center-Right Featured Icon Player */}
              {(() => {
                const iconPlayerObj = teamPlayersList.find(p => p.isIconPlayer === true);
                if (!iconPlayerObj) return null;
                return (
                  <div className="squad-poster-featured-container">
                    <div className="squad-poster-featured-frame">
                      <img 
                        src={getPlayerPhotoSrc(iconPlayerObj)} 
                        alt={iconPlayerObj.playerName} 
                        className="squad-poster-featured-img"
                        onError={handleImageError}
                      />
                    </div>
                    <div className="squad-poster-featured-details">
                      <h2 className="squad-poster-featured-name">{iconPlayerObj.playerName}</h2>
                      <span className="squad-poster-featured-badge">★ ICON</span>
                    </div>
                  </div>
                );
              })()}

              {/* Bottom Layout circular player grid with role badges */}
              <div className="squad-poster-grid">
                {teamPlayersList
                  .filter(p => !p.isIconPlayer)
                  .map((player) => {
                    const { first, last } = formatPlayerName(player.playerName);
                    const roleAbbr = getRoleAbbr(player.role);
                    return (
                      <div key={player.id} className="squad-poster-player-node">
                        <div className="squad-poster-player-avatar-wrapper">
                          
                          <span className={`squad-poster-role-badge role-${roleAbbr.toLowerCase()}`}>
                            {roleAbbr}
                          </span>
                          
                          <img 
                            src={getPlayerPhotoSrc(player)} 
                            alt="" 
                            className="squad-poster-player-avatar"
                            onError={handleImageError}
                          />
                        </div>
                        <div className="squad-poster-player-meta">
                          <span className="player-first-name">{first}</span>
                          <span className="player-last-name">{last}</span>
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>

            {/* Bottom Credits Footer strip */}
            {TEAMS_CONFIG[focusedTeamObj.name]?.owner && (
              <div className="squad-poster-footer-owner">
                OWNED BY - {TEAMS_CONFIG[focusedTeamObj.name].owner}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ================== STANDALONE TOP-3 ROLE LEADERBOARD CARD ================== */}
      {showHighestInRole && activePlayer && (
        <div className="floating-top-role-card animate-pop-in">
          <div className="top-role-card-header">
            <FaStar className="gold-star-pulse" />
            <h3>TOP 3 EXPENSIVE: {activePlayer.role?.toUpperCase()}S</h3>
          </div>
          <div className="top-role-list-wrapper">
            {topRolePlayers.length > 0 ? (
              topRolePlayers.map((player, idx) => (
                <div key={player.id} className="top-role-member-row">
                  <div className="role-rank-badge">{idx + 1}</div>
                  <div className="role-member-info">
                    <span className="role-member-name">{player.playerName}</span>
                    <span className="role-member-team">{player.buyerTeam}</span>
                  </div>
                  <strong className="role-member-price">{formatMoney(getPrice(player))}</strong>
                </div>
              ))
            ) : (
              <div className="no-squad-text" style={{ padding: '20px 0', textAlign: 'center' }}>
                No players sold in this category yet.
              </div>
            )}
          </div>
        </div>
      )}

      {/* ================== VIEW 6: FRANCHISE SHOWCASE INTRO ================== */}
      {currentView === 'FRANCHISE_INTRO' && focusedTeamObj && (
        <div className="fullscreen-container info-screen">
          <div className="squad-broadcasting-header" style={{ borderLeftColor: getTeamColor(focusedTeamObj.name, focusedTeamObj.colorCode) }}>
            <div>
              <span className="squad-meta-lbl">AUCTION OPENING</span>
              <h1 className="squad-main-title">FRANCHISE SHOWCASE: <span style={{ color: getTeamColor(focusedTeamObj.name, focusedTeamObj.colorCode),
                     textShadow: `0 0 20px ${getTeamColor(focusedTeamObj.name, focusedTeamObj.colorCode)}, var(--glass-edge-top)`}} >{focusedTeamObj.name}</span></h1>
            </div>
          </div>

          <div className="franchise-intro-split-grid">
            
            {/* Left Column: Team Identity Plate */}
            <div className="franchise-logo-pane-card">
              <div className="giant-logo-halo-ring">
                <img 
                  src={TEAMS_CONFIG[focusedTeamObj.name]?.logo || focusedTeamObj.logoUrl} 
                  alt="" 
                  className="giant-franchise-intro-logo" 
                />
              </div>
              <h2 className="franchise-intro-title-text">{focusedTeamObj.name}</h2>
              
              <div className="franchise-owner-badge-strip">
                <span className="owner-lbl">FRANCHISE OWNER</span>
                <span className="owner-name-text" style={{color: getTeamColor(focusedTeamObj.name, focusedTeamObj.colorCode)}}>
                  {TEAMS_CONFIG[focusedTeamObj.name]?.owner || "OWNERSHIP REGISTERED"}
                </span>
              </div>

              <div className="franchise-welcome-strip" style={{ marginTop: '20px' }}>
                <span>OFFICIAL 2026 FRANCHISE</span>
              </div>
            </div>

            {/* Right Column: Dual-Card Leaders reveal */}
            <div className="franchise-icon-pane-card">
              <div className="marquee-label-bar">
                <FaCrown style={{ color: '#F9D030' }} />
                <span>FRANCHISE LEADERS</span>
              </div>
              
              <div className="franchise-leaders-dual-layout">
                {/* Franchise Owner Frame */}
                <div className="leader-intro-card">
                  <div className="leader-intro-img-wrap" style={{ borderColor: getTeamColor(focusedTeamObj.name, focusedTeamObj.colorCode) }}>
                    <img 
                      src={getOwnerPhotoSrc(focusedTeamObj.name)} 
                      alt="Owner portrait" 
                      className="icon-intro-avatar"
                      onError={handleOwnerImageError}
                    />
                  </div>
                  <div className="icon-intro-meta-block">
                    <h2 className="icon-intro-pname">
                      {TEAMS_CONFIG[focusedTeamObj.name]?.owner || "OWNER"}
                    </h2>
                    <span className="icon-intro-prole">FRANCHISE OWNER</span>
                  </div>
                </div>

                {/* Designated Icon Player Frame */}
                {(() => {
                  const iconPlayerObj = teamPlayersList.find(p => p.isIconPlayer === true);
                  if (!iconPlayerObj) {
                    return (
                      <div className="leader-intro-card no-icon-box">
                        <FaStar className="fallback-star-icon animate-pulse" />
                        <p>No Icon player designated.</p>
                      </div>
                    );
                  }
                  return (
                    <div className="leader-intro-card">
                      <div className="leader-intro-img-wrap" style={{ borderColor: getTeamColor(focusedTeamObj.name, focusedTeamObj.colorCode) }}>
                        <img 
                          src={getPlayerPhotoSrc(iconPlayerObj)} 
                          alt="Icon player avatar" 
                          className="icon-intro-avatar"
                          onError={handleImageError}
                        />
                      </div>
                      <div className="icon-intro-meta-block">
                        <h2 className="icon-intro-pname">{iconPlayerObj.playerName}</h2>
                        <span className="icon-intro-prole">{iconPlayerObj.role || 'PLAYER'}</span>
                        <span className="icon-intro-tag">DESIGNATED ICON</span>
                      </div>
                    </div>
                  );
                })()}
              </div>
            </div>

          </div>
        </div>
      )}

      {/* ================== VIEW 7: DYNAMIC LIVE BROADCAST IDLE SCREEN ================== */}
      {currentView === 'AUCTION_IDLE' && (
        <PremiumAuctionIdle
          lastSoldPlayerObj={lastSoldPlayerObj}
          top5Players={top5Players}
          upcomingPlayerObj={upcomingPlayerObj}
          formatMoney={formatMoney}
          getPrice={getPrice}
        />
      )}

      {/* ================== TELEVISED NEWS TICKER ================== */}
      <div className="broadcast-ticker-bar">
        <div className={`ticker-title-plate ticker-theme-${currentView.toLowerCase()}`}>
          <span className="ticker-title-text">{plateLabel}</span>
        </div>
        <div className="ticker-scroll-container">
          <div className="ticker-scroll-track">
            <span className="ticker-item">
              <span className="ticker-bullet">•</span> 
              FRANCHISE PURSES: {runningBudgetText}
              
              {upcomingText && (
                <>
                  <span className="ticker-bullet upcoming-bullet">  •  </span> 
                  <span className="ticker-text-upcoming">✦ {upcomingText} ✦</span>
                </>
              )}
              
              {lastSoldText && (
                <>
                  <span className="ticker-bullet sold-bullet">  •  </span> 
                  <span className="ticker-text-sold">★ {lastSoldText} ★</span>
                </>
              )}
            </span>

            {/* Loop 2 */}
            <span className="ticker-item">
              <span className="ticker-bullet">•</span> 
              FRANCHISE PURSES: {runningBudgetText}
              
              {upcomingText && (
                <>
                  <span className="ticker-bullet upcoming-bullet">  •  </span> 
                  <span className="ticker-text-upcoming">✦ {upcomingText} ✦</span>
                </>
              )}
              
              {lastSoldText && (
                <>
                  <span className="ticker-bullet sold-bullet">  •  </span> 
                  <span className="ticker-text-sold"  >★ {lastSoldText} ★</span>
                </>
              )}
            </span>
          </div>
        </div>
      </div>

    </div>
  );
};

export default DisplayScreen;