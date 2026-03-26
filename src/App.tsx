import React from 'react';
import SnakeGame from './components/SnakeGame';
import MusicPlayer from './components/MusicPlayer';

export default function App() {
  return (
    <div className="min-h-screen bg-[#020202] text-cyan-400 flex flex-col items-center justify-center p-4 crt overflow-hidden selection:bg-fuchsia-500 selection:text-black">
      <div className="noise"></div>
      
      <div className="absolute top-4 left-4 text-fuchsia-500 text-sm opacity-70 flicker pointer-events-none z-20">
        <p>MEM_ADDR: 0x00F3A2</p>
        <p>CPU_LOAD: 99.9%</p>
        <p>ERR_CODE: 0xDEADBEEF</p>
      </div>

      <header className="mb-8 text-center tear z-10 relative">
        <h1 className="text-6xl md:text-8xl font-bold tracking-widest glitch uppercase rgb-split" data-text="SYS.CRASH_OS">
          SYS.CRASH_OS
        </h1>
        <p className="text-fuchsia-500 tracking-[0.4em] text-xl mt-2 bg-cyan-900/30 inline-block px-4 py-1 border border-fuchsia-500/50 flicker">
          [KERNEL_PANIC_DETECTED]
        </p>
      </header>

      <div className="flex flex-col xl:flex-row gap-12 items-center justify-center w-full max-w-6xl z-10 relative">
        <div className="flex-1 w-full max-w-2xl flex justify-center border-4 border-cyan-500 shadow-[8px_8px_0px_#f0f] bg-[#020202] relative">
          <div className="absolute -top-3 -left-3 w-6 h-6 bg-fuchsia-500 z-20"></div>
          <div className="absolute -bottom-3 -right-3 w-6 h-6 bg-cyan-500 z-20"></div>
          <SnakeGame />
        </div>
        <div className="w-full xl:w-96 flex-shrink-0 border-4 border-fuchsia-500 shadow-[-8px_8px_0px_#0ff] bg-[#020202] relative">
          <div className="absolute -top-3 -right-3 w-6 h-6 bg-cyan-500 z-20"></div>
          <div className="absolute -bottom-3 -left-3 w-6 h-6 bg-fuchsia-500 z-20"></div>
          <MusicPlayer />
        </div>
      </div>
    </div>
  );
}
