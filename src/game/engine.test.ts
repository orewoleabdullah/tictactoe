import test from 'node:test';
import assert from 'node:assert/strict';
import {
  Board,
  SessionActivityItem,
  canLocalPlayOnline,
  checkWinner,
  chooseEasyAiMove,
  chooseUnbeatableAiMove,
  generateRoomCode,
  getRecentScreenshotActivity,
  isBoardFull,
  isValidRoomCode,
  nextStarter,
  normalizeRoomCode,
  sanitizeChatText,
  toPeerId,
  validateRemoteMove,
} from './engine';

test('checkWinner detects horizontal, vertical, and diagonal wins', () => {
  assert.deepEqual(
    checkWinner(['X', 'X', 'X', null, 'O', 'O', null, null, null]),
    { winner: 'X', line: [0, 1, 2] }
  );
  assert.deepEqual(
    checkWinner(['O', 'X', null, 'O', 'X', null, 'O', null, 'X']),
    { winner: 'O', line: [0, 3, 6] }
  );
  assert.deepEqual(
    checkWinner(['X', 'O', null, null, 'X', 'O', null, null, 'X']),
    { winner: 'X', line: [0, 4, 8] }
  );
  assert.equal(checkWinner(['X', 'O', 'X', 'X', 'O', 'O', 'O', 'X', 'X']), null);
});

test('isBoardFull accurately reports full and partial boards', () => {
  assert.equal(isBoardFull(['X', 'O', 'X', 'X', 'O', 'O', 'O', 'X', 'X']), true);
  assert.equal(isBoardFull(['X', 'O', 'X', 'X', null, 'O', 'O', 'X', 'X']), false);
});

test('chooseUnbeatableAiMove takes immediate win and blocks immediate threat', () => {
  // O can win immediately at index 2
  const winBoard: Board = ['O', 'O', null, 'X', 'X', null, null, null, null];
  assert.equal(chooseUnbeatableAiMove(winBoard, 'O'), 2);

  // X threatens to win at index 6; O must block at 6
  const blockBoard: Board = ['X', 'O', null, 'X', null, null, null, null, null];
  assert.equal(chooseUnbeatableAiMove(blockBoard, 'O'), 6);
});

test('chooseUnbeatableAiMove never loses across all possible human play lines', () => {
  function verifyUnbeatable(board: Board, turn: 'X' | 'O'): void {
    const win = checkWinner(board);
    if (win) {
      assert.notEqual(win.winner, 'X', `Human X won on board ${board.join(',')}`);
      return;
    }
    if (isBoardFull(board)) return;

    if (turn === 'O') {
      const move = chooseUnbeatableAiMove(board, 'O');
      assert.equal(board[move], null);
      board[move] = 'O';
      verifyUnbeatable(board, 'X');
      board[move] = null;
    } else {
      for (let i = 0; i < 9; i++) {
        if (board[i] === null) {
          board[i] = 'X';
          verifyUnbeatable(board, 'O');
          board[i] = null;
        }
      }
    }
  }

  const empty: Board = Array(9).fill(null);
  verifyUnbeatable(empty, 'X');
});

test('chooseEasyAiMove returns valid moves and uses deterministic rng', () => {
  const board: Board = ['X', null, null, null, 'O', null, null, null, null];
  const move = chooseEasyAiMove(board, 'O', () => 0.99);
  assert.equal(board[move], null);
  assert.ok(move >= 0 && move < 9);
});

test('online room code normalization, validation, and peer ID namespacing work cleanly', () => {
  assert.equal(normalizeRoomCode(' yel-42 '), 'YEL42');
  assert.equal(normalizeRoomCode('ab123xyz'), 'AB123');
  assert.equal(isValidRoomCode('yel42'), true);
  assert.equal(isValidRoomCode('AB12'), false);
  assert.equal(toPeerId('yel42'), 'tttnb-v1-YEL42');

  const generated = generateRoomCode(() => 0);
  assert.equal(generated.length, 5);
  assert.equal(isValidRoomCode(generated), true);
});

test('online turn locking and remote move validation enforce strict turn order and idempotency', () => {
  const empty: Board = Array(9).fill(null);

  // Host (X) can play on X's turn when connected, Guest (O) cannot
  assert.equal(
    canLocalPlayOnline({
      mode: 'online',
      connStatus: 'connected',
      phase: 'playing',
      localRole: 'X',
      currentPlayer: 'X',
      board: empty,
      index: 4,
    }),
    true
  );
  assert.equal(
    canLocalPlayOnline({
      mode: 'online',
      connStatus: 'connected',
      phase: 'playing',
      localRole: 'O',
      currentPlayer: 'X',
      board: empty,
      index: 4,
    }),
    false
  );
  assert.equal(
    canLocalPlayOnline({
      mode: 'online',
      connStatus: 'waiting',
      phase: 'playing',
      localRole: 'X',
      currentPlayer: 'X',
      board: empty,
      index: 4,
    }),
    false
  );

  // Remote move validation rejects spoofing, wrong roundId, occupied cells, and wrong turn
  assert.equal(
    validateRemoteMove({
      phase: 'playing',
      currentPlayer: 'O',
      senderRole: 'O',
      board: empty,
      index: 2,
      player: 'O',
      roundId: 3,
      msgRoundId: 3,
    }),
    true
  );
  assert.equal(
    validateRemoteMove({
      phase: 'playing',
      currentPlayer: 'O',
      senderRole: 'O',
      board: empty,
      index: 2,
      player: 'X', // spoofed player
      roundId: 3,
      msgRoundId: 3,
    }),
    false
  );
  assert.equal(
    validateRemoteMove({
      phase: 'playing',
      currentPlayer: 'O',
      senderRole: 'O',
      board: empty,
      index: 2,
      player: 'O',
      roundId: 3,
      msgRoundId: 2, // stale round
    }),
    false
  );
  assert.equal(nextStarter('X'), 'O');
  assert.equal(nextStarter('O'), 'X');
});

test('chat sanitization and screenshot activity slicing enforce limits and chronological order', () => {
  assert.equal(sanitizeChatText('   <script>hi</script>\n\t  '), '<script>hi</script>');
  assert.equal(sanitizeChatText('   \n\t   '), '');
  assert.equal(sanitizeChatText('a'.repeat(200)).length, 140);
  assert.equal(sanitizeChatText(null), '');

  const feed: SessionActivityItem[] = [
    { kind: 'chat', sender: 'X', text: '1', timestamp: 1 },
    { kind: 'emote', sender: 'O', emoji: '👏', timestamp: 2 },
    { kind: 'chat', sender: 'O', text: '3', timestamp: 3 },
    { kind: 'emote', sender: 'X', emoji: '🔥', timestamp: 4 },
    { kind: 'chat', sender: 'X', text: '5', timestamp: 5 },
    { kind: 'chat', sender: 'O', text: '6', timestamp: 6 },
    { kind: 'emote', sender: 'X', emoji: '😅', timestamp: 7 },
  ];
  const recent = getRecentScreenshotActivity(feed, 5);
  assert.equal(recent.length, 5);
  assert.equal(recent[0].timestamp, 3);
  assert.equal(recent[4].timestamp, 7);
});
