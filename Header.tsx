import React, { useState, useRef, useEffect } from 'react';
import { Search, Globe, User, ShoppingCart, ChevronRight, ArrowLeft } from 'lucide-react';

const BRANDS = [
  { name: 'KTM', color: '#FF6600' },
  { name: 'Husqvarna', color: '#002B5E' },
  { name: 'Beta', color: '#E31B23' },
  { name: 'Gas Gas', color: '#CC0000' },
  { name: 'Sherco', color: '#0000FF' },
  { name: 'Rieju', color: '#009933' },
  { name: 'Yamaha', color: '#0033CC' },
  { name: 'BMW', color: '#0066B2' },
  { name: 'Husaberg', color: '#003399' },
  { name: 'Honda', color: '#FF0000' },
  { name: 'Kawasaki', color: '#66FF00' },
];

// Mock data for drill-down
const MODELS: Record<string, string[]> = {
  'KTM': ['Wszystkie', 'EXC 150', 'EXC 250', 'EXC 300', 'EXC-F 250', 'EXC-F 350', 'EXC-F 450', 'EXC-F 500'],
  'Husqvarna': ['Wszystkie', 'TE 150', 'TE 250', 'TE 300', 'FE 250', 'FE 350', 'FE 450', 'FE 501'],
};

const CATEGORIES = ['Wszystkie', 'Osłony Silnika', 'Osłony Chłodnicy', 'Osłony Tarczy Hamulcowej', 'Osłony Dyfuzora'];

type NavLevel = 'root' | 'brand' | 'model';

interface NavState {
  level: NavLevel;
  brand?: string;
  model?: string;
}

