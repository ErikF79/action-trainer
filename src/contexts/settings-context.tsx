

"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode, useRef } from 'react';
import { useToast } from '@/hooks/use-toast';
import { icons } from 'lucide-react';
import { speak, primeVoices } from '@/lib/speech';
import { sfx } from '@/lib/audio';

// --- Types ---
type ArrowDirection = "up" | "down" | "left" | "right" | "stop";
type TrafficLightColor = "green" | "orange" | "red";
type TrisPlayer = 'X' | 'O';
type TrisSquareValue = TrisPlayer | null;
type Forza4Player = 'Red' | 'Yellow';
type Forza4CellValue = Forza4Player | null;
type TrafficLightTimingMode = "fixed" | "random" | "sequence";
type SpeederGameState = 'idle' | 'waiting' | 'running' | 'roundOver' | 'gameOver';

type SpeederTeam = {
  id: number;
  score: number;
}

const TEAM_COLORS = [
  "hsl(var(--chart-1))",
  "hsl(var(--chart-2))",
  "hsl(var(--chart-3))",
  "hsl(var(--chart-4))",
  "hsl(var(--chart-5))",
  "hsl(200 90% 50%)",
  "hsl(300 90% 50%)",
  "hsl(50 90% 50%)",
  "hsl(250 90% 50%)",
  "hsl(150 90% 50%)",
];


export interface Team {
  id: number;
  name: string;
  score: number;
  color: string;
}

interface TimerSegment {
  title?: string;
  duration: number;
}

interface TimerSettings {
  sequence: TimerSegment[];
  isRunning: boolean;
  timeLeft: number;
  currentIndex: number;
}

interface ArrowSettings {
  sequence: ArrowDirection[];
  interval: number;
  isRunning: boolean;
  currentIndex: number;
}

interface TrafficLightSettings {
  colorMode: "predefined" | "random";
  timingMode: TrafficLightTimingMode;
  
  fixedInterval: number;
  
  randomMin: number;
  randomMax: number;
  
  sequence: string;
  sequenceIndex: number;

  isRunning: boolean;
  currentColor: TrafficLightColor;
  currentInterval: number;
}


interface TrisSettings {
  board: TrisSquareValue[];
  currentPlayer: TrisPlayer;
  winner: TrisPlayer | 'Draw' | null;
  isGameOver: boolean;
}

interface Forza4Settings {
  board: Forza4CellValue[][];
  currentPlayer: Forza4Player;
  winner: Forza4Player | 'Draw' | null;
  isGameOver: boolean;
}

export interface QuizQuestion {
  id: number;
  text: string;
  options: string[];
  correctAnswerIndex: number;
  status: 'unanswered' | 'correct';
  answeredBy: number | null; // Team ID
  incorrectAttempts: number[]; // Indices of incorrect options tried
}

export type QuizQuestionData = Pick<QuizQuestion, 'text' | 'options' | 'correctAnswerIndex'>;


interface QuizSettings {
  questions: QuizQuestion[];
  currentQuestionIndex: number;
  teams: Team[];
  isQuizOver: boolean;
  selectedTeamId: number | null;
  addTeam: () => void;
  removeTeam: (teamId: number) => void;
  updateTeamName: (teamId: number, name: string) => void;
}

interface SpeederSettings {
    teams: SpeederTeam[];
    gameState: SpeederGameState;
    timerValue: number;
    roundRecord: number | null;
    recordHolderId: number | null;
    currentRoundWinnerId: number | null;
    totalRounds: number;
    currentRound: number;
    finalScores: { team: Team, baseScore: number, bonus: number, totalScore: number }[] | null;
}

// --- Memory Types ---
export type MemoryCard = {
  id: number;
  symbol: keyof typeof icons;
  status: 'hidden' | 'visible' | 'matched';
}
type MemoryGridSize = '4x4' | '4x5' | '6x6';

interface MemorySettings {
  grid: MemoryCard[];
  gridSize: MemoryGridSize;
  flippedCards: number[];
  currentPlayerId: number | null;
  scores: Record<number, number>;
  isGameOver: boolean;
}


// --- Tournament Types ---
type TournamentMode = 'round-robin' | 'elimination';
type TournamentStatus = 'setup' | 'running' | 'finished';
type MatchType = 'standard' | 'bronze-final' | 'gold-final';

export interface TournamentMatch {
  id: string;
  round: number;
  team1Id: number;
  team2Id: number | null; // Can be null for a bye
  team1Score: number | null;
  team2Score: number | null;
  winnerId: number | 'draw' | null;
  status: 'pending' | 'finished' | 'bye';
  isFinalsMatch?: boolean;
  matchType?: MatchType;
}

export interface TeamStanding {
  teamId: number;
  wins: number;
  draws: number;
  losses: number;
  pointsFor: number;
  pointsAgainst: number;
  matchesPlayed: number;
  rank: number;
  finalistPoints?: number;
}

interface TournamentSettings {
  teams: Team[];
  mode: TournamentMode;
  status: TournamentStatus;
  matches: TournamentMatch[];
  standings: TeamStanding[];
  currentRound: number;
  isFinalsActive: boolean;
  winner: Team | null;
  initialTeamCount: number;
}

// --- Sequence (Simon) Game Types ---
type SequenceGameStatus = 'start' | 'showingSequence' | 'userInput' | 'gameOver';
interface SequenceGameSettings {
  status: SequenceGameStatus;
  sequence: string[];
  userSequence: string[];
  level: number;
  speed: 'slow' | 'normal' | 'fast';
  activePad: string | null;
  message: string | null;
  soundEnabled: boolean;
}

// --- Phrase Guesser (Hangman) Game Types ---
type PhraseGuesserStatus = 'playing' | 'won' | 'lost';
interface PhraseGuesserSettings {
  phraseToGuess: string;
  guessedLetters: string[];
  wrongGuesses: string[];
  status: PhraseGuesserStatus;
}

// --- Scoreboard Types ---
type ScoreboardWinCondition = 'timeLimit' | 'targetScore' | 'manual';
type ScoreboardStatus = 'idle' | 'running' | 'paused' | 'finished';

interface ScoreboardTeam extends Team {}

interface ScoreboardSettings {
    teams: ScoreboardTeam[];
    status: ScoreboardStatus;
    winCondition: ScoreboardWinCondition;
    targetScore: number;
    timeLimit: number; // in seconds
    timeLeft: number;
    winnerTeamId: number | null;
}

// --- Riddle Hunt Types ---
type RiddleHuntGameStatus = 'setup' | 'playing' | 'finished';
export interface RiddleHuntStage {
    id: number;
    riddle: string;
    keyword: string;
}
type RiddleHuntStageData = Pick<RiddleHuntStage, 'riddle' | 'keyword'>;

interface RiddleHuntSettings {
    stages: RiddleHuntStage[];
    currentStageIndex: number;
    gameStatus: RiddleHuntGameStatus;
}


export interface AppSettings {
  timer: Omit<TimerSettings, 'isRunning' | 'timeLeft' | 'currentIndex' >;
  arrows: Omit<ArrowSettings, 'isRunning' | 'currentIndex'>;
  trafficLight: Pick<TrafficLightSettings, 'colorMode' | 'timingMode' | 'fixedInterval' | 'randomMin' | 'randomMax' | 'sequence'>;
  quiz: { 
    questions: Pick<QuizQuestion, 'text' | 'options' | 'correctAnswerIndex'>[],
    teams: Pick<Team, 'name'>[] 
  };
}

export interface Config {
  name: string;
  settings: AppSettings;
}

interface MusicSettings {
  src: string | null;
  isPlaying: boolean;
  isMuted: boolean;
  loop: boolean;
}

export interface VoiceSettings {
  enabled: boolean;
  rate: number;
  volume: number;
  announceTimer: boolean;
  announceQuiz: boolean;
  announceScoreboard: boolean;
}

// --- React Context ---
interface SettingsContextType {
  activeTab: string;
  setActiveTab: (tab: string) => void;

  timerSettings: TimerSettings;
  setTimerSettings: React.Dispatch<React.SetStateAction<TimerSettings>>;
  
  arrowSettings: ArrowSettings;
  setArrowSettings: React.Dispatch<React.SetStateAction<ArrowSettings>>;
  
  trafficLightSettings: TrafficLightSettings;
  setTrafficLightSettings: React.Dispatch<React.SetStateAction<TrafficLightSettings>>;
  handleTrafficLightStartPause: () => void;
  
  trisSettings: TrisSettings;
  setTrisSettings: React.Dispatch<React.SetStateAction<TrisSettings>>;
  handleTrisMove: (index: number) => void;
  resetTrisGame: () => void;

  forza4Settings: Forza4Settings;
  setForza4Settings: React.Dispatch<React.SetStateAction<Forza4Settings>>;
  handleForza4Move: (columnIndex: number) => void;
  resetForza4Game: () => void;
  
