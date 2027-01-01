 // A Chess Engine with a 0x88 Board Representation written in JavaScript
 // Copyright (C) 2026  Chisom Ukeh

// This program is free software: you can redistribute it and/or modify
// it under the terms of the GNU General Public License as published by
// the Free Software Foundation, either version 3 of the License, or
// (at your option) any later version.

// This program is distributed in the hope that it will be useful,
// but WITHOUT ANY WARRANTY; without even the implied warranty of
// MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
// GNU General Public License for more details.

// You should have received a copy of the GNU General Public License
// along with this program.  If not, see <https://www.gnu.org/licenses/>.

const a1 = 0,   b1 = 1,   c1 = 2,   d1 = 3,   e1 = 4,   f1 = 5,   g1 = 6,   h1 = 7;
const a2 = 16,  b2 = 17,  c2 = 18,  d2 = 19,  e2 = 20,  f2 = 21,  g2 = 22,  h2 = 23;
const a3 = 32,  b3 = 33,  c3 = 34,  d3 = 35,  e3 = 36,  f3 = 37,  g3 = 38,  h3 = 39;
const a4 = 48,  b4 = 49,  c4 = 50,  d4 = 51,  e4 = 52,  f4 = 53,  g4 = 54,  h4 = 55;
const a5 = 64,  b5 = 65,  c5 = 66,  d5 = 67,  e5 = 68,  f5 = 69,  g5 = 70,  h5 = 71;
const a6 = 80,  b6 = 81,  c6 = 82,  d6 = 83,  e6 = 84,  f6 = 85,  g6 = 86,  h6 = 87;
const a7 = 96,  b7 = 97,  c7 = 98,  d7 = 99,  e7 = 100, f7 = 101, g7 = 102, h7 = 103;
const a8 = 112, b8 = 113, c8 = 114, d8 = 115, e8 = 116, f8 = 117, g8 = 118, h8 = 119;

const noSq = -1;

const empty = 0;

const pawn = 1;
const knight = 2;
const bishop = 3;
const rook = 4;
const queen = 5;
const king = 6;

const white = 7;
const black = 8;

const piecesRandom = {
    [white]: new Array(7).fill().map(()=> new BigUint64Array(128)),
    [black]: new Array(7).fill().map(()=> new BigUint64Array(128))
};

function sq128(sq) {
    return sq + (sq & ~7);
}

function sq64(sq) {
    return (sq + (sq & 7)) >> 1;
}



const board = {};

board.pieces = new Uint8Array(128);
board.colors = new Uint8Array(128);

board.pieceLists = {
    //bitboards
    [white]: new BigUint64Array(7), 
    [black]: new BigUint64Array(7)
};

board.hash = 0n;

function clearBoard() {
    let square;
    
    for (let i = 0; i < 64; i++) {
        square = sq128(i);
        
        board.pieces[square] = empty;
        board.colors[square] = empty;
    }

    for (let piece = pawn; piece <= king; piece++) {
        board.pieceLists[white][piece] = 0n;
        board.pieceLists[black][piece] = 0n;
    }
 
    board.hash = 0n;
}

function addPiece(square, piece, color) {
    board.pieces[square] = piece;
    board.colors[square] = color;
    board.hash ^= piecesRandom[color][piece][square];
    board.pieceLists[color][piece] |= 1n << BigInt(square);
}

function removePiece(square) {
    let piece = board.pieces[square];
    let color = board.colors[square];
 
    board.pieces[square] = empty;
    board.colors[square] = empty;
    board.hash ^= piecesRandom[color][piece][square];
    board.pieceLists[color][piece] &= ~(1n << BigInt(square));
}

function parseFen(fenStr) {
    let parts = fenStr.split(" ");
    
    let rank = 7;
    let file = 0;
    let square = noSq;
    
    
    for (let char of parts[0]) {
        square = file + rank * 16;
        
        switch (char) {
            case "P": board.pieces[square] = pawn;   board.colors[square] = white; file++; break;
            case "N": board.pieces[square] = knight; board.colors[square] = white; file++; break;
            case "B": board.pieces[square] = bishop; board.colors[square] = white; file++; break;
            case "R": board.pieces[square] = rook;   board.colors[square] = white; file++; break;
            case "Q": board.pieces[square] = queen;  board.colors[square] = white; file++; break;
            case "K": board.pieces[square] = king;   board.colors[square] = white; file++; break;
            case "p": board.pieces[square] = pawn;   board.colors[square] = black; file++; break;
            case "n": board.pieces[square] = knight; board.colors[square] = black; file++; break;
            case "b": board.pieces[square] = bishop; board.colors[square] = black; file++; break;
            case "r": board.pieces[square] = rook;   board.colors[square] = black; file++; break;
            case "q": board.pieces[square] = queen;  board.colors[square] = black; file++; break;
            case "k": board.pieces[square] = king;   board.colors[square] = black; file++; break;
            
            default: {
                if (Number.isInteger(parseFloat(char, 10)))
                    file += parseFloat(char, 10);
                    
                if (char == "/") {
                    rank--;
                    file = 0;
                }
            }
        }
    }
}




const random64Buffer = new BigUint64Array(1);

function random64() {
    return crypto.getRandomValues(random64Buffer)[0];
}

function initRandoms() {
    for (let i = 0; i < 128; i++) {
        for (let piece = pawn; piece <= king; piece++) {
            piecesRandom[white][piece][i] = random64();
            piecesRandom[black][piece][i] = random64();
        }
    }
}
