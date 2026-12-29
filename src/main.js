import './style.css';
import { UI } from './ui/ui.js';
import { Game } from './game/game.js';
import { readChallenge } from './game/share.js';

const canvas = document.getElementById('game-canvas');
const ui = new UI(document.getElementById('ui-root'));
ui.setChallenge(readChallenge());
ui.setPseudo(localStorage.getItem('glide-runner-pseudo') || '');
ui.show('title');

const game = new Game(canvas, ui);

window.addEventListener('touchmove', (e) => e.preventDefault(), { passive: false });

export { game };
