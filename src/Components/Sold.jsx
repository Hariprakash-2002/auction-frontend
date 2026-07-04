import React, { useEffect, useRef, useState } from 'react';
import './Sold.css'

function PremiumSoldCelebration({
  activePlayer,
  isRecordBuy,
  dynamicBuyerTeam,
  dynamicBidAmount,
  teams,
  getTeamColor,
  getLocalPlayerPhoto,
  handleImageError,
  formatMoney
}) {
  const canvasRef = useRef(null);
  const audioCtxRef = useRef(null);

  // Animation CSS class states
  const [cardClass, setCardClass] = useState('');
  const [bannerClass, setBannerClass] = useState('');
  const [avatarClass, setAvatarClass] = useState('');
  const [nameClass, setNameClass] = useState('');
  const [resultsClass, setResultsClass] = useState('');
  const [badgeClass, setBadgeClass] = useState('');
  const [sweeperClass, setSweeperClass] = useState('');
  const [shakeClass, setShakeClass] = useState('');
  
  // Interactive Price Count State
  const [displayedPrice, setDisplayedPrice] = useState(0);
  const [pulseClass, setPulseClass] = useState('');

  // Audio Helpers using Web Audio API (No physical asset dependencies)
  const getAudioContext = () => {
    if (!audioCtxRef.current) {
      audioCtxRef.current = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume();
    }
    return audioCtxRef.current;
  };

  const playSynthBeep = (freq, duration) => {
    try {
      const ctx = getAudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(0.12, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch (e) {
      console.warn('Audio play blocked or unsupported', e);
    }
  };

  const playHammerStrike = () => {
    try {
      const ctx = getAudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.frequency.setValueAtTime(110, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(30, ctx.currentTime + 0.4);
      gain.gain.setValueAtTime(0.8, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.4);
    } catch (e) {}
  };

  const playCrowdCheer = () => {
    try {
      const ctx = getAudioContext();
      const bufferSize = ctx.sampleRate * 2.5;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(800, ctx.currentTime);
      filter.Q.setValueAtTime(1.0, ctx.currentTime);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.01, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.15, ctx.currentTime + 0.4);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 2.4);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      noise.start();

      // Simple celebration chords
      const playSting = (delay, freq, duration) => {
        const osc = ctx.createOscillator();
        const gNode = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq, ctx.currentTime + delay);
        gNode.gain.setValueAtTime(0, ctx.currentTime + delay);
        gNode.gain.linearRampToValueAtTime(0.05, ctx.currentTime + delay + 0.05);
        gNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + delay + duration);
        osc.connect(gNode);
        gNode.connect(ctx.destination);
        osc.start(ctx.currentTime + delay);
        osc.stop(ctx.currentTime + delay + duration);
      };
      playSting(0.1, 440, 0.6);
      playSting(0.1, 554.37, 0.6);
      playSting(0.1, 659.25, 0.6);
    } catch (e) {}
  };

  useEffect(() => {
    const timers = [];
    let animationFrameId;

    // --- Particle System Classes ---
    class Confetti {
      constructor(canvasWidth) {
        this.x = canvasWidth / 2 + (Math.random() * 100 - 50);
        this.y = -20;
        this.size = Math.random() * 8 + 6;
        this.weight = Math.random() * 2 + 1.5;
        this.speedX = Math.random() * 6 - 3;
        this.rotation = Math.random() * 360;
        this.rotationSpeed = Math.random() * 4 - 2;
        
        const roll = Math.random();
        if (roll < 0.7) {
          this.color = `hsl(${Math.random() * 10 + 45}, 100%, ${Math.random() * 20 + 50}%)`; // Gold
        } else if (roll < 0.9) {
          this.color = '#ffffff'; // White
        } else {
          this.color = '#ff2952'; // Team Color accent
        }
      }
      update() {
        this.y += this.weight;
        this.x += this.speedX;
        this.rotation += this.rotationSpeed;
      }
      draw(c) {
        c.save();
        c.translate(this.x, this.y);
        c.rotate((this.rotation * Math.PI) / 180);
        c.fillStyle = this.color;
        c.fillRect(-this.size / 2, -this.size / 2, this.size, this.size);
        c.restore();
      }
    }

    class Firework {
      constructor(x, y, angle, speed, color) {
        this.x = x;
        this.y = y;
        this.angle = angle;
        this.speed = speed;
        this.friction = 0.96;
        this.gravity = 0.12;
        this.alpha = 1;
        this.decay = Math.random() * 0.015 + 0.01;
        this.color = color;
      }
      update() {
        this.speed *= this.friction;
        this.x += Math.cos(this.angle) * this.speed;
        this.y += Math.sin(this.angle) * this.speed + this.gravity;
        this.alpha -= this.decay;
      }
      draw(c) {
        c.save();
        c.globalAlpha = this.alpha;
        c.fillStyle = this.color;
        c.beginPath();
        c.arc(this.x, this.y, 3, 0, Math.PI * 2);
        c.fill();
        c.restore();
      }
    }

    let confettiArray = [];
    let fireworkArray = [];

    const handleResize = () => {
      if (canvasRef.current) {
        canvasRef.current.width = window.innerWidth;
        canvasRef.current.height = window.innerHeight;
      }
    };
    window.addEventListener('resize', handleResize);
    handleResize();

    const spawnConfetti = () => {
      if (!canvasRef.current) return;
      for (let i = 0; i < 150; i++) {
        confettiArray.push(new Confetti(canvasRef.current.width));
      }
    };

    const spawnFirework = (x, y, color = '#ffd700') => {
      const count = 40;
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 / count) * i + Math.random() * 0.4;
        const speed = Math.random() * 8 + 4;
        fireworkArray.push(new Firework(x, y, angle, speed, color));
      }
    };

    const renderLoop = () => {
      if (!canvasRef.current) return;
      const ctx = canvasRef.current.getContext('2d');
      ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);

      for (let i = confettiArray.length - 1; i >= 0; i--) {
        confettiArray[i].update();
        confettiArray[i].draw(ctx);
        if (confettiArray[i].y > canvasRef.current.height) {
          confettiArray.splice(i, 1);
        }
      }

      for (let i = fireworkArray.length - 1; i >= 0; i--) {
        fireworkArray[i].update();
        fireworkArray[i].draw(ctx);
        if (fireworkArray[i].alpha <= 0) {
          fireworkArray.splice(i, 1);
        }
      }
      animationFrameId = requestAnimationFrame(renderLoop);
    };
    animationFrameId = requestAnimationFrame(renderLoop);

    // --- TIMELINE ORCHESTRATION ---

    // 0.0s Beep Countdown Once
    playSynthBeep(440, 0.15);

    // 0.2s Card Rises with Bounce
    timers.push(setTimeout(() => {
      setCardClass('anim-entrance-card');
      playSynthBeep(440, 0.15);
    }, 200));

    // 0.4s SOLD Banner Slams Diagonally
    timers.push(setTimeout(() => {
      setBannerClass('anim-banner-slam');
    }, 400));

    // 0.8s Camera Shake
    timers.push(setTimeout(() => {
      setShakeClass('camera-shake');
    }, 800));

    timers.push(setTimeout(() => {
      setShakeClass('');
    }, 880));

    // 0.9s Hammer sound
    timers.push(setTimeout(() => {
      playHammerStrike();
    }, 900));

    // 1.0s Gold Flash across card + Image/Name elements fade in
    timers.push(setTimeout(() => {
      setSweeperClass('trigger-sweep');
      setAvatarClass('anim-avatar-reveal');
      setNameClass('anim-name-reveal');
      setResultsClass('anim-results-reveal');
    }, 1000));

    // 1.2s Confetti explodes + Audio Crowd Sting
    timers.push(setTimeout(() => {
      spawnConfetti();
      playCrowdCheer();
    }, 1200));

    // 1.4s Player image zooms slightly
    timers.push(setTimeout(() => {
      setAvatarClass(prev => `${prev} zoom-in-trigger`);
    }, 1400));

    // 1.6s Team logo slides in
    timers.push(setTimeout(() => {
      setBadgeClass('anim-badge-slide');
    }, 1600));

    // 1.8s Price counts up
    timers.push(setTimeout(() => {
      const duration = 800;
      const startTime = performance.now();
      const endVal = dynamicBidAmount;

      const runCount = (now) => {
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const currentVal = Math.floor(eased * endVal);

        setDisplayedPrice(currentVal);
        setPulseClass('pulse-update');
        setTimeout(() => setPulseClass(''), 80);

        if (progress < 1) {
          requestAnimationFrame(runCount);
        } else {
          setDisplayedPrice(endVal);
        }
      };
      requestAnimationFrame(runCount);
    }, 1800));

    // 2.5s Fireworks continue
    timers.push(setTimeout(() => {
      if (canvasRef.current) {
        spawnFirework(canvasRef.current.width * 0.25, canvasRef.current.height * 0.35, '#ffd700');
      }
    }, 2500));

    timers.push(setTimeout(() => {
      if (canvasRef.current) {
        spawnFirework(canvasRef.current.width * 0.75, canvasRef.current.height * 0.35, '#ff2952');
      }
    }, 3100));

    // 4.5s Hold screen (Transition to smooth idle float)
    timers.push(setTimeout(() => {
      setCardClass('idle-float-state');
    }, 4500));

    // Cleanup routines
    return () => {
      timers.forEach(clearTimeout);
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, [dynamicBidAmount]);

  const teamColor = getTeamColor(dynamicBuyerTeam, teams.find(t => t.name === dynamicBuyerTeam)?.colorCode);

  return (
    <div className={`fullscreen-container sold-celebration-screen ${isRecordBuy ? 'is-record-buy-bg' : ''}`} id="shakeTarget">
      {/* Absolute canvas context layer */}
      <canvas ref={canvasRef} className="effects-canvas" />

      {/* 1. Background Arena Atmospheric Stage */}
      <div className="stadium-stage">
        <div className="stadium-backdrop"></div>
        <div className="stadium-smoke"></div>
        <div className="spotlight spotlight-left"></div>
        <div className="spotlight spotlight-right"></div>
        <div className="stadium-vignette"></div>
        <div className="slow-lens-flare"></div>
      </div>

      <div className={`sold-celebration-screen ${shakeClass}`}>
        
        {/* Separate floating team badge container */}
        <div className={`team-badge-container ${badgeClass}`} id="teamBadge">
          <div 
            className="celebration-team-logo" 
            style={{ 
              background: `radial-gradient(circle, ${teamColor} 0%, rgba(15, 5, 10, 0.9) 100%)`,
              borderColor: 'var(--col-gold)'
            }}
          >
            {dynamicBuyerTeam ? dynamicBuyerTeam.substring(0, 3).toUpperCase() : 'T2'}
          </div>
        </div>

        <div className="sold-card-glow-wrap">
          
          {/* Animated conic outer border */}
          <div className={`sold-card-border-container ${cardClass}`}>
            
            <div className={`sold-main-card ${isRecordBuy ? 'is-record-buy' : ''}`}>
              
              {/* Dynamic gold lens sweeper layer */}
              <div className={`gold-sweeper-layer ${sweeperClass}`} />

              {/* Banner / Takeover Badge Switch */}
              {isRecordBuy ? (
                <div className={`record-takeover-badge ${bannerClass}`}>
                  <span>RECORD BREAKING BUY!</span>
                </div>
              ) : (
                <div className={`sold-banner-skew ${bannerClass}`}>SOLD</div>
              )}

              {/* Profile Avatar inside Rotating conic border */}
              <div className={`avatar-conic-frame ${avatarClass}`}>
                <div className="avatar-inner-mask">
                  <img 
                    src={getLocalPlayerPhoto(activePlayer.photo)} 
                    alt="" 
                    className="sold-img" 
                    onError={handleImageError}
                  />
                </div>
              </div>

              {/* Name Element */}
              <h2 className={`sold-name-title ${nameClass}`}>{activePlayer.playerName}</h2>

              {/* Dynamic results Strip */}
              <div 
                className={`sold-results-strip ${resultsClass}`} 
                style={{ background: `linear-gradient(90deg, ${teamColor} 0%, #00122e 100%)` }}
              >
                <div className="result-segment">
                  <span className="segment-lbl">FRANCHISE</span>
                  <span className="segment-val">{dynamicBuyerTeam}</span>
                </div>
                <div className="result-segment align-right">
                  <span className="segment-lbl">FINAL PRICE</span>
                  <span className={`segment-val price-highlight ${pulseClass}`}>
                    {formatMoney(displayedPrice)}
                  </span>
                </div>
              </div>

            </div>

          </div>

        </div>

      </div>
    </div>
  );
}

export default PremiumSoldCelebration;