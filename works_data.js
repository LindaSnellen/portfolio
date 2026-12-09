/**
 * ============================================================================
 *                    LINDA SNELLEN — WORKS CONTENT FILE
 * ============================================================================
 * 
 * >>> THIS IS THE ONLY FILE YOU NEED TO EDIT FOR YOUR ARTWORKS! <<<
 * 
 * HOW THE PORTFOLIO SYSTEM WORKS:
 * 1. The main horizontal stroke shows the MAIN HERO PICTURE of each project
 *    (the FIRST picture in your "pictures" list below).
 * 2. On the right side of the screen, ALL OTHER PICTURES from that project
 *    stream gently from bottom to top as small interactive frames!
 * 3. On the left side of that right column, the title of the work (what the folder
 *    is called) loops continuously from top to bottom.
 * 4. Each project is organized in its own subfolder inside "works/".
 *    All files in each subfolder belong to that project!
 * ============================================================================
 */

// 1. Jan Klaassen
const workJanKlaassen = {
  id: "jan-klaassen",
  title: "Jan Klaassen",
  description: "Description",
  materials: "Materials",
  pictures: [
    "works/Jan Klaassen/Jan Klaassen.JPG",  // Main hero picture
    "works/Jan Klaassen/Janklaassen2.JPG",
    "works/Jan Klaassen/0C1A6774.JPG"
  ]
};

// 2. Looking for a lost memory
const workStuffedAnimals = {
  id: "stuffed-animals",
  title: "Looking for a lost memory",
  description: "Description",
  materials: "Materials",
  pictures: [
    "works/Looking for a lost memory/lostmemory.jpg",    // Main hero picture
    "works/Looking for a lost memory/knuffie.jpg",
    "works/Looking for a lost memory/coco.JPG",
    "works/Looking for a lost memory/schaapje.jpg",
    "works/Looking for a lost memory/clownfamilg.png"
  ]
};

// 3. Clown in me
const workPhotobook = {
  id: "photobook",
  title: "Clown in me",
  description: "Description",
  materials: "Materials",
  pictures: [
    "works/Clown in me/mouth.jpg",         // Main hero picture
    "works/Clown in me/arm.png",
    "works/Clown in me/Portrait.jpg",
    "works/Clown in me/DSC08206.JPG",
    "works/Clown in me/DSC08389 copy.jpg",
    "works/Clown in me/DSC08681 copy.jpg"
  ]
};

// 4. Childhood Drawing Come To Life
const workCreatureButterfly = {
  id: "creature-butterfly",
  title: "Childhood Drawing Come To Life",
  description: "Description",
  materials: "Materials",
  pictures: [
    "works/Childhood Drawing Come To Life/creaturelooking.gif", // Main hero picture
    "works/Childhood Drawing Come To Life/butterflyflying.gif",
    "works/Childhood Drawing Come To Life/blackorangeflowers.gif"
  ]
};

// 5. leftovers
const workLeftovers = {
  id: "leftovers",
  title: "leftovers",
  description: "Description",
  materials: "Materials",
  pictures: [
    "works/leftovers/leftovers.JPG",           // Main hero picture
    "works/leftovers/0C1A6848.JPG",
    "works/leftovers/1.png"
  ]
};

// 6. Ceaser's month
const workCalendar = {
  id: "calendar",
  title: "Ceaser's month",
  description: "Description",
  materials: "Materials",
  pictures: [
    "works/Ceaser's month/calenderPrint.jpeg", // Main hero picture
    "works/Ceaser's month/Calender.JPG"
  ]
};

// 7. patronen
const workPatterns = {
  id: "patterns",
  title: "patronen",
  description: "Description",
  materials: "Materials",
  pictures: [
    "works/patronen/coverpatterns.jpg",  // Main hero picture
    "works/patronen/patternspage1.jpg",
    "works/patronen/patternspage2.jpg",
    "works/patronen/patternspage3.png"
  ]
};

// 8. Vreemde eend in de bijt
const workVreemdeEend = {
  id: "vreemde-eend",
  title: "Vreemde eend in de bijt",
  description: "Description",
  materials: "Materials",
  pictures: [
    "works/Vreemde eend in de bijt/DuckForGif.gif",            // Main hero picture
    "works/Vreemde eend in de bijt/Vreemde eend in de bijt.mp4"
  ]
};

// 9. The Becoming
const workBecoming = {
  id: "becoming",
  title: "The Becoming",
  description: "Description",
  materials: "Materials",
  pictures: [
    "works/Becoming/IamFreegif.gif",                           // Main hero picture
    "works/Becoming/Final_Becoming.mp4"
  ]
};

// Export projects array & map
window.projectsList = [
  workJanKlaassen,
  workCreatureButterfly,
  workPhotobook,
  workStuffedAnimals,
  workVreemdeEend,
  workLeftovers,
  workCalendar,
  workBecoming,
  workPatterns
];

window.projectsById = {
  "jan-klaassen": workJanKlaassen,
  "stuffed-animals": workStuffedAnimals,
  "photobook": workPhotobook,
  "creature-butterfly": workCreatureButterfly,
  "leftovers": workLeftovers,
  "calendar": workCalendar,
  "patterns": workPatterns,
  "vreemde-eend": workVreemdeEend,
  "becoming": workBecoming
};

// Backward-compatible slot map
window.worksData = {
  1: workJanKlaassen,
  2: workCreatureButterfly,
  3: workPhotobook,
  4: workStuffedAnimals,
  5: workVreemdeEend,
  6: workLeftovers,
  7: workCalendar,
  8: workBecoming,
  9: workPatterns,
  "jan-klaassen": workJanKlaassen,
  "stuffed-animals": workStuffedAnimals,
  "photobook": workPhotobook,
  "creature-butterfly": workCreatureButterfly,
  "leftovers": workLeftovers,
  "calendar": workCalendar,
  "patterns": workPatterns,
  "vreemde-eend": workVreemdeEend,
  "becoming": workBecoming
};