  quizSettings: QuizSettings;
  setQuizSettings: React.Dispatch<React.SetStateAction<Omit<QuizSettings, 'addTeam' | 'removeTeam' | 'updateTeamName'>>>;
  handleAnswer: (optionIndex: number) => void;
  setQuizQuestions: (questions: QuizQuestionData[]) => void;
  goToQuestion: (questionIndex: number) => void;
  resetQuiz: () => void;
  
  speederSettings: SpeederSettings;
  setSpeederSettings: React.Dispatch<React.SetStateAction<SpeederSettings>>;
  startSpeederRound: () => void;
  resetSpeederGame: () => void;
  handleSpeederButtonClick: (teamId: number) => void;

  memorySettings: MemorySettings;
  setMemorySettings: React.Dispatch<React.SetStateAction<MemorySettings>>;
  handleMemoryCardFlip: (cardIndex: number) => void;
  startNewMemoryGame: (gridSize: MemoryGridSize) => void;

  tournamentSettings: TournamentSettings;
  setTournamentSettings: React.Dispatch<React.SetStateAction<TournamentSettings>>;
  startTournament: () => void;
  resetTournament: () => void;
  handleMatchResult: (matchId: string, score1: number, score2: number) => void;
  
  sequenceGameSettings: SequenceGameSettings;
  setSequenceGameSettings: React.Dispatch<React.SetStateAction<SequenceGameSettings>>;
  startSequenceGame: () => void;
  handleSequencePadClick: (color: string) => void;

  phraseGuesserSettings: PhraseGuesserSettings;
  setPhraseGuesserSettings: React.Dispatch<React.SetStateAction<PhraseGuesserSettings>>;
  startNewPhraseGuesserGame: () => void;
  handlePhraseGuess: (letter: string) => void;
  
  scoreboardSettings: ScoreboardSettings;
  setScoreboardSettings: React.Dispatch<React.SetStateAction<ScoreboardSettings>>;
  addScoreboardTeam: () => void;
  removeScoreboardTeam: (teamId: number) => void;
  updateScoreboardTeamName: (teamId: number, name: string) => void;
  updateScoreboardTeamScore: (teamId: number, delta: number) => void;
  startScoreboard: () => void;
  pauseScoreboard: () => void;
  resetScoreboard: () => void;

  riddleHuntSettings: RiddleHuntSettings;
  setRiddleHuntSettings: React.Dispatch<React.SetStateAction<RiddleHuntSettings>>;
  setRiddleHuntStages: (stages: RiddleHuntStageData[]) => void;
  startRiddleHunt: () => void;
  resetRiddleHunt: () => void;
  submitRiddleKeyword: (keyword: string) => void;

  musicSettings: MusicSettings;
  setMusicSettings: React.Dispatch<React.SetStateAction<MusicSettings>>;

  voiceSettings: VoiceSettings;
  setVoiceSettings: React.Dispatch<React.SetStateAction<VoiceSettings>>;

  coachMode: boolean;
  setCoachMode: React.Dispatch<React.SetStateAction<boolean>>;

  configs: Config[];
  loadConfig: (config: Config) => void;
}

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

const FORZA4_ROWS = 6;
const FORZA4_COLS = 7;

const createEmptyForza4Board = (): Forza4CellValue[][] => {
  return Array.from({ length: FORZA4_ROWS }, () => Array(FORZA4_COLS).fill(null));
};

const initialQuestions: QuizQuestion[] = [
  { id: 1, text: 'Qual è la capitale d\'Italia?', options: ['Roma', 'Parigi', 'Berlino'], correctAnswerIndex: 0, status: 'unanswered', answeredBy: null, incorrectAttempts: [] },
  { id: 2, text: 'Quanto fa 2 + 2?', options: ['3', '4', '5'], correctAnswerIndex: 1, status: 'unanswered', answeredBy: null, incorrectAttempts: [] },
];

const initialTeams: Team[] = [
  { id: 1, name: 'Squadra 1', score: 0, color: TEAM_COLORS[0] },
  { id: 2, name: 'Squadra 2', score: 0, color: TEAM_COLORS[1] },
];

const parseSequence = (seq: string) => {
  return seq.split(/[\s,]+/).map(s => parseFloat(s)).filter(n => !isNaN(n) && n > 0);
};

const initialTournamentSettings: TournamentSettings = {
    teams: initialTeams,
    mode: 'round-robin',
    status: 'setup',
    matches: [],
    standings: [],
    currentRound: 0,
    isFinalsActive: false,
    winner: null,
    initialTeamCount: 0,
};

// Helper to check if a number is a power of two
const isPowerOfTwo = (n: number) => {
    if (n <= 0) return false;
    return (n & (n - 1)) === 0;
};

// --- Memory Game Helpers ---
const availableIcons = Object.keys(icons).filter(key => 
  !['createReactComponent', 'LucideProps', 'LucideIcon'].includes(key) &&
  !key.endsWith('Factory')
) as (keyof typeof icons)[];

const generateMemoryGrid = (gridSize: MemoryGridSize): MemoryCard[] => {
  const [rows, cols] = gridSize.split('x').map(Number);
  const totalCards = rows * cols;
  if (totalCards % 2 !== 0) throw new Error("Grid size must result in an even number of cards.");
  const numPairs = totalCards / 2;

  // Shuffle available icons and pick enough for the pairs
  const shuffledIcons = [...availableIcons].sort(() => 0.5 - Math.random());
  const selectedIcons = shuffledIcons.slice(0, numPairs);

  // Create pairs
  let cards: { symbol: keyof typeof icons }[] = [];
  selectedIcons.forEach(symbol => {
    cards.push({ symbol });
    cards.push({ symbol });
  });

  // Shuffle cards
  cards.sort(() => 0.5 - Math.random());

  // Assign IDs and initial status
  return cards.map((card, index) => ({
    id: index,
    symbol: card.symbol,
    status: 'hidden',
  }));
};

const initialMemorySettings: MemorySettings = {
  grid: generateMemoryGrid('4x4'),
  gridSize: '4x4',
  flippedCards: [],
  currentPlayerId: initialTeams[0]?.id ?? null,
  scores: initialTeams.reduce((acc, team) => ({ ...acc, [team.id]: 0 }), {}),
  isGameOver: false,
};

const initialSequenceGameSettings: SequenceGameSettings = {
    status: 'start',
    sequence: [],
    userSequence: [],
    level: 0,
    speed: 'normal',
    activePad: null,
    message: 'Premi Inizia',
    soundEnabled: true,
};

const initialPhraseGuesserSettings: PhraseGuesserSettings = {
    phraseToGuess: "Ciao Mondo",
    guessedLetters: [],
    wrongGuesses: [],
    status: 'playing',
}

const initialScoreboardSettings: ScoreboardSettings = {
    teams: [...initialTeams],
    status: 'idle',
    winCondition: 'targetScore',
    targetScore: 10,
    timeLimit: 300, // 5 minutes
    timeLeft: 300,
    winnerTeamId: null,
};

const initialRiddleHuntSettings: RiddleHuntSettings = {
    stages: [
        { id: 1, riddle: 'Trova dove l\'acqua canta prima di cadere.', keyword: 'rubinetto'},
        { id: 2, riddle: 'Ho tanti tasti ma non suono, e ti apro un mondo. Cosa sono?', keyword: 'computer'},
    ],
    currentStageIndex: 0,
    gameStatus: 'setup',
};


