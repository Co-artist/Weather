
import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { WeatherData, WeatherCondition, AIInsight } from './types';
import { WEATHER_THEMES } from './constants';
import { getWeatherInsights } from './services/geminiService';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

const CONDITION_LABELS: Record<WeatherCondition, string> = {
  [WeatherCondition.Sunny]: '晴朗',
  [WeatherCondition.Cloudy]: '多云',
  [WeatherCondition.Rainy]: '下雨',
  [WeatherCondition.Stormy]: '雷暴',
  [WeatherCondition.Snowy]: '下雪',
  [WeatherCondition.Mist]: '薄雾'
};

const REFRESH_INTERVAL = 20;

// 打字机组件
const Typewriter: React.FC<{ text: string }> = ({ text }) => {
  const [displayedText, setDisplayedText] = useState('');
  const [index, setIndex] = useState(0);

  useEffect(() => {
    setDisplayedText('');
    setIndex(0);
  }, [text]);

  useEffect(() => {
    if (index < text.length) {
      const timeout = setTimeout(() => {
        setDisplayedText(prev => prev + text[index]);
        setIndex(prev => prev + 1);
      }, 30);
      return () => clearTimeout(timeout);
    }
  }, [index, text]);

  return <span className="typewriter-cursor">{displayedText}</span>;
};

const getMockWeather = (city: string, baseTemp?: number): WeatherData => {
  const currentBaseTemp = baseTemp ?? 24;
  const variation = (Math.random() - 0.5) * 1.2;
  const newTemp = Math.round((currentBaseTemp + variation) * 10) / 10;
  
  return {
    city,
    temp: newTemp,
    condition: WeatherCondition.Sunny,
    high: 28,
    low: 18,
    humidity: Math.min(100, Math.max(0, 45 + Math.floor(variation * 5))),
    windSpeed: Math.max(0.5, 12 + (variation * 8)).toFixed(1) as any,
    visibility: 10,
    pressure: 1012 + Math.floor(variation * 4),
    forecast: [
      { day: '周一', temp: 25, condition: WeatherCondition.Sunny },
      { day: '周二', temp: 22, condition: WeatherCondition.Cloudy },
      { day: '周三', temp: 19, condition: WeatherCondition.Rainy },
      { day: '周四', temp: 21, condition: WeatherCondition.Cloudy },
      { day: '周五', temp: 26, condition: WeatherCondition.Sunny },
    ],
    hourly: Array.from({ length: 24 }, (_, i) => ({
      time: `${i}:00`,
      temp: Math.floor(Math.random() * (28 - 18 + 1)) + 18
    }))
  };
};

