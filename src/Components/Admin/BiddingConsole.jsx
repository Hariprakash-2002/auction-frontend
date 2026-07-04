import React, { useState, useEffect, useRef } from 'react'
import './BiddingConsole.css'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { 
  FaTrophy, 
  FaCoins, 
  FaCrown, 
  FaSearch, 
  FaSpinner, 
  FaExclamationTriangle, 
  FaLock, 
  FaTimes, 
  FaStar,
  FaUserMinus
} from 'react-icons/fa'
import { RiShieldUserLine } from 'react-icons/ri'

const INITIAL_PURSE = 100000; 

import VP_Logo from '../../assets/Vipers_logo.png'
import BG_Logo from '../../assets/Best_Friends_logo.png'
import FB_Logo from '../../assets/Fire_Boys_logo.png'
import PB_Logo from '../../assets/Pepsi_logo.png'
import Rain_Logo from '../../assets/Rainbow_logo.png'
import SBCC_Logo from '../../assets/SBCC_logo.png'
import SB_Logo from '../../assets/Spark_Boys_logo.png'
import TSM_Logo from '../../assets/Top_Star_logo.png'
import VM_Logo from '../../assets/Vallarasu_Memorial_logo.png'
import Y11s_Logo from '../../assets/Youngs_11_logo.png'
import Kalai_Logo from '../../assets/Kalaipoonga_logo.png'
import LCC_Logo from '../../assets/LCC_logo.png'

const TEAMS_CONFIG = {
  'VIPERS': { logo: VP_Logo, color: '#0b8001', owner: 'MR. NIRMAL RAJ' },
  'BEST FRIENDS': { logo: BG_Logo, color: '#F9CD05', owner: 'MR. SIVARAJ' },
  'PEPSI': { logo: PB_Logo, color: '#ff007f', owner: 'MR. DINESH' },
  'LCC STARS': { logo: LCC_Logo, color: '#00e5ff', owner: 'MR. MUTHUSAMY AND MR. SEAKAR' },
  'TOP STAR': { logo: TSM_Logo, color: '#ff9800', owner: 'MR. KAMALANATHAN' },
  'RAINBOW BOYS': { logo: Rain_Logo, color: '#eab308', owner: 'MR. SAKTHIVEL' },
  'YOUNG 11': { logo: Y11s_Logo, color: '#10b981', owner: 'MR. SURYA' },
  'SBCC': { logo: SBCC_Logo, color: '#8b5cf6', owner: 'MR. PRAVEEN' },
  'NEASAVALI CC': { logo: VM_Logo, color: '#f43f5e', owner: 'MR. ARIVU' },
  'KALAIPOONGA': { logo: Kalai_Logo, color: '#3b82f6', owner: 'MR. KARTHIK' },
  'SPARK BOYS': { logo: SB_Logo, color: '#ec4899', owner: 'MR. SAMBU DL TEX' },
  'ROYAL KINGS': { logo: FB_Logo, color: '#f91616', owner: 'MR. TAMILSELVAN' },
  'FUTURE CHAMPION': { logo: FB_Logo, color: '#0a2bbe', owner: 'MR. NETHAJI' },
  'FIRE BOYS': { logo: FB_Logo, color: '#f0763d', owner: 'MR. KUMAR' },
};

const API_BASE_URL = window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1"
  ? "http://localhost:8080"
  : `http://${window.location.hostname}:8080`;

// Self-contained browser native fetch helper (Handles object parsing & authorization safely)
const apiFetch = async (url, options = {}) => {
  const headers = { ...options.headers };
  let body = options.body;

  if (body && !(body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
    if (typeof body === 'object') {
      body = JSON.stringify(body);
    }
  }

  const response = await fetch(url, {
    ...options,
    headers, // Put headers last to override spread options correctly
    body
  });

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }

  const contentType = response.headers.get("content-type");
  if (contentType && contentType.includes("application/json")) {
    return response.json();
  }
  return response.text();
};

const fetchTeamsFromDb = async () => {
  return apiFetch(`${API_BASE_URL}/team/all`);
};

const fetchPlayersFromDb = async () => {
  return apiFetch(`${API_BASE_URL}/player/all`);
};

