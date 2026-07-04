import React, { useState, useEffect, useRef } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { 
  FaTrophy, 
  FaCoins, 
  FaCrown, 
  FaTv, 
  FaUsers, 
  FaHourglassHalf, 
  FaStar, 
  FaPlayCircle,
  FaSpinner 
} from 'react-icons/fa';
import { RiShieldUserLine } from 'react-icons/ri';

// Dynamic MPL Logo asset import
import Live_Logo from '../../assets/live_Logo.png';
import MPL_Logo from '../../assets/mpl_logo.jpeg';

// --- STYLED HIGH-CONTRAST INLINE ROLE SVG SYMBOLS (DEFINED FIRST FOR COMPILER SAFETY) ---
const CricketBatIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" style={{ width: '1.3em', height: '1.3em', display: 'inline-block', color: '#00e5ff' }}>
    <path d="M18 2l4 4-13 13-4-4z" fill="rgba(0, 229, 255, 0.25)" />
    <path d="M14 6l4 4" />
    <path d="M2 22l5-5" strokeWidth="3" />
  </svg>
);

const CricketBallIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" style={{ width: '1.3em', height: '1.3em', display: 'inline-block', color: '#ff3b30' }}>
    <circle cx="12" cy="12" r="9" fill="rgba(255, 59, 48, 0.25)" />
    <path d="M12,3 C15,7 15,17 12,21" stroke="#ffffff" strokeWidth="1.5" />
    <path d="M12,3 C9,7 9,17 12,21" stroke="#ffffff" strokeWidth="1.5" />
  </svg>
);

const KeepingGlovesIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" style={{ width: '1.3em', height: '1.3em', display: 'inline-block', color: '#22c55e' }}>
    <path d="M6 10c0-3 2-5 5-5s5 2 5 5v5c0 2-2 4-5 4s-5-2-5-4v-5z" fill="rgba(34, 197, 94, 0.25)" />
    <path d="M2 13a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v2a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4v-2z" />
    <path d="M18 10c0-1.5 1-2.5 2-2.5s2 1 2 2.5v4c0 1.5-1 2.5-2 2.5s-2-1-2-2.5v-4z" />
  </svg>
);

const AllRounderIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" style={{ width: '1.35em', height: '1.3em', display: 'inline-block', color: '#fcd34d' }}>
    <path d="M18 2l4 4-12 12-4-4z" fill="rgba(242, 193, 46, 0.2)" />
    <path d="M14 6l4 4" />
    <path d="M2 22l4-4" strokeWidth="3" />
    <circle cx="8" cy="8" r="4.5" fill="rgba(253, 224, 71, 0.35)" stroke="#fcd34d" strokeWidth="1.8" />
    <path d="M8,3.5 A4.5,4.5 0 0,0 8,12.5" stroke="#ffffff" strokeWidth="1" strokeDasharray="1.5,1" />
  </svg>
);

const getRoleIcon = (role) => {
  if (!role) return <CricketBatIcon />;
  const r = role.toLowerCase();
  if (r.includes('wicket') || r.includes('keeper') || r === 'wk') return <KeepingGlovesIcon />;
  if (r.includes('all') || r.includes('rounder') || r === 'ar') return <AllRounderIcon />; 
  if (r.includes('bowl') || r.includes('bowler')) return <CricketBallIcon />;
  return <CricketBatIcon />;
};

// ================== USER CONFIGURABLE PARAMETERS ==================
const LOCAL_PHOTO_PATH = "src/assets/players/"; // Local path for player photos
const DEFAULT_AVATAR = "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=256&h=256&q=80";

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

// Franchise Owner Portraits for the showcase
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
  'VIPERS': { logo: VP_Logo, color: '#00e5ff', owner: 'MR. NIRMAL RAJ', ownerPhoto: nirmal },
  'BEST FRIENDS': { logo: BG_Logo, color: '#F9CD05', owner: 'MR. SIVARAJ', ownerPhoto: sivaraj },
  'PEPSI': { logo: PB_Logo, color: '#ff007f', owner: 'MR. DINESH', ownerPhoto: DINESH },
  'LCC STARS': { logo: LCC_Logo, color: '#0b8001', owner: 'MR. MUTHUSAMY AND MR. SEAKAR', ownerPhoto: MUTHUSAMY },
  'TOP STAR': { logo: TSM_Logo, color: '#ff9800', owner: 'MR. KAMALANATHAN', ownerPhoto: KAMALANATHAN },
  'RAINBOW BOYS': { logo: Rain_Logo, color: '#eab308', owner: 'MR. SAKTHIVEL', ownerPhoto: SAKTHIVEL },
  'YOUNG 11': { logo: Y11s_Logo, color: '#10b981', owner: 'MR. SURYA', ownerPhoto: suriya },
  'SBCC': { logo: SBCC_Logo, color: '#8b5cf6', owner: 'MR. PRAVEEN', ownerPhoto: PRAVEEN },
  'NEASAVALI CC': { logo: VM_Logo, color: '#f43f5e', owner: 'MR. ARIVU', ownerPhoto: ARIVU },
  'KALAIPOONGA': { logo: Kalai_Logo, color: '#3b82f6', owner: 'MR. KARTHIK', ownerPhoto: KARTHIK },
  'SPARK BOYS': { logo: SB_Logo, color: '#ec4899', owner: 'MR. SAMBU DL TEX', ownerPhoto: SAMBU },
  'ROYAL KINGS': { logo: FB_Logo, color: '#f91616', owner: 'MR. TAMILSELVAN', ownerPhoto: TAMILSELVAN },
  'FUTURE CHAMPION': { logo: FB_Logo, color: '#0a2bbe', owner: 'MR. NETHAJI', ownerPhoto: NETHAJI },
  'FIRE BOYS': { logo: FB_Logo, color: '#f0763d', owner: 'MR. KUMAR', ownerPhoto: KUMAR },
};

const API_BASE_URL = window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1"
  ? "http://localhost:8080"
  : `http://${window.location.hostname}:8080`;

const INITIAL_PURSE = 100000;

// Universal native fetch helper with dynamic stringifier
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
    headers,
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

const fetchTeamsFromDb = async () => apiFetch(`${API_BASE_URL}/team/all`);
const fetchPlayersFromDb = async () => apiFetch(`${API_BASE_URL}/player/all`);