const App: React.FC = () => {
  const [city, setCity] = useState('上海');
  const [weather, setWeather] = useState<WeatherData>(getMockWeather('上海'));
  const [insight, setInsight] = useState<AIInsight | null>(null);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [searchInput, setSearchInput] = useState('');
  const [countdown, setCountdown] = useState(REFRESH_INTERVAL);
  const [lastUpdated, setLastUpdated] = useState<string>(new Date().toLocaleTimeString('zh-CN', { hour12: false }));
  
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // 粒子系统效果
  useEffect(() => {
    const canvas = document.getElementById('weather-particles') as HTMLCanvasElement;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let particles: Particle[] = [];
    const currentCondition = weather.condition;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', resize);
    resize();

    class Particle {
      x: number; y: number; size: number; speedX: number; speedY: number; opacity: number;
      color: string; type: 'circle' | 'line';
      
      constructor() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.opacity = Math.random() * 0.5 + 0.1;
        this.type = 'circle';
        
        // 根据天气初始化粒子特性
        switch(currentCondition) {
          case WeatherCondition.Sunny:
            this.color = `rgba(255, 230, 100, ${this.opacity})`;
            this.size = Math.random() * 3 + 1;
            this.speedX = (Math.random() - 0.5) * 0.4;
            this.speedY = (Math.random() - 0.5) * 0.4;
            break;
          case WeatherCondition.Rainy:
          case WeatherCondition.Stormy:
            this.color = currentCondition === WeatherCondition.Stormy ? `rgba(160, 180, 255, ${this.opacity})` : `rgba(180, 200, 255, ${this.opacity})`;
            this.type = 'line';
            this.size = Math.random() * 15 + 10; // 长度
            this.speedX = (Math.random() - 0.5) * 0.5;
            this.speedY = Math.random() * 12 + 10;
            break;
          case WeatherCondition.Snowy:
            this.color = `rgba(255, 255, 255, ${this.opacity + 0.2})`;
            this.size = Math.random() * 4 + 2;
            this.speedX = Math.sin(Math.random() * Math.PI) * 0.5;
            this.speedY = Math.random() * 1 + 1;
            break;
          case WeatherCondition.Mist:
          case WeatherCondition.Cloudy:
            this.color = `rgba(220, 230, 240, ${this.opacity * 0.5})`;
            this.size = Math.random() * 40 + 20;
            this.speedX = (Math.random() - 0.5) * 0.2;
            this.speedY = (Math.random() - 0.5) * 0.2;
            break;
          default:
            this.color = `rgba(255, 255, 255, ${this.opacity})`;
            this.size = Math.random() * 2 + 1;
            this.speedX = (Math.random() - 0.5) * 0.5;
            this.speedY = Math.random() * 1 + 0.5;
        }
      }

      update() {
        this.y += this.speedY;
        this.x += this.speedX;
        
        // 边界处理
        if (this.y > canvas.height + 20) this.y = -20;
        if (this.y < -20) this.y = canvas.height + 20;
        if (this.x > canvas.width + 20) this.x = -20;
        if (this.x < -20) this.x = canvas.width + 20;
      }

      draw() {
        if (!ctx) return;
        if (this.type === 'circle') {
          ctx.fillStyle = this.color;
          ctx.beginPath();
          ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.strokeStyle = this.color;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(this.x, this.y);
          ctx.lineTo(this.x + this.speedX * 2, this.y + this.size);
          ctx.stroke();
        }
      }
    }

    const init = () => {
      particles = [];
      const particleCount = (currentCondition === WeatherCondition.Mist || currentCondition === WeatherCondition.Cloudy) ? 30 : 80;
      for (let i = 0; i < particleCount; i++) {
        particles.push(new Particle());
      }
    };

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach(p => {
        p.update();
        p.draw();
      });
      animationFrameId = requestAnimationFrame(animate);
    };

    init();
    animate();

    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(animationFrameId);
    };
  }, [weather.condition]);

  const fetchWeather = useCallback(async (targetCity: string, isAutoRefresh = false) => {
    if (isAutoRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    
    await new Promise(r => setTimeout(r, isAutoRefresh ? 1800 : 1200));
    
    const mock = getMockWeather(targetCity, weather.city === targetCity ? weather.temp : undefined);
    const lowerCity = targetCity.toLowerCase();
    
    // 模拟不同城市的天气条件
    if (lowerCity.includes('伦敦') || lowerCity.includes('london')) mock.condition = WeatherCondition.Rainy;
    if (lowerCity.includes('北京')) mock.condition = WeatherCondition.Cloudy;
    if (lowerCity.includes('哈尔滨')) mock.condition = WeatherCondition.Snowy;
    if (lowerCity.includes('成都')) mock.condition = WeatherCondition.Mist;
    
    setWeather(mock);
    setLastUpdated(new Date().toLocaleTimeString('zh-CN', { hour12: false }));
    
    const aiInsight = await getWeatherInsights(mock);
    setInsight(aiInsight);
    
    setLoading(false);
    setRefreshing(false);
    setCountdown(REFRESH_INTERVAL);
  }, [weather.city, weather.temp]);

  const handleLocate = () => {
    if ("geolocation" in navigator) {
      setLoading(true);
      navigator.geolocation.getCurrentPosition(
        () => fetchWeather("当前位置"),
        () => setLoading(false)
      );
    }
  };

  useEffect(() => {
    const counter = setInterval(() => {
      setCountdown((prev) => (prev <= 1 ? REFRESH_INTERVAL : prev - 1));
    }, 1000);

    timerRef.current = setInterval(() => {
      fetchWeather(city, true);
    }, REFRESH_INTERVAL * 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      clearInterval(counter);
    };
  }, [city, fetchWeather]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchInput.trim()) {
      setCity(searchInput);
      fetchWeather(searchInput);
      setSearchInput('');
      setCountdown(REFRESH_INTERVAL);
    }
  };

  const theme = WEATHER_THEMES[weather.condition];

  return (
    <div className={`min-h-screen relative z-10 bg-animated bg-gradient-to-br ${theme.bg} transition-all duration-1000 flex flex-col items-center p-4 md:p-8 selection:bg-white/30`}>
      {/* 状态通知栏 */}
      <div className={`fixed top-0 left-0 w-full z-50 transition-all duration-500 overflow-hidden ${refreshing ? 'h-1.5 bg-white/40' : 'h-0'}`}>
        <div className="h-full bg-white shadow-[0_0_10px_#fff] w-1/3 animate-[loading_2s_infinite_linear]"></div>
      </div>

      <header className="w-full max-w-6xl flex flex-col md:flex-row justify-between items-center gap-6 mb-12 reveal">
        <div className="flex items-center gap-4 group cursor-pointer">
          <div className="w-16 h-16 bg-white/10 rounded-2xl flex items-center justify-center backdrop-blur-3xl border border-white/20 shadow-2xl group-hover:rotate-[15deg] transition-all duration-500">
             <div className="w-10 h-10">{theme.icon}</div>
          </div>
          <div>
            <h1 className="text-4xl font-black tracking-tighter shimmer-text">天脉 AI</h1>
            <p className="text-[10px] text-white/50 tracking-[0.4em] font-black uppercase">Atmospheric OS 2.5</p>
          </div>
        </div>
        
        <div className="flex flex-col md:flex-row items-center gap-4 w-full md:w-auto">
          <div className="flex items-center gap-5 px-6 py-3.5 glass rounded-2xl border border-white/10 shadow-2xl hover:bg-white/10 transition-all">
            <div className="flex items-center gap-2.5">
              <span className="relative flex h-3.5 w-3.5">
                <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${refreshing ? 'bg-amber-400' : 'bg-emerald-400'}`}></span>
                <span className={`relative inline-flex rounded-full h-3.5 w-3.5 ${refreshing ? 'bg-amber-500' : 'bg-emerald-500'}`}></span>
              </span>
              <span className="text-[11px] font-black uppercase tracking-widest text-white/90">
                {refreshing ? '正在计算核心数据' : `下一次脉冲: ${countdown}s`}
              </span>
            </div>
            <div className="h-5 w-[1px] bg-white/20"></div>
            <span className="text-[10px] font-black text-white/40 tabular-nums">SYNC: {lastUpdated}</span>
          </div>

          <form onSubmit={handleSearch} className="relative w-full md:w-80 group">
            <input 
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="搜索全球大气监测站..."
              className="w-full px-6 py-4.5 rounded-2xl glass-dark text-white placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-white/40 transition-all border border-white/10 group-hover:border-white/25 shadow-xl"
            />
            <button type="button" onClick={handleLocate} className="absolute right-14 top-1/2 -translate-y-1/2 text-white/30 hover:text-white hover:scale-110 transition-all" title="定位当前位置">
              <svg className="w-5.5 h-5.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
            </button>
            <button type="submit" className="absolute right-5 top-1/2 -translate-y-1/2 text-white/80 hover:text-white transition-transform active:scale-90">
              <svg className="w-6.5 h-6.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
            </button>
          </form>
        </div>
      </header>

      <main className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-3 gap-8 pb-20">
        <section className="lg:col-span-2 flex flex-col gap-8">
          {/* 主面板 */}
          <div className="glass rounded-[4.5rem] p-12 md:p-20 relative overflow-hidden group shadow-[0_40px_100px_rgba(0,0,0,0.4)] border border-white/20 reveal [animation-delay:0.1s]">
            <div className={`scanline ${refreshing ? 'animate-scan' : ''}`}></div>
            
            <div className="absolute top-0 right-0 -mr-24 -mt-24 w-[35rem] h-[35rem] bg-white/5 rounded-full blur-[140px] pointer-events-none group-hover:bg-white/15 transition-all duration-[3000ms]"></div>
            
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center relative z-10">
              <div className="space-y-8">
                <div className="flex items-center gap-4">
                   <span className="px-5 py-2 bg-white/10 rounded-full text-[11px] font-black tracking-[0.3em] uppercase border border-white/10 shadow-lg backdrop-blur-md">NODE: ENCRYPTED</span>
                   <span className="text-lg font-bold text-white/60 font-serif italic">{new Date().toLocaleDateString('zh-CN', { weekday: 'long', month: 'long', day: 'numeric' })}</span>
                </div>
                <h2 className="text-8xl md:text-[10rem] font-black tracking-tighter leading-none transition-all duration-700 group-hover:-translate-y-2">{weather.city}</h2>
                <div className="flex items-center gap-8">
                  <div className="px-10 py-4 glass rounded-full text-3xl font-black shadow-[inset_0_2px_15px_rgba(255,255,255,0.25)] hover:scale-105 transition-transform">
                    {CONDITION_LABELS[weather.condition]}
                  </div>
                  <div className="text-2xl font-bold text-white/40 tracking-widest uppercase">
                    <span className="text-white shimmer-text font-black">HI {weather.high}°</span> <span className="mx-4 opacity-10 font-thin">/</span> LO {weather.low}°
                  </div>
                </div>
              </div>
              
              <div className="mt-20 md:mt-0 flex flex-col items-center">
                <div className="w-56 h-56 md:w-72 md:h-72 float-animation drop-shadow-[0_40px_80px_rgba(255,255,255,0.4)] transition-transform group-hover:scale-110 duration-1000">
                  {theme.icon}
                </div>
                <div className={`text-[10rem] md:text-[14rem] font-black mt-6 tabular-nums transition-all duration-1000 ${refreshing ? 'scale-110 blur-md opacity-20 rotate-3' : 'scale-100 opacity-100 rotate-0'}`}>
                  {weather.temp}<span className="text-6xl md:text-8xl align-top inline-block mt-16 ml-3 opacity-80">°</span>
                </div>
              </div>
            </div>

            {insight && !loading && (
              <div className={`mt-24 pt-20 border-t border-white/10 grid grid-cols-1 md:grid-cols-2 gap-20 relative z-10 transition-all duration-1000 ${refreshing ? 'opacity-10 translate-y-8 blur-lg' : 'opacity-100 translate-y-0 blur-0'}`}>
                <div className="space-y-8">
                  <h3 className="text-[12px] uppercase tracking-[0.5em] font-black text-white/30 flex items-center gap-4">
                    <div className="w-3 h-3 bg-cyan-400 rounded-full animate-pulse shadow-[0_0_20px_rgba(34,211,238,0.9)]"></div>
                    AI 深度感知矩阵
                  </h3>
                  <p className="text-3xl font-bold leading-[1.4] text-white/95 font-serif min-h-[100px]">
                    “<Typewriter text={insight.summary} />”
                  </p>
                  <div className="flex items-center gap-6 px-7 py-4 bg-white/5 rounded-[2rem] border border-white/10 w-fit shadow-inner group/score">
                     <span className="text-[11px] font-black text-white/40 uppercase tracking-[0.2em]">探险适配度</span>
                     <div className="w-40 h-3 bg-white/10 rounded-full overflow-hidden">
                        <div className="h-full bg-gradient-to-r from-cyan-400 via-blue-500 to-indigo-600 transition-all duration-[3000ms] ease-out shadow-[0_0_15px_rgba(34,211,238,0.6)]" style={{ width: `${insight.adventureScore}%` }}></div>
                     </div>
                     <span className="text-lg font-black text-cyan-400 tabular-nums group-hover/score:scale-125 transition-transform">{insight.adventureScore}%</span>
                  </div>
                </div>
                <div className="grid grid-cols-1 gap-8">
                   <div className="glass-dark p-10 rounded-[3rem] border border-white/5 hover:border-white/25 transition-all hover:-translate-y-2 shadow-2xl group/card">
                     <div className="flex justify-between items-center mb-4">
                        <span className="text-[12px] text-white/30 font-black tracking-[0.4em] uppercase">动态穿搭核心</span>
                        <div className="w-8 h-1 bg-white/10 rounded-full group-hover/card:w-16 transition-all duration-500"></div>
                     </div>
                     <p className="text-lg font-medium leading-relaxed text-white/80">{insight.dressCode}</p>
                   </div>
                   <div className="glass-dark p-10 rounded-[3rem] border border-white/5 hover:border-white/25 transition-all hover:-translate-y-2 shadow-2xl group/card">
                     <div className="flex justify-between items-center mb-4">
                        <span className="text-[12px] text-white/30 font-black tracking-[0.4em] uppercase">时空体验策略</span>
                        <div className="w-8 h-1 bg-white/10 rounded-full group-hover/card:w-16 transition-all duration-500"></div>
                     </div>
                     <p className="text-lg font-medium leading-relaxed text-white/80">{insight.lifestyleTip}</p>
                   </div>
                </div>
              </div>
            )}
            
            {loading && (
               <div className="absolute inset-0 z-40 glass-dark flex items-center justify-center backdrop-blur-3xl">
                 <div className="flex flex-col items-center gap-10">
                    <div className="relative">
                      <div className="w-32 h-32 border-4 border-white/5 rounded-full"></div>
                      <div className="w-32 h-32 border-t-4 border-white rounded-full animate-spin absolute top-0 left-0 shadow-[0_0_20px_#fff]"></div>
                      <div className="w-6 h-6 bg-white rounded-full absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 animate-ping"></div>
                    </div>
                    <span className="text-sm font-black tracking-[0.6em] uppercase shimmer-text">核心重构: 大气建模中...</span>
                 </div>
               </div>
            )}
          </div>

          {/* 可视化趋势 */}
          <div className="glass rounded-[4rem] p-16 h-[32rem] relative overflow-hidden group border border-white/15 shadow-2xl reveal [animation-delay:0.2s]">
            <div className="flex justify-between items-start mb-14 relative z-10">
              <div>
                <h3 className="text-3xl font-black tracking-tighter group-hover:tracking-tight transition-all duration-700">热力流场态势图</h3>
                <p className="text-[11px] text-white/20 uppercase font-black tracking-[0.5em] mt-2">Neural Thermal Vectors (24h Real-time)</p>
              </div>
              <div className="flex gap-2.5 p-3 glass rounded-2xl shadow-inner">
                 {[1,2,3,4].map(i => <div key={i} className="w-2 h-2 rounded-full bg-white/30 animate-pulse" style={{ animationDelay: `${i*0.3}s` }}></div>)}
              </div>
            </div>
            <div className="h-full -mx-10 mt-6">
              <ResponsiveContainer width="100%" height="85%">
                <AreaChart data={weather.hourly}>
                  <defs>
                    <linearGradient id="colorTemp" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#fff" stopOpacity={0.6}/>
                      <stop offset="100%" stopColor="#fff" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="time" hide />
                  <YAxis hide domain={['dataMin - 2', 'dataMax + 2']} />
                  <Tooltip 
                    cursor={{ stroke: 'rgba(255,255,255,0.3)', strokeWidth: 3 }}
                    contentStyle={{ backgroundColor: 'rgba(0,0,0,0.9)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '32px', backdropFilter: 'blur(40px)', padding: '20px 32px', boxShadow: '0 30px 60px rgba(0,0,0,0.7)' }}
                    itemStyle={{ color: '#fff', fontSize: '20px', fontWeight: '900', fontFamily: 'Plus Jakarta Sans' }}
                    labelStyle={{ display: 'none' }}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="temp" 
                    stroke="#fff" 
                    fillOpacity={1} 
                    fill="url(#colorTemp)" 
                    strokeWidth={6} 
                    animationDuration={3000} 
                    animationEasing="ease-out"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </section>

        {/* 侧边感测数据 */}
        <aside className="space-y-10">
          <div className="grid grid-cols-2 gap-8">
             <DetailCard delay="0.3s" label="风向流速" value={`${weather.windSpeed}`} unit="km/h" icon="💨" refreshing={refreshing} />
             <DetailCard delay="0.4s" label="空气湿度" value={`${weather.humidity}`} unit="%" icon="💧" refreshing={refreshing} />
             <DetailCard delay="0.5s" label="大气透度" value={`${weather.visibility}`} unit="km" icon="👁️" refreshing={refreshing} />
             <DetailCard delay="0.6s" label="静止气压" value={`${weather.pressure}`} unit="hPa" icon="🌡️" refreshing={refreshing} />
          </div>

          <div className="glass rounded-[4rem] p-14 border border-white/10 shadow-2xl reveal [animation-delay:0.4s] group/matrix">
            <h3 className="text-3xl font-black mb-12 tracking-tighter group-hover/matrix:shimmer-text">多维时空矩阵</h3>
            <div className="space-y-12">
              {weather.forecast.map((day, i) => (
                <div key={i} className="flex justify-between items-center group cursor-pointer transition-all hover:translate-x-5">
                  <div className="flex flex-col">
                    <span className="font-black text-xl text-white transition-all group-hover:text-cyan-400">{day.day}</span>
                    <span className="text-[11px] text-white/20 font-black uppercase tracking-[0.3em] mt-1">Satellite Outlook</span>
                  </div>
                  <div className="w-14 h-14 opacity-40 group-hover:opacity-100 transition-all group-hover:scale-150 group-hover:-rotate-12 drop-shadow-[0_0_25px_rgba(255,255,255,0.4)]">
                    {WEATHER_THEMES[day.condition].icon}
                  </div>
                  <div className="flex items-baseline gap-4">
                    <span className="text-2xl font-black tabular-nums">{day.temp}°</span>
                    <span className="text-base font-bold text-white/10 tabular-nums">{day.temp - 4}°</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 深度投影 */}
          <div className="glass rounded-[4rem] p-4 overflow-hidden h-72 relative group border border-white/15 shadow-[0_50px_80px_rgba(0,0,0,0.5)] reveal [animation-delay:0.5s]">
             <img 
               key={weather.city + lastUpdated}
               src={`https://picsum.photos/seed/${weather.city + lastUpdated + "high"}/1400/1000`} 
               alt={weather.city} 
               className="w-full h-full object-cover rounded-[3.5rem] brightness-[0.5] group-hover:brightness-110 group-hover:scale-125 transition-all duration-[4000ms] ease-out grayscale group-hover:grayscale-0"
             />
             <div className="absolute inset-0 flex items-end p-12 bg-gradient-to-t from-black/95 via-black/10 to-transparent pointer-events-none">
                <div className="space-y-2">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-3 h-3 bg-rose-500 rounded-full animate-ping"></div>
                    <span className="text-[12px] font-black uppercase tracking-[0.4em] text-white/90 shadow-sm">Environmental Visual Live</span>
                  </div>
                  <p className="text-3xl font-black tracking-tight">{weather.city} 实时环境重叠</p>
                </div>
             </div>
          </div>
        </aside>
      </main>

      <footer className="mt-28 py-20 flex flex-col items-center gap-10 border-t border-white/5 w-full max-w-6xl reveal [animation-delay:0.6s]">
        <div className="flex gap-16 opacity-20 overflow-hidden whitespace-nowrap animate-[marquee_20s_linear_infinite]">
           {['Quantum Telemetry', 'Satellite Uplink: ACTIVE', 'Atmospheric Modeling: VERIFIED', 'Neural Prediction 4.0', 'Global Sensory Grid'].map(tag => (
             <span key={tag} className="text-[12px] font-black uppercase tracking-[0.6em] hover:text-white transition-colors cursor-default whitespace-nowrap">{tag}</span>
           ))}
        </div>
        <div className="text-center space-y-3">
          <p className="text-white/30 text-[14px] font-bold tracking-tight">由 Gemini 3 Pro 深度卷积神经网络提供亚秒级实时大气演算支持</p>
          <div className="flex items-center justify-center gap-4 text-white/10">
            <div className="h-[1px] w-20 bg-current"></div>
            <p className="text-[11px] font-black tracking-[0.4em] uppercase">&copy; {new Date().getFullYear()} SKYPULSE AI ATMOSPHERIC LABORATORIES</p>
            <div className="h-[1px] w-20 bg-current"></div>
          </div>
        </div>
      </footer>
    </div>
  );
};

