// ---------- challenges ----------

// daily challenges
var challenges = [
    "Make a cup of hot chocolate.",
    "Write a Christmas card to a friend.",
    "Watch a Christmas movie.",
    "Bake Christmas cookies.",
    "Make a paper snowflake.",
    "Create a Christmas playlist.",
    "Compliment a stranger.",
    "Go on a walk and look at Christmas lights.",
    "Make a handmade Christmas decoration.",
    "Call someone you miss.",
    "Donate something you no longer use.",
    "Try a new winter recipe.",
    "Take a festive photograph.",
    "Spend an hour without your phone.",
    "Wrap a present for someone.",
    "Write down five things you're grateful for.",
    "Wear a festive outfit.",
    "Make an origami Christmas tree.",
    "Read a book with a warm drink.",
    "Buy someone a small treat.",
    "Write a letter to your future self.",
    "Do a random act of kindness.",
    "Build a gingerbread house.",
    "Share a meal with someone you love.",
    "Celebrate Christmas and appreciate the little things."
];

// make 25 calendar buttons
var calendar = document.querySelector("#calendar");

for (var n = 1; n <= 25; n++) {
    var button = document.createElement("button");
    button.className = "tile";
    button.textContent = n;
    calendar.appendChild(button);
    button.addEventListener("click", chooseDay);
}

// when a day is clicked
function chooseDay() {
    // remove old outline
    var oldTile = document.querySelector(".selected");
    if (oldTile) {
        oldTile.classList.remove("selected");
    }
    // add outline to clicked button
    this.classList.add("selected");

    // show the day and its challenge
    document.querySelector("#day").textContent = "Day " + this.textContent;
    document.querySelector("#task").textContent = challenges[this.textContent - 1];
    pickUpOrnament(this);
}


// ---------- mark as done ----------

var doneButton = document.querySelector("#done");

// when mark as done or undo is clicked
doneButton.addEventListener("click", function() {
    var tile = document.querySelector(".selected");
    if (tile) {
        tile.classList.toggle("completed");
        pickUpOrnament(tile);
    }
});

// a completed day gives you its ornament
function pickUpOrnament(tile) {
    if (tile.classList.contains("completed")) {
        ornament = ornaments[tile.textContent - 1];
        doneButton.textContent = "Undo";
    } else {
        ornament = null;
        doneButton.textContent = "Mark as done";
    }
}


// ---------- hanging ornaments on the tree ----------

var ornament = null; // the one you picked up
var ornaments = [];  // all 25 ornament images
var treeImage;
var lastX = 0;       // where the last one was hung
var lastY = 0;

// p5 runs this once at the start
function setup() {
    // put the canvas inside the tree div
    createCanvas(560, 590).parent("tree");

    // load the tree, then draw it when it is ready
    treeImage = createImg("assets/tree.svg", "");
    treeImage.hide();
    treeImage.elt.addEventListener("load", drawTree);

    // load all 25 ornaments, hidden until they are hung
    for (var i = 1; i <= 25; i++) {
        var picture = createImg("assets/ornament-" + String(i).padStart(2, "0") + ".svg", "");
        picture.hide();
        ornaments.push(picture);
    }
}

// draw the empty tree
function drawTree() {
    background("#e4eaff");
    image(treeImage, 0, 0, width, height);
}

// click to hang one ornament
function mousePressed() {
    hangOrnament();
}

// drag to hang a row of them
function mouseDragged() {
    if (dist(lastX, lastY, mouseX, mouseY) > 65) {
        hangOrnament();
    }
}

// draw the ornament where the mouse is
function hangOrnament() {
    // check if the mouse is on the tree
    var inside = mouseX > 0 && mouseX < width && mouseY > 0 && mouseY < height;

    if (inside && ornament) {
        image(ornament, mouseX - 30, mouseY - 35, 60, 70);
        lastX = mouseX;
        lastY = mouseY;
    }
}


// ---------- buttons under the tree ----------

// clear just draws the empty tree again
document.querySelector("#clear-tree").addEventListener("click", drawTree);

// save tree as an image
document.querySelector("#capture-tree").addEventListener("click", function() {
    saveCanvas("christmas-tree", "png");
});