const savePlayerUpdateToDb = async ({ payload, token }) => {
  const headers = token ? { Authorization: `Bearer ${token}` } : {};
  return apiFetch(`${API_BASE_URL}/player/update-player`, { method: 'POST', body: payload, headers });
};

const nominateUpcomingInDb = async ({ playerId, token }) => {
  const headers = token ? { Authorization: `Bearer ${token}` } : {};
  return apiFetch(`${API_BASE_URL}/player/set-upcoming/${playerId}`, { method: 'POST', headers });
};

const getStatus = (player) => player.status || player.auctionStatus || 'Unprocessed';
const getPrice = (player) => player.soldPrice !== undefined ? player.soldPrice : (player.auctionPrice !== undefined ? player.auctionPrice : 0);

const BiddingConsole = () => {
  const queryClient = useQueryClient();
  const [moderatorToken, setModeratorToken] = useState(sessionStorage.getItem("moderator_auth_token") || "");
  const [passwordInput, setPasswordInput] = useState("");
  const [loginError, setLoginError] = useState("");

  const [selectedPlayerId, setSelectedPlayerId] = useState('');
  const [playerSearchText, setPlayerSearchText] = useState(''); 
  const [showSuggestions, setShowSuggestions] = useState(false);
  const searchContainerRef = useRef(null);

  const [auctionStatus, setAuctionStatus] = useState('Sold');
  const [selectedBuyerTeam, setSelectedBuyerTeam] = useState('');
  const [finalSoldPrice, setFinalSoldPrice] = useState('');

  const [tableSearchQuery, setTableSearchQuery] = useState('');

  const recentlyProcessedIds = useRef(new Set());

  const [iconPlayersMap, setIconPlayersMap] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('icon_players_map')) || {};
    } catch (e) {
      return {};
    }
  });

  const isForeignPlayer = (nat) => {
    if (!nat) return false;
    const normalized = nat.trim().toLowerCase();
    return normalized === 'ariyagoundapatti' || normalized === 'foreign';
  };

  const { data: dbTeams, isLoading: isTeamsLoading, isError: isTeamsError } = useQuery({
    queryKey: ['teams'],
    queryFn: fetchTeamsFromDb,
    refetchInterval: 1000, 
    staleTime: 500,
    retry: true
  });

  const { data: dbPlayers, isLoading: isPlayersLoading, isError: isPlayersError } = useQuery({
    queryKey: ['players'],
    queryFn: fetchPlayersFromDb,
    refetchInterval: 1000, 
    staleTime: 500,
    retry: true
  });

  const activeTeams = dbTeams || [];
  const activePlayers = dbPlayers || [];
  const totalPlayersCount = activePlayers.length;
  const soldCount = activePlayers.filter(p => getStatus(p) === 'Sold' || getStatus(p).toLowerCase() === 'retained').length;
  const unsoldCount = activePlayers.filter(p => getStatus(p).toLowerCase() === 'unsold').length;

  useEffect(() => {
    const es = new EventSource(`${API_BASE_URL}/player/stream`);
    const handleStreamUpdate = () => {
      queryClient.invalidateQueries({ queryKey: ['teams'] });
      queryClient.invalidateQueries({ queryKey: ['players'] });
    };

    es.addEventListener('auction_update', handleStreamUpdate);
    es.addEventListener('message', handleStreamUpdate);
    es.onmessage = handleStreamUpdate; 

    es.onerror = (e) => {
      console.warn("SSE stream suspended in BiddingConsole");
    };

    let bc = null;
    try {
      bc = new BroadcastChannel('mpl-sync');
      bc.onmessage = (msg) => {
        if (msg.data && msg.data.type === 'invalidate') {
          queryClient.invalidateQueries({ queryKey: ['teams'] });
          queryClient.invalidateQueries({ queryKey: ['players'] });
        }
      };
    } catch (e) {
      console.warn("BroadcastChannel not supported.");
    }

    return () => {
      try { es.close(); } catch(e){}
      try { bc && bc.close(); } catch(e){}
    };
  }, [queryClient]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(event.target)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Database Observer Sync (RESOLVED: Auto-wipe loop removed)
  useEffect(() => {
    if (activePlayers.length > 0) {
      const currentUpcoming = activePlayers.find(p => getStatus(p).toLowerCase() === 'upcoming');
      if (currentUpcoming) {
        const incomingIdStr = currentUpcoming.id.toString();
        
        if (selectedPlayerId !== incomingIdStr) {
          setSelectedPlayerId(incomingIdStr);
          setPlayerSearchText(currentUpcoming.playerName);
          setFinalSoldPrice(getPrice(currentUpcoming).toString());
          setSelectedBuyerTeam(currentUpcoming.buyerTeam && currentUpcoming.buyerTeam !== 'None' ? currentUpcoming.buyerTeam : '');
          setAuctionStatus('Sold');
        } else {
          const incomingPrice = getPrice(currentUpcoming).toString();
          const incomingTeam = currentUpcoming.buyerTeam && currentUpcoming.buyerTeam !== 'None' ? currentUpcoming.buyerTeam : '';
          
          if (document.activeElement?.className !== 'form-input-number' && finalSoldPrice !== incomingPrice) {
            setFinalSoldPrice(incomingPrice);
          }
          if (selectedBuyerTeam !== incomingTeam) {
            setSelectedBuyerTeam(incomingTeam);
          }
        }
      }
    }
  }, [activePlayers, selectedPlayerId]);

  const syncLiveBidToDbMutation = useMutation({
    mutationFn: async ({ playerId, amount, teamName }) => {
      const payload = {
        id: Number(playerId),
        status: 'Upcoming', 
        buyerTeam: teamName || 'None',
        soldPrice: Number(amount) || 0
      };
      return savePlayerUpdateToDb({ payload, token: moderatorToken });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['players'] });
      try {
        const bc = new BroadcastChannel('mpl-sync');
        bc.postMessage({ type: 'invalidate' });
        bc.close();
      } catch (e) {}
    }
  });

  const handlePlayerChangeAndSync = (playerId) => {
    recentlyProcessedIds.current.delete(Number(playerId));
    setSelectedPlayerId(playerId.toString());

    if (activePlayers.length > 0) {
      const match = activePlayers.find(p => p.id === Number(playerId));
      if (match) {
        setPlayerSearchText(match.playerName);
        const pStatus = getStatus(match).toLowerCase();

        if (pStatus === 'upcoming') {
          const basePriceVal = (match.basePrice || 2000).toString();
          setFinalSoldPrice(basePriceVal);
          setSelectedBuyerTeam('');
          setAuctionStatus('Sold'); 
          
          syncLiveBidToDbMutation.mutate({
            playerId: playerId.toString(),
            amount: basePriceVal,
            teamName: ''
          });
        } 
        else {
          setFinalSoldPrice(getPrice(match).toString() || (match.basePrice || 2000).toString());
          setSelectedBuyerTeam(match.buyerTeam && match.buyerTeam !== 'None' ? match.buyerTeam : '');
          
          if (pStatus === 'unprocessed') {
            setAuctionStatus('Sold'); 
          } else {
            setAuctionStatus(pStatus.charAt(0).toUpperCase() + pStatus.slice(1)); 
          }
        }
      }
    }
  };

  const handleAmountInputChange = (val) => {
    setFinalSoldPrice(val);

    if (selectedPlayerId) {
      const match = activePlayers.find(p => p.id === Number(selectedPlayerId));
      if (match) {
        const pStatus = getStatus(match).toLowerCase();
        if (pStatus === 'upcoming') {
          syncLiveBidToDbMutation.mutate({
            playerId: selectedPlayerId,
            amount: val,
            teamName: selectedBuyerTeam
          });
        }
      }
    }
  };

  const handleBuyerTeamSelectChange = (val) => {
    setSelectedBuyerTeam(val);

    if (selectedPlayerId) {
      const match = activePlayers.find(p => p.id === Number(selectedPlayerId));
      if (match) {
        const pStatus = getStatus(match).toLowerCase();
        if (pStatus === 'upcoming') {
          syncLiveBidToDbMutation.mutate({
            playerId: selectedPlayerId,
            amount: finalSoldPrice,
            teamName: val
          });
        }
      }
    }
  };

  const handleIncrementPrice = (incrementValue) => {
    const currentVal = Number(finalSoldPrice) || 0;
    const newVal = currentVal + incrementValue;
    handleAmountInputChange(newVal.toString());
  };

  const handleLogout = () => {
    sessionStorage.removeItem("moderator_auth_token");
    setModeratorToken("");
    setPasswordInput("");
  };

  const updateMutation = useMutation({
    mutationFn: savePlayerUpdateToDb,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teams'] });
      queryClient.invalidateQueries({ queryKey: ['players'] });
      
      setSelectedPlayerId('');
      setPlayerSearchText('');
      setFinalSoldPrice('');
      setSelectedBuyerTeam('');
      
      try {
        const bc = new BroadcastChannel('mpl-sync');
        bc.postMessage({ type: 'invalidate' });
        bc.close();
      } catch (e) {}
    },
    onError: (err) => {
      alert("Error saving: " + err.message);
    }
  });

  const nominateMutation = useMutation({
    mutationFn: nominateUpcomingInDb,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['players'] });
      try {
        const bc = new BroadcastChannel('mpl-sync');
        bc.postMessage({ type: 'invalidate' });
        bc.close();
      } catch (e) {}
    },
    onError: (err) => {
      alert("Error nominating: " + err.message);
    }
  });

