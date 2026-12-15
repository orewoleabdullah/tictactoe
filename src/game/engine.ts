export type Player = 'X' | 'O';
export type Cell = Player | null;
export type Board = Cell[];
export type GameMode = 'pvp' | 'ai-easy' | 'ai-unbeatable' | 'online';
export type OnlineConnectionStatus =
  | 'idle'
  | 'creating'
  | 'waiting'
  | 'connecting'
  | 'connected'
  | 'invalid-code'
  | 'disconnected'
  | 'offline'
  | 'error';

export interface WinResult {
  winner: Player;
  line: [number, number, number];
}

export const ROOM_NAMESPACE = 'tttnb-v1-';
export const ROOM_CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export const QUICK_EMOTES = ['👏', '🔥', '😅'] as const;
export const MAX_CHAT_LENGTH = 140;

export interface ChatPayload {
  type: 'CHAT';
  sender: Player;
  text: string;
  timestamp: number;
}

export interface TypingPayload {
  type: 'TYPING';
  isTyping: boolean;
  sender: Player;
}

export type SessionActivityItem =
  | {
      kind: 'chat';
      sender: Player;
      text: string;
      timestamp: number;
    }
  | {
      kind: 'emote';
      sender: Player;
      emoji: string;
      timestamp: number;
    };

export function sanitizeChatText(raw: unknown, maxLength: number = MAX_CHAT_LENGTH): string {
  if (typeof raw !== 'string') return '';
  const cleaned = raw
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleaned) return '';
  return cleaned.slice(0, maxLength);
}

export function getRecentScreenshotActivity(
  items: ReadonlyArray<SessionActivityItem>,
  limit: number = 5
): SessionActivityItem[] {
  if (!Array.isArray(items) || items.length === 0 || limit <= 0) return [];
  return items.slice(-limit);
}

export function normalizeRoomCode(raw: string): string {
  return String(raw || '')
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 5);
}

export function isValidRoomCode(raw: string): boolean {
  return /^[A-Z0-9]{5}$/.test(normalizeRoomCode(raw));
}

export function generateRoomCode(rng: () => number = Math.random): string {
  let code = '';
  for (let i = 0; i < 5; i++) {
    const idx = Math.floor(rng() * ROOM_CODE_ALPHABET.length);
    code += ROOM_CODE_ALPHABET[idx];
  }
  return code;
}

export function toPeerId(rawCode: string): string {
  return `${ROOM_NAMESPACE}${normalizeRoomCode(rawCode)}`;
}

export function canLocalPlayOnline(params: {
  mode: GameMode;
  connStatus: OnlineConnectionStatus;
  phase: string;
  localRole: Player | null;
  currentPlayer: Player;
  board: ReadonlyArray<Cell>;
  index: number;
}): boolean {
  if (params.mode !== 'online') return false;
  if (params.connStatus !== 'connected') return false;
  if (params.phase !== 'playing') return false;
  if (!params.localRole || params.localRole !== params.currentPlayer) return false;
  if (params.index < 0 || params.index > 8) return false;
  return params.board[params.index] === null;
}

export function validateRemoteMove(params: {
  phase: string;
  currentPlayer: Player;
  senderRole: Player;
  board: ReadonlyArray<Cell>;
  index: unknown;
  player: unknown;
  roundId: number;
  msgRoundId?: unknown;
}): boolean {
  if (params.phase !== 'playing') return false;
  if (typeof params.index !== 'number' || !Number.isInteger(params.index)) return false;
  if (params.index < 0 || params.index > 8) return false;
  if (params.board[params.index] !== null) return false;
  if (params.player !== 'X' && params.player !== 'O') return false;
  if (params.player !== params.senderRole) return false;
  if (params.player !== params.currentPlayer) return false;
  if (typeof params.msgRoundId === 'number' && params.msgRoundId !== params.roundId) return false;
  return true;
}

export function nextStarter(currentStarter: Player): Player {
  return currentStarter === 'X' ? 'O' : 'X';
}

