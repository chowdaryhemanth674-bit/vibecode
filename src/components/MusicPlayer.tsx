import React, { useState, useRef, useEffect } from 'react';

const TRACKS = [
  { id: 1, title: "0x01_VOID_WALKER", artist: "NULL_PTR", url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3", duration: "6:12" },
  { id: 2, title: "0x02_MEM_LEAK", artist: "SYS_ADMIN", url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3", duration: "7:05" },
  { id: 3, title: "0x03_STACK_OVERFLOW", artist: "DAEMON", url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3", duration: "5:44" }
];

export default function MusicPlayer() {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.5);
  const [isMuted, setIsMuted] = useState(false);
  const [progress, setProgress] = useState(0);
  const [visualizerData, setVisualizerData] = useState<number[]>(Array(16).fill(0));
  
  const audioRef = useRef<HTMLAudioElement>(null);
  const currentTrack = TRACKS[currentTrackIndex];

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  useEffect(() => {
    if (isPlaying) {
      audioRef.current?.play().catch(e => console.error("Audio play failed:", e));
    } else {
      audioRef.current?.pause();
    }
  }, [isPlaying, currentTrackIndex]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isPlaying) {
      interval = setInterval(() => {
        setVisualizerData(prev => prev.map(() => Math.random() * 100));
      }, 100);
    } else {
      setVisualizerData(Array(16).fill(5));
    }
    return () => clearInterval(interval);
  }, [isPlaying]);

  const togglePlay = () => setIsPlaying(!isPlaying);

  const playNext = () => {
    setCurrentTrackIndex((prev) => (prev + 1) % TRACKS.length);
    setIsPlaying(true);
  };

  const playPrev = () => {
    setCurrentTrackIndex((prev) => (prev - 1 + TRACKS.length) % TRACKS.length);
    setIsPlaying(true);
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      const current = audioRef.current.currentTime;
      const duration = audioRef.current.duration;
      if (duration) {
        setProgress((current / duration) * 100);
      }
    }
  };

  const handleTrackEnd = () => {
    playNext();
  };

  const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (audioRef.current) {
      const bounds = e.currentTarget.getBoundingClientRect();
      const x = e.clientX - bounds.left;
      const percentage = x / bounds.width;
      audioRef.current.currentTime = percentage * audioRef.current.duration;
    }
  };

  return (
    <div className="bg-[#020202] p-6 w-full relative overflow-hidden">
      <div className="border-b-4 border-fuchsia-500 pb-2 mb-6 flex justify-between items-end">
        <span className="text-cyan-400 text-2xl tracking-widest rgb-split">AUDIO_DAEMON</span>
        <span className="text-fuchsia-500 text-lg animate-pulse">v2.0.FATAL</span>
      </div>

      <audio ref={audioRef} src={currentTrack.url} onTimeUpdate={handleTimeUpdate} onEnded={handleTrackEnd} />

      <div className="mb-6 border-2 border-cyan-500/50 p-4 bg-black relative tear">
        <div className="absolute top-0 right-0 p-1 text-xs text-fuchsia-500 bg-cyan-900/30">PID: {Math.floor(Math.random() * 9000) + 1000}</div>
        <h3 className="text-3xl text-fuchsia-500 truncate uppercase glitch font-bold" data-text={currentTrack.title}>
          {currentTrack.title}
        </h3>
        <p className="text-xl text-cyan-600 truncate uppercase mt-1 flicker">AUTHOR: {currentTrack.artist}</p>
      </div>

      {/* Fake Visualizer */}
      <div className="flex items-end h-12 gap-1 mb-4 border-b border-cyan-900/50 pb-1">
        {visualizerData.map((val, i) => (
          <div 
            key={i} 
            className="flex-1 bg-cyan-500/80 transition-all duration-75"
            style={{ height: `${Math.max(5, val)}%`, filter: val > 80 ? 'drop-shadow(0 0 5px #f0f)' : 'none', backgroundColor: val > 80 ? '#f0f' : '#0ff' }}
          ></div>
        ))}
      </div>

      {/* Progress Bar */}
      <div className="h-6 w-full bg-[#111] mb-8 cursor-pointer relative border-2 border-cyan-900" onClick={handleProgressClick}>
        <div className="h-full bg-fuchsia-500 relative transition-all duration-100" style={{ width: `${progress}%` }}>
          <div className="absolute right-0 top-0 w-3 h-full bg-cyan-400 shadow-[0_0_10px_#0ff]"></div>
        </div>
        <div className="absolute inset-0 pointer-events-none flex items-center px-2 text-xs text-black font-bold mix-blend-difference">
          {progress.toFixed(2)}%
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center justify-between mb-10">
        <div className="flex items-center gap-2">
          <button onClick={playPrev} className="px-4 py-2 border-2 border-cyan-500 text-cyan-400 hover:bg-cyan-500 hover:text-black uppercase text-xl font-bold">
            &lt;&lt;
          </button>
          <button onClick={togglePlay} className="px-8 py-2 bg-cyan-500 text-black hover:bg-fuchsia-500 hover:text-white uppercase font-bold text-xl shadow-[4px_4px_0px_#f0f] active:shadow-none active:translate-x-1 active:translate-y-1 transition-all">
            {isPlaying ? 'HALT' : 'EXEC'}
          </button>
          <button onClick={playNext} className="px-4 py-2 border-2 border-cyan-500 text-cyan-400 hover:bg-cyan-500 hover:text-black uppercase text-xl font-bold">
            &gt;&gt;
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button onClick={() => setIsMuted(!isMuted)} className="text-fuchsia-500 hover:text-cyan-400 uppercase text-lg flicker">
            {isMuted || volume === 0 ? '[MUTED]' : '[VOL]'}
          </button>
          <input 
            type="range" min="0" max="1" step="0.01" value={isMuted ? 0 : volume}
            onChange={(e) => { setVolume(parseFloat(e.target.value)); if (isMuted) setIsMuted(false); }}
            className="w-24 h-3 bg-[#111] appearance-none cursor-pointer accent-fuchsia-500 border border-cyan-900"
          />
        </div>
      </div>

      {/* Track List */}
      <div className="border-t-4 border-cyan-900 pt-6">
        <h4 className="text-lg text-cyan-600 mb-4 uppercase rgb-split">AVAILABLE_STREAMS:</h4>
        <div className="space-y-3">
          {TRACKS.map((track, index) => (
            <button
              key={track.id}
              onClick={() => { setCurrentTrackIndex(index); setIsPlaying(true); }}
              className={`w-full flex items-center justify-between p-3 text-left uppercase border-2 text-lg transition-colors ${
                index === currentTrackIndex 
                  ? 'bg-fuchsia-500/20 text-fuchsia-400 border-fuchsia-500 shadow-[inset_0_0_10px_#f0f]' 
                  : 'bg-black text-cyan-700 border-cyan-900 hover:border-cyan-500 hover:text-cyan-400'
              }`}
            >
              <span className="truncate flex items-center gap-2">
                {index === currentTrackIndex && <span className="animate-pulse text-fuchsia-500">&gt;</span>}
                {track.title}
              </span>
              <span className="opacity-50 text-sm">{track.duration}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
