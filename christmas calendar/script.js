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


// Create calendar buttons
var calendar = document.querySelector("#calendar");

for (var n = 1; n <= 25; n++) {
    var button = document.createElement("button");
    button.className = "tile";
    button.textContent = n;

   button.addEventListener("dragstart", function(e) {
    this.style.outline = "none";
    e.dataTransfer.setData("text/plain", this.textContent);
});
button.addEventListener("dragend", function() {
    this.style.outline = "";
});


    calendar.appendChild(button);

    // Select a day
    button.addEventListener("click", function() {
        document.querySelector("#day").textContent = "Day " + this.textContent;
        document.querySelector("#task").textContent = challenges[this.textContent - 1];

        // Remove previous selection
        var buttons = document.querySelectorAll(".tile");

        buttons.forEach(function(b) {
            b.classList.remove("selected");
        });

        // Highlight selected button
        this.classList.add("selected");

    if (this.classList.contains("completed")) {
    doneButton.textContent = "Undo";
} else {
    doneButton.textContent = "Mark as done";
}
    });
}

// Mark challenge as completed
var doneButton = document.querySelector("#done");

doneButton.addEventListener("click", function() {
    console.log("Done button clicked");

    var selectedButton = document.querySelector(".selected");
    console.log(selectedButton);

    if (selectedButton) {
        selectedButton.classList.toggle("completed");
       
        if (!selectedButton.classList.contains("completed")) {
    var number = selectedButton.textContent.padStart(2, "0");
    var ornament = document.querySelector("#ornament-" + number);

    if (ornament) {
        ornament.remove();
    }

    selectedButton.classList.remove("hung");
}

        selectedButton.draggable = selectedButton.classList.contains("completed");

        if (selectedButton.classList.contains("completed")) {
    doneButton.textContent = "Undo";
} else {
    doneButton.textContent = "Mark as done";
}
    }

});

var tree = document.querySelector("#tree");

tree.addEventListener("dragover", function(e) {
    e.preventDefault();
});

tree.addEventListener("drop", function(e) {
    e.preventDefault();

    var number = e.dataTransfer.getData("text/plain");
    number = number.padStart(2, "0");

    var existing = document.querySelector("#ornament-" + number);

if (existing) {
    existing.remove();
}

    var ornament = document.createElement("img");
    ornament.src = "assets/ornament-" + number + ".svg";
    ornament.className = "decoration";
    ornament.id = "ornament-" + number;

var box = tree.getBoundingClientRect();

ornament.style.left = (e.clientX - box.left) + "px";
ornament.style.top = (e.clientY - box.top) + "px";

    tree.appendChild(ornament);

var tiles = document.querySelectorAll(".tile");
var droppedTile = tiles[Number(number) - 1];

droppedTile.classList.add("hung");
droppedTile.click();

});
var captureButton = document.querySelector("#capture-tree");

captureButton.addEventListener("click", function() {
    html2canvas(tree, {
       backgroundColor: "#140fa2",
    scale: 2,
    useCORS: true,
    allowTaint: false

    }).then(function(canvas) {
        var link = document.createElement("a");
        link.download = "christmas-tree.png";
        link.href = canvas.toDataURL("image/png");

        document.body.appendChild(link);
        link.click();
        link.remove();
    }).catch(function(error) {
        console.log(error);
    });


});
