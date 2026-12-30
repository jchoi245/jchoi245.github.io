// ---------- Grab the parts of the page ----------
var typing = document.querySelector('#typing');
var output = document.querySelector('#output');

var btnOriginal = document.querySelector('#btn-original');
var btnRainbow = document.querySelector('#btn-rainbow');
var btnPastel = document.querySelector('#btn-pastel');
var btnGridOn = document.querySelector('#btn-grid-on');
var btnGridOff = document.querySelector('#btn-grid-off');
var sizeSlider = document.querySelector('#size-slider');
var sizeValue = document.querySelector('#size-value');
var btnClear = document.querySelector('#btn-clear');
var letterGrid = document.querySelector('#letter-grid');

// ---------- Current settings ----------
var palette = 'original';   // original, rainbow or pastel
var gridMode = 'grid-white'; // grid-white (globe lines in white, for the black page) or plain

var ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

// ---------- Draw the typed text with globe letters ----------
function drawText() {
  var text = typing.value.toUpperCase();
  var html = '';
  var inWord = false;

  for (var i = 0; i < text.length; i++) {
    var ch = text[i];

    if (ALPHABET.indexOf(ch) !== -1) {
      // start a new word group if we are not in one yet
      if (inWord === false) {
        html = html + '<span class="word">';
        inWord = true;
      }
      html = html + '<img class="letter" src="letters/' + palette + '/' + gridMode + '/' + ch + '.svg?v=2" alt="' + ch + '">';
    } else if (ch === ' ' || ch === '\n') {
      // a space or Enter ends the word we were in
      // (the gap after a word comes from its margin in style.css)
      if (inWord === true) {
        html = html + '</span>';
        inWord = false;
      }
      if (ch === '\n') {
        html = html + '<br>';
      }
    }
    // any other character is skipped
  }

  if (inWord === true) {
    html = html + '</span>';
  }

  output.innerHTML = html;
}

// ---------- Draw the whole alphabet ----------
function drawAlphabet() {
  var html = '';

  for (var i = 0; i < ALPHABET.length; i++) {
    var ch = ALPHABET[i];
    html = html + '<div class="alpha-card">';
    html = html + '<img src="letters/' + palette + '/' + gridMode + '/' + ch + '.svg?v=2" alt="' + ch + '">';
    html = html + '<span>' + ch + '</span>';
    html = html + '</div>';
  }

  letterGrid.innerHTML = html;
}

// ---------- Color buttons ----------
function choosePalette(name, button) {
  palette = name;
  btnOriginal.classList.remove('active');
  btnRainbow.classList.remove('active');
  btnPastel.classList.remove('active');
  button.classList.add('active');
  drawText();
  drawAlphabet();
}

btnOriginal.addEventListener('click', function () {
  choosePalette('original', btnOriginal);
});

btnRainbow.addEventListener('click', function () {
  choosePalette('rainbow', btnRainbow);
});

btnPastel.addEventListener('click', function () {
  choosePalette('pastel', btnPastel);
});

// ---------- Grid on / off ----------
btnGridOn.addEventListener('click', function () {
  gridMode = 'grid-white';
  btnGridOn.classList.add('active');
  btnGridOff.classList.remove('active');
  output.classList.remove('no-grid');
  drawText();
  drawAlphabet();
});

btnGridOff.addEventListener('click', function () {
  gridMode = 'plain';
  btnGridOff.classList.add('active');
  btnGridOn.classList.remove('active');
  output.classList.add('no-grid');      // tighter spacing without the grid
  drawText();
  drawAlphabet();
});

// ---------- Size slider ----------
// the slider sets the letter height in pixels;
// tracking, leading and word spacing grow with it (see style.css)
function setSize() {
  output.style.setProperty('--letter-size', sizeSlider.value + 'px');
  sizeValue.textContent = sizeSlider.value;
}

sizeSlider.addEventListener('input', function () {
  setSize();
});

// phones start smaller and can't go as big
if (window.innerWidth < 600) {
  sizeSlider.max = 90;
  sizeSlider.value = 48;
}

// ---------- Clear ----------
btnClear.addEventListener('click', function () {
  typing.value = '';
  drawText();
  typing.focus();
});

// ---------- Redraw every time the user types ----------
typing.addEventListener('input', function () {
  drawText();
});

// draw the starting text and the alphabet when the page opens
setSize();
drawText();
drawAlphabet();
