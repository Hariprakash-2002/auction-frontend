import React, { useState, useEffect, useRef } from 'react'
import './AdminAuction.css'
import ProjectorPortal from '../ProjectorPortal/Projector.jsx'; // Adjust path as needed
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { NavLink } from 'react-router-dom'
import { 
  FaTrophy, 
  FaCoins, 
  FaCrown, 
  FaDatabase, 
  FaFileExcel, 
  FaUserMinus,
  FaSearch,
  FaSpinner,
  FaExclamationTriangle,
  FaLock,
  FaTimes,
  FaTv,
  FaStar,
  FaPlus,
  FaTrashAlt,
  FaEdit,
  FaUsers,
  FaUserPlus
} from 'react-icons/fa'
import { RiShieldUserLine } from 'react-icons/ri'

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

const INITIAL_PURSE = 100000; 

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

// Robust browser-native fetch helper with dynamic stringifier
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

const broadcastInvalidate = () => {
  try {
    const bc = new BroadcastChannel('mpl-sync');
    bc.postMessage({ type: 'invalidate' });
    bc.close();
  } catch (e) {
    console.warn("Local broadcast channel sync error:", e);
  }
};

const fetchTeamsFromDb = async () => apiFetch(`${API_BASE_URL}/team/all`);
const fetchPlayersFromDb = async () => apiFetch(`${API_BASE_URL}/player/all`);

const savePlayerUpdateToDb = async ({ payload, token }) => {
  const headers = token ? { Authorization: `Bearer ${token}` } : {};
  return apiFetch(`${API_BASE_URL}/player/update-player`, { method: 'POST', body: payload, headers });
};

const nominateUpcomingInDb = async ({ playerId, token }) => {
  const headers = token ? { Authorization: `Bearer ${token}` } : {};
  return apiFetch(`${API_BASE_URL}/player/set-upcoming/${playerId}`, { method: 'POST', headers });
};

const uploadCSVFileToDb = async ({ file, token }) => {
  const formData = new FormData();
  formData.append('file', file);
  const headers = token ? { Authorization: `Bearer ${token}` } : {};
  return apiFetch(`${API_BASE_URL}/player/upload-csv`, { method: 'POST', body: formData, headers });
};

const addPlayerToDb = async ({ payload, token }) => {
  const headers = token ? { Authorization: `Bearer ${token}` } : {};
  return apiFetch(`${API_BASE_URL}/player/add`, { method: 'POST', body: payload, headers });
};

const editPlayerDetailsInDb = async ({ id, payload, token }) => {
  const headers = token ? { Authorization: `Bearer ${token}` } : {};
  return apiFetch(`${API_BASE_URL}/player/edit/${id}`, { method: 'PUT', body: payload, headers });
};

const deletePlayerFromDb = async ({ id, token }) => {
  const headers = token ? { Authorization: `Bearer ${token}` } : {};
  return apiFetch(`${API_BASE_URL}/player/delete/${id}`, { method: 'DELETE', headers });
};

const getStatus = (player) => player.status || player.auctionStatus || 'Unprocessed';
const getPrice = (player) => player.soldPrice !== undefined ? player.soldPrice : (player.auctionPrice !== undefined ? player.auctionPrice : 0);

