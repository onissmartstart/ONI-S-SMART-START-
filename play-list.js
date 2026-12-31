/* Every Play Studio game: its subject, the ages it suits, its name, its picture and what a child does in it.
   The Collection page and the Play Studio both read this list, so a game only needs adding here once. */
(()=>{"use strict";
const AGES=["2-3","3-4","4-5","5-6","6-7","7-8"];
const GAMES=[
["build","english","2-8","Movable Alphabet","🔤","Build words from sound tiles."],
["bubbles","english","2-8","Pop the Sound","🎈","Pop every bubble that fits."],
["baskets","english","3-8","Sound Baskets","🧺","Listen, then drop each word in its basket."],
["change","english","4-8","Word Changer","🔁","Swap one tile to make a new word."],
["pairs","english","2-8","Join the Pairs","🔗","Draw a line between things that go together."],
["frame","maths","2-6","Ten-Frame Counters","🔴","Fill the frame and see the number."],
["bank","maths","5-8","Golden Bead Bank","🟡","Build numbers, and swap ten beads for a bar."],
["balance","maths","3-8","Balance Scale","⚖️","Make both sides the same."],
["jump","maths","3-8","Frog Jumps","🐸","Guess where the frog will land."],
["share","maths","2-8","Fair Shares","🍪","Share so that everybody gets the same."],
["pattern","maths","2-8","Bead Patterns","📿","Find the rule and carry it on."],
["shapes","maths","2-5","Shape Holes","🔷","Turn and look: which hole fits?"],
["clock","maths","5-8","Set the Clock","🕒","Turn the hands to the right time."],
["shop","maths","5-8","Market Stall","💰","Pay with naira notes."],
["steps","reading","2-8","Story Steps","👣","Put what happened in order."],
["sentence","reading","3-8","Sentence Builder","🧱","Build a sentence that makes sense."],
["scene","reading","2-8","Read and Do","🏡","Do what the words say."],
["clues","reading","2-8","Clue Detective","🔍","Use each clue to rule cards out."],
["trays","bonus","2-8","Sorting Trays","🗂️","Look closely and sort."],
["body","bonus","2-8","My Body","🧍","Put each name in its place."],
["cycle","bonus","3-8","Round and Round","🦋","Follow how things grow and change."],
["colour","bonus","2-6","Colour Lab","🎨","Mix paint and see what happens."],
["tank","bonus","3-7","Float or Sink","🌊","Make a guess, then test it."],
["magnet","bonus","5-7","Magnet Test","🧲","What will the magnet pull?"],
["circuit","bonus","6-8","Light the Bulb","💡","What lets electricity through?"]
].map(([id,subject,span,name,icon,blurb])=>{const [from,to]=span.split("-").map(Number);return {id,subject,name,icon,blurb,ages:AGES.filter(age=>{const [a,b]=age.split("-").map(Number);return a>=from&&b<=to;})};});
window.PlayList={AGES,games:GAMES,forAge:(age,subject)=>GAMES.filter(game=>game.ages.includes(age)&&(!subject||game.subject===subject))};
})();
