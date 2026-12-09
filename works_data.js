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
  description: "Handcrafted puppet series exploring traditional Dutch folk storytelling through contemporary tactile forms.",
  materials: "Sculpted clay, painted textiles, wood",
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
  description: "An evocative visual investigation into childhood nostalgia, weathered plush companions, and tactile memories.",
  materials: "Mixed textiles, photography, archival print",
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
  description: "Intimate close-up bodily studies exploring form, skin texture, anatomical tension, and fragmented identity.",
  materials: "35mm & digital photography, print spread",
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
  description: "Playful character animation and digital illustration studying whimsical creature behaviors and looping flight patterns.",
  materials: "Digital 2D animation, hand-drawn loops",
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
  description: "Tactile material explorations and photographic studies of crafted remnants and soft forms.",
  materials: "Sculpted textiles, photographic print",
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
  description: "A seasonal woodblock print and typography calendar exploring celestial motifs, carved reliefs, and print cycles.",
  materials: "Woodcut print, relief ink on cotton paper",
  pictures: [
    "works/Ceaser's month/calenderPrint.jpeg", // Main hero picture
    "works/Ceaser's month/Calender.JPG"
  ]
};

// 7. patronen
const workPatterns = {
  id: "patterns",
  title: "patronen",
  description: "Hand-screenprinted visual rhythm studies investigating geometric repetition, organic overlays, and ink transparency.",
  materials: "Screenprint on heavy cartridge stock",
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
  description: "An animated visual work exploring tactile character movement, narrative oddity, and the concept of the outsider.",
  materials: "Animation, video",
  pictures: [
    "works/Vreemde eend in de bijt/DuckForGif.gif",            // Main hero picture
    "works/Vreemde eend in de bijt/Vreemde eend in de bijt.mp4"
  ]
};

// 9. The Becoming
const workBecoming = {
  id: "becoming",
  title: "The Becoming",
  description: "A cinematic moving image study exploring metamorphosis, transformation, and bodily form.",
  materials: "Video, sound",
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