const handleLoginSubmit = (e) => {
    e.preventDefault();
    // Change this to the token your backend expects (matching AdminAuction)
    if (passwordInput.trim() === "yourSecretPassword123") { 
      sessionStorage.setItem("moderator_auth_token", passwordInput.trim());
      setModeratorToken(passwordInput.trim());
      setLoginError("");
    } else {
      setLoginError("Incorrect Operator Code. Access Refused.");
    }
  };

  const formatMoney = (value) => {
    if (value >= 100000) return `${(value / 100000)} L`;
    if (value >= 1000) return `${(value / 1000)} K`;
    return `₹${value}`;
  };

  const handleSearchInputChange = (e) => {
    const value = e.target.value;
    setPlayerSearchText(value);
    setShowSuggestions(true);

    const trimmedValue = value.trim();
    if (trimmedValue === '') {
      setSelectedPlayerId(''); 
      return;
    }

    const isNumericSearch = /^\d+$/.test(trimmedValue);

    const matchedPlayer = activePlayers.find(p => {
      if (isNumericSearch) {
        return p.id === Number(trimmedValue);
      }
      return p.playerName?.toLowerCase() === trimmedValue.toLowerCase();
    });

    if (matchedPlayer) {
      handlePlayerChangeAndSync(matchedPlayer.id);
    } else {
      setSelectedPlayerId(''); 
    }
  };

  const handleSelectFromTable = (player) => {
    handlePlayerChangeAndSync(player.id);
    const formElement = document.querySelector('.live-player-controller-card');
    if (formElement) {
      formElement.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleNominateNext = () => {
    if (!selectedPlayerId) {
      alert("Please select a player to nominate first.");
      return;
    }
    nominateMutation.mutate({ playerId: Number(selectedPlayerId), token: moderatorToken });
  };

  const handleSaveUpdate = (e) => {
    e.preventDefault();

    if (!selectedPlayerId) {
      alert("Please select a valid player first.");
      return;
    }

    const targetPlayer = activePlayers.find(p => p.id === Number(selectedPlayerId));
    if (!targetPlayer) {
      alert("Player not found.");
      return;
    }
    
    const payload = {
      id: targetPlayer.id,
      status: auctionStatus,
      buyerTeam: auctionStatus === 'Sold' ? selectedBuyerTeam : 'None',
      soldPrice: auctionStatus === 'Sold' ? Number(finalSoldPrice) : 0
    };

    updateMutation.mutate({ payload, token: moderatorToken });
  };

  const filteredTablePlayers = activePlayers.filter(p => {
    const lowerSearch = tableSearchQuery.toLowerCase();
    return (
      p.id?.toString().includes(tableSearchQuery.trim()) ||
      p.playerName?.toLowerCase().includes(lowerSearch) ||
      p.role?.toLowerCase().includes(lowerSearch) ||
      getStatus(p).toLowerCase().includes(lowerSearch)
    );
  });

  const suggestionsFiltered = activePlayers.filter(p => {
    const lowerSearch = playerSearchText.toLowerCase();
    const matchesName = p.playerName?.toLowerCase().includes(lowerSearch);
    const matchesId = p.id?.toString().includes(playerSearchText.trim());
    return matchesName || matchesId;
  });

  if (!moderatorToken) {
    return (
      <div className="admin-login-fullscreen">
        <div className="login-card">
          <div className="lock-icon-container"><FaLock /></div>
          <h2>Bidding Moderator Console</h2>
          <p>Please enter the Operator Code to access the live bidding database.</p>
          <form onSubmit={handleLoginSubmit}>
            <input 
              type="password" 
              placeholder="Operator Password..."
              value={passwordInput}
              onChange={(e) => setPasswordInput(e.target.value)}
              required
            />
            {loginError && <span className="login-error-msg">{loginError}</span>}
            <button type="submit" className="login-submit-btn">Authorize Console</button>
          </form>
        </div>
      </div>
    );
  }

  if (isPlayersLoading || isTeamsLoading) {
    return (
      <div className="admin-auction-container fallback-state">
        <FaSpinner className="fallback-spinner" />
        <h2>Syncing Bidding Database...</h2>
        <p>Establishing secure connection stream...</p>
      </div>
    );
  }

  if (isPlayersError || isTeamsError) {
    return (
      <div className="admin-auction-container fallback-state error-state">
        <FaExclamationTriangle className="fallback-error-icon" />
        <h2>Database Connection Refused</h2>
        <p>Retrying connection automatically...</p>
      </div>
    );
  }

  return (
    <div className="admin-auction-container">
      
      <div className="admin-header" style={{ justifyContent: 'space-between' }}>
        <div className="admin-branding">
          <h1>MPL Bidding Console</h1>
          <p>Direct live entry console for registering player bids, status changes, and roster limits</p>
        </div>

        <div>
          <button className="master-menu-trigger-btn logout-btn" onClick={handleLogout}>
            🔒 Lock Console
          </button>
        </div>
      </div>

      <div className="admin-stats-grid">
        <div className="stat-box-admin">
          <FaTrophy className="stat-admin-icon gold-glow" />
          <div>
            <span className="stat-admin-label">Draft Pool</span>
            <h3>{totalPlayersCount} Players</h3>
          </div>
        </div>
        <div className="stat-box-admin">
          <FaCoins className="stat-admin-icon cyan-glow" />
          <div>
            <span className="stat-admin-label">Sold</span>
            <h3>{soldCount} Sold</h3>
          </div>
        </div>
        <div className="stat-box-admin">
          <RiShieldUserLine className="stat-admin-icon orange-glow" />
          <div>
            <span className="stat-admin-label">Passed</span>
            <h3>{unsoldCount} Unsold</h3>
          </div>
        </div>
      </div>

      <div className="admin-console-grid">
        
        <div className="admin-column-main">
          <div className="live-player-controller-card">
            <div className="card-header-badge">
              <FaCrown color="#FFD54F" />
              <h3>Live Bid Register</h3>
            </div>

            <form onSubmit={handleSaveUpdate} className="admin-manual-update-form">
              <div className="form-row" ref={searchContainerRef} style={{ position: 'relative' }}>
                <label>Active Player Search</label>
                <div style={{ position: 'relative' }}>
                  <input 
                    type="text" 
                    placeholder="Type name or ID to search..." 
                    value={playerSearchText}
                    onChange={handleSearchInputChange}
                    onFocus={() => setShowSuggestions(true)}
                    required
                    className="form-search-input"
                  />
                  <FaSearch className="form-search-icon" />

                  {playerSearchText && (
                    <button 
                      type="button" 
                      onClick={() => {
                        setPlayerSearchText('');
                        setSelectedPlayerId('');
                        setShowSuggestions(false);
                      }}
                      style={{
                        position: 'absolute',
                        right: '35px',
                        top: '50%',
                        transform: 'translateY(-50%)',
                        background: 'none',
                        border: 'none',
                        color: '#94a3b8',
                        cursor: 'pointer',
                        zIndex: 10
                      }}
                    >
                      <FaTimes />
                    </button>
                  )}
                </div>

                {showSuggestions && playerSearchText.trim() && (
                  <div className="search-suggestions-dropdown" style={{
                    position: 'absolute',
                    top: '100%',
                    left: 0,
                    right: 0,
                    backgroundColor: '#1e293b',
                    border: '1px solid #334155',
                    borderRadius: '6px',
                    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.3)',
                    maxHeight: '220px',
                    overflowY: 'auto',
                    zIndex: 999,
                    marginTop: '4px'
                  }}>
                    {suggestionsFiltered.length > 0 ? (
                      suggestionsFiltered.map(p => (
                        <div 
                          key={p.id} 
                          onClick={() => {
                            handlePlayerChangeAndSync(p.id);
                            setShowSuggestions(false);
                          }}
                          style={{
                            padding: '10px 12px',
                            cursor: 'pointer',
                            borderBottom: '1px solid #1e293b',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            backgroundColor: selectedPlayerId === p.id.toString() ? '#0f172a' : 'transparent',
                            color: '#f8fafc'
                          }}
                          onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#334155'}
                          onMouseLeave={(e) => e.currentTarget.style.backgroundColor = selectedPlayerId === p.id.toString() ? '#0f172a' : 'transparent'}
                        >
                          <div>
                            <strong style={{ display: 'block', fontSize: '0.9rem' }}>
                              [{p.id}] {p.playerName}
                            </strong>
                            <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>{p.role} | {p.nationality || 'India'}</span>
                          </div>
                          <span className={`db-status-badge badge-${getStatus(p).toLowerCase()}`} style={{ fontSize: '0.7rem', padding: '2px 6px' }}>
                            {getStatus(p)}
                          </span>
                        </div>
                      ))
                    ) : (
                      <div style={{ padding: '12px', color: '#94a3b8', fontSize: '0.85rem', textAlign: 'center' }}>
                        No matches found.
                      </div>
                    )}
                  </div>
                )}

                {selectedPlayerId ? (
                  <span className="match-found-alert" style={{ marginTop: '6px', display: 'block' }}>
                    ✓ Selected: {playerSearchText} (ID: {selectedPlayerId}) {getStatus(activePlayers.find(p => p.id === Number(selectedPlayerId))) === 'Upcoming' && " [Nominated Next]"}
                  </span>
                ) : playerSearchText ? (
                  <span className="match-error-alert" style={{ marginTop: '6px', display: 'block' }}>
                    ⚠ Please click a valid player selection from suggestions.
                  </span>
                ) : null}
              </div>

              <div className="form-row">
                <label>Draft Action Status</label>
                <select 
                  value={auctionStatus} 
                  onChange={(e) => setAuctionStatus(e.target.value)}
                  className="form-select-control"
                >
                  <option value="Sold">SOLD</option>
                  <option value="Retained">RETAINED</option>
                  <option value="Unsold">UNSOLD</option>
                  <option value="Unprocessed">UNPROCESSED</option>
                </select>
              </div>

              {(auctionStatus === 'Sold' || auctionStatus === 'Retained') && (
                <>
                  <div className="form-row">
                    <label>Bidding Franchise</label>
                    <div className="quick-bid-teams-compact-wrapper">
                      {activeTeams.map((team) => {
                        const isSelected = selectedBuyerTeam === team.name;
                        return (
                          <button
                            key={team.id || team.name}
                            type="button"
                            className={`compact-team-btn ${isSelected ? 'active-bidder' : ''}`}
                            onClick={() => handleBuyerTeamSelectChange(team.name)}
                            title={team.name}
                          >
                            <img 
                              src={TEAMS_CONFIG[team.name]?.logo || team.logoUrl || team.logo} 
                              alt="" 
                              className="compact-team-logo" 
                            />
                            <span className="compact-team-name">
                              {team.name}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="form-row">
                    <label>Bidding Price (INR)</label>
                    <input 
                      type="number" 
                      placeholder="e.g. 15000" 
                      value={finalSoldPrice} 
                      onChange={(e) => handleAmountInputChange(e.target.value)} 
                      required
                      className="form-input-number"
                    />
                    
                    <div className="price-increment-buttons-wrapper">
                      <button 
                        type="button" 
                        className="increment-btn" 
                        onClick={() => handleIncrementPrice(500)}
                      >
                        +500
                      </button>
                      <button 
                        type="button" 
                        className="increment-btn" 
                        onClick={() => handleIncrementPrice(1000)}
                      >
                        +1000
                      </button>
                      <button 
                        type="button" 
                        className="increment-btn" 
                        onClick={() => handleIncrementPrice(2000)}
                      >
                        +2000
                      </button>
                    </div>
                  </div>
                </>
              )}

              <div className="form-action-row">
                <button 
                  type="submit" 
                  className="save-update-btn"
                  disabled={!selectedPlayerId || updateMutation.isPending}
                >
                  {updateMutation.isPending ? "Syncing..." : "Save & Broadcast Status"}
                </button>

                <button 
                  type="button" 
                  onClick={handleNominateNext}
                  className="nominate-next-btn"
                  disabled={!selectedPlayerId || nominateMutation.isPending}
                >
                  {nominateMutation.isPending ? "Syncing..." : "Nominate Selected"}
                </button>
              </div>
            </form>
          </div>
        </div>

      </div>

      <div className="admin-team-budgets-section">
        <div className="section-title-bar">
          <h2>All Registered Players</h2>
          
          <div className="search-players-status">
            <input 
              type="text" 
              placeholder="Filter table by name, ID, status..." 
              value={tableSearchQuery}
              onChange={(e) => setTableSearchQuery(e.target.value)}
              className="search-players-input"
            />
            <FaSearch className="search-players-icon" />
          </div>
        </div>

        <div className="unsold-accordion-card registered-database-card">
          <div className="table-responsive-wrapper">
            <table className="registered-players-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Player Name</th>
                  <th>Base Price</th>
                  <th>Auction Status</th>
                  <th>Buyer / Price</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredTablePlayers.map((player) => {
                  const pStatus = getStatus(player);
                  return (
                    <tr key={player.id} className={`db-row status-${pStatus.toLowerCase()}`}>
                      <td style={{ fontWeight: 'bold', color: '#64748b' }}>#{player.id}</td>
                      <td>
                        <strong className="table-pname">
                          {player.playerName}
                          {isForeignPlayer(player.nationality) && (
                            <span style={{ marginLeft: '6px', fontSize: '10px', background: 'rgba(239, 83, 80, 0.15)', border: '1px solid #EF5350', color: '#EF5350', padding: '2px 6px', borderRadius: '4px' }}>
                              FOREIGN
                            </span>
                          )}
                        </strong>
                        <span className="db-nationality-span">{player.role || 'Player'} | {player.nationality || 'India'}</span>
                      </td>
                      <td>{formatMoney(player.basePrice || 2000)}</td>
                      <td>
                        <span className={`db-status-badge badge-${pStatus.toLowerCase()}`}>
                          {pStatus}
                        </span>
                      </td>
                      <td>
                        {(pStatus.toLowerCase() === 'sold' || pStatus.toLowerCase() === 'retained') ? (
                          <div className="db-sold-info">
                            <span className="db-buyer-abbr">{player.buyerTeam}</span>
                            <strong className="db-sold-price">{formatMoney(getPrice(player))}</strong>
                          </div>
                        ) : (
                          <span className="base-price-label">N/A</span>
                        )}
                      </td>
                      <td>
                        <div className="table-action-buttons">
                          <button 
                            type="button"
                            onClick={() => handleSelectFromTable(player)}
                            className={`table-action-btn select-btn ${selectedPlayerId === player.id.toString() ? 'active' : ''}`}
                          >
                            {selectedPlayerId === player.id.toString() ? 'Selected' : 'Select'}
                          </button>

                          {(pStatus === 'Unprocessed' || pStatus === 'Unsold') && (
                            <button 
                              type="button"
                              onClick={() => nominateMutation.mutate({ playerId: player.id, token: moderatorToken })}
                              className="table-action-btn nominate-btn"
                            >
                              Set Next
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BiddingConsole;