export const SettingsProvider = ({ children }: { children: ReactNode }) => {
  const [activeTab, setActiveTab] = useState("timer");
  const { toast } = useToast();

  const [timerSettings, setTimerSettings] = useState<TimerSettings>({
    sequence: [{ duration: 10, title: "Workout" }, { duration: 5, title: "Rest"}],
    isRunning: false,
    timeLeft: 10,
    currentIndex: 0,
  });

  const [arrowSettings, setArrowSettings] = useState<ArrowSettings>({
    sequence: ["up", "down", "left", "right", "stop"],
    interval: 1,
    isRunning: false,
    currentIndex: 0,
  });

  const [trafficLightSettings, setTrafficLightSettings] = useState<TrafficLightSettings>({
    colorMode: "predefined",
    timingMode: "fixed",
    fixedInterval: 3,
    randomMin: 1,
    randomMax: 5,
    sequence: "3, 1, 3",
    sequenceIndex: 0,
    isRunning: false,
    currentColor: "green",
    currentInterval: 3,
  });
  
  const [trisSettings, setTrisSettings] = useState<TrisSettings>({
    board: Array(9).fill(null),
    currentPlayer: 'X',
    winner: null,
    isGameOver: false,
  });

  const [forza4Settings, setForza4Settings] = useState<Forza4Settings>({
    board: createEmptyForza4Board(),
    currentPlayer: 'Red',
    winner: null,
    isGameOver: false,
  });

  const [quizSettings, setQuizSettings] = useState<Omit<QuizSettings, 'addTeam' | 'removeTeam' | 'updateTeamName'>>({
    questions: initialQuestions,
    currentQuestionIndex: 0,
    teams: initialTeams,
    isQuizOver: false,
    selectedTeamId: initialTeams[0]?.id ?? null,
  });

  const [speederSettings, setSpeederSettings] = useState<SpeederSettings>({
      teams: quizSettings.teams.map(t => ({ id: t.id, score: 0 })),
      gameState: 'idle',
      timerValue: 0,
      roundRecord: null,
      recordHolderId: null,
      currentRoundWinnerId: null,
      totalRounds: 10,
      currentRound: 0,
      finalScores: null,
  });

  const [memorySettings, setMemorySettings] = useState<MemorySettings>(initialMemorySettings);
  const [tournamentSettings, setTournamentSettings] = useState<TournamentSettings>(initialTournamentSettings);
  const [sequenceGameSettings, setSequenceGameSettings] = useState<SequenceGameSettings>(initialSequenceGameSettings);
  const [phraseGuesserSettings, setPhraseGuesserSettings] = useState<PhraseGuesserSettings>(initialPhraseGuesserSettings);
  const [scoreboardSettings, setScoreboardSettings] = useState<ScoreboardSettings>(initialScoreboardSettings);
  const [riddleHuntSettings, setRiddleHuntSettings] = useState<RiddleHuntSettings>(initialRiddleHuntSettings);
  const [musicSettings, setMusicSettings] = useState<MusicSettings>({
    src: null,
    isMuted: false,
    isPlaying: false,
    loop: false,
  });

  const [voiceSettings, setVoiceSettings] = useState<VoiceSettings>({
    enabled: true,
    rate: 1.1,
    volume: 1,
    announceTimer: true,
    announceQuiz: true,
    announceScoreboard: true,
  });

  const [coachMode, setCoachMode] = useState(false);

  const [configs, setConfigs] = useState<Config[]>([]);

  const timerIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const speederTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const speederIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const speederStartTimestamp = useRef<number>(0);
  const memoryTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const sequenceTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const scoreboardIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const trafficLightTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const arrowIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // --- Sync teams across games ---
  useEffect(() => {
    const currentTeamIds = quizSettings.teams.map(t => t.id);

    // Speeder
    if (speederSettings.gameState === 'idle') {
      const updatedSpeederTeams = quizSettings.teams.map(team => {
        const existingTeam = speederSettings.teams.find(rt => rt.id === team.id);
        return existingTeam ? existingTeam : { id: team.id, score: 0 };
      }).filter(t => currentTeamIds.includes(t.id));
      setSpeederSettings(prev => ({ ...prev, teams: updatedSpeederTeams }));
    }

    // Tournament
    if (tournamentSettings.status === 'setup') {
        const initialStandings = quizSettings.teams.map(team => ({
            teamId: team.id,
            wins: 0, draws: 0, losses: 0,
            pointsFor: 0, pointsAgainst: 0,
            matchesPlayed: 0, rank: 0, finalistPoints: 0
        }));
        setTournamentSettings(prev => ({ ...prev, teams: quizSettings.teams, standings: initialStandings }));
    }

    // Memory
    setMemorySettings(prev => {
      const newScores = quizSettings.teams.reduce((acc, team) => ({
        ...acc,
        [team.id]: prev.scores[team.id] || 0,
      }), {});

      const newCurrentPlayerId = currentTeamIds.includes(prev.currentPlayerId!)
          ? prev.currentPlayerId
          : quizSettings.teams[0]?.id ?? null;

      return {
          ...prev,
          scores: newScores,
          currentPlayerId: newCurrentPlayerId,
      };
    });

  }, [quizSettings.teams]);


  // Effect to ensure selectedTeamId is valid
  useEffect(() => {
    if (!quizSettings.teams.find(t => t.id === quizSettings.selectedTeamId)) {
        setQuizSettings(prev => ({ ...prev, selectedTeamId: prev.teams[0]?.id ?? null }));
    }
  }, [quizSettings.teams, quizSettings.selectedTeamId]);

  const playSound = (id: string) => {
    if (musicSettings.isMuted) return;
    if (id.includes('tick')) sfx.tick();
    else if (id.includes('alarm') || id.includes('gong')) sfx.alarm();
  };


  const loadConfig = (config: Config) => {
    setTimerSettings(prev => ({ 
      ...prev, 
      sequence: config.settings.timer.sequence, 
      timeLeft: config.settings.timer.sequence[0]?.duration || 0,
      isRunning: false,
      currentIndex: 0,
    }));
    setArrowSettings(prev => ({ ...prev, sequence: config.settings.arrows.sequence, interval: config.settings.arrows.interval, isRunning: false, currentIndex: 0 }));
    if(config.settings.trafficLight) {
      const { colorMode, timingMode, fixedInterval, randomMin, randomMax, sequence } = config.settings.trafficLight;
      setTrafficLightSettings(prev => ({
        ...prev,
        colorMode,
        timingMode,
        fixedInterval,
        randomMin,
        randomMax,
        sequence,
        isRunning: false,
        currentColor: 'green',
        sequenceIndex: 0,
        currentInterval: fixedInterval,
      }));
    }
    if (config.settings.quiz) {
       setQuizQuestions(config.settings.quiz.questions);
       const newTeams: Team[] = config.settings.quiz.teams.map((t, index) => ({
         ...t,
         id: Date.now() + index,
         score: 0,
         color: TEAM_COLORS[index % TEAM_COLORS.length]
       }));
       setQuizSettings(prev => ({
         ...prev,
         teams: newTeams.length > 1 ? newTeams : initialTeams,
         currentQuestionIndex: 0,
         isQuizOver: false,
         selectedTeamId: newTeams[0]?.id ?? null,
       }));
    }
  }

  // --- Tris Logic ---
  const checkTrisWinner = (board: TrisSquareValue[]): TrisPlayer | null => {
    const winningLines = [
      [0, 1, 2], [3, 4, 5], [6, 7, 8], // rows
      [0, 3, 6], [1, 4, 7], [2, 5, 8], // columns
      [0, 4, 8], [2, 4, 6]             // diagonals
    ];
    for (let i = 0; i < winningLines.length; i++) {
      const [a, b, c] = winningLines[i];
      if (board[a] && board[a] === board[b] && board[a] === board[c]) {
        return board[a];
      }
    }
    return null;
  };
  
  const handleTrisMove = (index: number) => {
    setTrisSettings(prev => {
      if (prev.isGameOver || prev.board[index]) {
        if (prev.isGameOver) {
          toast({ title: "Partita finita!", description: "Inizia una nuova partita per continuare.", variant: "destructive" });
        }
        return prev;
      }
  
      const newBoard = [...prev.board];
      newBoard[index] = prev.currentPlayer;
      const winner = checkTrisWinner(newBoard);
      const isBoardFull = newBoard.every(square => square !== null);
  
      let localWinner: TrisPlayer | 'Draw' | null = null;
      let localIsGameOver = false;

      if(winner) {
        localWinner = winner;
        localIsGameOver = true;
      } else if (isBoardFull) {
        localWinner = 'Draw';
        localIsGameOver = true;
      }
      
      const nextPlayer = prev.currentPlayer === 'X' ? 'O' : 'X';
      
      return {
        ...prev,
        board: newBoard,
        currentPlayer: localIsGameOver ? prev.currentPlayer : nextPlayer,
        winner: localWinner,
        isGameOver: localIsGameOver,
      };
    });
  };

  const resetTrisGame = () => {
    setTrisSettings(prev => ({
      ...prev,
      board: Array(9).fill(null),
      winner: null,
      isGameOver: false,
    }));
  };
  
  // --- Forza 4 Logic ---
  const checkForza4Winner = (board: Forza4CellValue[][]): Forza4Player | null => {
    // Check horizontal
    for (let r = 0; r < FORZA4_ROWS; r++) {
      for (let c = 0; c <= FORZA4_COLS - 4; c++) {
        const player = board[r][c];
        if (player && player === board[r][c+1] && player === board[r][c+2] && player === board[r][c+3]) {
          return player;
        }
      }
    }
    // Check vertical
    for (let c = 0; c < FORZA4_COLS; c++) {
      for (let r = 0; r <= FORZA4_ROWS - 4; r++) {
        const player = board[r][c];
        if (player && player === board[r+1][c] && player === board[r+2][c] && player === board[r+3][c]) {
          return player;
        }
      }
    }
    // Check diagonal (down-right)
    for (let r = 0; r <= FORZA4_ROWS - 4; r++) {
      for (let c = 0; c <= FORZA4_COLS - 4; c++) {
        const player = board[r][c];
        if (player && player === board[r+1][c+1] && player === board[r+2][c+2] && player === board[r+3][c+3]) {
          return player;
        }
      }
    }
    // Check diagonal (up-right)
    for (let r = 3; r < FORZA4_ROWS; r++) {
      for (let c = 0; c <= FORZA4_COLS - 4; c++) {
        const player = board[r][c];
        if (player && player === board[r-1][c+1] && player === board[r-2][c+2] && player === board[r-3][c+3]) {
          return player;
        }
      }
    }
    return null;
  };
  
  const handleForza4Move = (columnIndex: number) => {
    setForza4Settings(prev => {
        if (prev.isGameOver || prev.board[0][columnIndex]) {
            if (prev.isGameOver) {
                toast({ title: "Partita finita!", description: "Inizia una nuova partita per continuare.", variant: "destructive" });
            }
            return prev;
        }

        const newBoard = prev.board.map(row => [...row]);
        
        for (let r = FORZA4_ROWS - 1; r >= 0; r--) {
            if (!newBoard[r][columnIndex]) {
                newBoard[r][columnIndex] = prev.currentPlayer;
                break;
            }
        }

        const winner = checkForza4Winner(newBoard);
        const isBoardFull = newBoard.every(row => row.every(cell => cell !== null));

        let newWinner: Forza4Player | 'Draw' | null = null;
        let isGameOver = false;

        if (winner) {
            newWinner = winner;
            isGameOver = true;
        } else if (isBoardFull) {
            newWinner = 'Draw';
            isGameOver = true;
        }
        
        const nextPlayer = prev.currentPlayer === 'Red' ? 'Yellow' : 'Red';

        return {
            ...prev,
            board: newBoard,
            winner: newWinner,
            isGameOver: isGameOver,
            currentPlayer: isGameOver ? prev.currentPlayer : nextPlayer
        };
    });
  };

  const resetForza4Game = () => {
    setForza4Settings(prev => ({
      ...prev,
      board: createEmptyForza4Board(),
      winner: null,
      isGameOver: false,
    }));
  };

  // --- Quiz Logic ---
  const setQuizQuestions = (questions: QuizQuestionData[]) => {
     const newQuestions = questions.map((q, index) => ({
      ...q,
      id: Date.now() + index,
      status: 'unanswered' as const,
      answeredBy: null,
      incorrectAttempts: [],
     }));
     setQuizSettings(prev => ({ ...prev, questions: newQuestions, currentQuestionIndex: 0, isQuizOver: false }));
     resetQuiz();
  };
  
  const goToQuestion = (questionIndex: number) => {
    setQuizSettings(prev => {
        if (questionIndex >= 0 && questionIndex < prev.questions.length) {
            return { ...prev, currentQuestionIndex: questionIndex };
        }
        return prev;
    });
  };

  const handleAnswer = (optionIndex: number) => {
    const { selectedTeamId, currentQuestionIndex, questions } = quizSettings;
    const currentQuestion = questions[currentQuestionIndex];

    if (!currentQuestion || currentQuestion.status === 'correct' || currentQuestion.incorrectAttempts.includes(optionIndex)) {
      if (currentQuestion?.status === 'correct') {
        toast({ description: "Domanda già risposta." });
      } else if (currentQuestion?.incorrectAttempts.includes(optionIndex)) {
        toast({ description: "Opzione già tentata." });
      }
      return;
    }

    if (selectedTeamId === null) {
      toast({ title: "Nessuna squadra selezionata", description: "Seleziona una squadra prima di rispondere.", variant: "destructive" });
      return;
    }

    const isCorrect = optionIndex === currentQuestion.correctAnswerIndex;

    setQuizSettings(prev => {
      const newQuestions = [...prev.questions];
      const questionToUpdate = { ...newQuestions[currentQuestionIndex] };

      if (isCorrect) {
        questionToUpdate.status = 'correct';
        questionToUpdate.answeredBy = selectedTeamId;

        const newTeams = prev.teams.map(team => {
          if (team.id === selectedTeamId) {
            return { ...team, score: team.score + 1 };
          }
          return team;
        });

        newQuestions[currentQuestionIndex] = questionToUpdate;
        const isQuizOver = newQuestions.every(q => q.status === 'correct');

        if (isQuizOver) {
          toast({ title: "Quiz Terminato!", description: "Tutte le domande hanno ricevuto una risposta." });
        } else {
          const isLastQuestion = currentQuestionIndex === prev.questions.length - 1;
          if (!isLastQuestion) {
            setTimeout(() => {
              goToQuestion(currentQuestionIndex + 1);
            }, 2000);
          }
        }

        return {
          ...prev,
          questions: newQuestions,
          teams: newTeams,
          isQuizOver,
        };
      } else {
        questionToUpdate.incorrectAttempts = [...questionToUpdate.incorrectAttempts, optionIndex];
        questionToUpdate.answeredBy = selectedTeamId;
        newQuestions[currentQuestionIndex] = questionToUpdate;

        return {
          ...prev,
          questions: newQuestions,
        };
      }
    });

    if (!musicSettings.isMuted) {
      if (isCorrect) sfx.correct();
      else sfx.wrong();
    }
    if (voiceSettings.enabled && voiceSettings.announceQuiz) {
      if (isCorrect) {
        speak('Risposta corretta!', { enabled: true, rate: voiceSettings.rate, volume: voiceSettings.volume });
      } else {
        speak('Sbagliato, riprova!', { enabled: true, rate: voiceSettings.rate, volume: voiceSettings.volume });
      }
    }
  };

  const addTeam = () => {
    setQuizSettings(prev => {
      if (prev.teams.length >= 10) {
        toast({ title: "Limite raggiunto", description: "Non puoi aggiungere più di 10 squadre.", variant: "destructive" });
        return prev;
      }
        const newTeam: Team = {
            id: Date.now(),
            name: `Squadra ${prev.teams.length + 1}`,
            score: 0,
            color: TEAM_COLORS[prev.teams.length % TEAM_COLORS.length]
        };
        return {
            ...prev,
            teams: [...prev.teams, newTeam]
        };
    });
  };

  const removeTeam = (teamId: number) => {
    setQuizSettings(prev => {
      if (prev.teams.length <= 1) {
        toast({ title: "Azione non permessa", description: "Deve esserci almeno una squadra.", variant: "destructive" });
        return prev;
      }
      const newTeams = prev.teams.filter(team => team.id !== teamId);
      const newSelectedTeamId = newTeams.some(t => t.id === prev.selectedTeamId) ? prev.selectedTeamId : newTeams[0]?.id ?? null;
      return {
        ...prev,
        teams: newTeams,
        selectedTeamId: newSelectedTeamId,
      };
    });
  };

  const updateTeamName = (teamId: number, name: string) => {
    setQuizSettings(prev => ({
      ...prev,
      teams: prev.teams.map(team => team.id === teamId ? { ...team, name } : team),
    }));
  };

  const resetQuiz = () => {
    setQuizSettings(prev => ({
      ...prev,
      questions: prev.questions.map(q => ({...q, status: 'unanswered', answeredBy: null, incorrectAttempts: []})),
      teams: prev.teams.map(t => ({...t, score: 0 })),
      currentQuestionIndex: 0,
      isQuizOver: false,
    }));
  };

  // --- Speeder Game Logic ---

  const stopSpeederTimers = () => {
      if (speederTimeoutRef.current) clearTimeout(speederTimeoutRef.current);
      if (speederIntervalRef.current) clearInterval(speederIntervalRef.current);
  };
  
  const resetSpeederGame = () => {
      stopSpeederTimers();
      setSpeederSettings(prev => ({
        ...prev,
        gameState: 'idle',
        timerValue: 0,
        roundRecord: null,
        recordHolderId: null,
        currentRoundWinnerId: null,
        currentRound: 0,
        teams: prev.teams.map(t => ({ ...t, score: 0 })),
        finalScores: null,
      }));
      setQuizSettings(prev => ({
          ...prev,
          teams: prev.teams.map(t => ({...t, score: 0}))
      }));
  };

  const startSpeederRound = () => {
    stopSpeederTimers();
    if (speederSettings.gameState === 'gameOver' || speederSettings.gameState === 'idle') {
      const currentTeams = quizSettings.teams.map(t => ({ id: t.id, score: 0 }));
      setSpeederSettings(prev => ({
        ...prev,
        gameState: 'idle',
        timerValue: 0,
        roundRecord: null,
        recordHolderId: null,
        currentRoundWinnerId: null,
        currentRound: 0,
        teams: currentTeams,
        finalScores: null
      }));
      setQuizSettings(prev => ({
          ...prev,
          teams: prev.teams.map(t => ({...t, score: 0}))
      }));
    }
  
    setSpeederSettings(prev => ({
      ...prev,
      gameState: 'waiting',
      timerValue: 0,
      currentRoundWinnerId: null,
      currentRound: prev.currentRound + 1
    }));
  
    const randomDelay = Math.random() * 3000 + 2000; // 2-5 seconds
  
    speederTimeoutRef.current = setTimeout(() => {
      setSpeederSettings(prev => ({ ...prev, gameState: 'running' }));
      speederStartTimestamp.current = Date.now();
      
      speederIntervalRef.current = setInterval(() => {
        setSpeederSettings(prev => {
          if (prev.gameState !== 'running') {
            clearInterval(speederIntervalRef.current!);
            return prev;
          }
          return { ...prev, timerValue: Date.now() - speederStartTimestamp.current };
        });
      }, 10); // Update every 10ms for smooth timer
    }, randomDelay);
  };

  const handleSpeederButtonClick = (teamId: number) => {
    if (speederSettings.gameState !== 'running') return;
  
    stopSpeederTimers();
    const reactionTime = Date.now() - speederStartTimestamp.current;
  
    setSpeederSettings(prev => {
      const isNewRecord = prev.roundRecord === null || reactionTime < prev.roundRecord;
  
      let newRecord = isNewRecord ? reactionTime : prev.roundRecord;
      let newRecordHolderId = isNewRecord ? teamId : prev.recordHolderId;
  
      const newTeams = prev.teams.map(team =>
        team.id === teamId ? { ...team, score: team.score + 1 } : team
      );
  
      if (prev.currentRound >= prev.totalRounds) {
        // GAME OVER
        const finalScores = newTeams.map(team => {
          const baseScore = team.score;
          const teamFromQuiz = quizSettings.teams.find(t => t.id === team.id)!;
          const bonus = team.id === newRecordHolderId ? 3 : 0;
          const totalScore = baseScore + bonus;
          return { team: teamFromQuiz, baseScore, bonus, totalScore };
        });
  
        return {
          ...prev,
          gameState: 'gameOver',
          timerValue: reactionTime,
          teams: newTeams,
          roundRecord: newRecord,
          recordHolderId: newRecordHolderId,
          currentRoundWinnerId: teamId,
          finalScores,
        };
      } else {
        // ROUND OVER
        return {
          ...prev,
          gameState: 'roundOver',
          timerValue: reactionTime,
          teams: newTeams,
          roundRecord: newRecord,
          recordHolderId: newRecordHolderId,
          currentRoundWinnerId: teamId,
        };
      }
    });
  };

  // --- Memory Logic ---
  const startNewMemoryGame = (gridSize: MemoryGridSize) => {
    if (memoryTimeoutRef.current) clearTimeout(memoryTimeoutRef.current);
    setMemorySettings({
      gridSize,
      grid: generateMemoryGrid(gridSize),
      flippedCards: [],
      currentPlayerId: quizSettings.teams[0]?.id ?? null,
      scores: quizSettings.teams.reduce((acc, team) => ({ ...acc, [team.id]: 0 }), {}),
      isGameOver: false,
    });
  };

  const handleMemoryCardFlip = (cardIndex: number) => {
    setMemorySettings(prev => {
      // Ignore clicks if game is over, card is already matched, or two cards are already flipped and waiting
      if (prev.isGameOver || prev.grid[cardIndex].status !== 'hidden' || prev.flippedCards.length === 2) {
        return prev;
      }
      
      const newGrid = [...prev.grid];
      newGrid[cardIndex].status = 'visible';
      const newFlippedCards = [...prev.flippedCards, cardIndex];

      // If one card is flipped, just update the state
      if (newFlippedCards.length === 1) {
        return { ...prev, grid: newGrid, flippedCards: newFlippedCards };
      }

      // If two cards are flipped, check for a match
      if (newFlippedCards.length === 2) {
        const [firstIndex, secondIndex] = newFlippedCards;
        const card1 = newGrid[firstIndex];
        const card2 = newGrid[secondIndex];
        const currentPlayerId = prev.currentPlayerId;

        if (card1.symbol === card2.symbol) {
          // It's a match!
          newGrid[firstIndex].status = 'matched';
          newGrid[secondIndex].status = 'matched';

          const newScores = {
            ...prev.scores,
            [currentPlayerId!]: (prev.scores[currentPlayerId!] || 0) + 1,
          };
          
          const isGameNowOver = newGrid.every(c => c.status === 'matched');

          if(isGameNowOver) {
             toast({ title: "Partita Finita!", description: "Tutte le coppie sono state trovate." });
          }

          return {
            ...prev,
            grid: newGrid,
            flippedCards: [], // Reset flipped cards immediately
            scores: newScores,
            isGameOver: isGameNowOver,
          };

        } else {
          // Not a match, flip them back after a delay
          if (memoryTimeoutRef.current) clearTimeout(memoryTimeoutRef.current);
          memoryTimeoutRef.current = setTimeout(() => {
            setMemorySettings(currentSettings => {
              const gridToReset = [...currentSettings.grid];
              gridToReset[firstIndex].status = 'hidden';
              gridToReset[secondIndex].status = 'hidden';

              // Switch to the next player
              const teamIds = quizSettings.teams.map(t => t.id);
              const currentPlayerIndex = teamIds.indexOf(currentSettings.currentPlayerId!);
              const nextPlayerIndex = (currentPlayerIndex + 1) % teamIds.length;
              const nextPlayerId = teamIds[nextPlayerIndex];

              return {
                ...currentSettings,
                grid: gridToReset,
                flippedCards: [],
                currentPlayerId: nextPlayerId,
              };
            });
          }, 1200);

          // Return intermediate state with two cards visible
          return { ...prev, grid: newGrid, flippedCards: newFlippedCards };
        }
      }

      return prev;
    });
  };

  // --- Tournament Logic ---

  const calculateStandings = (teams: Team[], matches: TournamentMatch[]): TeamStanding[] => {
    const standingsMap: { [key: number]: TeamStanding } = {};

    teams.forEach(team => {
        standingsMap[team.id] = {
            teamId: team.id,
            wins: 0, draws: 0, losses: 0,
            pointsFor: 0, pointsAgainst: 0,
            matchesPlayed: 0, rank: 0,
            finalistPoints: 0,
        };
    });

    matches.filter(m => m.status === 'finished').forEach(match => {
        const { team1Id, team2Id, winnerId, team1Score, team2Score } = match;
        if (!team1Id || !team2Id) return; // Skip byes or incomplete matches

        const s1 = standingsMap[team1Id];
        const s2 = standingsMap[team2Id];

        if (s1 && s2 && team1Score !== null && team2Score !== null) {
            s1.matchesPlayed++;
            s2.matchesPlayed++;
            s1.pointsFor += team1Score;
            s1.pointsAgainst += team2Score;
            s2.pointsFor += team2Score;
            s2.pointsAgainst += team1Score;

            if (winnerId === team1Id) {
                s1.wins++;
                s2.losses++;
            } else if (winnerId === team2Id) {
                s2.wins++;
                s1.losses++;
            } else if (winnerId === 'draw') {
                s1.draws++;
                s2.draws++;
            }
        }
    });

    const sortedStandings = Object.values(standingsMap).sort((a, b) => {
        const pointsA = a.wins * 2 + a.draws;
        const pointsB = b.wins * 2 + b.draws;
        if (pointsB !== pointsA) return pointsB - pointsA;
        
        const diffA = a.pointsFor - a.pointsAgainst;
        const diffB = b.pointsFor - b.pointsAgainst;
        if (diffB !== diffA) return diffB - diffA;

        if (b.pointsFor !== a.pointsFor) return b.pointsFor - a.pointsFor;
        
        return a.teamId - b.teamId; // a.losses - b.losses;
    });

    return sortedStandings.map((s, index) => ({ ...s, rank: index + 1 }));
  };

  const startTournament = () => {
    setTournamentSettings(prev => {
        const { teams, mode } = prev;
        let newMatches: TournamentMatch[] = [];

        if (mode === 'round-robin') {
            for (let i = 0; i < teams.length; i++) {
                for (let j = i + 1; j < teams.length; j++) {
                    newMatches.push({
                        id: `${teams[i].id}-vs-${teams[j].id}`,
                        round: 0,
                        team1Id: teams[i].id,
                        team2Id: teams[j].id,
                        team1Score: null,
                        team2Score: null,
                        winnerId: null,
                        status: 'pending',
                        matchType: 'standard',
                    });
                }
            }
        } else if (mode === 'elimination') {
             const shuffledTeams = [...teams].sort(() => 0.5 - Math.random());
            const numTeams = shuffledTeams.length;
            
            if (numTeams < 2) return prev;
            
            if (numTeams === 6) {
                // Special case for 6: 3 direct matches
                for (let i = 0; i < numTeams; i += 2) {
                    newMatches.push({
                        id: `round-0-match-${i/2}`, round: 0,
                        team1Id: shuffledTeams[i].id,
                        team2Id: shuffledTeams[i+1].id,
                        team1Score: null, team2Score: null,
                        winnerId: null, status: 'pending', matchType: 'standard'
                    });
                }
            } else {
                // Standard logic for power-of-2 or other numbers
                const nextPowerOfTwo = Math.pow(2, Math.ceil(Math.log2(numTeams)));
                const byes = nextPowerOfTwo - numTeams;
                const matchesInFirstRound = (numTeams - byes) / 2;
                
                const teamsWithBye = shuffledTeams.slice(0, byes);
                const teamsInFirstMatch = shuffledTeams.slice(byes);
                
                teamsWithBye.forEach((team, index) => {
                    newMatches.push({
                        id: `round-0-bye-${index}`, round: 0,
                        team1Id: team.id, team2Id: null,
                        team1Score: null, team2Score: null,
                        winnerId: team.id, status: 'bye', matchType: 'standard'
                    });
                });

                for (let i = 0; i < teamsInFirstMatch.length; i += 2) {
                    newMatches.push({
                        id: `round-0-match-${i/2}`, round: 0,
                        team1Id: teamsInFirstMatch[i].id,
                        team2Id: teamsInFirstMatch[i+1].id,
                        team1Score: null, team2Score: null,
                        winnerId: null, status: 'pending', matchType: 'standard'
                    });
                }
            }
        }
        
        const standings = calculateStandings(teams, newMatches);

        return {
            ...prev,
            status: 'running',
            matches: newMatches,
            standings,
            currentRound: 0,
            isFinalsActive: false,
            winner: null,
            initialTeamCount: teams.length,
        }
    });
  };

  const resetTournament = () => {
    setTournamentSettings({
        ...initialTournamentSettings,
        teams: quizSettings.teams,
        standings: quizSettings.teams.map(team => ({
            teamId: team.id,
            wins: 0, draws: 0, losses: 0,
            pointsFor: 0, pointsAgainst: 0,
            matchesPlayed: 0, rank: 0, finalistPoints: 0,
        }))
    });
  };

 const handleMatchResult = (matchId: string, score1: number, score2: number) => {
    setTournamentSettings(prev => {
        let winnerId: TournamentMatch['winnerId'] = null;
        
        if (prev.mode === 'elimination' && score1 === score2) {
            toast({ title: "Pareggio non ammesso", description: "Nella modalità a eliminazione diretta non sono ammessi pareggi.", variant: "destructive"});
            return prev;
        }

        const newMatches = prev.matches.map(match => {
            if (match.id === matchId) {
                if (score1 > score2) winnerId = match.team1Id;
                else if (score2 > score1) winnerId = match.team2Id;
                else winnerId = 'draw';
                
                return { ...match, team1Score: score1, team2Score: score2, winnerId, status: 'finished' as const };
            }
            return match;
        });

        let finalMatches = [...newMatches];
        let nextRound = prev.currentRound;
        let newStatus = prev.status;
        let isFinalsActive = prev.isFinalsActive;
        let tournamentWinner = prev.winner;

        if (isFinalsActive) {
            const allFinalsMatches = finalMatches.filter(m => m.isFinalsMatch || m.matchType?.includes('final'));
            const finalsFinished = allFinalsMatches.every(m => m.status === 'finished');

            if (finalsFinished) {
                if (allFinalsMatches.some(m => m.isFinalsMatch)) { // 6-team special case final
                    const finalistIds = Array.from(new Set(allFinalsMatches.flatMap(m => [m.team1Id, m.team2Id].filter((id): id is number => id !== null))));
                    const standingsMap: { [key: number]: { teamId: number; points: number; score: number; } } = {};
                    finalistIds.forEach(id => { standingsMap[id] = { teamId: id, points: 0, score: 0 }; });
                    
                    allFinalsMatches.forEach(m => {
                        if (m.winnerId && m.winnerId !== 'draw') {
                           if(standingsMap[m.winnerId]) standingsMap[m.winnerId].points += 2;
                        } else if (m.winnerId === 'draw') {
                           if (m.team1Id && standingsMap[m.team1Id]) standingsMap[m.team1Id].points += 1;
                           if (m.team2Id && standingsMap[m.team2Id]) standingsMap[m.team2Id].points += 1;
                        }
                        if(m.team1Id && standingsMap[m.team1Id] && m.team1Score !== null) standingsMap[m.team1Id].score += m.team1Score;
                        if(m.team2Id && standingsMap[m.team2Id] && m.team2Score !== null) standingsMap[m.team2Id].score += m.team2Score;
                    });
                    
                    const sortedStandings = Object.values(standingsMap).sort((a, b) => b.points - a.points || b.score - a.score);
                    tournamentWinner = prev.teams.find(t => t.id === sortedStandings[0].teamId) || null;

                } else { // Power-of-2 finals
                    const goldFinal = finalMatches.find(m => m.matchType === 'gold-final');
                    if (goldFinal?.winnerId && goldFinal.winnerId !== 'draw') {
                        tournamentWinner = prev.teams.find(t => t.id === goldFinal.winnerId) || null;
                    }
                }
                newStatus = 'finished';
            }
        } else if (prev.mode === 'elimination') {
            const currentRoundMatches = newMatches.filter(m => m.round === prev.currentRound);
            const allRoundMatchesFinished = currentRoundMatches.every(m => m.status === 'finished' || m.status === 'bye');
            
            if (allRoundMatchesFinished) {
                const winners = currentRoundMatches.map(m => m.winnerId).filter((id): id is number => id !== null && id !== 'draw');
                
                if (prev.initialTeamCount === 6 && winners.length === 3) {
                    isFinalsActive = true;
                    nextRound = prev.currentRound + 1;
                    for (let i = 0; i < winners.length; i++) {
                        for (let j = i + 1; j < winners.length; j++) {
                            finalMatches.push({
                                id: `finals-${winners[i]}-vs-${winners[j]}`,
                                round: nextRound,
                                team1Id: winners[i], team2Id: winners[j],
                                team1Score: null, team2Score: null, winnerId: null,
                                status: 'pending', isFinalsMatch: true, matchType: 'standard'
                            });
                        }
                    }
                } else if (isPowerOfTwo(prev.initialTeamCount) && winners.length === 2) { // Semifinals just finished
                    isFinalsActive = true;
                    nextRound = prev.currentRound + 1;
                    const losers = currentRoundMatches
                        .flatMap(m => [m.team1Id, m.team2Id])
                        .filter((id): id is number => id !== null && !winners.includes(id));

                    // Gold Final
                    finalMatches.push({
                        id: `round-${nextRound}-final-gold`, round: nextRound,
                        team1Id: winners[0], team2Id: winners[1],
                        team1Score: null, team2Score: null, winnerId: null,
                        status: 'pending', matchType: 'gold-final',
                    });
                     // Bronze Final
                    if (losers.length >= 2) {
                        finalMatches.push({
                            id: `round-${nextRound}-final-bronze`, round: nextRound,
                            team1Id: losers[0], team2Id: losers[1],
                            team1Score: null, team2Score: null, winnerId: null,
                            status: 'pending', matchType: 'bronze-final',
                        });
                    }

                } else if (winners.length > 1) { // Standard next round
                    nextRound = prev.currentRound + 1;
                    for (let i = 0; i < winners.length; i += 2) {
                        finalMatches.push({
                            id: `round-${nextRound}-match-${i/2}`, round: nextRound,
                            team1Id: winners[i], team2Id: winners[i+1] || null,
                            team1Score: null, team2Score: null, winnerId: null,
                            status: 'pending', matchType: 'standard',
                        });
                    }
                } else if (winners.length === 1) { 
                     newStatus = 'finished';
                     tournamentWinner = prev.teams.find(t => t.id === winners[0]) || null;
                }
            }
        }
        
        const newStandings = calculateStandings(prev.teams, finalMatches);

        return {
            ...prev,
            matches: finalMatches,
            standings: newStandings,
            currentRound: nextRound,
            status: newStatus,
            isFinalsActive,
            winner: tournamentWinner,
        }
    });
};

  // --- Sequence Game Logic ---
    const startSequenceGame = () => {
        if (sequenceTimeoutRef.current) clearTimeout(sequenceTimeoutRef.current);
        setSequenceGameSettings({
            ...initialSequenceGameSettings,
            speed: sequenceGameSettings.speed,
            soundEnabled: sequenceGameSettings.soundEnabled,
            status: 'showingSequence',
            level: 1,
            message: 'Guarda...',
            sequence: [["green", "red", "yellow", "blue"][Math.floor(Math.random() * 4)]],
        });
    };
    
    useEffect(() => {
        if (sequenceGameSettings.status === 'showingSequence') {
            const { sequence, speed } = sequenceGameSettings;
            const speedMap = { slow: 1000, normal: 600, fast: 300 };
            const currentSpeed = speedMap[speed];

            sequence.forEach((color, index) => {
                sequenceTimeoutRef.current = setTimeout(() => {
                    setSequenceGameSettings(prev => ({ ...prev, activePad: color }));
                    sequenceTimeoutRef.current = setTimeout(() => {
                        setSequenceGameSettings(prev => ({ ...prev, activePad: null }));
                        if (index === sequence.length - 1) {
                            setSequenceGameSettings(prev => ({ ...prev, status: 'userInput', message: 'Tocca a te!' }));
                        }
                    }, currentSpeed / 2);
                }, (index + 1) * currentSpeed);
            });
        }
        return () => {
            if (sequenceTimeoutRef.current) clearTimeout(sequenceTimeoutRef.current);
        }
    }, [sequenceGameSettings.status, sequenceGameSettings.sequence, sequenceGameSettings.speed]);


    const handleSequencePadClick = (color: string) => {
        if (sequenceGameSettings.status !== 'userInput') return;

        setSequenceGameSettings(prev => {
            const newUserSequence = [...prev.userSequence, color];
    
            // Check if the current move is correct
            if (newUserSequence[newUserSequence.length - 1] !== prev.sequence[newUserSequence.length - 1]) {
                // Incorrect move - Game Over
                setTimeout(() => setSequenceGameSettings(p => ({...p, message: "Riprova?"})), 1500);
                return {
                    ...prev,
                    status: 'gameOver',
                    message: 'Sbagliato!',
                    userSequence: [],
                    activePad: null,
                };
            }
            
            // Check if the user has completed the sequence for the current level
            if (newUserSequence.length === prev.sequence.length) {
                // Correct sequence - advance to the next level
                const nextColor = ["green", "red", "yellow", "blue"][Math.floor(Math.random() * 4)];
                 setTimeout(() => {
                    setSequenceGameSettings(p => {
                        if (p.status !== 'userInput') return p; // Ensure we are still in the correct state
                        return {
                            ...p,
                            status: 'showingSequence',
                            level: p.level + 1,
                            userSequence: [],
                            sequence: [...p.sequence, nextColor],
                            message: 'Guarda...',
                        }
                    });
                }, 1000); // Short delay before next sequence
                return { ...prev, userSequence: newUserSequence, message: 'Ottimo!' };
            } else {
               // Move is correct, update user sequence but wait for more
               return { ...prev, userSequence: newUserSequence };
            }
        });
    };

    // --- Phrase Guesser Logic ---
    const startNewPhraseGuesserGame = () => {
        setPhraseGuesserSettings(prev => {
            if (!prev.phraseToGuess.trim()) {
                toast({ title: "Frase Mancante", description: "Inserisci una frase da indovinare prima di iniziare.", variant: "destructive"});
                return prev;
            }
            return {
                ...prev,
                guessedLetters: [],
                wrongGuesses: [],
                status: 'playing',
            }
        });
    }

    const handlePhraseGuess = (letter: string) => {
        setPhraseGuesserSettings(prev => {
            if (prev.status !== 'playing' || prev.guessedLetters.includes(letter)) {
                return prev;
            }

            const newGuessedLetters = [...prev.guessedLetters, letter];
            const phrase = prev.phraseToGuess.toUpperCase();

            if (phrase.includes(letter)) {
                // Correct guess
                const phraseChars = phrase.replace(/[^A-Z]/g, '').split('');
                const uniqueChars = [...new Set(phraseChars)];
                const hasWon = uniqueChars.every(char => newGuessedLetters.includes(char));
                
                return {
                    ...prev,
                    guessedLetters: newGuessedLetters,
                    status: hasWon ? 'won' : 'playing',
                };
            } else {
                // Wrong guess
                const newWrongGuesses = [...prev.wrongGuesses, letter];
                const hasLost = newWrongGuesses.length >= 6;

                return {
                    ...prev,
                    guessedLetters: newGuessedLetters,
                    wrongGuesses: newWrongGuesses,
                    status: hasLost ? 'lost' : 'playing',
                };
            }
        });
    };
    
    // --- Scoreboard Logic ---
    const addScoreboardTeam = () => {
        setScoreboardSettings(prev => {
            if (prev.teams.length >= 10) {
                toast({ title: "Limite raggiunto", description: "Non puoi aggiungere più di 10 squadre.", variant: "destructive" });
                return prev;
            }
            const newTeam: ScoreboardTeam = {
                id: Date.now(),
                name: `Squadra ${prev.teams.length + 1}`,
                score: 0,
                color: TEAM_COLORS[prev.teams.length % TEAM_COLORS.length]
            };
            return { ...prev, teams: [...prev.teams, newTeam] };
        });
    };
    
    const removeScoreboardTeam = (teamId: number) => {
        setScoreboardSettings(prev => {
            if (prev.teams.length <= 1) {
                toast({ title: "Azione non permessa", description: "Deve esserci almeno una squadra.", variant: "destructive" });
                return prev;
            }
            return { ...prev, teams: prev.teams.filter(team => team.id !== teamId) };
        });
    };

    const updateScoreboardTeamName = (teamId: number, name: string) => {
        setScoreboardSettings(prev => ({
            ...prev,
            teams: prev.teams.map(team => team.id === teamId ? { ...team, name } : team),
        }));
    };
    
    const updateScoreboardTeamScore = (teamId: number, delta: number) => {
        setScoreboardSettings(prev => {
            if (prev.status === 'finished') return prev;

            const newTeams = prev.teams.map(team => 
                team.id === teamId ? { ...team, score: Math.max(0, team.score + delta) } : team
            );

            if (prev.winCondition === 'targetScore') {
                const winner = newTeams.find(team => team.score >= prev.targetScore);
                if (winner) {
                    if (scoreboardIntervalRef.current) clearInterval(scoreboardIntervalRef.current);
                    playSound("alarm-sound");
                    return { ...prev, teams: newTeams, status: 'finished', winnerTeamId: winner.id };
                }
            }
            
            return { ...prev, teams: newTeams };
        });
    };
    
    const startScoreboard = () => {
        setScoreboardSettings(prev => {
            if (prev.status === 'paused') {
                return { ...prev, status: 'running' };
            }
            return { ...prev, status: 'running', timeLeft: prev.timeLimit };
        });
    };

    const pauseScoreboard = () => {
        setScoreboardSettings(prev => ({ ...prev, status: 'paused' }));
    };

    const resetScoreboard = () => {
        if (scoreboardIntervalRef.current) clearInterval(scoreboardIntervalRef.current);
        setScoreboardSettings(prev => ({
            ...prev,
            teams: prev.teams.map(t => ({...t, score: 0})),
            status: 'idle',
            timeLeft: prev.timeLimit,
            winnerTeamId: null,
        }));
    };

    // --- Riddle Hunt Logic ---
    const setRiddleHuntStages = (stages: RiddleHuntStageData[]) => {
        const newStages = stages.map((s, index) => ({
            ...s,
            id: Date.now() + index,
        }));
        setRiddleHuntSettings(prev => ({...prev, stages: newStages }));
    }
    const startRiddleHunt = () => {
        setRiddleHuntSettings(prev => {
            if (prev.stages.length === 0) {
                toast({ title: "Nessuna Tappa", description: "Per favore, aggiungi almeno una tappa prima di iniziare.", variant: "destructive" });
                return prev;
            }
            return {
                ...prev,
                gameStatus: 'playing',
                currentStageIndex: 0,
            }
        });
    }
    const resetRiddleHunt = () => {
        setRiddleHuntSettings(prev => ({...prev, gameStatus: 'setup', currentStageIndex: 0 }));
    }
    const submitRiddleKeyword = (keyword: string) => {
        setRiddleHuntSettings(prev => {
            const currentStage = prev.stages[prev.currentStageIndex];
            if (!currentStage) return prev;

            if (keyword.trim().toLowerCase() === currentStage.keyword.trim().toLowerCase()) {
                toast({ title: "Corretto!", description: "Indovinello successivo sbloccato.", className: "bg-primary text-primary-foreground" });
                if (prev.currentStageIndex < prev.stages.length - 1) {
                    return { ...prev, currentStageIndex: prev.currentStageIndex + 1 };
                } else {
                    return { ...prev, gameStatus: 'finished' };
                }
            } else {
                toast({ title: "Sbagliato!", description: "La parola chiave non è corretta. Riprova!", variant: "destructive" });
                return prev;
            }
        });
    }

    // --- Timer logic ---
    useEffect(() => {
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
      }
    
      if (timerSettings.isRunning) {
        timerIntervalRef.current = setInterval(() => {
          setTimerSettings((prev) => {
            if (prev.timeLeft <= 1) {
              playSound('alarm-sound');
              const nextIndex = prev.currentIndex + 1;
    
              if (nextIndex < prev.sequence.length) {
                // Immediately switch to the next segment
                return {
                  ...prev,
                  currentIndex: nextIndex,
                  timeLeft: prev.sequence[nextIndex].duration,
                };
              } else {
                // End of sequence
                if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
                return {
                  ...prev,
                  isRunning: false,
                  currentIndex: 0,
                  timeLeft: prev.sequence[0]?.duration || 0,
                };
              }
            }
    
            if (prev.timeLeft > 1 && prev.timeLeft <= 4) {
              playSound('tick-sound');
            }
    
            return { ...prev, timeLeft: prev.timeLeft - 1 };
          });
        }, 1000);
      }
    
      return () => {
        if (timerIntervalRef.current) {
          clearInterval(timerIntervalRef.current);
        }
      };
    }, [timerSettings.isRunning]);


    useEffect(() => {
        if (scoreboardIntervalRef.current) clearInterval(scoreboardIntervalRef.current);

        if (scoreboardSettings.status === 'running' && scoreboardSettings.winCondition === 'timeLimit') {
            scoreboardIntervalRef.current = setInterval(() => {
                setScoreboardSettings(prev => {
                    if (prev.status !== 'running') {
                         clearInterval(scoreboardIntervalRef.current!);
                         return prev;
                    }
                    if (prev.timeLeft <= 1) {
                        clearInterval(scoreboardIntervalRef.current!);
                        playSound("alarm-sound");
                        const maxScore = Math.max(...prev.teams.map(t => t.score));
                        const winners = prev.teams.filter(t => t.score === maxScore);
                        const winnerId = winners.length > 0 ? winners[0].id : null;
                        return { ...prev, status: 'finished', timeLeft: 0, winnerTeamId: winnerId };
                    }
                    
                    if (prev.timeLeft <= 11 && prev.timeLeft > 1) {
                        playSound("tick-sound");
                    }

                    return { ...prev, timeLeft: prev.timeLeft - 1 };
                });
            }, 1000);
        }

        return () => {
            if (scoreboardIntervalRef.current) clearInterval(scoreboardIntervalRef.current);
        };
    }, [scoreboardSettings.status, scoreboardSettings.winCondition]);
  
    // --- Arrow logic ---
    useEffect(() => {
        if (arrowIntervalRef.current) clearInterval(arrowIntervalRef.current);
        
        if (arrowSettings.isRunning && arrowSettings.sequence.length > 0) {
            arrowIntervalRef.current = setInterval(() => {
                setArrowSettings(prev => {
                    if (!prev.isRunning) {
                       if (arrowIntervalRef.current) clearInterval(arrowIntervalRef.current);
                       return prev;
                    }
                    const nextIndex = prev.currentIndex + 1;
                    if (nextIndex >= prev.sequence.length) {
                        if (arrowIntervalRef.current) clearInterval(arrowIntervalRef.current);
                        return { ...prev, isRunning: false, currentIndex: 0 };
                    }
                    return { ...prev, currentIndex: nextIndex };
                });
            }, arrowSettings.interval * 1000);
        }
        
        return () => {
            if (arrowIntervalRef.current) clearInterval(arrowIntervalRef.current);
        };
    }, [arrowSettings.isRunning, arrowSettings.interval, arrowSettings.sequence.length]);


    // --- Traffic Light Logic ---
    const handleTrafficLightStartPause = () => {
        if (trafficLightSettings.isRunning) {
            setTrafficLightSettings(prev => ({ ...prev, isRunning: false }));
            return;
        }

        const { timingMode, randomMin, randomMax, sequence, fixedInterval } = trafficLightSettings;
        if (timingMode === 'random' && randomMin >= randomMax) {
            toast({ title: "Errore", description: "Il valore minimo dell'intervallo non può essere maggiore o uguale al massimo.", variant: "destructive" });
            return;
        }
        if (timingMode === 'sequence' && parseSequence(sequence).length === 0) {
            toast({ title: "Errore", description: "La sequenza di intervalli non è valida o è vuota.", variant: "destructive" });
            return;
        }

        const getFirstInterval = () => {
            switch (timingMode) {
                case 'random': return Math.random() * (randomMax - randomMin) + randomMin;
                case 'sequence':
                    const durations = parseSequence(sequence);
                    return durations.length > 0 ? durations[0] : fixedInterval;
                case 'fixed':
                default: return fixedInterval;
            }
        };

        setTrafficLightSettings(prev => ({
            ...prev,
            currentColor: 'green',
            currentInterval: getFirstInterval(),
            sequenceIndex: 0,
            isRunning: false 
        }));

        setTimeout(() => {
            setTrafficLightSettings(prev => ({ ...prev, isRunning: true }));
        }, 50);
    };


    useEffect(() => {
        if (trafficLightTimeoutRef.current) clearTimeout(trafficLightTimeoutRef.current);

        if (trafficLightSettings.isRunning) {
            trafficLightTimeoutRef.current = setTimeout(() => {
                setTrafficLightSettings(prev => {
                    if (!prev.isRunning) return prev; 

                    let nextColor: TrafficLightColor = "green";
                    if (prev.colorMode === "predefined") {
                        const sequence: TrafficLightColor[] = ["green", "orange", "red"];
                        const currentIndex = sequence.indexOf(prev.currentColor);
                        nextColor = sequence[(currentIndex + 1) % sequence.length];
                    } else { 
                        const availableColors = (["green", "orange", "red"] as TrafficLightColor[]).filter(c => c !== prev.currentColor);
                        nextColor = availableColors[Math.floor(Math.random() * availableColors.length)];
                    }

                    let nextInterval = prev.fixedInterval;
                    let nextSequenceIndex = prev.sequenceIndex;

                    if (prev.timingMode === 'random') {
                        nextInterval = Math.random() * (prev.randomMax - prev.randomMin) + prev.randomMin;
                    } else if (prev.timingMode === 'sequence') {
                        const durations = parseSequence(prev.sequence);
                        if (durations.length > 0) {
                            nextSequenceIndex = (prev.sequenceIndex + 1) % durations.length;
                            nextInterval = durations[nextSequenceIndex];
                        }
                    }

                    return {
                        ...prev,
                        currentColor: nextColor,
                        currentInterval: nextInterval,
                        sequenceIndex: nextSequenceIndex
                    };
                });
            }, trafficLightSettings.currentInterval * 1000);
        }

        return () => {
            if (trafficLightTimeoutRef.current) clearTimeout(trafficLightTimeoutRef.current);
        };
    }, [trafficLightSettings.isRunning, trafficLightSettings.currentColor, trafficLightSettings.currentInterval]);

    // --- Voice announcements ---
    useEffect(() => {
      primeVoices();
    }, []);

    useEffect(() => {
      const mode = new URLSearchParams(window.location.search).get('mode');
      if (mode) setActiveTab(mode);
    }, []);

    const lastTimerAnnounceRef = useRef<string | null>(null);
    useEffect(() => {
      if (!timerSettings.isRunning) {
        lastTimerAnnounceRef.current = null;
        return;
      }
      const key = `${timerSettings.currentIndex}`;
      if (lastTimerAnnounceRef.current === key) return;
      lastTimerAnnounceRef.current = key;

      if (!voiceSettings.enabled || !voiceSettings.announceTimer) return;
      const segment = timerSettings.sequence[timerSettings.currentIndex];
      const label = segment?.title?.trim() || `Segmento ${timerSettings.currentIndex + 1}`;
      speak(label, { enabled: true, rate: voiceSettings.rate, volume: voiceSettings.volume });
    }, [timerSettings.isRunning, timerSettings.currentIndex, timerSettings.sequence, voiceSettings]);

    useEffect(() => {
      if (
        scoreboardSettings.status === 'finished' &&
        scoreboardSettings.winnerTeamId &&
        voiceSettings.enabled &&
        voiceSettings.announceScoreboard
      ) {
        const winner = scoreboardSettings.teams.find(t => t.id === scoreboardSettings.winnerTeamId);
        if (winner) {
          if (!musicSettings.isMuted) sfx.gong();
          speak(`Vince ${winner.name}!`, { enabled: true, rate: voiceSettings.rate, volume: voiceSettings.volume });
        }
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [scoreboardSettings.status, scoreboardSettings.winnerTeamId]);

  const value = {
    activeTab,
    setActiveTab,
    timerSettings,
    setTimerSettings,
    arrowSettings,
    setArrowSettings,
    trafficLightSettings,
    setTrafficLightSettings,
    handleTrafficLightStartPause,
    trisSettings,
    setTrisSettings,
    handleTrisMove,
    resetTrisGame,
    forza4Settings,
    setForza4Settings,
    handleForza4Move,
    resetForza4Game,
    quizSettings: {
      ...quizSettings,
      addTeam,
      removeTeam,
      updateTeamName
    },
    setQuizSettings,
    handleAnswer,
    setQuizQuestions,
    goToQuestion,
    resetQuiz,
    speederSettings,
    setSpeederSettings,
    startSpeederRound,
    resetSpeederGame,
    handleSpeederButtonClick,
    memorySettings,
    setMemorySettings,
    handleMemoryCardFlip,
    startNewMemoryGame,
    tournamentSettings,
    setTournamentSettings,
    startTournament,
    resetTournament,
    handleMatchResult,
    sequenceGameSettings,
    setSequenceGameSettings,
    startSequenceGame,
    handleSequencePadClick,
    phraseGuesserSettings,
    setPhraseGuesserSettings,
    startNewPhraseGuesserGame,
    handlePhraseGuess,
    scoreboardSettings,
    setScoreboardSettings,
    addScoreboardTeam,
    removeScoreboardTeam,
    updateScoreboardTeamName,
    updateScoreboardTeamScore,
    startScoreboard,
    pauseScoreboard,
    resetScoreboard,
    riddleHuntSettings,
    setRiddleHuntSettings,
    setRiddleHuntStages,
    startRiddleHunt,
    resetRiddleHunt,
    submitRiddleKeyword,
    musicSettings,
    setMusicSettings,
    voiceSettings,
    setVoiceSettings,
    coachMode,
    setCoachMode,
    configs,
    loadConfig,
  };

  return (
    <SettingsContext.Provider value={value}>
        {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = () => {
  const context = useContext(SettingsContext);
  if (context === undefined) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
};
