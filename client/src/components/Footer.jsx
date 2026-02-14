import React from 'react';
import { useLocation } from 'react-router-dom';

const Footer = () => {
    const location = useLocation();

    // Hide Footer on Landing Page (/), Intro Page (/intro), and Final Page (/final)
    if (location.pathname === '/' || location.pathname === '/final' || location.pathname === '/intro') return null;
    return (
        <footer className="w-full py-4 px-6 mt-auto bg-white/50 backdrop-blur-sm border-t border-slate-100 text-center">
            <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
                <p className="text-slate-500 text-sm font-bold">
                    © {new Date().getFullYear()} Karthika V. All rights reserved.
                </p>

                <div className="flex gap-8">
                    <a href="https://www.linkedin.com/in/karthikavtkm2005/" target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-sky-600 transition-all font-bold text-xs uppercase tracking-widest">LinkedIn</a>
                    <a href="https://github.com/karthikavtkm-code/" target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-sky-600 transition-all font-bold text-xs uppercase tracking-widest">GitHub</a>
                    <a href="https://bitbucket.org/public_dev1/workspace/overview/" target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-sky-600 transition-all font-bold text-xs uppercase tracking-widest">Bitbucket</a>
                    <a href="https://dev.to/karthikav_tkm_4e6cf04b18" target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-sky-600 transition-all font-bold text-xs uppercase tracking-widest">Dev.to</a>
                </div>

                <div className="text-slate-300 text-[10px] font-bold uppercase tracking-[0.4em]">
                    Built with React & Tailwind
                </div>
            </div>
        </footer>
    );
};

export default Footer;