const getStatus = (player) => player.status || player.auctionStatus || 'Unprocessed';
const getPrice = (player) => player.soldPrice !== undefined ? player.soldPrice : (player.auctionPrice !== undefined ? player.auctionPrice : 0);

// Web Audio API synthesizer for heavy gavel/stamp thud impact
const playSynthesizerGavelStrike = () => {
  try {
    const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    
    // 1. Low Thud (Cabinet vibration)
    const thudOsc = audioCtx.createOscillator();
    const thudGain = audioCtx.createGain();
    thudOsc.connect(thudGain);
    thudGain.connect(audioCtx.destination);
    
    thudOsc.frequency.setValueAtTime(120, audioCtx.currentTime);
    thudOsc.frequency.exponentialRampToValueAtTime(30, audioCtx.currentTime + 0.35);
    
    thudGain.gain.setValueAtTime(0.55, audioCtx.currentTime);
    thudGain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.4);
    
    // 2. High snap (Rubber stamp contact crack)
    const snapOsc = audioCtx.createOscillator();
    const snapGain = audioCtx.createGain();
    snapOsc.type = 'triangle';
    snapOsc.connect(snapGain);
    snapGain.connect(audioCtx.destination);
    
    snapOsc.frequency.setValueAtTime(450, audioCtx.currentTime);
    snapOsc.frequency.exponentialRampToValueAtTime(150, audioCtx.currentTime + 0.15);
    
    snapGain.gain.setValueAtTime(0.3, audioCtx.currentTime);
    snapGain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.18);
    
    thudOsc.start(audioCtx.currentTime);
    thudOsc.stop(audioCtx.currentTime + 0.4);
    
    snapOsc.start(audioCtx.currentTime);
    snapOsc.stop(audioCtx.currentTime + 0.18);
  } catch (e) {
    console.warn("Audio Context blocked or unsupported.", e);
  }
};