const DetailCard: React.FC<{ label: string, value: string, unit: string, icon: string, refreshing?: boolean, delay?: string }> = ({ label, value, unit, icon, refreshing, delay }) => (
  <div 
    style={{ animationDelay: delay }}
    className={`reveal glass-dark p-10 rounded-[3.5rem] flex flex-col items-center text-center gap-5 border border-white/5 hover:border-white/20 transition-all duration-700 shadow-2xl group hover:-translate-y-3 hover:shadow-[0_20px_40px_rgba(0,0,0,0.5)] ${refreshing ? 'scale-90 opacity-10 blur-xl translate-y-4' : 'scale-100 opacity-100 translate-y-0'}`}
  >
    <div className={`text-5xl transition-all duration-1000 group-hover:scale-125 group-hover:rotate-[15deg] drop-shadow-[0_5px_15px_rgba(255,255,255,0.2)] ${refreshing ? 'rotate-[180deg] scale-150' : 'rotate-0'}`}>{icon}</div>
    <div className="flex flex-col">
      <div className="flex items-baseline justify-center gap-1.5">
        <span className="text-4xl font-black tabular-nums tracking-tighter shimmer-text">{value}</span>
        <span className="text-[12px] font-bold text-white/30 uppercase tracking-widest">{unit}</span>
      </div>
      <span className="text-[11px] font-black uppercase tracking-[0.4em] text-white/20 mt-3 group-hover:text-white/60 transition-colors duration-500">{label}</span>
    </div>
  </div>
);

export default App;