export default function Header() {
  const [activePanel, setActivePanel] = useState<string | null>(null);
  const [navState, setNavState] = useState<NavState>({ level: 'root' });
  
  // Animation states
  const [isAnimating, setIsAnimating] = useState(false);
  const [slideDir, setSlideDir] = useState<'left' | 'right' | 'none'>('none');
  
  const hoverTimeout = useRef<NodeJS.Timeout | null>(null);
  const leaveTimeout = useRef<NodeJS.Timeout | null>(null);

  const navigateTo = (newState: NavState, direction: 'forward' | 'backward' | 'fade' = 'forward') => {
    if (direction === 'fade') {
      setIsAnimating(true);
      setSlideDir('none');
      setTimeout(() => {
        setNavState(newState);
        setIsAnimating(false);
      }, 150);
      return;
    }

    setIsAnimating(true);
    setSlideDir(direction === 'forward' ? 'left' : 'right');
    
    setTimeout(() => {
      setNavState(newState);
      setSlideDir(direction === 'forward' ? 'right' : 'left');
      
      setTimeout(() => {
        setIsAnimating(false);
        setSlideDir('none');
      }, 30);
    }, 150);
  };

  const handleHoverEnter = (brandName?: string) => {
    if (leaveTimeout.current) clearTimeout(leaveTimeout.current);
    
    const targetState: NavState = brandName ? { level: 'brand', brand: brandName } : { level: 'root' };

    if (activePanel !== 'hover') {
      if (hoverTimeout.current) clearTimeout(hoverTimeout.current);
      hoverTimeout.current = setTimeout(() => {
        setActivePanel('hover');
        setNavState(targetState);
        setIsAnimating(false);
        setSlideDir('none');
      }, 150);
    } else {
      if (navState.level === targetState.level && navState.brand === targetState.brand) return;
      
      if (hoverTimeout.current) clearTimeout(hoverTimeout.current);
      hoverTimeout.current = setTimeout(() => {
        navigateTo(targetState, 'fade');
      }, 150);
    }
  };

  const handleHoverLeave = () => {
    if (hoverTimeout.current) clearTimeout(hoverTimeout.current);
    if (activePanel === 'hover') {
      leaveTimeout.current = setTimeout(() => {
        closePanel();
      }, 250);
    }
  };

  const handleClickElementEnter = (elementName: string) => {
    if (activePanel === 'hover') {
      if (hoverTimeout.current) clearTimeout(hoverTimeout.current);
      if (leaveTimeout.current) clearTimeout(leaveTimeout.current);
      closePanel();
    } else if (activePanel && activePanel !== elementName && ['search', 'lang', 'account', 'cart'].includes(activePanel)) {
      setActivePanel(null);
    }
  };

  const handleLogoEnter = () => {
    if (activePanel === 'hover') {
      if (hoverTimeout.current) clearTimeout(hoverTimeout.current);
      if (leaveTimeout.current) clearTimeout(leaveTimeout.current);
      closePanel();
    } else if (activePanel && ['search', 'lang', 'account', 'cart'].includes(activePanel)) {
      setActivePanel(null);
    }
  }

  const handleIconClick = (panel: string) => {
    if (activePanel === panel) {
      setActivePanel(null);
    } else {
      setActivePanel(panel);
    }
  };

  const closePanel = () => {
    setActivePanel(null);
    setTimeout(() => {
      setNavState({ level: 'root' });
      setIsAnimating(false);
      setSlideDir('none');
    }, 300);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closePanel();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const getTransform = () => {
    if (!isAnimating) return 'translate-x-0 opacity-100';
    if (slideDir === 'left') return '-translate-x-8 opacity-0';
    if (slideDir === 'right') return 'translate-x-8 opacity-0';
    return 'translate-y-2 opacity-0'; // fade
  };

  const renderNavContent = () => {
    const commonClasses = `transition-all duration-200 ease-in-out ${getTransform()}`;

    switch (navState.level) {
      case 'root':
        return (
          <div className={`flex flex-col items-center max-w-2xl mx-auto w-full ${commonClasses}`}>
            <h3 className="text-xs font-semibold uppercase tracking-widest text-gray-400 mb-6 self-start px-6">Sklep</h3>
            <ul className="w-full flex flex-col">
              <li>
                <button 
                  onClick={() => closePanel()} 
                  className="w-full flex items-center justify-between px-6 py-4 text-xl font-medium text-gray-900 hover:bg-gray-50 rounded-sm transition-colors group"
                >
                  Wszystkie produkty
                  <ChevronRight size={20} className="text-gray-300 group-hover:text-gray-900 transition-colors" />
                </button>
              </li>
              {CATEGORIES.filter(c => c !== 'Wszystkie').map(category => (
                <li key={category}>
                  <button 
                    onClick={() => closePanel()}
                    className="w-full flex items-center justify-between px-6 py-4 text-xl font-medium text-gray-900 hover:bg-gray-50 rounded-sm transition-colors group"
                  >
                    {category}
                    <ChevronRight size={20} className="text-gray-300 group-hover:text-gray-900 transition-colors" />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        );

      case 'brand':
        const models = MODELS[navState.brand!] || ['EXC 150', 'EXC 250', 'EXC 300'];
        return (
          <div className={`flex flex-col items-center max-w-2xl mx-auto w-full ${commonClasses}`}>
            <h3 className="text-xs font-semibold uppercase tracking-widest text-gray-400 mb-6 self-start px-6">
              {navState.brand}
            </h3>
            <ul className="w-full flex flex-col">
              <li>
                <button 
                  onClick={() => closePanel()}
                  className="w-full flex items-center justify-between px-6 py-4 text-xl font-medium text-gray-900 hover:bg-gray-50 rounded-sm transition-colors group"
                >
                  Wszystkie produkty {navState.brand}
                  <ChevronRight size={20} className="text-gray-300 group-hover:text-gray-900 transition-colors" />
                </button>
              </li>
              {models.filter(m => m !== 'Wszystkie').map(model => (
                <li key={model}>
                  <button 
                    onClick={() => navigateTo({ ...navState, level: 'model', model }, 'forward')}
                    className="w-full flex items-center justify-between px-6 py-4 text-xl font-medium text-gray-900 hover:bg-gray-50 rounded-sm transition-colors group"
                  >
                    {model}
                    <ChevronRight size={20} className="text-gray-300 group-hover:text-gray-900 transition-colors" />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        );

      case 'model':
        return (
          <div className={`flex flex-col items-center max-w-2xl mx-auto w-full ${commonClasses}`}>
            <div className="w-full px-6 mb-6 flex flex-col items-start gap-4">
              <button 
                onClick={() => navigateTo({ level: 'brand', brand: navState.brand }, 'backward')}
                className="flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-gray-900 transition-colors group"
              >
                <ArrowLeft size={16} className="transition-transform group-hover:-translate-x-1" /> {navState.brand}
              </button>
              <h3 className="text-xs font-semibold uppercase tracking-widest text-gray-400">
                {navState.brand} {navState.model}
              </h3>
            </div>
            <ul className="w-full flex flex-col">
              <li>
                <button 
                  onClick={() => closePanel()}
                  className="w-full flex items-center justify-between px-6 py-4 text-xl font-medium text-gray-900 hover:bg-gray-50 rounded-sm transition-colors group"
                >
                  Wszystkie produkty {navState.model}
                  <ChevronRight size={20} className="text-gray-300 group-hover:text-gray-900 transition-colors" />
                </button>
              </li>
              {CATEGORIES.filter(c => c !== 'Wszystkie').map(category => (
                <li key={category}>
                  <button 
                    onClick={() => closePanel()} 
                    className="w-full flex items-center justify-between px-6 py-4 text-xl font-medium text-gray-900 hover:bg-gray-50 rounded-sm transition-colors group"
                  >
                    {category}
                    <ChevronRight size={20} className="text-gray-300 group-hover:text-gray-900 transition-colors" />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <>
      <header className="fixed top-0 left-0 w-full z-50 bg-white border-b border-gray-100 transition-colors duration-300">
        <div className="max-w-[1800px] mx-auto px-6 h-[60px] flex items-center justify-between">
          
          {/* Logo */}
          <div 
            className="flex-shrink-0 cursor-pointer w-32 flex items-center h-full"
            onMouseEnter={handleLogoEnter}
            onClick={() => closePanel()}
          >
            <span className="text-xl font-bold tracking-tight text-gray-900">ARTAFON</span>
          </div>

          {/* Center Nav */}
          <nav className="hidden lg:flex items-center justify-center gap-5 flex-1 h-full">
            <div 
              className="flex items-center gap-5 h-full"
              onMouseLeave={handleHoverLeave}
            >
              <span 
                className="text-[13px] font-medium text-gray-900 cursor-pointer hover:text-gray-500 transition-colors flex items-center h-full"
                onMouseEnter={() => handleHoverEnter()}
              >
                SKLEP
              </span>
              
              {BRANDS.map((brand) => (
                <div 
                  key={brand.name} 
                  className="flex items-center gap-1.5 cursor-pointer group h-full"
                  onMouseEnter={() => handleHoverEnter(brand.name)}
                >
                  <div 
                    className="w-2.5 h-2.5 rounded-[2px] opacity-80 group-hover:opacity-100 transition-opacity"
                    style={{ backgroundColor: brand.color }}
                  />
                  <span className="text-[13px] font-medium text-gray-900 group-hover:text-gray-500 transition-colors">
                    {brand.name}
                  </span>
                </div>
              ))}
            </div>

            <button 
              className="p-1.5 text-gray-900 hover:text-gray-500 transition-colors cursor-pointer flex items-center h-full"
              onMouseEnter={() => handleClickElementEnter('search')}
              onClick={() => handleIconClick('search')}
            >
              <Search size={18} strokeWidth={1.5} />
            </button>
          </nav>

          {/* Right Nav */}
          <div className="flex items-center justify-end gap-5 flex-shrink-0 w-32 h-full">
            <button 
              className="p-1.5 text-gray-900 hover:text-gray-500 transition-colors cursor-pointer flex items-center h-full"
              onMouseEnter={() => handleClickElementEnter('lang')}
              onClick={() => handleIconClick('lang')}
            >
              <Globe size={18} strokeWidth={1.5} />
            </button>
            <button 
              className="p-1.5 text-gray-900 hover:text-gray-500 transition-colors cursor-pointer flex items-center h-full"
              onMouseEnter={() => handleClickElementEnter('account')}
              onClick={() => handleIconClick('account')}
            >
              <User size={18} strokeWidth={1.5} />
            </button>
            <button 
              className="p-1.5 text-gray-900 hover:text-gray-500 transition-colors cursor-pointer flex items-center h-full"
              onMouseEnter={() => handleClickElementEnter('cart')}
              onClick={() => handleIconClick('cart')}
            >
              <ShoppingCart size={18} strokeWidth={1.5} />
            </button>
          </div>

        </div>

        {/* Mega Panel (Hover / Drill-down) */}
        <div 
          className={`absolute top-full left-0 w-full bg-white border-b border-gray-100 overflow-hidden transition-all duration-300 ease-in-out origin-top ${
            activePanel === 'hover' ? 'opacity-100 max-h-[700px]' : 'opacity-0 max-h-0 pointer-events-none'
          }`}
          onMouseEnter={() => {
            if (leaveTimeout.current) clearTimeout(leaveTimeout.current);
            if (hoverTimeout.current) clearTimeout(hoverTimeout.current);
          }}
          onMouseLeave={handleHoverLeave}
        >
          <div className="max-w-[1800px] mx-auto px-6 py-12 min-h-[400px] flex justify-center">
            {renderNavContent()}
          </div>
        </div>

        {/* Click Panels (Search, Lang, Account, Cart) */}
        {['search', 'lang', 'account', 'cart'].map((panel) => (
          <div 
            key={panel}
            className={`absolute top-full left-0 w-full bg-white border-b border-gray-100 overflow-hidden transition-all duration-300 ease-in-out origin-top ${
              activePanel === panel ? 'opacity-100 max-h-[300px]' : 'opacity-0 max-h-0 pointer-events-none'
            }`}
          >
            <div className="max-w-[1800px] mx-auto px-6 py-12 flex justify-center items-center">
              <p className="text-sm text-gray-500">Zawartość panelu: {panel.toUpperCase()}</p>
            </div>
          </div>
        ))}
      </header>

      {/* Overlay */}
      <div 
        className={`fixed inset-0 bg-black/5 backdrop-blur-[2px] z-40 transition-all duration-300 ${
          activePanel ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        onClick={closePanel}
      />
    </>
  );
}
