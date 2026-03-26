import React, { useState, useEffect, useCallback, useRef } from 'react';

const GRID_SIZE = 20;
const INITIAL_SNAKE = [{ x: 10, y: 10 }];
const INITIAL_DIRECTION = { x: 0, y: -1 };
const GAME_SPEED = 80;

type Point = { x: number; y: number };

export default function SnakeGame() {
  const [snake, setSnake] = useState<Point[]>(INITIAL_SNAKE);
  const [direction, setDirection] = useState<Point>(INITIAL_DIRECTION);
  const [food, setFood] = useState<Point>({ x: 15, y: 5 });
  const [gameOver, setGameOver] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [shake, setShake] = useState(false);
  
  const directionRef = useRef(direction);
  const gameContainerRef = useRef<HTMLDivElement>(null);

  const triggerShake = () => {
    setShake(true);
    setTimeout(() => setShake(false), 400);
  };

  const generateFood = useCallback((currentSnake: Point[]) => {
    let newFood: Point;
    while (true) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
      // eslint-disable-next-line no-loop-func
      if (!currentSnake.some(segment => segment.x === newFood.x && segment.y === newFood.y)) {
        break;
      }
    }
    return newFood;
  }, []);

  const resetGame = () => {
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIRECTION);
    directionRef.current = INITIAL_DIRECTION;
    setFood(generateFood(INITIAL_SNAKE));
    setGameOver(false);
    setIsPaused(false);
    setScore(0);
    gameContainerRef.current?.focus();
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
        e.preventDefault();
      }

      if (e.key === ' ' && !gameOver) {
        setIsPaused(p => !p);
        return;
      }

      if (isPaused || gameOver) return;

      const { x, y } = directionRef.current;
      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          if (y !== 1) directionRef.current = { x: 0, y: -1 };
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          if (y !== -1) directionRef.current = { x: 0, y: 1 };
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          if (x !== 1) directionRef.current = { x: -1, y: 0 };
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          if (x !== -1) directionRef.current = { x: 1, y: 0 };
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isPaused, gameOver]);

  useEffect(() => {
    if (isPaused || gameOver) return;

    const moveSnake = () => {
      setSnake(prevSnake => {
        const head = prevSnake[0];
        const newHead = {
          x: head.x + directionRef.current.x,
          y: head.y + directionRef.current.y,
        };

        if (
          newHead.x < 0 ||
          newHead.x >= GRID_SIZE ||
          newHead.y < 0 ||
          newHead.y >= GRID_SIZE
        ) {
          setGameOver(true);
          triggerShake();
          setHighScore(prev => Math.max(prev, score));
          return prevSnake;
        }

        if (prevSnake.some(segment => segment.x === newHead.x && segment.y === newHead.y)) {
          setGameOver(true);
          triggerShake();
          setHighScore(prev => Math.max(prev, score));
          return prevSnake;
        }

        const newSnake = [newHead, ...prevSnake];

        if (newHead.x === food.x && newHead.y === food.y) {
          setScore(s => s + 10);
          triggerShake();
          setFood(generateFood(newSnake));
        } else {
          newSnake.pop();
        }

        setDirection(directionRef.current);
        return newSnake;
      });
    };

    const intervalId = setInterval(moveSnake, GAME_SPEED);
    return () => clearInterval(intervalId);
  }, [food, gameOver, isPaused, generateFood, score]);

  return (
    <div 
      className={`flex flex-col items-center p-6 bg-[#020202] w-full outline-none relative ${shake ? 'shake' : ''}`}
      tabIndex={0}
      ref={gameContainerRef}
    >
      <div className="w-full flex justify-between items-end mb-4 px-2 border-b-4 border-cyan-500 pb-2">
        <div className="flex flex-col">
          <span className="text-fuchsia-500 text-lg tracking-widest flicker">ALLOC_MEM</span>
          <span className="text-5xl text-cyan-400 rgb-split">{score.toString().padStart(4, '0')}</span>
        </div>
        <div className="flex flex-col items-end">
          <span className="text-fuchsia-500 text-lg tracking-widest flicker">PEAK_CYCLES</span>
          <span className="text-3xl text-cyan-400 rgb-split">{highScore.toString().padStart(4, '0')}</span>
        </div>
      </div>

      <div className="relative group w-full aspect-square max-w-[500px]">
        <div 
          className="grid bg-[#0a0a0a] border-2 border-cyan-500/50 w-full h-full relative overflow-hidden"
          style={{ gridTemplateColumns: `repeat(${GRID_SIZE}, minmax(0, 1fr))` }}
        >
          <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI4IiBoZWlnaHQ9IjgiPgo8cmVjdCB3aWR0aD0iOCIgaGVpZ2h0PSI4IiBmaWxsPSIjMGZmIiBmaWxsLW9wYWNpdHk9IjAuMDUiLz4KPC9zdmc+')] pointer-events-none"></div>
          {Array.from({ length: GRID_SIZE * GRID_SIZE }).map((_, index) => {
            const x = index % GRID_SIZE;
            const y = Math.floor(index / GRID_SIZE);
            
            const isSnakeHead = snake[0].x === x && snake[0].y === y;
            const isSnakeBody = snake.some((segment, i) => i !== 0 && segment.x === x && segment.y === y);
            const isFood = food.x === x && food.y === y;

            return (
              <div
                key={index}
                className={`
                  w-full h-full border-[1px] border-[#0ff]/10
                  ${isSnakeHead ? 'bg-cyan-400 shadow-[0_0_10px_#0ff] z-10' : ''}
                  ${isSnakeBody ? 'bg-cyan-700 opacity-80' : ''}
                  ${isFood ? 'bg-fuchsia-500 animate-pulse shadow-[0_0_15px_#f0f] z-10' : ''}
                `}
              />
            );
          })}
        </div>

        {gameOver && (
          <div className="absolute inset-0 bg-black/90 flex flex-col items-center justify-center border-4 border-fuchsia-500 tear z-30">
            <h2 className="text-6xl text-fuchsia-500 mb-2 glitch" data-text="SEG_FAULT">SEG_FAULT</h2>
            <p className="text-cyan-400 mb-8 text-2xl rgb-split">CORE_DUMP: {score.toString().padStart(4, '0')}</p>
            <button 
              onClick={resetGame}
              className="px-8 py-3 bg-fuchsia-500 text-black text-2xl hover:bg-cyan-400 transition-colors uppercase tracking-widest border-2 border-transparent hover:border-fuchsia-500 font-bold"
            >
              REBOOT_SEQ
            </button>
          </div>
        )}

        {isPaused && !gameOver && (
          <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center border-4 border-cyan-500 z-30">
            <h2 className="text-5xl text-cyan-400 mb-8 tracking-widest animate-pulse rgb-split">THREAD_SLEEP</h2>
            <button 
              onClick={() => setIsPaused(false)}
              className="px-8 py-3 border-2 border-cyan-400 text-cyan-400 hover:bg-cyan-400 hover:text-black text-2xl tracking-widest font-bold"
            >
              AWAKE_THREAD
            </button>
          </div>
        )}
      </div>

      <div className="mt-6 text-cyan-600 text-xl flex gap-8 uppercase border border-cyan-900/50 p-2 bg-black/50">
        <span className="flicker">[INPUT: WASD/ARROWS]</span>
        <span className="flicker">[HALT: SPACE]</span>
      </div>
    </div>
  );
}
