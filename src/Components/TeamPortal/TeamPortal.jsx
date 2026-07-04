import React, { useState, useEffect, useRef } from 'react';
import { FaLock, FaCoins, FaListUl, FaSpinner, FaSignOutAlt, FaSyncAlt } from 'react-icons/fa';
import './TeamPortal.css';

// Dynamic base URL check
const API_BASE_URL = window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1"
  ? "http://localhost:8080"
  : `http://${window.location.hostname}:8080`;

const GLOBAL_DEFAULT_PURSE = 100000;

import VP_Logo from '../../assets/Vipers_logo.png';
import BG_Logo from '../../assets/Best_Friends_logo.png';
import FB_Logo from '../../assets/Fire_Boys_logo.png';
import PB_Logo from '../../assets/Pepsi_logo.png';
import Rain_Logo from '../../assets/Rainbow_logo.png';
import SBCC_Logo from '../../assets/SBCC_logo.png';
import SB_Logo from '../../assets/Spark_Boys_logo.png';
import TSM_Logo from '../../assets/Top_Star_logo.png';
import VM_Logo from '../../assets/Vallarasu_Memorial_logo.png';
import Y11s_Logo from '../../assets/Youngs_11_logo.png';
import Kalai_Logo from '../../assets/Kalaipoonga_logo.png';
import LCC_Logo from '../../assets/LCC_logo.png';
import nirmal from '../../assets/159.png';
import suriya from '../../assets/3.png';
import sivaraj from '../../assets/20.png';
import DINESH from '../../assets/7.png';
import MUTHUSAMY from '../../assets/14.png';
import KAMALANATHAN from '../../assets/8.png';
import SAKTHIVEL from '../../assets/5.png';
import PRAVEEN from '../../assets/12.png';
import ARIVU from '../../assets/13.png';
import KARTHIK from '../../assets/4.png';
import SAMBU from '../../assets/6.png';
import TAMILSELVAN from '../../assets/9.png';
import NETHAJI from '../../assets/11.png';
import KUMAR from '../../assets/10.png';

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

// Robust browser-native fetch helper (bypasses non-existent lib folder)
const nativeFetch = async (url, options = {}) => {
  const response = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  });
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  return response.json();
};

const getStatus = (player) => player.status || player.auctionStatus || 'Unprocessed';
const getPrice = (player) => player.soldPrice !== undefined ? player.soldPrice : (player.auctionPrice !== undefined ? player.auctionPrice : 0);

const getLocalPlayerPhoto = (playerName) => {
  if (!playerName) return "/src/assets/players/user_not_found.png";
  const formattedName = playerName.trim().toLowerCase().replace(/\s+/g, '_');
  return `/src/assets/players/${formattedName}`;
};

const handleImageError = (e) => {
  e.target.onerror = null; 
  const localFallbackPath = "/src/assets/players/user_not_found.png";
  if (e.target.src !== window.location.origin + localFallbackPath) {
    e.target.src = localFallbackPath;
  }
};

const playSynthesizerChime = (chimeType) => {
  try {
    const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const oscillatorNode = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();
    
    oscillatorNode.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    
    if (chimeType === 'bid_up') {
      oscillatorNode.type = 'sine';
      oscillatorNode.frequency.setValueAtTime(587.33, audioCtx.currentTime); 
      oscillatorNode.frequency.exponentialRampToValueAtTime(880.00, audioCtx.currentTime + 0.12); 
      gainNode.gain.setValueAtTime(0.08, audioCtx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.18);
      oscillatorNode.start(audioCtx.currentTime);
      oscillatorNode.stop(audioCtx.currentTime + 0.18);
    } else if (chimeType === 'sold_strike') {
      oscillatorNode.type = 'triangle';
      oscillatorNode.frequency.setValueAtTime(329.63, audioCtx.currentTime); 
      oscillatorNode.frequency.exponentialRampToValueAtTime(196.00, audioCtx.currentTime + 0.35); 
      gainNode.gain.setValueAtTime(0.12, audioCtx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.45);
      oscillatorNode.start(audioCtx.currentTime);
      oscillatorNode.stop(audioCtx.currentTime + 0.45);
    }
  } catch (err) {
    console.warn("AudioContext blocked or uninitialized.", err);
  }
};

const getTeamColor = (name) => {
  if (!name) return '#475569';
  if (TEAMS_CONFIG[name]?.color) return TEAMS_CONFIG[name].color;
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return '#' + ((hash & 0x00FFFFFF).toString(16) + '000000').substring(0, 6);
};

