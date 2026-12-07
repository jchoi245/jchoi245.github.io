/* ================================================================
   HOW THIS FILE RUNS
   The HTML loads this file with <script src="style.js"> at the
   bottom of the <body>, so by the time it runs, every element on
   the page already exists and JS can find it.

   The browser reads this file from TOP to BOTTOM, once.
   Code inside a function, or inside an event listener, does NOT
   run right away. It waits until it is called, or until its
   event happens.

   // starts a one-line comment. The browser ignores it.
   ================================================================ */


/* ================================================================
   1. CLICK SOUND
   Every link plays a click sound, then goes to its page a moment
   later, so you have time to hear the sound.
   ================================================================ */

// "const" makes a named box (a VARIABLE) whose contents never change.
// "new Audio(...)" loads a sound file so JS can play it.
// The path works just like an <img src>: go into assets, then into
// sounds, then find button.mp3.
const buttonSound = new Audio('assets/sounds/button.mp3');

// "document" is the whole web page.
// querySelectorAll('a') finds EVERY <a> tag and gives back a LIST.
// It uses the same selectors as CSS ('a', '#id', '.class').
// On this page the list has 3 links:
//   links[0] = the bag picture
//   links[1] = "click bag"
//   links[2] = "credits"
// Lists start counting at 0, not 1.
const links = document.querySelectorAll('a');

// A FOR LOOP repeats the code inside { } once for each link.
//   let i = 0            start a counter called i at 0
//   i < links.length     keep going while i is less than the number
//                        of links (3)
//   i++                  after each round, add 1 to i
// So the code runs with i = 0, then 1, then 2, then stops at 3.
// Without a loop, you would have to write it out 3 times.
for (let i = 0; i < links.length; i++) {

  // addEventListener = "when this EVENT happens, run this function."
  // The event is 'click'.
  // "function (event) { ... }" is the code to run on each click.
  // "event" holds information about the click that just happened.
  links[i].addEventListener('click', function (event) {

    // A link normally leaves the page the instant you click it,
    // which would cut the sound off before you hear it.
    // preventDefault() STOPS the browser's normal behavior,
    // so we can play the sound first and leave the page ourselves.
    event.preventDefault();

    // currentTime = 0 rewinds the sound to the start,
    // so it plays from the beginning even if you click quickly twice.
    buttonSound.currentTime = 0;

    // Play the sound.
    buttonSound.play();

    // setTimeout(function, time) = run this function LATER.
    // The time is in milliseconds (1000 = 1 second), so 350 = 0.35s.
    // That's long enough to hear the click, short enough not to feel slow.
    setTimeout(function () {

      // window.location.href is the address of the current page.
      // Setting it to a new address makes the browser go there.
      // links[i].href is the address of the link that was clicked.
      window.location.href = links[i].href;

    }, 350);
  });
}


/* ================================================================
   2. SHAKE THE BAG
   Moving the mouse over the bag makes it shake.
   When the mouse stops, the shaking stops.

   JS doesn't animate anything itself. It only adds or removes the
   class "shaking". The CSS rule #hero-bag.shaking does the actual
   animation. JS decides WHEN, CSS decides HOW.
   ================================================================ */

// querySelector (no "All") finds only the FIRST match.
// There's only one #hero-bag (ids are unique), so this finds the bag image.
const heroBag = document.querySelector('#hero-bag');

// "let" makes a variable that CAN change.
// It's empty for now. It will hold the "stop shaking" timer.
// It's "let", not "const", because a new timer is put in it
// on every mouse move.
let shakeTimer;

