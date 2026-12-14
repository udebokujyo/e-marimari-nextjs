"use client";
import React, { useState } from 'react';
import Link from 'next/link';
import { Heart, Instagram, Twitter, Menu, X } from 'lucide-react';

// トップページ内のセクションへのリンクは、他のページからも飛べるように "/#..." で書く
const navItems = [
  { href: '/#news', label: 'NEWS' },
  { href: '/app', label: 'APP' },
  { href: '/listening', label: 'LISTENING' },
  { href: '/#blog', label: 'BLOG' },
  { href: '/#contact', label: 'CONTACT' },
];

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const toggleMenu = () => setIsMenuOpen(!isMenuOpen);

  return (
    <header className="sticky top-0 z-50 bg-white border-b-4 border-[#08d9d6]">
      <div className="container mx-auto px-4 py-3 flex justify-between items-center">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 text-2xl md:text-3xl font-extrabold text-[#ff2e63] tracking-wider hover:opacity-80 transition">
          {/* size={28} -> w-7 h-7 (28px) */}
          <Heart className="fill-current w-7 h-7" />
          <span>e-marimari</span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-8 font-bold text-lg">
          {navItems.map((item) => (
            <Link key={item.href} href={item.href} className="hover:text-[#ff2e63] transition">{item.label}</Link>
          ))}
          <div className="flex gap-4 ml-4 border-l-2 border-gray-200 pl-4">
            {/* size={24} -> w-6 h-6 (24px) */}
            <a href="#" className="hover:text-[#08d9d6] hover:scale-110 transition duration-300"><Instagram className="w-6 h-6" /></a>
            <a href="#" className="hover:text-[#08d9d6] hover:scale-110 transition duration-300"><Twitter className="w-6 h-6" /></a>
          </div>
        </nav>

        {/* Mobile Menu Button */}
        <button className="md:hidden text-[#ff2e63]" onClick={toggleMenu}>
          {/* size={32} -> w-8 h-8 (32px) */}
          {isMenuOpen ? <X className="w-8 h-8" /> : <Menu className="w-8 h-8" />}
        </button>
      </div>

      {/* Mobile Nav Dropdown */}
      {isMenuOpen && (
        <div className="md:hidden bg-white border-b border-gray-100 p-4 absolute w-full shadow-lg">
          <nav className="flex flex-col gap-4 font-bold text-center">
            {navItems.map((item) => (
              <Link key={item.href} href={item.href} onClick={toggleMenu} className="py-2 hover:bg-gray-50 rounded text-[#ff2e63]">{item.label}</Link>
            ))}
            <div className="flex justify-center gap-6 pt-2">
              <a href="#"><Instagram className="text-gray-500 w-6 h-6" /></a>
              <a href="#"><Twitter className="text-gray-500 w-6 h-6" /></a>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
};

export default Header;
