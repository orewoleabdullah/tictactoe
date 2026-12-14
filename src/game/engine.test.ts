import test from 'node:test';
import assert from 'node:assert/strict';
import {
  Board,
  checkWinner,
  chooseEasyAiMove,
  chooseUnbeatableAiMove,
  isBoardFull,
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