export const WIN_LINES: ReadonlyArray<[number, number, number]> = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

export function checkWinner(board: ReadonlyArray<Cell>): WinResult | null {
  for (const line of WIN_LINES) {
    const [a, b, c] = line;
    const cell = board[a];
    if (cell && cell === board[b] && cell === board[c]) {
      return { winner: cell, line };
    }
  }
  return null;
}

export function isBoardFull(board: ReadonlyArray<Cell>): boolean {
  return board.every((cell) => cell !== null);
}

export function getAvailableMoves(board: ReadonlyArray<Cell>): number[] {
  const moves: number[] = [];
  for (let i = 0; i < board.length; i++) {
    if (board[i] === null) moves.push(i);
  }
  return moves;
}

function findImmediateWinningMove(board: Board, player: Player): number | null {
  for (const idx of getAvailableMoves(board)) {
    board[idx] = player;
    const win = checkWinner(board);
    board[idx] = null;
    if (win?.winner === player) return idx;
  }
  return null;
}

export function chooseEasyAiMove(
  board: ReadonlyArray<Cell>,
  aiPlayer: Player = 'O',
  rng: () => number = Math.random
): number {
  const available = getAvailableMoves(board);
  if (available.length === 0) return -1;

  const copy = [...board];
  const humanPlayer: Player = aiPlayer === 'O' ? 'X' : 'O';

  // Take an immediate win ~70% of the time so Easy AI feels natural yet beatable
  const winMove = findImmediateWinningMove(copy, aiPlayer);
  if (winMove !== null && rng() < 0.7) {
    return winMove;
  }

  // Occasionally block an immediate threat (~45% chance)
  const blockMove = findImmediateWinningMove(copy, humanPlayer);
  if (blockMove !== null && rng() < 0.45) {
    return blockMove;
  }

  const pickIndex = Math.floor(rng() * available.length);
  return available[pickIndex];
}

function minimax(
  board: Board,
  depth: number,
  isMaximizing: boolean,
  alpha: number,
  beta: number,
  aiPlayer: Player,
  humanPlayer: Player
): number {
  const win = checkWinner(board);
  if (win) {
    return win.winner === aiPlayer ? 10 - depth : depth - 10;
  }
  if (isBoardFull(board)) {
    return 0;
  }

  if (isMaximizing) {
    let bestScore = -Infinity;
    for (let i = 0; i < 9; i++) {
      if (board[i] === null) {
        board[i] = aiPlayer;
        const score = minimax(board, depth + 1, false, alpha, beta, aiPlayer, humanPlayer);
        board[i] = null;
        if (score > bestScore) bestScore = score;
        if (score > alpha) alpha = score;
        if (beta <= alpha) break;
      }
    }
    return bestScore;
  } else {
    let bestScore = Infinity;
    for (let i = 0; i < 9; i++) {
      if (board[i] === null) {
        board[i] = humanPlayer;
        const score = minimax(board, depth + 1, true, alpha, beta, aiPlayer, humanPlayer);
        board[i] = null;
        if (score < bestScore) bestScore = score;
        if (score < beta) beta = score;
        if (beta <= alpha) break;
      }
    }
    return bestScore;
  }
}

export function chooseUnbeatableAiMove(
  board: ReadonlyArray<Cell>,
  aiPlayer: Player = 'O'
): number {
  const available = getAvailableMoves(board);
  if (available.length === 0) return -1;

  // Fast opening heuristic when board is completely empty
  if (available.length === 9) return 4;

  const copy = [...board];
  const humanPlayer: Player = aiPlayer === 'O' ? 'X' : 'O';
  let bestScore = -Infinity;
  let bestMove = available[0];

  for (const idx of available) {
    copy[idx] = aiPlayer;
    const score = minimax(copy, 0, false, -Infinity, Infinity, aiPlayer, humanPlayer);
    copy[idx] = null;
    if (score > bestScore) {
      bestScore = score;
      bestMove = idx;
    }
  }
  return bestMove;
}