const ProjectorPortal = () => {
  const queryClient = useQueryClient();

  const [activeMode, setActiveMode] = useState(1);
  const [manualOverride, setManualOverride] = useState(false);

  const [mode1SubView, setMode1SubView] = useState('ACTIVE_FLOW'); 
  const [mode2ToggleHalf, setMode2ToggleHalf] = useState(1); 
  const [mode3ActiveTeamIdx, setMode3ActiveTeamIdx] = useState(0);

  const [celebrationActive, setCelebrationActive] = useState(false);
  const [celebrationPlayer, setCelebrationPlayer] = useState(null); 
  const celebrationTimerRef = useRef(null);
  const prevSoldIdsRef = useRef(null); 
  const isFirstLoadRef = useRef(true); 

  const { data: dbTeams, isLoading: isTeamsLoading } = useQuery({
    queryKey: ['teams'],
    queryFn: fetchTeamsFromDb,
    refetchInterval: 1000,
    staleTime: 500,
  });

  const { data: dbPlayers, isLoading: isPlayersLoading } = useQuery({
    queryKey: ['players'],
    queryFn: fetchPlayersFromDb,
    refetchInterval: 1000,
    staleTime: 500,
  });

  const activeTeams = dbTeams || [];
  const activePlayers = dbPlayers || [];

  // Zero-delay SSE & tab synchronizer listener (optimized for remote Wi-Fi clients)
  useEffect(() => {
    const es = new EventSource(`${API_BASE_URL}/player/stream`);
    const handleStreamEvent = () => {
      queryClient.invalidateQueries({ queryKey: ['teams'] });
      queryClient.invalidateQueries({ queryKey: ['players'] });
    };

    es.addEventListener('auction_update', handleStreamEvent);
    es.addEventListener('message', handleStreamEvent);
    es.onmessage = handleStreamEvent; 
    
    es.onerror = (e) => {
      console.warn("SSE stream suspended in ProjectorPortal, reconnecting...");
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
      console.warn("BroadcastChannel failed initialization");
    }

    return () => {
      try { es.close(); } catch(e){}
      try { bc && bc.close(); } catch(e){}
    };
  }, [queryClient]);

  // Keyboard Shortcuts for Mode selection AND Arrow Key Navigation for Mode 3
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === '1') {
        setActiveMode(1);
        setManualOverride(true);
      } else if (e.key === '2') {
        setActiveMode(2);
        setManualOverride(true);
      } else if (e.key === '3') {
        setActiveMode(3);
        setManualOverride(true);
      } else if (e.key === '0') {
        setManualOverride(false); 
      } else if (activeMode === 3 && activeTeams.length > 0) {
        if (e.key === 'ArrowRight') {
          setMode3ActiveTeamIdx((prev) => (prev + 1) % activeTeams.length);
        } else if (e.key === 'ArrowLeft') {
          setMode3ActiveTeamIdx((prev) => (prev - 1 + activeTeams.length) % activeTeams.length);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeMode, activeTeams.length]);

  // Option C: Autonomous State Detection Engine (RESOLVED: transition set based detection)
  useEffect(() => {
    if (isPlayersLoading || activePlayers.length === 0) return;

    const currentlySold = activePlayers.filter(
      p => getStatus(p).toLowerCase() === 'sold' || getStatus(p).toLowerCase() === 'retained'
    );
    const currentSoldIds = new Set(currentlySold.map(p => p.id));

    // Strictly initialize the sold history on the first real database fetch load
    if (isFirstLoadRef.current) {
      prevSoldIdsRef.current = currentSoldIds;
      isFirstLoadRef.current = false;
      if (!celebrationActive && !manualOverride) {
        setActiveMode(3); 
      }
      return;
    }

    // Safety guard to prevent early loops
    if (prevSoldIdsRef.current === null) {
      prevSoldIdsRef.current = currentSoldIds;
      return;
    }

    // Determine newly updated player ID
    let newlySoldPlayer = null;
    for (const player of currentlySold) {
      if (!prevSoldIdsRef.current.has(player.id)) {
        newlySoldPlayer = player;
        break;
      }
    }

    prevSoldIdsRef.current = currentSoldIds;

    // A. Priority 1: If a new player is sold, trigger the celebration instantly on all devices!
    if (newlySoldPlayer) {
      setCelebrationPlayer(newlySoldPlayer);
      setCelebrationActive(true);
      setMode1SubView('ACTIVE_FLOW');

      // Trigger Web Audio API thud synchronized with the visual punch
      setTimeout(() => {
        playSynthesizerGavelStrike();
      }, 350);

      if (celebrationTimerRef.current) clearTimeout(celebrationTimerRef.current);
      celebrationTimerRef.current = setTimeout(() => {
        setCelebrationActive(false);
        setCelebrationPlayer(null);
        setMode1SubView('STANDINGS_SPLIT');
      }, 7000);
      
      return; // Exit effect early during active celebration
    }

    // B. Priority 2: Standard view routing (Respects manual keyboard overrides)
    if (manualOverride) return;

    const upcomingPlayer = activePlayers.find(p => getStatus(p).toLowerCase() === 'upcoming');

    if (upcomingPlayer) {
      if (activeMode !== 1 && activeMode !== 2) {
        setActiveMode(1);
      }
      if (mode1SubView !== 'ACTIVE_FLOW') {
        setMode1SubView('ACTIVE_FLOW');
      }
    } else if (!celebrationActive) {
      setActiveMode(3);
    }
  }, [activePlayers, isPlayersLoading, manualOverride, celebrationActive, mode1SubView]);

  useEffect(() => {
    if (activeMode !== 2) return;
    const interval = setInterval(() => {
      setMode2ToggleHalf(prev => (prev === 1 ? 2 : 1));
    }, 10000);
    return () => clearInterval(interval);
  }, [activeMode]);

  // Mode 3: Cycle active poster team index every 10 seconds (unless manually navigated)
  useEffect(() => {
    if (activeMode !== 3 || activeTeams.length === 0) return;
    const interval = setInterval(() => {
      setMode3ActiveTeamIdx(prev => (prev + 1) % activeTeams.length);
    }, 10000);
    return () => clearInterval(interval);
  }, [activeMode, activeTeams]);

  const formatPlayerName = (name) => {
    if (!name) return { first: "PLAYER", last: "" };
    const parts = name.trim().split(" ");
    return {
      first: parts[0] || "",
      last: parts.slice(1).join(" ") || ""
    };
  };

  const getRoleAbbr = (role) => {
    if (!role) return "AR";
    const lower = role.toLowerCase();
    if (lower.includes('wicket')) return 'WK';
    if (lower.includes('all')) return 'AR';
    if (lower.includes('bowl') || lower.includes('ball')) return 'BOWL';
    return 'BAT';
  };

  const getPlayerPhotoSrc = (player) => {
    if (!player || !player.photo) return DEFAULT_AVATAR;
    return `${LOCAL_PHOTO_PATH}${player.photo}`;
  };

  const getTeamColor = (teamName, dbColor) => {
    return TEAMS_CONFIG[teamName]?.color || dbColor || '#00ff66';
  };

  const formatMoney = (val) => {
    if (val >= 100000) return `${(val / 100000)} L`;
    if (val >= 1000) return `${(val / 1000)} K`;
    return `₹${val}`;
  };

  if (isPlayersLoading || isTeamsLoading) {
    return (
      <div className="projector-sync-fallback">
        <FaSpinner className="p-spinner" />
        <h2>SYNCING BROADCAST NODES...</h2>
        <p>Syncing standing balances and telemetry data feeds...</p>
      </div>
    );
  }

  const activeUpcoming = activePlayers.find(p => getStatus(p).toLowerCase() === 'upcoming');
  const currentBidPrice = activeUpcoming ? getPrice(activeUpcoming) : 0;
  const isBiddingActive = activeUpcoming && currentBidPrice > activeUpcoming.basePrice;

  const halfLength = Math.ceil(activeTeams.length / 2);
  const firstHalfTeams = activeTeams.slice(0, halfLength);
  const secondHalfTeams = activeTeams.slice(halfLength);

  return (
    <div className="projector-fullscreen-root">
      
      <style>{`
        :root {
          --col-mpl-deep-green: #040f06;
          --col-mpl-medium-green: #0b2611;
          --col-mpl-accent-green: #297a1d;
          --col-mpl-gold: #f2c12e;
          --col-mpl-gold-glow: #fddb43;
          --col-mpl-red: #d01b22;
          --col-mpl-cream: #fcfaf2;
          --col-mpl-card-surface: #061108;
        }
        .projector-fullscreen-root {
          position: fixed; top: 0; left: 0; width: 100vw; height: 100vh;
          background: var(--col-mpl-deep-green); color: var(--col-mpl-cream);
          overflow: hidden; font-family: system-ui, -apple-system, sans-serif; z-index: 99999;
        }
        .projector-sync-fallback {
          display: flex; flex-direction: column; align-items: center; justify-content: center;
          height: 100%; background: var(--col-mpl-deep-green);
        }
        .p-spinner {
          font-size: 4rem; color: var(--col-mpl-gold); animation: spin 1.5s linear infinite; margin-bottom: 20px;
        }
        @keyframes spin { 100% { transform: rotate(360deg); } }
        
        /* High-Impact Top Status Bar (MURUNGAPATTI PREMIER LEAGUE) */
        .projector-status-indicator-bar {
          position: absolute; top: 15px; left: 20px; display: flex; gap: 12px; align-items: center;
          background: rgba(4, 15, 6, 0.95); padding: 8px 18px; border-radius: 30px;
          border: 1px solid rgba(242, 193, 46, 0.25); z-index: 100; font-size: 0.8rem; font-weight: bold; letter-spacing: 1px;
        }
        .indicator-bar-logo {
          width: 24px; height: 24px; object-fit: contain; margin-right: 5px;
        }
        .live-dot {
          width: 8px; height: 8px; background: var(--col-mpl-red); border-radius: 50%; animation: blink 1s infinite alternate;
        }
        @keyframes blink { 100% { opacity: 0.3; } }
        
        /* Floating MPL logo on corner of the projector screen */
        .projector-screen-corner-watermark {
          position: absolute; top: 15px; right: 25px; z-index: 10000;
          display: flex; align-items: center; justify-content: center;
          filter: drop-shadow(0 0 10px rgba(242, 193, 46, 0.3));
        }
        .corner-watermark-logo {
          width: 90px; height: 90px; object-fit: contain; animation: floatLogo 4s ease-in-out infinite alternate;
        }
        @keyframes floatLogo {
          0% { transform: translateY(0px) scale(1); }
          100% { transform: translateY(-5px) scale(1.02); }
        }

        .p-flow-container {
          width: 100%; height: 100%; display: flex; align-items: center; justify-content: center;
          background: radial-gradient(circle at center, var(--col-mpl-medium-green) 0%, var(--col-mpl-deep-green) 100%);
        }
        
        /* RESOLVED: Restored vertical height, display flex and alignments. No more max height clipping */
        .p-card-card {
          position: relative; 
          width: 680px; 
          background: var(--col-mpl-card-surface); 
          border-radius: 20px;
          border: 2px solid var(--col-mpl-gold); 
          padding: 40px;
          box-shadow: 0 30px 60px rgba(0,0,0,0.85), 0 0 40px rgba(242, 193, 46, 0.15);
          display: flex; 
          flex-direction: column; 
          align-items: center; 
          text-align: center;
        }
        .p-card-photo-ring {
          position: relative; 
          width: 420px; 
          height: 420px; 
          display: flex; 
          align-items: center; 
          justify-content: center;
          border: 4px solid var(--col-mpl-gold); 
          padding: 6px; 
          margin-bottom: 25px;
          box-shadow: 0 0 30px rgba(242, 193, 46, 0.25);
        }
        .p-card-photo {
          width: 95%; height: 95%; 
          border-radius: 12px;
          object-fit: cover; background: #020703;
        }
        .p-card-pname {
          font-size: 2.5rem; font-weight: 900; margin: 0 0 10px 0; letter-spacing: -1px; text-transform: uppercase; color: var(--col-mpl-cream);
        }
        
        /* Luxury IPL-Style Circular Role Emblem attached to bottom center of photo */
        .broadcaster-role-emblem {
          position: absolute;
          bottom: -25px; 
          left: 50%;
          transform: translateX(-50%);
          background: #090f0a;
          border: 3.5px solid var(--col-mpl-gold);
          border-radius: 50%;
          width: 58px;
          height: 58px;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 8px 20px rgba(0,0,0,0.6), 0 0 15px rgba(242, 193, 46, 0.25);
          z-index: 10;
          box-sizing: border-box;
          color: #ffffff;
        }
        .broadcaster-role-emblem.role-bat { border-color: #00e5ff; box-shadow: 0 0 15px rgba(0, 229, 255, 0.35); }
        .broadcaster-role-emblem.role-bowl { border-color: #ff3b30; box-shadow: 0 0 15px rgba(255, 59, 48, 0.35); }
        .broadcaster-role-emblem.role-ar { border-color: #fcd34d; box-shadow: 0 0 15px rgba(252, 211, 77, 0.35); }
        .broadcaster-role-emblem.role-wk { border-color: #22c55e; box-shadow: 0 0 15px rgba(34, 197, 94, 0.35); }

        .broadcaster-role-emblem.plinth-celebration {
          width: 65px;
          height: 65px;
          bottom: -32px;
        }

        .p-price-panel {
          margin-top: 30px; width: 100%; background: linear-gradient(90deg, rgba(255,255,255,0.02) 0%, transparent 100%);
          border-left: 5px solid var(--col-mpl-gold); padding: 15px 25px; display: flex; justify-content: space-between; align-items: center; box-sizing: border-box;
        }
        .p-price-lbl { font-size: 0.9rem; color: #8da294; font-weight: 800; letter-spacing: 1px; }
        .p-price-val { font-size: 2rem; font-weight: 900; color: var(--col-mpl-cream); }
        .p-price-val.active-bid { color: var(--col-mpl-red); text-shadow: 0 0 15px rgba(208, 27, 34, 0.6); }
        
        /* Premium Big Screen Celebration Takeover Overlay */
        .celebration-takeover {
          position: absolute; top: 0; left: 0; width: 100%; height: 100%; z-index: 10000;
          display: flex; flex-direction: column; align-items: center; justify-content: center;
          background: radial-gradient(circle, var(--col-mpl-medium-green) 0%, #000000 100%) !important;
          box-sizing: border-box; padding: 40px;
        }
        .takeover-fixed-header {
          position: absolute; top: 30px; display: flex; flex-direction: column; align-items: center; gap: 8px; z-index: 10100;
        }
        .takeover-mpl-logo {
          width: 80px; height: 80px; object-fit: contain; filter: drop-shadow(0 0 15px var(--col-mpl-gold));
        }
        .takeover-header-title {
          font-size: 2.2rem; font-weight: 900; letter-spacing: 4px; text-transform: uppercase;
          color: var(--col-mpl-gold); text-shadow: 0 0 20px rgba(242, 193, 46, 0.4);
        }
        .takeover-card-container {
          position: relative; margin-top: 100px; display: flex; align-items: center; gap: 60px;
          background: rgba(4, 15, 6, 0.85); border: 2px solid rgba(242, 193, 46, 0.2);
          padding: 50px; border-radius: 24px; box-shadow: 0 40px 80px rgba(0,0,0,0.85);
          backdrop-filter: blur(20px); width: 1000px; justify-content: center;
        }
        .takeover-player-frame {
          position: relative; width: 380px; height: 380px; border-radius: 16px; border: 4px solid var(--col-mpl-gold);
          overflow: visible; box-shadow: 0 0 35px rgba(242, 193, 46, 0.2); background: #020703;
        }
        .takeover-player-photo {
          width: 100%; height: 100%; object-fit: cover; border-radius: 12px;
        }
        .takeover-details-pane {
          display: flex; flex-direction: column; justify-content: center; text-align: left; max-width: 500px;
        }
        .takeover-player-name {
          font-size: 3.8rem; font-weight: 900; text-transform: uppercase; margin: 0 0 10px 0;
          color: var(--col-mpl-cream); letter-spacing: -1.5px; line-height: 1;
        }
        .takeover-team-name {
          font-size: 2.6rem; font-weight: 800; text-transform: uppercase; margin: 0 0 25px 0;
          letter-spacing: -0.5px; filter: drop-shadow(0 0 15px rgba(255,255,255,0.1));
        }
        .takeover-price-box {
          border-left: 6px solid var(--col-mpl-gold); padding: 15px 30px; background: rgba(255,255,255,0.02);
        }
        .takeover-price-lbl {
          font-size: 1.1rem; color: #8da294; font-weight: 800; letter-spacing: 1px; text-transform: uppercase;
        }
        .takeover-price-val {
          font-size: 4.8rem; font-weight: 900; color: #ffffff; text-shadow: 0 0 30px var(--col-mpl-gold-glow); line-height: 1;
        }
        
        /* Certified Gold Franchise Seal */
        .certified-franchise-gold-seal {
          position: absolute; top: -25px; right: -25px; width: 90px; height: 90px;
          background: radial-gradient(circle, #fcd34d 0%, #d97706 100%);
          border-radius: 50%; display: flex; align-items: center; justify-content: center;
          box-shadow: 0 10px 25px rgba(0,0,0,0.5), 0 0 20px rgba(217, 119, 6, 0.4);
          border: 2px solid #ffffff; z-index: 10200;
        }
        .seal-scalloped-border {
          position: absolute; width: 100%; height: 100%; border-radius: 50%;
          border: 3px dashed rgba(255, 255, 255, 0.5); box-sizing: border-box;
        }
        .seal-inner-logo {
          width: 55px; height: 55px; object-fit: contain; filter: drop-shadow(0 2px 4px rgba(0,0,0,0.3));
        }

        /* Distressed Diagonal SOLD Rubber Stamp */
        .sold-punched-rubber-stamp {
          position: absolute; bottom: 20px; left: -45px;
          border: 5px solid #ef4444; border-radius: 12px;
          padding: 8px 30px; background: transparent;
          color: #ef4444; z-index: 10300;
          box-shadow: 0 15px 30px rgba(0,0,0,0.5);
          backdrop-filter: blur(1px);
        }
        .stamp-double-border {
          position: absolute; top: 2px; left: 2px; right: 2px; bottom: 2px;
          border: 2px solid #ef4444; border-radius: 8px; pointer-events: none;
        }
        .stamp-text-sold {
          font-size: 3.5rem; font-weight: 950; letter-spacing: 4px; text-transform: uppercase;
          line-height: 1; font-family: 'Impact', sans-serif;
          filter: drop-shadow(0 2px 4px rgba(0,0,0,0.2));
        }

        /* Animations */
        .animate-seal-fade {
          animation: sealFadeIn 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275) both;
        }
        @keyframes sealFadeIn {
          0% { transform: scale(0) rotate(-180deg); opacity: 0; }
          100% { transform: scale(1) rotate(0deg); opacity: 1; }
        }

        .animate-stamp-punch {
          animation: stampPunch 0.25s cubic-bezier(0.175, 0.885, 0.32, 1.15) both;
          animation-delay: 0.35s; 
        }
        @keyframes stampPunch {
          0% { transform: scale(5) rotate(-45deg); opacity: 0; filter: blur(5px); }
          100% { transform: scale(1) rotate(-15deg); opacity: 1; filter: blur(0px); }
        }

        .takeover-card-container.shake-impact {
          animation: cardShake 0.15s ease-out;
          animation-delay: 0.35s; 
        }
        @keyframes cardShake {
          0%, 100% { transform: translate(0, 0) scale(1); }
          20% { transform: translate(-8px, 5px) scale(0.99); }
          40% { transform: translate(6px, -6px) scale(1.01); }
          60% { transform: translate(-5px, -3px) scale(0.995); }
          80% { transform: translate(4px, 4px) scale(1.005); }
        }

        .split-grid-wrapper {
          display: flex; width: 100%; height: 100%; box-sizing: border-box; padding: 85px 40px 40px 40px; gap: 30px;
          background: radial-gradient(circle at center, var(--col-mpl-medium-green) 0%, var(--col-mpl-deep-green) 100%);
        }
        .split-column { flex: 1; display: flex; flex-direction: column; gap: 15px; }
        .split-team-row {
          background: rgba(11, 38, 17, 0.45); border: 1px solid rgba(242, 193, 46, 0.15); border-radius: 12px;
          padding: 15px 25px; display: flex; align-items: center; justify-content: space-between; box-shadow: 0 8px 32px 0 rgba(0, 0, 0, 0.3);
        }
        .split-team-left { display: flex; align-items: center; gap: 18px; }
        .split-team-logo { width: 50px; height: 50px; object-fit: contain; }
        .split-team-name { font-size: 1.2rem; font-weight: 800; margin: 0; color: var(--col-mpl-cream); letter-spacing: -0.5px; }
        .split-team-spent { font-size: 0.85rem; color: #7fa588; margin: 3px 0 0 0; font-weight: bold; }
        .split-team-metrics { text-align: right; }
        .split-team-purse { font-size: 1.4rem; font-weight: 900; color: var(--col-mpl-gold); text-shadow: 0 0 10px rgba(242, 193, 46, 0.2); }
        .split-team-spots { font-size: 0.8rem; color: #64748b; margin: 4px 0 0 0; font-weight: bold; }
        .mode2-wrapper { display: flex; width: 100%; height: 100%; }
        .mode2-left-half { flex: 1.2; height: 100%; border-right: 2px solid rgba(242, 193, 46, 0.2); }
        .mode2-right-half { flex: 1; height: 100%; padding: 85px 30px 30px 30px; box-sizing: border-box; background: var(--col-mpl-deep-green); }
        .mode2-panel-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; border-bottom: 1px solid rgba(242, 193, 46, 0.15); padding-bottom: 10px; }
        .squad-poster-view { display: flex; align-items: center; justify-content: center; height: 100%; background: radial-gradient(circle at center, var(--col-mpl-medium-green) 0%, var(--col-mpl-deep-green) 100%); }
        .squad-poster-wrapper {
          position: relative; width: 90%; height: 85%; background: var(--col-mpl-card-surface); border-radius: 20px;
          border: 2px solid var(--col-mpl-gold); overflow: hidden;
          box-shadow: 0 25px 60px rgba(0,0,0,0.85), 0 0 50px rgba(242, 193, 46, 0.15); display: flex; box-sizing: border-box;
        }
        .squad-poster-banner { position: absolute; top: 0; left: 0; width: 100%; height: 15px; }
        .squad-poster-content { position: relative; width: 100%; height: 100%; padding: 40px; box-sizing: border-box; display: flex; flex-direction: column; justify-content: space-between; }
        .squad-poster-header-row { display: flex; justify-content: space-between; align-items: center; width: 100%; z-index: 2; }
        .squad-poster-team-name { font-size: 3rem; font-weight: 900; margin: 0; letter-spacing: -1.5px; text-transform: uppercase; color: var(--col-mpl-cream); text-shadow: 0 2px 4px rgba(0,0,0,0.5); }
        .squad-poster-team-subtitle { font-size: 1rem; color: var(--col-mpl-gold); margin: 5px 0 0 0; font-weight: bold; letter-spacing: 2px; }
        .squad-poster-brand-logo { width: 90px; height: 90px; object-fit: contain; }
        
        /* Vertically stacked dual leadership container for Showcase */
        .squad-poster-featured-container {
          position: absolute; 
          right: 50px; 
          top: 120px; 
          display: flex; 
          flex-direction: column; 
          align-items: center;
          background: rgba(4, 15, 6, 0.9); 
          border: 2px solid var(--col-mpl-gold); 
          padding: 20px; 
          border-radius: 16px;
          box-shadow: 0 15px 35px rgba(0,0,0,0.6), 0 0 25px rgba(242, 193, 46, 0.15); 
          z-index: 5;
          gap: 15px; 
          width: 220px; 
          box-sizing: border-box;
        }
        .squad-poster-featured-frame { 
          width: 110px; 
          height: 110px; 
          border-radius: 50%; 
          border: 3px solid var(--col-mpl-gold); 
          padding: 3px; 
          margin-bottom: 8px; 
          display: flex; 
          align-items: center; 
          justify-content: center; 
          overflow: hidden; 
          background: #020703; 
        }
        .squad-poster-featured-img { 
          width: 100%; 
          height: 100%; 
          border-radius: 50%; 
          object-fit: cover; 
        }
        .squad-poster-featured-details { 
          text-align: center; 
        }
        .squad-poster-featured-name { 
          font-size: 1rem; 
          font-weight: 900; 
          margin: 0; 
          text-transform: uppercase; 
          color: var(--col-mpl-cream); 
          white-space: nowrap; 
          overflow: hidden; 
          text-overflow: ellipsis; 
          max-width: 180px; 
        }
        .squad-poster-featured-badge { 
          font-size: 0.7rem; 
          background: var(--col-mpl-gold); 
          color: #000000; 
          font-weight: 900; 
          padding: 2px 10px; 
          border-radius: 10px; 
          margin-top: 4px; 
          display: inline-block; 
          letter-spacing: 1px; 
        }
        
        .squad-poster-grid { display: grid; grid-template-columns: repeat(6, 1fr); gap: 20px; width: 72%; margin-top: auto; z-index: 2; }
        .squad-poster-player-node { display: flex; flex-direction: column; align-items: center; text-align: center; }
        .squad-poster-player-avatar-wrapper { position: relative; width: 150px; height: 150px; margin-bottom: 18px; }
        .squad-poster-player-avatar { width: 95%; height: 95%; border-radius: 5px; object-fit: cover; border: 2px solid rgba(242, 193, 46, 0.2); background: #020703; }
        
        /* High-contrast circular role badge sticker attached to bottom boundary of small player nodes */
        .squad-poster-role-badge {
  position: absolute;
  top: -4px;
  left: -4px;
  font-size: 0.65vw;
  font-weight: 900;
  padding: 2px 6px;
  border-radius: 10px;
  color: #ffffff;
  border: 1px solid rgba(255, 255, 255, 0.4);
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.3);
  z-index: 10;
}

.squad-poster-role-badge.role-bat { background-color: #ef5350; }
.squad-poster-role-badge.role-bowl { background-color: #29b6f6; }
.squad-poster-role-badge.role-ar { background-color: #66bb6a; }
.squad-poster-role-badge.role-wk { background-color: #ab47bc; }
        
        .squad-poster-player-meta { font-size: 0.8rem; font-weight: bold; }
        .player-first-name { display: block; color: #7fa588; font-size: 0.75rem; }
        .player-last-name { display: block; text-transform: uppercase; color: var(--col-mpl-cream); }
        .squad-poster-footer-owner { position: absolute; bottom: 20px; right: 40px; font-size: 0.85rem; font-weight: 800; color: #64748b; letter-spacing: 1px; }
      `}</style>

      {/* Dynamic Fixed League Header */}
      <div className="projector-status-indicator-bar">
        <img src={Live_Logo} alt="" className="indicator-bar-logo" />
        <span className="live-dot" />
        <span>MURUNGAPATTI PREMIER LEAGUE</span>
        <span>|</span>
        <span style={{ color: 'var(--col-mpl-gold)' }}>MODE {activeMode} {manualOverride ? "(MANUAL)" : "(AUTO)"}</span>
      </div>

      {/* Fixed corner watermark logo */}
      <div className="projector-screen-corner-watermark">
        <img src={MPL_Logo} alt="MPL corner logo" className="corner-watermark-logo" />
      </div>

      {/* ================== MODE 1: SINGLE FLOW -> STANDINGS SPLIT ================== */}
      {activeMode === 1 && (
        <div style={{ width: '100%', height: '100%' }}>
          
          {mode1SubView === 'ACTIVE_FLOW' && (
            <div className="p-flow-container">
              {activeUpcoming ? (
                <div className="p-card-card">
                  
                  {/* Photo frame with attached broadcaster plinth */}
                  <div className="p-card-photo-ring">
                    <img 
                      src={getPlayerPhotoSrc(activeUpcoming)} 
                      alt="" 
                      className="p-card-photo" 
                    />
                    
                    {/* Attaching the High-Contrast Circular Broadcaster Emblem to bottom center of photo ring */}
                    <div className={`broadcaster-role-emblem role-${getRoleAbbr(activeUpcoming.role).toLowerCase()}`}>
                      {getRoleIcon(activeUpcoming.role)}
                    </div>

                  </div>
                  
                  <h2 className="p-card-pname" style={{ marginTop: '22px' }}>{activeUpcoming.playerName}</h2>

                  <div className="p-price-panel">
                    <span className="p-price-lbl">{isBiddingActive ? "LIVE BID AMOUNT" : "BASE PRICE"}</span>
                    <span className={`p-price-val ${isBiddingActive ? 'active-bid' : ''}`}>
                      {formatMoney(currentBidPrice || activeUpcoming.basePrice)}
                    </span>
                  </div>

                  {isBiddingActive && activeUpcoming.buyerTeam && activeUpcoming.buyerTeam !== 'None' && (
                    <div style={{ marginTop: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span style={{ fontSize: '0.85rem', color: '#8da294', fontWeight: 'bold' }}>CURRENT BIDDER:</span>
                      <strong style={{ color: getTeamColor(activeUpcoming.buyerTeam), textTransform: 'uppercase' }}>
                        {activeUpcoming.buyerTeam}
                      </strong>
                    </div>
                  )}
                </div>
              ) : (
                <div style={{ textAlign: 'center' }}>
                  <FaHourglassHalf style={{ fontSize: '3rem', color: 'var(--col-mpl-gold)', marginBottom: '15px' }} />
                  <h2>AWAITING NEXT DRAFT NOMINATION...</h2>
                </div>
              )}
            </div>
          )}

          {mode1SubView === 'STANDINGS_SPLIT' && (
            <div className="split-grid-wrapper">
              <div className="split-column">
                {firstHalfTeams.map(t => {
                  const squadList = activePlayers.filter(p => p.buyerTeam === t.name && (getStatus(p).toLowerCase() === 'sold' || getStatus(p).toLowerCase() === 'retained'));
                  const totalSpent = squadList.reduce((sum, p) => sum + getPrice(p), 0);
                  const remainingPurse = (t.totalPurse || INITIAL_PURSE) - totalSpent;
                  return (
                    <div key={t.id} className="split-team-row">
                      <div className="split-team-left">
                        <img src={TEAMS_CONFIG[t.name]?.logo || t.logoUrl} alt="" className="split-team-logo" />
                        <div>
                          <h4 className="split-team-name">{t.name}</h4>
                          <span className="split-team-spent">Spent: {formatMoney(totalSpent)}</span>
                        </div>
                      </div>
                      <div className="split-team-metrics">
                        <div className="split-team-purse">{formatMoney(remainingPurse)}</div>
                        <div className="split-team-spots">{17 - squadList.length} spots left</div>
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="split-column">
                {secondHalfTeams.map(t => {
                  const squadList = activePlayers.filter(p => p.buyerTeam === t.name && (getStatus(p).toLowerCase() === 'sold' || getStatus(p).toLowerCase() === 'retained'));
                  const totalSpent = squadList.reduce((sum, p) => sum + getPrice(p), 0);
                  const remainingPurse = (t.totalPurse || INITIAL_PURSE) - totalSpent;
                  return (
                    <div key={t.id} className="split-team-row">
                      <div className="split-team-left">
                        <img src={TEAMS_CONFIG[t.name]?.logo || t.logoUrl} alt="" className="split-team-logo" />
                        <div>
                          <h4 className="split-team-name">{t.name}</h4>
                          <span className="split-team-spent">Spent: {formatMoney(totalSpent)}</span>
                        </div>
                      </div>
                      <div className="split-team-metrics">
                        <div className="split-team-purse">{formatMoney(remainingPurse)}</div>
                        <div className="split-team-spots">{17 - squadList.length} spots left</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ================== MODE 2: PERMANENT SPLIT SCREEN ================== */}
      {activeMode === 2 && (
        <div className="mode2-wrapper">
          <div className="mode2-left-half">
            <div className="p-flow-container">
              {activeUpcoming ? (
                <div className="p-card-card" style={{ width: '650px', padding: '30px' }}>
                  <div className="p-card-photo-ring" style={{ width: '360px', height: '360px' }}>
                    <img src={getPlayerPhotoSrc(activeUpcoming)} alt="" className="p-card-photo" />
                    
                    {/* Attaching the High-Contrast Broadcaster Emblem Box to the bottom line of the photo ring */}
                    <div className={`broadcaster-role-emblem role-${getRoleAbbr(activeUpcoming.role).toLowerCase()}`}>
                      {getRoleIcon(activeUpcoming.role)}
                    </div>

                  </div>
                  <h2 className="p-card-pname" style={{ fontSize: '2rem', marginTop: '22px' }}>{activeUpcoming.playerName}</h2>
                  <div className="p-price-panel" style={{ marginTop: '20px' }}>
                    <span className="p-price-lbl">{isBiddingActive ? "LIVE BID" : "BASE PRICE"}</span>
                    <span className="p-price-val" style={{ fontSize: '1.6rem' }}>
                      {formatMoney(currentBidPrice || activeUpcoming.basePrice)}
                    </span>
                  </div>
                  {isBiddingActive && activeUpcoming.buyerTeam && activeUpcoming.buyerTeam !== 'None' && (
                    <div style={{ marginTop: '15px' }}>
                      <strong style={{ color: getTeamColor(activeUpcoming.buyerTeam), textTransform: 'uppercase' }}>
                        {activeUpcoming.buyerTeam}
                      </strong>
                    </div>
                  )}
                </div>
              ) : (
                <div style={{ textAlign: 'center' }}>
                  <FaHourglassHalf style={{ fontSize: '3.5rem', color: 'var(--col-mpl-gold)', marginBottom: '15px' }} />
                  <h2>AWAITING DRAFT NOMINATION...</h2>
                </div>
              )}
            </div>
          </div>
          
          <div className="mode2-right-half">
            <div className="mode2-panel-header">
              <span style={{ fontSize: '1rem', fontWeight: 'bold', color: '#8da294' }}>ROSTER METRICS STANDINGS</span>
              <span style={{ fontSize: '0.8rem', color: 'var(--col-mpl-gold)' }}>SLIDE {mode2ToggleHalf}/2 (10s Auto)</span>
            </div>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
              {(mode2ToggleHalf === 1 ? firstHalfTeams : secondHalfTeams).map(t => {
                const squadList = activePlayers.filter(p => p.buyerTeam === t.name && (getStatus(p).toLowerCase() === 'sold' || getStatus(p).toLowerCase() === 'retained'));
                const totalSpent = squadList.reduce((sum, p) => sum + getPrice(p), 0);
                const remainingPurse = (t.totalPurse || INITIAL_PURSE) - totalSpent;
                return (
                  <div key={t.id} className="split-team-row" style={{ padding: '12px 20px' }}>
                    <div className="split-team-left">
                      <img src={TEAMS_CONFIG[t.name]?.logo || t.logoUrl} alt="" className="split-team-logo" style={{ width: '40px', height: '40px' }} />
                      <h4 className="split-team-name" style={{ fontSize: '1.1rem' }}>{t.name}</h4>
                    </div>
                    <div className="split-team-metrics">
                      <div className="split-team-purse" style={{ fontSize: '1.2rem' }}>{formatMoney(remainingPurse)}</div>
                      <div className="split-team-spots">{17 - squadList.length} left</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ================== MODE 3: DELAY / LOOP (SINGLE TEAM SQUAD POSTER DISPLAY) ================== */}
      {activeMode === 3 && activeTeams.length > 0 && (() => {
        const focusedTeamObj = activeTeams[mode3ActiveTeamIdx];
        if (!focusedTeamObj) return null;

        const teamPlayersList = activePlayers.filter(p => 
          p.buyerTeam && 
          p.buyerTeam.toLowerCase() === focusedTeamObj.name.toLowerCase() &&
          (getStatus(p).toLowerCase() === 'sold' || getStatus(p).toLowerCase() === 'retained')
        );

        return (
          <div className="squad-poster-view">
            <div className="squad-poster-wrapper animate-pop-in">
              <div 
                className="squad-poster-banner" 
                style={{ backgroundColor: getTeamColor(focusedTeamObj.name, focusedTeamObj.colorCode) }} 
              />

              <div className="squad-poster-content">
                <div className="squad-poster-header-row">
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
                </div>

                {/* Center-Right Featured Leadership Stack Container */}
                <div className="squad-poster-featured-container">
                  
                  {/* 1. Franchise Owner Frame (Top) */}
                  <div className="squad-poster-leader-card">
                    <div className="squad-poster-featured-frame" style={{ borderColor: getTeamColor(focusedTeamObj.name, focusedTeamObj.colorCode) }}>
                      <img 
                        src={TEAMS_CONFIG[focusedTeamObj.name]?.ownerPhoto || "src/assets/owners/owner_placeholder.png"} 
                        alt="Owner Portrait" 
                        className="squad-poster-featured-img"
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.src = "/src/assets/owners/owner_placeholder.png";
                        }}
                      />
                    </div>
                    <div className="squad-poster-featured-details">
                      <h2 className="squad-poster-featured-name" style={{ fontSize: '0.9rem' }}>
                        {TEAMS_CONFIG[focusedTeamObj.name]?.owner || "OWNER"}
                      </h2>
                      <span className="squad-poster-featured-badge" style={{ background: '#fcd34d', color: '#000000', fontSize: '0.62rem' }}>OWNER</span>
                    </div>
                  </div>

                  {/* 2. Designated Icon Player Frame (Bottom - under Owner) */}
                  {(() => {
                    const iconPlayerObj = teamPlayersList.find(p => p.isIconPlayer === true);
                    if (!iconPlayerObj) return null;
                    return (
                      <div className="squad-poster-leader-card" style={{ marginTop: '10px' }}>
                        <div className="squad-poster-featured-frame" style={{ borderColor: getTeamColor(focusedTeamObj.name, focusedTeamObj.colorCode) }}>
                          <img 
                            src={getPlayerPhotoSrc(iconPlayerObj)} 
                            alt={iconPlayerObj.playerName} 
                            className="squad-poster-featured-img"
                          />
                        </div>
                        <div className="squad-poster-featured-details">
                          <h2 className="squad-poster-featured-name" style={{ fontSize: '0.9rem' }}>
                            {iconPlayerObj.playerName}
                          </h2>
                          <span className="squad-poster-featured-badge" style={{ fontSize: '0.62rem' }}>★ ICON</span>
                        </div>
                      </div>
                    );
                  })()}

                </div>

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
                            
                            <img 
                              src={getPlayerPhotoSrc(player)} 
                              alt="" 
                              className="squad-poster-player-avatar"
                            />

                            {/* Upgraded Plinth tag attached to bottom boundary of small player nodes */}
                            <span className={`squad-poster-role-badge role-${roleAbbr.toLowerCase()}`}>
                            {roleAbbr}
                          </span>
                            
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
        );
      })()}

      {/* ================== OVERLAY: LIVE CELEBRATION TAKE-OVER (7 Seconds) ================== */}
      {celebrationActive && celebrationPlayer && (() => {
        const buyerColor = getTeamColor(celebrationPlayer.buyerTeam);

        return (
          <div className="celebration-takeover">
            {/* Ambient Background Aura of the buying team */}
            <div style={{ position: 'absolute', width: '100%', height: '100%', top: 0, left: 0, opacity: 0.15, background: `linear-gradient(45deg, ${buyerColor} 25%, transparent 100%)` }} />
            
            {/* Dynamic Fixed League Header */}
            <div className="takeover-fixed-header">
              <img src={Live_Logo} alt="" className="takeover-mpl-logo" />
              <h2 className="takeover-header-title">MURUNGAPATTI PREMIER LEAGUE</h2>
            </div>

            {/* Giant Glass Collectible Card Frame */}
            <div className="takeover-card-container shake-impact">
              
              {/* Left Side: Photo Frame with Gold Notary Seal & Diagonal Rubber SOLD Stamp */}
              <div className="takeover-player-frame">
                
                {/* 1. Scalloped Gold Certified Seal displaying Buyer Team Logo */}
                <div className="certified-franchise-gold-seal animate-seal-fade">
                  <div className="seal-scalloped-border" />
                  <img src={TEAMS_CONFIG[celebrationPlayer.buyerTeam]?.logo} alt="" className="seal-inner-logo" />
                </div>

                {/* Main Player Portrait Photo */}
                <img 
                  src={getPlayerPhotoSrc(celebrationPlayer)} 
                  alt={celebrationPlayer.playerName} 
                  className="takeover-player-photo" 
                />

                {/* 2. Diagonally Punched Distressed SOLD Rubber Stamp */}
                <div className="sold-punched-rubber-stamp animate-stamp-punch">
                  <div className="stamp-double-border" />
                  <span className="stamp-text-sold">SOLD</span>
                </div>

                {/* Attaching the High-Contrast Broadcaster Emblem to bottom center of photo ring */}
                <div className={`broadcaster-role-emblem plinth-celebration role-${getRoleAbbr(celebrationPlayer.role).toLowerCase()}`}>
                  {getRoleIcon(celebrationPlayer.role)}
                </div>

              </div>

              {/* Right Side: Large Metadata Details for the Stadium Projector */}
              <div className="takeover-details-pane">
                
                <h1 className="takeover-player-name">
                  {celebrationPlayer.playerName}
                </h1>
                
                <h2 className="takeover-team-name" style={{ color: buyerColor }}>
                  {celebrationPlayer.buyerTeam}
                </h2>
                
                <div className="takeover-price-box">
                  <div className="takeover-price-lbl">PURCHASE PRICE</div>
                  <div className="takeover-price-val">
                    {formatMoney(getPrice(celebrationPlayer))}
                  </div>
                </div>
              </div>

            </div>
          </div>
        );
      })()}
    </div>
  );
};

export default ProjectorPortal;