const TeamPortal = () => {
  const [teams, setTeams] = useState([]);
  const [players, setPlayers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const [selectedTeamId, setSelectedTeamId] = useState('');
  const [enteredPasscode, setEnteredPasscode] = useState('');
  const [authenticatedTeam, setAuthenticatedTeam] = useState(null);
  const [loginError, setLoginError] = useState('');

  const prevBidValueRef = useRef(0);
  const prevNominatedPlayerIdRef = useRef(null);
  const authTeamIdRef = useRef(null);

  const isForeignPlayer = (nat) => {
    if (!nat) return false;
    const normalized = nat.trim().toLowerCase();
    return normalized === 'ariyagoundapatti' || normalized === 'foreign';
  };

  const syncData = async (showRefreshSpinner = false) => {
    if (showRefreshSpinner) setIsRefreshing(true);
    
    const cacheBuster = Date.now();

    try {
      const teamsData = await nativeFetch(`${API_BASE_URL}/team/all?t=${cacheBuster}`);
      if (teamsData) {
        setTeams(teamsData);
        if (authTeamIdRef.current) {
          const match = teamsData.find(t => t.id.toString() === authTeamIdRef.current.toString());
          if (match) setAuthenticatedTeam(match);
        }
      }
    } catch (err) {
      console.warn("Teams sync error:", err);
    }

    try {
      const playersData = await nativeFetch(`${API_BASE_URL}/player/all?t=${cacheBuster}`);
      if (playersData) setPlayers(playersData);
    } catch (err) {
      console.warn("Players sync error:", err);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  const syncDataRef = useRef(syncData);
  useEffect(() => {
    syncDataRef.current = syncData;
  });

  // Mobile Focus Handler
  useEffect(() => {
    const handleWindowFocus = () => {
      syncDataRef.current();
    };
    window.addEventListener('focus', handleWindowFocus);
    return () => window.removeEventListener('focus', handleWindowFocus);
  }, []);

  // Native SSE & tab synchronizer listener
  useEffect(() => {
    syncDataRef.current(); // Initial load

    // Standard Native browser EventSource (Zero external dependencies)
    const es = new EventSource(`${API_BASE_URL}/player/stream`);
    
    const handleStreamEvent = () => {
      syncDataRef.current();
    };

    es.addEventListener('auction_update', handleStreamEvent);
    es.addEventListener('message', handleStreamEvent);
    es.onerror = (e) => {
      console.warn("SSE connection closed or suspended, reconnecting...");
    };

    // Standard Native BroadcastChannel (Zero external dependencies)
    let bc = null;
    try {
      bc = new BroadcastChannel('mpl-sync');
      bc.onmessage = (msg) => {
        if (msg.data && msg.data.type === 'invalidate') {
          syncDataRef.current();
        }
      };
    } catch (e) {
      console.warn("BroadcastChannel not supported in this browser.");
    }

    return () => { 
      try { es.close(); } catch(e){}
      try { bc && bc.close(); } catch(e){}
    };
  }, []);

  // --- DATABASE-DRIVEN CALCULATIONS ---
  const activeName = authenticatedTeam ? authenticatedTeam.name : '';
  const teamTotalPurse = authenticatedTeam ? (authenticatedTeam.totalPurse || GLOBAL_DEFAULT_PURSE) : GLOBAL_DEFAULT_PURSE;
  const ownerName = TEAMS_CONFIG[activeName]?.owner || "Team Owner";
  const ownerInfo = TEAMS_CONFIG[activeName];

  const myRoster = players.filter(p => {
    if (!activeName) return false;
    const buyer = p.buyerTeam;
    if (!buyer) return false;
    
    const status = getStatus(p).toLowerCase().trim();
    return buyer.toLowerCase().trim() === activeName.toLowerCase().trim() && 
           (status === 'sold' || status === 'retained');
  });

  const calculatedSpent = myRoster.reduce((sum, p) => sum + getPrice(p), 0);
  const remainingPurse = teamTotalPurse - calculatedSpent;
  const budgetRatio = Math.max(0, Math.min(100, (remainingPurse / teamTotalPurse) * 100));

  const livePlayerObj = players.find(p => {
    const stat = getStatus(p).toLowerCase().trim();
    return stat === 'upcoming' || stat === 'bidding' || stat === 'active' || stat === 'live' || stat === 'nominated';
  });

  const resolvedBid = livePlayerObj ? getPrice(livePlayerObj) || livePlayerObj.basePrice || 2000 : 2000;
  const resolvedBidder = livePlayerObj && livePlayerObj.buyerTeam && livePlayerObj.buyerTeam !== 'None' && livePlayerObj.buyerTeam !== ''
    ? livePlayerObj.buyerTeam 
    : 'Awaiting Bids';

  const isHoldingHighBid = livePlayerObj && activeName && resolvedBidder.toLowerCase().trim() === activeName.toLowerCase().trim();
  const isNoBidsPlaced = resolvedBidder === 'Awaiting Bids';

  useEffect(() => {
    const activePlayer = players.find(p => getStatus(p).toLowerCase() === 'upcoming');
    
    if (activePlayer) {
      const activeBidPrice = getPrice(activePlayer) || activePlayer.basePrice || 2000;
      
      if (prevNominatedPlayerIdRef.current === activePlayer.id) {
        if (prevBidValueRef.current > 0 && activeBidPrice > prevBidValueRef.current) {
          playSynthesizerChime('bid_up');
        }
      } else {
        prevNominatedPlayerIdRef.current = activePlayer.id;
      }
      prevBidValueRef.current = activeBidPrice;
    } else {
      if (prevNominatedPlayerIdRef.current !== null) {
        playSynthesizerChime('sold_strike');
        prevNominatedPlayerIdRef.current = null;
        prevBidValueRef.current = 0;
      }
    }
  }, [players]);

  const handleLogin = (e) => {
    e.preventDefault();
    setLoginError('');

    const target = teams.find(t => t.id.toString() === selectedTeamId);
    if (!target) {
      setLoginError('Select your team first.');
      return;
    }

    if (enteredPasscode.trim() === "mpl2026") {
      authTeamIdRef.current = target.id; 
      setAuthenticatedTeam(target);
    } else {
      setLoginError('Incorrect passcode.');
    }
  };

  const handleLogout = () => {
    authTeamIdRef.current = null;
    setAuthenticatedTeam(null);
    setEnteredPasscode('');
  };

  const formatMoney = (value) => {
    if (value >= 100000) return `₹${(value / 100000).toFixed(2)} L`;
    if (value >= 1000) return `₹${(value / 1000).toFixed(1)} K`;
    return `₹${value}`;
  };

  const renderLogo = (teamName, logoUrl, size = '40px') => {
    const configLogo = TEAMS_CONFIG[teamName]?.logo || logoUrl;
    if (configLogo) {
      return (
        <img 
          src={configLogo} 
          alt="" 
          style={{ width: size, height: size, objectFit: 'contain' }} 
          onError={(e) => { e.target.style.display = 'none'; }}
        />
      );
    }
    const initial = teamName ? teamName.charAt(0).toUpperCase() : 'T';
    const bg = getTeamColor(teamName);
    return (
      <div className="fallback-initial-badge" style={{ width: size, height: size, backgroundColor: bg, fontSize: `calc(${size} * 0.4)` }}>
        {initial}
      </div>
    );
  };

  if (isLoading) {
    return (
      <div className="portal-root" style={{ justifyContent: 'center' }}>
        <FaSpinner className="spin" style={{ fontSize: '2.5rem', color: '#38bdf8' }} />
        <p style={{ marginTop: '15px', color: '#cbd5e1', fontWeight: 600 }}>Syncing Portal Database...</p>
      </div>
    );
  }

  if (!authenticatedTeam) {
    return (
      <div className="portal-root">
        <div className="login-container">
          <div className="login-glass-card">
            <div className="login-shield-badge"><FaLock /></div>
            <h2>Franchise Mobile Lobby</h2>
            <p>Select your team and enter the access passcode</p>

            <form onSubmit={handleLogin}>
              <div className="portal-field-group">
                <label className="portal-field-label">Select Franchise</label>
                <select 
                  value={selectedTeamId}
                  onChange={(e) => setSelectedTeamId(e.target.value)}
                  required
                  className="portal-interactive-input"
                >
                  <option value="">-- Choose Name or Number --</option>
                  {teams.map(t => (
                    <option key={t.id} value={t.id}>{t.name} {t.shortName ? `(${t.shortName})` : ''}</option>
                  ))}
                </select>
              </div>

              <div className="portal-field-group">
                <label className="portal-field-label">Lobby Passcode</label>
                <input 
                  type="password" 
                  placeholder="Enter passcode..." 
                  value={enteredPasscode}
                  onChange={(e) => setEnteredPasscode(e.target.value)}
                  required
                  className="portal-interactive-input"
                />
              </div>

              {loginError && <div className="login-error-alert">{loginError}</div>}
              <button type="submit" className="portal-login-btn">Log In to Lobby</button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="portal-root">
      
      <nav className="mobile-top-navbar">
        <div className="nav-team-profile">
          {renderLogo(activeName, authenticatedTeam.logoUrl, '36px')}
          <div className="nav-profile-meta">
            <span className="owner-greeting">
              Welcome, {ownerName}
            </span>
            <h1>{activeName} {authenticatedTeam.shortName ? `(${authenticatedTeam.shortName})` : ''}</h1>
            <span className="online-pulse-container">
              <span className="online-pulse-dot" /> Live Draft Connect
            </span>
          </div>
        </div>
        
        <div className="nav-controls-group">
          <button onClick={() => syncData(true)} className="nav-sync-btn" disabled={isRefreshing}>
            <FaSyncAlt className={isRefreshing ? "spin" : ""} />
            {isRefreshing ? "Syncing" : "Sync Now"}
          </button>
          
          <button onClick={handleLogout} className="nav-logout-btn" title="Log Out">
            <FaSignOutAlt />
          </button>
        </div>
      </nav>

      <main className="portal-main-scroller">
        
        <div className="purse-owner-layout">

          <div className="purse-left">
            <div className="card-title-row">
              <h3><FaCoins color="#eab308" /> Dynamic Purse</h3>
              <span style={{ fontSize: '0.7rem', color: '#94a3b8', fontWeight: 'bold' }}>
                Limit: {formatMoney(teamTotalPurse)}
              </span>
            </div>

            <div className="large-remaining-purse">
              {formatMoney(remainingPurse)}
            </div>

            <div className="progress-track-wrapper">
              <div
                className="progress-track-fill"
                style={{
                  width: `${budgetRatio}%`,
                  backgroundColor:
                    budgetRatio < 25 ? '#ef4444'
                    : budgetRatio < 55 ? '#f59e0b'
                    : '#10b981'
                }}
              />
            </div>

            <div className="purse-footer-row">
              <div>Spent: <strong>{formatMoney(calculatedSpent)}</strong></div>
              <div>Roster: <strong>{myRoster.length}</strong></div>
            </div>
          </div>

          <div className="owner-right">
            <img
              src={ownerInfo?.ownerPhoto}
              alt={ownerInfo?.owner}
              className="owner-photo-large"
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = "/src/assets/owners/owner_placeholder.png";
              }}
            />

            <h4>{ownerInfo?.owner}</h4>
            <span>Team Owner</span>
          </div>

        </div>

        <section 
          className={`premium-dashboard-card nomination-active-card ${
            isHoldingHighBid 
              ? 'bid-leading-glow' 
              : !isNoBidsPlaced 
              ? 'bid-behind-glow' 
              : ''
          }`}
        >
          <div className="card-title-row">
            <h3 style={{ color: '#eab308' }}>
              <span className="online-pulse-dot" style={{ backgroundColor: '#eab308' }} /> Active Board Nomination
            </h3>
            
            {livePlayerObj && (
              <span className={`bidding-alert-badge ${
                isHoldingHighBid 
                  ? 'badge-leading' 
                  : !isNoBidsPlaced 
                  ? 'badge-behind' 
                  : 'badge-awaiting'
              }`}>
                {isHoldingHighBid ? "★ LEADING" : !isNoBidsPlaced ? "▲ OUTBID" : "⏱ AWAITING BIDS"}
              </span>
            )}
          </div>

          {livePlayerObj ? (
            <div style={{ marginTop: '5px' }}>
              <div className="nomination-spotlight">
                <div className="nominated-avatar-container">
                  <img 
                    src={getLocalPlayerPhoto(livePlayerObj.photo)}
                    alt={livePlayerObj.playerName} 
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    onError={handleImageError}
                  />
                </div>
                <div className="nominated-player-info">
                  <h4>
                    {livePlayerObj.playerName}
                    {isForeignPlayer(livePlayerObj.nationality) && <span className="foreign-tag-badge">Foreign</span>}
                  </h4>
                  <span>{livePlayerObj.role || 'Player'} | Base: {formatMoney(livePlayerObj.basePrice || 2000)}</span>
                </div>
              </div>

              <div className="board-spotlight-indicators">
                <div className="spotlight-metric-block">
                  <span className="metric-label">Current Bid</span>
                  <span className="metric-value">{formatMoney(resolvedBid)}</span>
                </div>
                <div className="spotlight-metric-block">
                  <span className="metric-label">Highest Bidder</span>
                  <span className="metric-value" style={{ color: isHoldingHighBid ? '#10b981' : '#38bdf8' }}>
                    {resolvedBidder}
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <p className="portal-empty-state">No player currently nominated on the draft board.</p>
          )}
        </section>

        <section className="premium-dashboard-card">
          <div className="card-title-row">
            <h3><FaListUl /> Secured Roster ({myRoster.length})</h3>
          </div>

          {myRoster.length > 0 ? (
            <div className="roster-flex-list">
              {myRoster.map((player, idx) => (
                <div key={idx} className="roster-member-row">
                  <div>
                    <span className="member-title">
                      {player.playerName}
                      {isForeignPlayer(player.nationality) && <span className="foreign-tag-badge">Foreign</span>}
                    </span>
                    <span className="member-role-badge">{player.role || 'Player'}</span>
                  </div>
                  <span className="member-price-highlight">
                    {formatMoney(getPrice(player))}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="portal-empty-state">No players secured yet. Ready to bid!</p>
          )}
        </section>

      </main>
    </div>
  );
};

export default TeamPortal;