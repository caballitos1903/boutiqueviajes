import React, { useState, useEffect } from 'react';
import { Menu, X, Settings, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const navigation = [
  { name: 'Inicio', href: '#/' },
  { name: 'Paquetes', href: '#/paquetes' },
  { name: 'Nosotros', href: '#/nosotros' },
  { name: 'FAQ', href: '#/preguntas-frecuentes' },
  { name: 'Contacto', href: '#/contacto' },
];

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close menu when clicking escape
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape') setIsMenuOpen(false);
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, []);

  // Prevent scrolling when menu is open
  useEffect(() => {
    if (isMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
  }, [isMenuOpen]);

  return (
    <>
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${isMenuOpen ? 'bg-transparent' : 'bg-white/95 backdrop-blur-md shadow-sm'} ${
        isScrolled ? 'h-20' : 'h-24'
      }`}>
        <div className="container mx-auto px-6 h-full flex justify-between items-center max-w-7xl relative z-50">
          {/* Logo */}
          <a href="#/" className="flex items-center -ml-4" onClick={() => setIsMenuOpen(false)}>
            <img 
              src="/logo.png" 
              alt="Logo" 
              className={`transition-all duration-300 object-contain ${isMenuOpen ? 'h-0 opacity-0' : 'h-20 opacity-100'}`} 
            />
          </a>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-8">
            {navigation.map((item) => (
              <a
                key={item.name}
                href={item.href}
                className="text-sm font-medium transition-colors hover:text-[#1DA1D2] text-gray-700 hover:scale-105 transition-transform"
              >
                {item.name}
              </a>
            ))}
            <div className="h-6 w-px bg-gray-300/30 mx-2" />
            <a
              href="#/admin"
              className="p-2 rounded-full transition-all text-gray-500 hover:bg-gray-100 hover:text-[#1DA1D2]"
              title="Panel de Administración"
            >
              <Settings className="w-5 h-5" />
            </a>
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden">
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className={`p-3 rounded-full transition-all duration-300 ${isMenuOpen ? 'bg-gray-100 text-[#1DA1D2] hover:bg-gray-200 hover:scale-105 shadow-sm' : 'bg-transparent text-gray-800 hover:bg-gray-100'}`}
            >
              <motion.div
                initial={false}
                animate={{ rotate: isMenuOpen ? 90 : 0 }}
                transition={{ duration: 0.3 }}
              >
                {isMenuOpen ? <X className="w-7 h-7" /> : <Menu className="w-7 h-7" />}
              </motion.div>
            </button>
          </div>
        </div>
      </nav>

      {/* Full-Screen Animated Mobile Menu */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, clipPath: 'circle(0% at 100% 0)' }}
            animate={{ opacity: 1, clipPath: 'circle(150% at 100% 0)' }}
            exit={{ opacity: 0, clipPath: 'circle(0% at 100% 0)' }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-40 bg-white/95 backdrop-blur-2xl flex items-center justify-center overflow-hidden"
          >
            {/* Ambient Background Glows */}
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-[#1DA1D2] rounded-full blur-[120px] opacity-[0.08] -translate-y-1/2 translate-x-1/3"></div>
            <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-[#EC4899] rounded-full blur-[150px] opacity-[0.08] translate-y-1/3 -translate-x-1/3"></div>

            <div className="container mx-auto px-8 relative z-10 w-full max-w-lg flex flex-col items-center justify-center gap-8 mt-4">
              {/* Logo inside Mobile Overlay */}
              <motion.div 
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ delay: 0.1, duration: 0.4 }}
                className="w-full flex justify-center border-b border-gray-200 pb-10 mb-4 border-solid"
              >
                <img src="/logo.png" alt="Logo Boutique de Viajes" className="h-32 sm:h-40 w-auto object-contain mix-blend-multiply" />
              </motion.div>

              <div className="flex flex-col items-start gap-8 w-full">
                {navigation.map((item, i) => (
                  <motion.a
                    key={item.name}
                    href={item.href}
                    onClick={() => setIsMenuOpen(false)}
                    initial={{ opacity: 0, x: -30 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ delay: 0.1 + (i * 0.08), duration: 0.4 }}
                    className="group flex items-center justify-between w-full text-4xl font-light text-gray-500 hover:text-gray-900 transition-all duration-300"
                  >
                    <span className="relative overflow-hidden w-full pb-2">
                      {item.name}
                      <span className="absolute bottom-0 left-0 w-full h-[2px] bg-gradient-to-r from-[#1DA1D2] to-[#EC4899] -translate-x-full group-hover:translate-x-0 transition-transform duration-500 ease-out"></span>
                    </span>
                    <ArrowRight className="w-8 h-8 opacity-0 -translate-x-4 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-500 text-[#1DA1D2]" />
                  </motion.a>
                ))}
              </div>

              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ delay: 0.5 }}
                className="w-full h-px bg-gray-200 my-4" 
              />

              <motion.a
                href="#/admin"
                onClick={() => setIsMenuOpen(false)}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ delay: 0.6 }}
                className="flex items-center self-start gap-3 text-lg font-medium text-gray-400 hover:text-[#1DA1D2] transition-colors"
              >
                <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center border border-gray-200">
                  <Settings className="w-5 h-5" />
                </div>
                Panel de Administración
              </motion.a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