// 'mousemove' = an event that happens EVERY time the mouse moves
// over the bag, even a tiny bit. This can be dozens of times a second.
heroBag.addEventListener('mousemove', function () {

  // classList is the element's list of classes.
  // add('shaking') puts the class on the bag: class="shaking".
  // Now the CSS rule #hero-bag.shaking applies, and the bag shakes.
  // (If it already has the class, adding it again does nothing.)
  heroBag.classList.add('shaking');

  // clearTimeout CANCELS a timer that hasn't finished yet.
  // This cancels the "stop shaking" timer from the PREVIOUS mouse move.
  clearTimeout(shakeTimer);

  // Start a NEW timer: in 160 milliseconds, remove the class.
  // setTimeout gives back an ID for the timer, which we save in
  // shakeTimer so the next mouse move can cancel it.
  shakeTimer = setTimeout(function () {

    // remove('shaking') takes the class off, so the CSS rule
    // no longer applies and the bag stops.
    heroBag.classList.remove('shaking');

  }, 160);
});

// THE TRICK:
// Every mouse move cancels the old countdown and starts a new one.
// While the mouse keeps moving, the countdown never reaches zero,
// so the bag keeps shaking.
// When the mouse stops, nothing cancels the last countdown,
// so after 160ms it finishes and the shaking stops.


/* ================================================================
   3. FIT THE STAGE TO THE WINDOW
   The page is designed at a fixed size: 1512 x 982 pixels.
   Windows come in all sizes, so this shrinks (or grows) the
   whole stage to fit, the way you'd resize one picture.
   ================================================================ */

// Find the box that holds everything (<div id="stage">).
const stage = document.querySelector('#stage');

// A FUNCTION is a set of steps with a name.
// Writing it here does NOT run it. It only runs when it is
// "called" with fitStage(), as on the last line.
function fitStage() {

  // window.innerWidth = how wide the browser window is, in pixels.
  // Dividing by the design width gives how much to scale.
  //   window 1512 wide -> 1512 / 1512 = 1    (full size)
  //   window 756 wide  ->  756 / 1512 = 0.5  (half size)
  const scaleWidth = window.innerWidth / 1512;

  // The same for the height.
  const scaleHeight = window.innerHeight / 982;

  // Math.min picks the SMALLER of the two numbers.
  // We need the smaller one so the page fits BOTH ways.
  // Example: a wide, short window gives scaleWidth = 1 and
  // scaleHeight = 0.7. If we used 1, the bottom would be cut off.
  // 0.7 makes everything fit.
  const scale = Math.min(scaleWidth, scaleHeight);

  // Set the stage's CSS "transform" from JavaScript.
  // The + signs glue text and numbers together into one piece of text.
  // If scale is 0.5, this builds:
  //     scale(0.5) translate(-50%, -50%)
  //   scale(0.5)             = shrink to half size
  //   translate(-50%, -50%)  = move left and up by half the stage's
  //                            own size
  // The CSS put the stage's corner in the MIDDLE of the window
  // (left: 50%; top: 50%). Moving it back by half its size puts
  // its CENTER in the middle of the window, so it's centered.
  stage.style.transform = 'scale(' + scale + ') translate(-50%, -50%)';
}

// 'resize' = the event that happens whenever the window changes size.
// Notice: fitStage WITHOUT () here. That means "here is the function,
// run it LATER when the event happens."
// fitStage() WITH () would run it right now, only once.
window.addEventListener('resize', fitStage);

// Run it once right away, so the page fits as soon as it loads,
// before anyone resizes the window.
fitStage();


/* ================================================================
   QUICK SUMMARY OF THE JAVASCRIPT IDEAS USED HERE
     const / let             variables (const never changes, let can)
     document                the whole web page
     querySelector           find the FIRST element matching a selector
     querySelectorAll        find ALL matching elements (a list)
     list[0]                 items in a list, counting from 0
     for loop                repeat code for each item in a list
     function                a named set of steps, run when called
     addEventListener        "when this happens, run this"
     events                  'click', 'mousemove', 'resize'
     event.preventDefault()  stop the browser's normal behavior
     setTimeout              run code later (milliseconds)
     clearTimeout            cancel a timer before it runs
     classList.add / remove  put a class on or take it off
     element.style           change CSS from JavaScript
     Math.min                pick the smaller number
     window.location.href    go to a new page
   ================================================================ */