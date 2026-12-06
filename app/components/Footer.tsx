import React from 'react';
import { Instagram, Twitter, Facebook } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-[#252a34] text-white py-12 text-center">
      <div className="container mx-auto px-4">
        <div className="flex justify-center gap-8 mb-8">
          {/* Footer icons: size={28} -> w-7 h-7 (28px) */}
          <a href="#" className="hover:text-[#08d9d6] hover:scale-125 transition duration-300"><Instagram className="w-7 h-7" /></a>
          <a href="#" className="hover:text-[#08d9d6] hover:scale-125 transition duration-300"><Twitter className="w-7 h-7" /></a>
          <a href="#" className="hover:text-[#08d9d6] hover:scale-125 transition duration-300"><Facebook className="w-7 h-7" /></a>
        </div>
        <p className="font-bold opacity-80">&copy; 2025 e-marimari Inc. All Rights Reserved.</p>
      </div>
    </footer>
  );
};

export default Footer;