const AdminAuction = () => {
  const queryClient = useQueryClient();
  const [showDrawer, setShowDrawer] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isLiveBroadcast, setIsLiveBroadcast] = useState(localStorage.getItem('is_live_broadcast') === 'true');

  const [showTeamModal, setShowTeamModal] = useState(false);
  const [editingTeamId, setEditingTeamId] = useState(null);

  const [teamForm, setTeamForm] = useState({
    name: '',
    shortName: '',
    ownerName: '',
    totalPurse: 100000
  });

  const toggleLiveBroadcast = () => {
    const nextState = !isLiveBroadcast;
    setIsLiveBroadcast(nextState);
    localStorage.setItem('is_live_broadcast', nextState ? 'true' : 'false');
    window.dispatchEvent(new Event('storage'));
  };

  const createTeamMutation = useMutation({
    mutationFn: async ({ payload, token }) => {
      const res = await apiFetch(`${API_BASE_URL}/team/add`, {
        method: "POST",
        headers: { "Authorization": `Bearer ${token}` },
        body: payload
      });
      return res;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teams'] });
      setTeamForm({ name: '', shortName: '', ownerName: '', totalPurse: 100000 });
      alert("New team registered successfully!");
    }
  });

  const updateTeamMutation = useMutation({
    mutationFn: async ({ id, payload, token }) => {
      const res = await apiFetch(`${API_BASE_URL}/team/${id}`, {
        method: "PUT",
        headers: { "Authorization": `Bearer ${token}` },
        body: payload
      });
      return res;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teams'] });
      setEditingTeamId(null);
      setTeamForm({ name: '', shortName: '', ownerName: '', totalPurse: 100000 });
      alert("Team configurations saved!");
    }
  });

  const deleteTeamMutation = useMutation({
    mutationFn: async ({ id, token }) => {
      await apiFetch(`${API_BASE_URL}/team/${id}`, {
        method: "DELETE",
        headers: { "Authorization": `Bearer ${token}` }
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teams'] });
      alert("Team removed.");
    }
  });

  const [adminToken, setAdminToken] = useState(sessionStorage.getItem("admin_auth_token") || "");
  const [passwordInput, setPasswordInput] = useState("");
  const [loginError, setLoginError] = useState("");

  const [selectedPlayerId, setSelectedPlayerId] = useState('');
  const [playerSearchText, setPlayerSearchText] = useState(''); 
  const [showSuggestions, setShowSuggestions] = useState(false);
  const searchContainerRef = useRef(null);

  const lastIntroPlayerId = useRef('');

  const [auctionStatus, setAuctionStatus] = useState('Sold');
  const [selectedBuyerTeam, setSelectedBuyerTeam] = useState('');
  const [finalSoldPrice, setFinalSoldPrice] = useState('');

  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);

  const [addForm, setAddForm] = useState({
    playerName: '',
    role: 'Batsman',
    basePrice: 2000,
    nationality: 'India',
    status: 'Unprocessed',
    buyerTeam: 'None',
    soldPrice: 0
  });

  const [editForm, setEditForm] = useState({
    id: '',
    playerName: '',
    role: '',
    basePrice: 2000,
    nationality: '',
    status: '',
    photo: "",
    buyerTeam: '',
    hand: "Right Hand",
    age: 0,
    soldPrice: 0,
    isIconPlayer: false,
    season: ""
  });

  const isForeignPlayer = (nat) => {
    if (!nat) return false;
    const normalized = nat.trim().toLowerCase();
    return normalized === 'ariyagoundapatti' || normalized === 'foreign';
  };

  const [activeBroadcastView, setActiveBroadcastView] = useState(localStorage.getItem('auction_view') || 'LEADERBOARD_PURSES');

  const [showHighestInRole, setShowHighestInRole] = useState(localStorage.getItem('show_highest_in_role') === 'true');

  const toggleHighestInRole = () => {
    const nextState = !showHighestInRole;
    setShowHighestInRole(nextState);
    localStorage.setItem('show_highest_in_role', nextState ? 'true' : 'false');
    window.dispatchEvent(new Event('storage'));
  };

  const [tableSearchQuery, setTableSearchQuery] = useState('');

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
    es.onmessage = handleStreamUpdate; // Standard generic message trigger

    es.onerror = (e) => {
      console.warn("SSE stream suspended in AdminAuction, reconnecting...");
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
    } catch (e) {}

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

  useEffect(() => {
    return () => {
      if (window.currentIntroInterval) {
        clearInterval(window.currentIntroInterval);
      }
    };
  }, []);

  const setBroadcastLayout = (viewName, teamName = '') => {
    setActiveBroadcastView(viewName);
    localStorage.setItem('auction_view', viewName);
    if (teamName) {
      localStorage.setItem('focused_team_name', teamName);
    }
    window.dispatchEvent(new Event('storage'));
  };

  const syncLiveStateToLocalStorage = (playerId, amount, teamName) => {
    if (playerId) {
      localStorage.setItem('active_bid_player_id', playerId.toString());
    } else {
      localStorage.removeItem('active_bid_player_id');
    }
    localStorage.setItem('active_bid_amount', amount || '');
    localStorage.setItem('active_bid_team', teamName || '');
    window.dispatchEvent(new Event('storage'));
  };

  const clearLiveLocalStorage = () => {
    localStorage.removeItem('active_bid_player_id');
    localStorage.removeItem('active_bid_amount');
    localStorage.removeItem('active_bid_team');
    window.dispatchEvent(new Event('storage'));
  };

  useEffect(() => {
    if (activePlayers.length > 0) {
      const dbUpcoming = activePlayers.find(p => getStatus(p).toLowerCase() === 'upcoming');
      
      if (dbUpcoming) {
        const dbIdStr = dbUpcoming.id.toString();
        const dbPrice = getPrice(dbUpcoming).toString();
        const dbTeam = dbUpcoming.buyerTeam && dbUpcoming.buyerTeam !== 'None' ? dbUpcoming.buyerTeam : '';

        if (lastIntroPlayerId.current !== dbIdStr) {
          lastIntroPlayerId.current = dbIdStr; 
          setSelectedPlayerId(dbIdStr);
          setPlayerSearchText(dbUpcoming.playerName);
          setFinalSoldPrice(dbPrice);
          setSelectedBuyerTeam(dbTeam);
          setAuctionStatus('Sold');
          syncLiveStateToLocalStorage(dbIdStr, dbPrice, dbTeam);
          setBroadcastLayout('PLAYER_INTRO');
        } else {
          let changed = false;
          if (document.activeElement?.className !== 'form-input-number' && finalSoldPrice !== dbPrice) {
            setFinalSoldPrice(dbPrice);
            localStorage.setItem('active_bid_amount', dbPrice);
            changed = true;
          }
          if (selectedBuyerTeam !== dbTeam) {
            setSelectedBuyerTeam(dbTeam);
            localStorage.setItem('active_bid_team', dbTeam);
            changed = true;
          }
          if (changed) {
            window.dispatchEvent(new Event('storage'));
          }
        }
      } else {
        lastIntroPlayerId.current = '';

        if (selectedPlayerId) {
          const lastActivePlayer = activePlayers.find(p => p.id === Number(selectedPlayerId));
          if (lastActivePlayer) {
            const lastStatus = getStatus(lastActivePlayer).toLowerCase();
            if (lastStatus === 'sold' || lastStatus === 'retained') {
              localStorage.setItem('last_sold_player_id', selectedPlayerId);
              window.dispatchEvent(new Event('storage'));
              setBroadcastLayout('SOLD_CELEBRATION');

              const holdTimer = setTimeout(() => {
                setSelectedPlayerId('');
                setPlayerSearchText('');
                setFinalSoldPrice('');
                setSelectedBuyerTeam('');
                clearLiveLocalStorage();
                setBroadcastLayout('LEADERBOARD_PURSES');
              }, 15000);

              return () => clearTimeout(holdTimer);
            } else {
              setSelectedPlayerId('');
              setPlayerSearchText('');
              setFinalSoldPrice('');
              setSelectedBuyerTeam('');
              clearLiveLocalStorage();
            }
          }
        }
      }
    }
  }, [activePlayers, selectedPlayerId]);

  const toggleIconMutation = useMutation({
    mutationFn: async ({ player, token }) => {
      const nextValue = !player.isIconPlayer;

      if (nextValue && player.buyerTeam && player.buyerTeam !== 'None') {
        const existingIcon = activePlayers.find(
          p => p.buyerTeam === player.buyerTeam && p.isIconPlayer && p.id !== player.id
        );

        if (existingIcon) {
          await editPlayerDetailsInDb({
            id: existingIcon.id,
            payload: { ...existingIcon, isIconPlayer: false },
            token
          });
        }
      }

      const updatedPayload = {
        ...player,
        isIconPlayer: nextValue
      };
      return editPlayerDetailsInDb({ id: player.id, payload: updatedPayload, token });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['players'] });
      queryClient.invalidateQueries({ queryKey: ['teams'] });
      broadcastInvalidate();
    },
    onError: (err) => {
      alert("Failed to update Icon Player status: " + err.message);
    }
  });

  const handleToggleIconPlayer = (player) => {
    toggleIconMutation.mutate({ player, token: adminToken });
  };

  const syncLiveBidToDbMutation = useMutation({
    mutationFn: async ({ playerId, amount, teamName, token }) => {
      const payload = {
        id: Number(playerId),
        status: 'Upcoming', 
        buyerTeam: teamName || 'None',
        soldPrice: Number(amount) || 0
      };
      return savePlayerUpdateToDb({ payload, token });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['players'] });
      broadcastInvalidate();
    }
  });

  const handlePlayerChangeAndSync = (playerId) => {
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
          
          syncLiveStateToLocalStorage(playerId.toString(), basePriceVal, '');

          syncLiveBidToDbMutation.mutate({
            playerId,
            amount: basePriceVal,
            teamName: '',
            token: adminToken
          });

          setBroadcastLayout('PLAYER_INTRO');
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
    
    localStorage.setItem('active_bid_amount', val);
    window.dispatchEvent(new Event('storage'));

    if (selectedPlayerId) {
      const match = activePlayers.find(p => p.id === Number(selectedPlayerId));
      if (match) {
        const pStatus = getStatus(match).toLowerCase();
        if (pStatus === 'upcoming') {
          syncLiveBidToDbMutation.mutate({
            playerId: selectedPlayerId,
            amount: val,
            teamName: selectedBuyerTeam,
            token: adminToken
          });
        }
      }
    }
  };

  const handleBuyerTeamSelectChange = (val) => {
    setSelectedBuyerTeam(val);
    
    localStorage.setItem('active_bid_team', val);
    window.dispatchEvent(new Event('storage'));

    if (selectedPlayerId) {
      const match = activePlayers.find(p => p.id === Number(selectedPlayerId));
      if (match) {
        const pStatus = getStatus(match).toLowerCase();
        if (pStatus === 'upcoming') {
          syncLiveBidToDbMutation.mutate({
            playerId: selectedPlayerId,
            amount: finalSoldPrice,
            teamName: val,
            token: adminToken
          });
        }
      }
    }
  };

  const [isIntroRunning, setIsIntroRunning] = useState(false);

  const startAutoIntroSequence = () => {
    if (activeTeams.length === 0) return;
    setIsIntroRunning(true);
    
    let index = 0;
    
    setBroadcastLayout('FRANCHISE_INTRO', activeTeams[index].name);
    index++;

    const intervalId = setInterval(() => {
      if (index >= activeTeams.length) {
        clearInterval(intervalId);
        setIsIntroRunning(false);
        setBroadcastLayout('LEADERBOARD_PURSES'); 
        alert("Franchise Introduction Sequence completed successfully!");
        return;
      }
      setBroadcastLayout('FRANCHISE_INTRO', activeTeams[index].name);
      index++;
    }, 10000); 

    window.currentIntroInterval = intervalId;
  };

  const stopAutoIntroSequence = () => {
    if (window.currentIntroInterval) {
      clearInterval(window.currentIntroInterval);
    }
    setIsIntroRunning(false);
    setBroadcastLayout('LEADERBOARD_PURSES');
  };

  const handleIncrementPrice = (incrementValue) => {
    const currentVal = Number(finalSoldPrice) || 0;
    const newVal = currentVal + incrementValue;
    handleAmountInputChange(newVal.toString());
  };

  const handleLogout = () => {
    sessionStorage.removeItem("admin_auth_token");
    setAdminToken("");
    setPasswordInput("");
  };

  const updateMutation = useMutation({
    mutationFn: savePlayerUpdateToDb,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teams'] });
      queryClient.invalidateQueries({ queryKey: ['players'] });
      
      if (auctionStatus === 'Sold' || auctionStatus === 'Retained') {
        localStorage.setItem('last_sold_player_id', selectedPlayerId);
        window.dispatchEvent(new Event('storage'));

        setBroadcastLayout('SOLD_CELEBRATION');
        setTimeout(() => {
          setSelectedPlayerId('');
          setPlayerSearchText('');
          setFinalSoldPrice('');
          setSelectedBuyerTeam('');
          clearLiveLocalStorage();
          setBroadcastLayout('LEADERBOARD_PURSES');
        }, 15000);
      } else {
        setSelectedPlayerId('');
        setPlayerSearchText('');
        setFinalSoldPrice('');
        setSelectedBuyerTeam('');
        clearLiveLocalStorage();
        setBroadcastLayout('LEADERBOARD_PURSES');
      }
      setLoginError('');
      broadcastInvalidate();
    },
    onError: (err) => {
      alert("Error saving: " + err.message);
      if (err.message.includes("Unauthorized") || err.message.includes("re-login")) {
        handleLogout();
      }
    }
  });

  const nominateMutation = useMutation({
    mutationFn: nominateUpcomingInDb,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['players'] });
      broadcastInvalidate();
    },
    onError: (err) => {
      alert("Error: " + err.message);
      if (err.message.includes("Unauthorized") || err.message.includes("re-login")) {
        handleLogout();
      }
    }
  });

  const csvUploadMutation = useMutation({
    mutationFn: uploadCSVFileToDb,
    onSuccess: (responseMessage) => {
      queryClient.invalidateQueries({ queryKey: ['players'] });
      setShowDrawer(false);
      broadcastInvalidate();
      alert(responseMessage);
    },
    onError: (err) => {
      alert("Import Failed: " + err.message);
      if (err.message.includes("Unauthorized") || err.message.includes("re-login")) {
        handleLogout();
      }
    }
  });

  const addPlayerMutation = useMutation({
    mutationFn: addPlayerToDb,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['players'] });
      setShowAddModal(false);
      broadcastInvalidate();
      setAddForm({
        playerName: '',
        role: 'Batsman',
        basePrice: 2000,
        nationality: 'India',
        status: 'Unprocessed',
        buyerTeam: 'None',
        soldPrice: 0
      });
    },
    onError: (err) => {
      alert("Add Player Error: " + err.message);
      if (err.message.includes("Unauthorized") || err.message.includes("re-login")) {
        handleLogout();
      }
    }
  });

  const editPlayerMutation = useMutation({
    mutationFn: async ({ id, payload, token }) => {
      if (payload.isIconPlayer && payload.buyerTeam && payload.buyerTeam !== 'None') {
        const existingIcon = activePlayers.find(
          p => p.buyerTeam === payload.buyerTeam && p.isIconPlayer && p.id !== Number(id)
        );
        if (existingIcon) {
          await editPlayerDetailsInDb({
            id: existingIcon.id,
            payload: { ...existingIcon, isIconPlayer: false },
            token
          });
        }
      }
      return editPlayerDetailsInDb({ id, payload, token });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['players'] });
      queryClient.invalidateQueries({ queryKey: ['teams'] });
      setShowEditModal(false);
    },
    onError: (err) => {
      alert("Edit Player Error: " + err.message);
      if (err.message.includes("Unauthorized") || err.message.includes("re-login")) {
        handleLogout();
      }
    }
  });

  const deletePlayerMutation = useMutation({
    mutationFn: deletePlayerFromDb,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['players'] });
      queryClient.invalidateQueries({ queryKey: ['teams'] });
      if (selectedPlayerId) {
        setSelectedPlayerId('');
        setPlayerSearchText('');
      }
    },
    onError: (err) => {
      alert("Delete Player Error: " + err.message);
      if (err.message.includes("Unauthorized") || err.message.includes("re-login")) {
        handleLogout();
      }
    }
  });

  const handleTeamSubmit = (e) => {
    e.preventDefault();
    const payload = {
      name: teamForm.name,
      shortName: teamForm.shortName,
      ownerName: teamForm.ownerName,
      totalPurse: Number(teamForm.totalPurse) || 0
    };

    if (editingTeamId) {
      updateTeamMutation.mutate({ id: editingTeamId, payload, token: adminToken });
    } else {
      createTeamMutation.mutate({ payload, token: adminToken });
    }
  };

  const handleEditTeam = (team) => {
    setEditingTeamId(team.id);
    setTeamForm({
      name: team.name || '',
      shortName: team.shortName || '',
      ownerName: team.ownerName || '',
      totalPurse: team.totalPurse || 100000
    });
  };

  const handleDeleteTeam = (id, name) => {
    if (window.confirm(`Permanently remove team: ${name}?`)) {
      deleteTeamMutation.mutate({ id, token: adminToken });
    }
  };

  const handleLoginSubmit = (e) => {
    e.preventDefault();
    if (passwordInput.trim() === "yourSecretPassword123") {
      sessionStorage.setItem("admin_auth_token", passwordInput.trim());
      setAdminToken(passwordInput.trim());
      setLoginError("");
    } else {
      setLoginError("Incorrect Admin Token. Access Refused.");
    }
  };

  const handleCSVUploadChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      csvUploadMutation.mutate({ file, token: adminToken });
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
      clearLiveLocalStorage();
      return;
    }

    const isNumericSearch = /^\d+$/.test(trimmedValue);

    const matchedPlayer = activePlayers.find(p => {
      if (p.isIconPlayer) return false;
      if (isNumericSearch) {
        return p.id === Number(trimmedValue);
      }
      return p.playerName?.toLowerCase() === trimmedValue.toLowerCase();
    });

    if (matchedPlayer) {
      handlePlayerChangeAndSync(matchedPlayer.id);
    } else {
      setSelectedPlayerId(''); 
      clearLiveLocalStorage();
    }
  };

  const handleSelectFromTable = (player) => {
    handlePlayerChangeAndSync(player.id);
    setBroadcastLayout('PLAYER_INTRO');

    setTimeout(() => {
      setBroadcastLayout('BIDDING_HUD');
    }, 4000);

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
    nominateMutation.mutate({ playerId: Number(selectedPlayerId), token: adminToken });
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

    updateMutation.mutate({ payload, token: adminToken });
  };

  const handleAddPlayerSubmit = (e) => {
    e.preventDefault();
    addPlayerMutation.mutate({ payload: addForm, token: adminToken });
  };

  const handleOpenEditModal = (player) => {
    setEditForm({
      id: player.id,
      playerName: player.playerName || "",
      role: player.role || "",
      hand: player.hand || "",
      nationality: player.nationality || "",
      age: player.age || 0,
      photo: player.photo || "",
      basePrice: player.basePrice || 0,
      buyerTeam: player.buyerTeam || "None",
      soldPrice: player.soldPrice || 0,
      status: player.status || "Unprocessed",
      isIconPlayer: player.isIconPlayer || false,
      season: player.season || ""
    });
    setShowEditModal(true);
  };

  const handleEditPlayerSubmit = (e) => {
    e.preventDefault();
    editPlayerMutation.mutate({ 
      id: editForm.id, 
      payload: editForm, 
      token: adminToken 
    });
  };

  const handleDeletePlayerClick = (id, name) => {
    const confirmDelete = window.confirm(`Are you sure you want to delete ${name}? This action is permanent.`);
    if (confirmDelete) {
      deletePlayerMutation.mutate({ id, token: adminToken });
    }
  };

  const filteredTablePlayers = activePlayers
    .filter(p => {
      const lowerSearch = tableSearchQuery.toLowerCase();
      if (tableSearchQuery.trim() !== '') {
        if (p.isIconPlayer) return false;
      }
      return (
        p.id?.toString().includes(tableSearchQuery.trim()) ||
        p.playerName?.toLowerCase().includes(lowerSearch) ||
        p.role?.toLowerCase().includes(lowerSearch) ||
        getStatus(p).toLowerCase().includes(lowerSearch)
      );
    })
    .sort((a, b) => {
      const aIcon = a.isIconPlayer ? 1 : 0;
      const bIcon = b.isIconPlayer ? 1 : 0;
      return aIcon - bIcon;
    });

  const suggestionsFiltered = activePlayers.filter(p => {
    if (p.isIconPlayer) return false;
    const lowerSearch = playerSearchText.toLowerCase();
    const matchesName = p.playerName?.toLowerCase().includes(lowerSearch);
    const matchesId = p.id?.toString().includes(playerSearchText.trim());
    return matchesName || matchesId;
  });

  const top5Players = activePlayers
    .filter(p => (getStatus(p).toLowerCase() === 'sold' || getStatus(p).toLowerCase() === 'retained') && getPrice(p) > 0)
    .sort((a, b) => getPrice(b) - getPrice(a))
    .slice(0, 5);

  return (
    <div className="admin-auction-container">
      
      <div className="admin-header">
        <div className="admin-branding">
          <h1>MPL Auction Panel</h1>
          <p>Update player purchase status, track budgets, and manage draft rosters</p>
        </div>

        <div className="broadcast-layout-controller-hub">
          <span className="hub-label"><FaTv /> Broadcast View:</span>
          <button 
            type="button"
            onClick={() => setBroadcastLayout('LEADERBOARD_PURSES')} 
            className={`hub-btn ${activeBroadcastView === 'LEADERBOARD_PURSES' ? 'active' : ''}`}
          >
            Standings Stand
          </button>
          <button 
            type="button"
            onClick={() => setBroadcastLayout('PLAYER_INTRO')} 
            className={`hub-btn ${activeBroadcastView === 'PLAYER_INTRO' ? 'active' : ''}`}
            disabled={!selectedPlayerId}
          >
            Intro Card
          </button>
          <button 
            type="button"
            onClick={() => setBroadcastLayout('BIDDING_HUD')} 
            className={`hub-btn ${activeBroadcastView === 'BIDDING_HUD' ? 'active' : ''}`}
            disabled={!selectedPlayerId}
          >
            Live HUD
          </button>
          <button 
            type="button"
            onClick={() => setBroadcastLayout('SINGLE_TEAM_SQUAD', selectedBuyerTeam)}
            className="hub-btn"
            disabled={!selectedBuyerTeam}
          >
            Squad
          </button>
          <button 
            type="button"
            onClick={() => { setBroadcastLayout('AUCTION_IDLE'); setIsMenuOpen(false); }} 
            className={`hub-btn ${activeBroadcastView === 'AUCTION_IDLE' ? 'active' : ''}`}
          >
            📺 Live Idle Screen
          </button>
          <a 
  href="/projector" 
  target="_blank" 
  rel="noopener noreferrer"
  className="hub-btn"
  style={{ 
    backgroundColor: '#0b8001', 
    color: '#fff', 
    textDecoration: 'none',
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px'
  }}
>
  <FaTv /> Launch Projector Screen ↗
</a>
        </div>

        <div className="master-menu-container">
          <button 
            type="button" 
            onClick={() => setIsMenuOpen(!isMenuOpen)} 
            className={`master-menu-trigger-btn ${isMenuOpen ? 'active' : ''}`}
          >
            ⚙ Admin Menu {isMenuOpen ? "▲" : "▼"}
          </button>

          {isMenuOpen && (
            <div className="admin-menu-dropdown-panel animate-pop-in">
              <div className="dropdown-section">
                <h4>Live Controls</h4>
                <button 
                  type="button"
                  onClick={toggleLiveBroadcast} 
                  className={`dropdown-item-btn live-broadcast-toggle-btn ${isLiveBroadcast ? 'online' : 'offline'}`}
                >
                  <span className="live-toggle-dot" />
                  {isLiveBroadcast ? "LIVE ON AIR" : "GO LIVE"}
                </button>
              </div>

              <div className="dropdown-section">
                <h4>Teams & Players</h4>
                <button 
                  type="button"
                  className="dropdown-item-btn" 
                  onClick={() => { setShowTeamModal(true); setIsMenuOpen(false); }}
                >
                  <FaUsers style={{ marginRight: '8px' }} /> Configure Franchises / Edit Teams
                </button>
                <button 
                  type="button"
                  className="dropdown-item-btn" 
                  onClick={() => { setShowAddModal(true); setIsMenuOpen(false); }}
                >
                  <FaUserPlus style={{ marginRight: '8px' }} /> Add New Player Entry
                </button>
              </div>

              <div className="dropdown-section">
                <h4>Automated Shows</h4>
                {isIntroRunning ? (
                  <button type="button" className="dropdown-item-btn stop-show-btn" onClick={() => { stopAutoIntroSequence(); setIsMenuOpen(false); }}>
                    ⏹ Stop Intro Show
                  </button>
                ) : (
                  <button type="button" className="dropdown-item-btn start-show-btn" onClick={() => { startAutoIntroSequence(); setIsMenuOpen(false); }}>
                    ▶ Run Team Intro Show (10s)
                  </button>
                )}
              </div>

              <div className="dropdown-section">
                <h4>Database & Security</h4>
                <button type="button" className="dropdown-item-btn" onClick={() => { setShowDrawer(true); setIsMenuOpen(false); }}>
                  🛠 Emergency Options
                </button>
                <button type="button" className="dropdown-item-btn logout-btn-item" onClick={handleLogout}>
                  🔒 Lock Board
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="admin-stats-grid">
        <div className="stat-box-admin">
          <FaTrophy className="stat-admin-icon gold-glow" />
          <div>
            <span className="stat-admin-label">Total Draft Pool</span>
            <h3>{totalPlayersCount} Players</h3>
          </div>
        </div>
        <div className="stat-box-admin">
          <FaCoins className="stat-admin-icon cyan-glow" />
          <div>
            <span className="stat-admin-label">Players Sold</span>
            <h3>{soldCount} Sold</h3>
          </div>
        </div>
        <div className="stat-box-admin">
          <RiShieldUserLine className="stat-admin-icon orange-glow" />
          <div>
            <span className="stat-admin-label">Passed Pool</span>
            <h3>{unsoldCount} Unsold</h3>
          </div>
        </div>
      </div>

      <div className="admin-console-grid">
        
        <div className="admin-column-main">
          <div className="live-player-controller-card">
            <div className="card-header-badge">
              <FaCrown color="#FFD54F" />
              <h3>Update Player Purchase Status</h3>
            </div>

            <form onSubmit={handleSaveUpdate} className="admin-manual-update-form">
              <div className="form-row" ref={searchContainerRef} style={{ position: 'relative' }}>
                <label>Select Active Player</label>
                <div style={{ position: 'relative' }}>
                  <input 
                    type="text" 
                    placeholder="Search by name or ID..." 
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
                        clearLiveLocalStorage();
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
                  <span className="match-found-alert">
                    ✓ Match Found (ID: {selectedPlayerId}) {getStatus(activePlayers.find(p => p.id === Number(selectedPlayerId))) === 'Upcoming' && " [Nominated Next]"}
                  </span>
                ) : playerSearchText ? (
                  <span className="match-error-alert">
                    ⚠ Select a valid player from the list.
                  </span>
                ) : null}
              </div>

              <div className="form-row">
                <label>Draft Status</label>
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
                    <label>Select Bidding Franchise</label>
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
                    <label>Live Bid / Sold Price (INR)</label>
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
                  {updateMutation.isPending ? "Syncing..." : "Save & Sync Status"}
                </button>

                <button 
                  type="button" 
                  onClick={handleNominateNext}
                  className="nominate-next-btn"
                  disabled={!selectedPlayerId || nominateMutation.isPending}
                >
                  {nominateMutation.isPending ? "Syncing..." : "Nominate Next"}
                </button>
              </div>
            </form>
          </div>
        </div>

        <div className="admin-column-sidebar">
          <div className="upcoming-queue-card">
            <div className="card-header-badge">
              <RiShieldUserLine color="#00E5FF" />
              <h3>Franchise Budgets & Roster</h3>
            </div>
            
            <div className="teams-vertical-budget-list">
              {activeTeams.map((team) => {
                const teamPlayersList = activePlayers.filter(p => 
                  p.buyerTeam && 
                  p.buyerTeam.toLowerCase() === team.name?.toLowerCase() &&
                  (getStatus(p).toLowerCase() === 'sold' || getStatus(p).toLowerCase() === 'retained')
                );

                const dynamicSpent = teamPlayersList.reduce((sum, p) => sum + getPrice(p), 0);
                const remainingPurse = (team.totalPurse || INITIAL_PURSE) - dynamicSpent;

                return (
                  <div key={team.id || team.name} className="mini-budget-card">
                    <div className="mini-budget-card-header">
                      <img src={TEAMS_CONFIG[team.name]?.logo || team.logoUrl || team.logo} alt="" className="budget-team-logo" />
                      <div>
                        <h4>{team.name}</h4>
                        <span>Spent: <strong>{formatMoney(dynamicSpent)}</strong></span>
                      </div>
                      
                      <button 
                        type="button"
                        onClick={() => setBroadcastLayout('SINGLE_TEAM_SQUAD', team.name)}
                        className="show-squad-on-stream-btn"
                      >
                        Show Squad
                      </button>
                      <button 
                        type="button"
                        onClick={() => setBroadcastLayout('FRANCHISE_INTRO', team.name)}
                        className="show-squad-intro-on-stream-btn"
                        style={{ right: '90px', background: 'rgba(249, 208, 48, 0.1)', color: '#F9D030', borderColor: 'rgba(249, 208, 48, 0.2)' }}
                      >
                        Intro Team
                      </button>
                    </div>
                    
                    <div className="mini-budget-roster-subgroup">
                      <div className="roster-list-title">Bought ({teamPlayersList.length}):</div>
                      {teamPlayersList.length > 0 ? (
                        <div className="mini-player-bullet-grid">
                          {teamPlayersList.map(player => {
                            const isIcon = player.isIconPlayer === true;
                            return (
                              <span key={player.id} className="player-bullet flex-bullet-row">
                                <span className="bullet-text">
                                  • [{player.id}] {player.playerName} {getStatus(player).toLowerCase() === 'retained' && "👑"}{' '}
                                  <span className="mini-text">({formatMoney(getPrice(player))})</span>
                                </span>
                                <button 
                                  type="button" 
                                  className={`icon-star-toggle-btn ${isIcon ? 'is-icon' : ''}`}
                                  onClick={() => handleToggleIconPlayer(player)}
                                  title="Mark as Franchise Icon Player (One allowed per team)"
                                  disabled={toggleIconMutation.isPending}
                                >
                                  <FaStar />
                                </button>
                              </span>
                            );
                          })}
                        </div>
                      ) : (
                        <span className="no-squad-text"><FaUserMinus /> Empty Squad</span>
                      )}
                    </div>

                    <div className="mini-budget-values">
                      <span>Left: <strong className="green-accent">{formatMoney(remainingPurse)}</strong></span>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>

      </div>

      <div className="admin-team-budgets-section">
        <div className="section-title-bar" style={{ position: 'sticky', top: 0, zIndex: 10, backgroundColor: '#0f172a', padding: '10px 0' }}>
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
                    <tr key={player.id} className={`db-row status-${pStatus.toLowerCase()} ${player.isIconPlayer ? 'icon-player-row' : ''}`}>
                      <td style={{ fontWeight: 'bold', color: '#64748b' }}>#{player.id}</td>
                      <td>
                        <strong className="table-pname">
                          {player.playerName}
                          {isForeignPlayer(player.nationality) && (
                            <span style={{ marginLeft: '6px', fontSize: '10px', background: 'rgba(239, 83, 80, 0.15)', border: '1px solid #EF5350', color: '#EF5350', padding: '2px 6px', borderRadius: '4px' }}>
                              FOREIGN
                            </span>
                          )}
                          {player.isIconPlayer && (
                            <span style={{ marginLeft: '6px', fontSize: '10px', background: 'rgba(253, 224, 71, 0.15)', border: '1px solid #FDE047', color: '#FDE047', padding: '2px 6px', borderRadius: '4px' }}>
                              ★ ICON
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
                          {!player.isIconPlayer && (
                            <button 
                              type="button"
                              onClick={() => handleSelectFromTable(player)}
                              className={`table-action-btn select-btn ${selectedPlayerId === player.id.toString() ? 'active' : ''}`}
                            >
                              {selectedPlayerId === player.id.toString() ? 'Selected' : 'Select'}
                            </button>
                          )}

                          <button 
                            type="button"
                            onClick={() => handleOpenEditModal(player)}
                            className="table-action-btn edit-btn"
                            style={{ backgroundColor: '#29B6F6', color: '#fff' }}
                            title="Edit details"
                          >
                            <FaEdit />
                          </button>

                          <button 
                            type="button"
                            onClick={() => handleDeletePlayerClick(player.id, player.playerName)}
                            className="table-action-btn delete-btn"
                            style={{ backgroundColor: '#EF5350', color: '#fff' }}
                            title="Delete player"
                            disabled={deletePlayerMutation.isPending}
                          >
                            <FaTrashAlt />
                          </button>

                          {!player.isIconPlayer && (pStatus === 'Unprocessed' || pStatus === 'Unsold') && (
                            <button 
                              type="button"
                              onClick={() => nominateMutation.mutate({ playerId: player.id, token: adminToken })}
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

      {/* Dynamic Team Administration Modal */}
      {showTeamModal && (
        <div className="emergency-overlay">
          <div className="emergency-panel-card crude-modal-card" style={{ maxWidth: '640px' }}>
            <div className="drawer-header">
              <h3>Configure Franchises</h3>
              <button type="button" className="close-drawer-btn" onClick={() => { setShowTeamModal(false); setEditingTeamId(null); setTeamForm({ name: '', shortName: '', ownerName: '', totalPurse: 100000 }); }}>
                <FaTimes />
              </button>
            </div>
            
            <div style={{ padding: '15px' }}>
              <div style={{ maxHeight: '180px', overflowY: 'auto', marginBottom: '20px', background: '#0f172a', padding: '10px', borderRadius: '6px' }}>
                <table style={{ width: '100%', fontSize: '0.8rem', borderCollapse: 'collapse', textAlign: 'left' }}>
                  <thead>
                    <tr style={{ color: '#94a3b8', borderBottom: '1px solid #334155' }}>
                      <th style={{ padding: '6px' }}>Team Name</th>
                      <th style={{ padding: '6px' }}>Code</th>
                      <th style={{ padding: '6px' }}>Owner</th>
                      <th style={{ padding: '6px' }}>Purse Limit</th>
                      <th style={{ padding: '6px', textAlign: 'right' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {activeTeams.map(t => (
                      <tr key={t.id} style={{ borderBottom: '1px solid #1e293b' }}>
                        <td style={{ padding: '6px' }}><strong>{t.name}</strong></td>
                        <td style={{ padding: '6px' }}>{t.shortName || 'N/A'}</td>
                        <td style={{ padding: '6px', color: '#10b981' }}>{t.ownerName || 'N/A'}</td>
                        <td style={{ padding: '6px' }}>{formatMoney(t.totalPurse || 100000)}</td>
                        <td style={{ padding: '6px', textAlign: 'right' }}>
                          <button 
                            type="button"
                            onClick={() => handleEditTeam(t)} 
                            style={{ padding: '2px 6px', background: '#29B6F6', border: 'none', color: '#fff', borderRadius: '4px', cursor: 'pointer', marginRight: '4px' }}
                          >
                            Edit
                          </button>
                          <button 
                            type="button"
                            onClick={() => handleDeleteTeam(t.id, t.name)} 
                            style={{ padding: '2px 6px', background: '#EF5350', border: 'none', color: '#fff', borderRadius: '4px', cursor: 'pointer' }}
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <form onSubmit={handleTeamSubmit} className="modal-form-layout">
                <h4>{editingTeamId ? 'Update Franchise Settings' : 'Register New Franchise'}</h4>
                <div className="form-row">
                  <label>Team/Franchise Name *</label>
                  <input 
                    type="text" 
                    value={teamForm.name}
                    onChange={(e) => setTeamForm({...teamForm, name: e.target.value})}
                    required
                    placeholder="e.g. Best Friends"
                  />
                </div>
                <div className="form-row">
                  <label>Short Identifier Code</label>
                  <input 
                    type="text" 
                    value={teamForm.shortName}
                    onChange={(e) => setTeamForm({...teamForm, shortName: e.target.value})}
                    placeholder="e.g. BF"
                  />
                </div>
                <div className="form-row">
                  <label>Owner Name (Acts as the mobile login passcode)</label>
                  <input 
                    type="text" 
                    value={teamForm.ownerName}
                    onChange={(e) => setTeamForm({...teamForm, ownerName: e.target.value})}
                    placeholder="e.g. Saravanan"
                  />
                </div>
                <div className="form-row">
                  <label>Total Allocated Purse Budget (INR) *</label>
                  <input 
                    type="number" 
                    value={teamForm.totalPurse}
                    onChange={(e) => setTeamForm({...teamForm, totalPurse: Number(e.target.value) || 0})}
                    required
                  />
                </div>

                <div className="modal-actions-container" style={{ display: 'flex', gap: '10px' }}>
                  <button type="submit" className="save-update-btn">
                    {editingTeamId ? 'Save Changes' : 'Create Team'}
                  </button>
                  {editingTeamId && (
                    <button 
                      type="button" 
                      className="nominate-next-btn"
                      onClick={() => { setEditingTeamId(null); setTeamForm({ name: '', shortName: '', ownerName: '', totalPurse: 100000 }); }}
                    >
                      Cancel Edit
                    </button>
                  )}
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* ADD PLAYER MODAL */}
      {showAddModal && (
        <div className="emergency-overlay">
          <div className="emergency-panel-card crude-modal-card">
            <div className="drawer-header">
              <h3>Add New Player Entry</h3>
              <button className="close-drawer-btn" onClick={() => setShowAddModal(false)}>
                <FaTimes />
              </button>
            </div>
            <form onSubmit={handleAddPlayerSubmit} className="drawer-body modal-form-layout">
              <div className="form-row">
                <label>Player Name *</label>
                <input 
                  type="text" 
                  value={addForm.playerName}
                  onChange={(e) => setAddForm({...addForm, playerName: e.target.value})}
                  required
                  placeholder="e.g. MS Dhoni"
                />
              </div>
              <div className="form-row">
                <label>Role</label>
                <select 
                  value={addForm.role}
                  onChange={(e) => setAddForm({...addForm, role: e.target.value})}
                >
                  <option value="Batsman">Batsman</option>
                  <option value="Bowler">Bowler</option>
                  <option value="All-Rounder">All-Rounder</option>
                  <option value="Wicket-Keeper">Wicket-Keeper</option>
                </select>
              </div>
              <div className="form-row">
                <label>Base Price (INR)</label>
                <input 
                  type="number" 
                  value={addForm.basePrice}
                  onChange={(e) => setAddForm({...addForm, basePrice: Number(e.target.value) || 0})}
                  required
                />
              </div>
              <div className="form-row">
                <label>Nationality</label>
                <input 
                  type="text" 
                  value={addForm.nationality}
                  onChange={(e) => setAddForm({...addForm, nationality: e.target.value})}
                />
              </div>
              <div className="form-row">
                <label>Initial Status</label>
                <select 
                  value={addForm.status}
                  onChange={(e) => setAddForm({...addForm, status: e.target.value})}
                >
                  <option value="Unprocessed">Unprocessed</option>
                  <option value="Upcoming">Upcoming</option>
                  <option value="Unsold">Unsold</option>
                </select>
              </div>

              <div className="modal-actions-container">
                <button type="submit" className="save-update-btn" disabled={addPlayerMutation.isPending}>
                  {addPlayerMutation.isPending ? "Adding..." : "Add Player"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT PLAYER DETAILS MODAL */}
      {showEditModal && (
        <div className="emergency-overlay">
          <div className="emergency-panel-card crude-modal-card">
            <div className="drawer-header">
              <h3>Edit Player Details</h3>
              <button className="close-drawer-btn" onClick={() => setShowEditModal(false)}>
                <FaTimes />
              </button>
            </div>
            <form onSubmit={handleEditPlayerSubmit} className="drawer-body modal-form-layout">
              <div className="form-row">
                <label>Player Name *</label>
                <input 
                  type="text" 
                  value={editForm.playerName}
                  onChange={(e) => setEditForm({...editForm, playerName: e.target.value})}
                  required
                />
              </div>
              <div className="form-row">
                <label>Role</label>
                <select 
                  value={editForm.role}
                  onChange={(e) => setEditForm({...editForm, role: e.target.value})}
                >
                  <option value="Batsman">Batsman</option>
                  <option value="Bowler">Bowler</option>
                  <option value="All-Rounder">All-Rounder</option>
                  <option value="Wicket-Keeper">Wicket-Keeper</option>
                </select>
              </div>
              <div className="form-row">
                <label>Base Price (INR)</label>
                <input 
                  type="number" 
                  value={editForm.basePrice}
                  onChange={(e) => setEditForm({...editForm, basePrice: Number(e.target.value) || 0})}
                  required
                />
              </div>
              <div className="form-row">
                <label>Nationality</label>
                <input 
                  type="text" 
                  value={editForm.nationality}
                  onChange={(e) => setEditForm({...editForm, nationality: e.target.value})}
                />
              </div>
              <div className="form-row">
                <label>Status</label>
                <select 
                  value={editForm.status}
                  onChange={(e) => setEditForm({...editForm, status: e.target.value})}
                >
                  <option value="Unprocessed">Unprocessed</option>
                  <option value="Upcoming">Upcoming</option>
                  <option value="Sold">Sold</option>
                  <option value="Retained">Retained</option>
                  <option value="Unsold">Unsold</option>
                </select>
              </div>

              {(editForm.status === 'Sold' || editForm.status === 'Retained') && (
                <>
                  <div className="form-row">
                    <label>Buyer Team</label>
                    <select 
                      value={editForm.buyerTeam}
                      onChange={(e) => setEditForm({...editForm, buyerTeam: e.target.value})}
                    >
                      <option value="None">None</option>
                      {activeTeams.map(t => (
                        <option key={t.id || t.name} value={t.name}>{t.name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="form-row">
                    <label>Sold Price (INR)</label>
                    <input 
                      type="number" 
                      value={editForm.soldPrice}
                      onChange={(e) => setEditForm({...editForm, soldPrice: Number(e.target.value) || 0})}
                    />
                  </div>
                </>
              )}
              <div className="form-row">
                <label>Hand</label>
                <select
                  value={editForm.hand}
                  onChange={(e) => setEditForm({...editForm, hand: e.target.value})}
                >
                  <option value="Right Hand">Right Hand</option>
                  <option value="Left Hand">Left Hand</option>
                </select>
              </div>

              <div className="form-row">
                <label>Age</label>
                <input
                  type="number"
                  value={editForm.age}
                  onChange={(e) => setEditForm({...editForm, age: Number(e.target.value) || 0})}
                />
              </div>

              <div className="form-row">
                <label>Photo</label>
                <input
                  type="text"
                  value={editForm.photo}
                  onChange={(e) => setEditForm({...editForm, photo: e.target.value})}
                  placeholder="1.png"
                />
              </div>

              <div className="form-row">
                <label className="checkbox-label" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <input
                    type="checkbox"
                    checked={editForm.isIconPlayer || false}
                    onChange={(e) =>
                      setEditForm({
                        ...editForm,
                        isIconPlayer: e.target.checked
                      })
                    }
                  />
                  Set as Icon Player (Replaces previous icon player on team)
                </label>
              </div>

              <div className="form-row">
                <label>Season</label>
                <input
                  type="text"
                  value={editForm.season}
                  onChange={(e) => setEditForm({...editForm, season: e.target.value})}
                  placeholder="MPL 2026"
                />
              </div>

              <div className="modal-actions-container">
                <button type="submit" className="save-update-btn" disabled={editPlayerMutation.isPending}>
                  {editPlayerMutation.isPending ? "Updating..." : "Save Details"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* SYSTEM CONTROL DRAWERS */}
      {showDrawer && (
        <div className="emergency-overlay">
          <div className="emergency-panel-card">
            <div className="drawer-header">
              <h3>SYSTEM CONTROL PANEL</h3>
              <button type="button" className="close-drawer-btn" onClick={() => { setShowDrawer(false); }}>
                <FaTimes />
              </button>
            </div>
            <div className="drawer-body">
              <p className="drawer-alert-text">Use these parameters to override database constraints during discrepancies.</p>
              
              <div className="emergency-action-group">
                <h4>Upload Team to Database</h4>
                <button type="button" className="emergency-btn excel-upload-btn">
                  <FaFileExcel />
                  <NavLink to='/createteam' className="drawer-nav-link"> Team Upload </NavLink>
                </button>
              </div>

              <div className="emergency-action-group">
                <h4>Batch Player CSV Upload</h4>
                <div className="file-upload-input-wrapper">
                  <input 
                    type="file" 
                    accept=".csv" 
                    id="csv-file-selector" 
                    onChange={handleCSVUploadChange}
                    style={{ display: 'none' }}
                  />
                  <label htmlFor="csv-file-selector" className="emergency-btn excel-upload-btn" style={{ cursor: 'pointer' }}>
                    <FaFileExcel /> Select and Upload CSV File
                  </label>
                </div>
                {csvUploadMutation.isPending && <span className="upload-loading-text">Parsing and uploading players...</span>}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminAuction;