/**
 * Linda Snellen Portfolio — Interactive Creature Website
 *
 * Features:
 * - Slow continuous movement from right to left across the screen.
 * - Clean minimal boxes with glitch blurry effect when idle.
 * - Moving over a work makes it crisp & unblurred, while the creature scrollbar drops down.
 * - Moving down towards the bottom brings the creature scrollbar back up.
 * - Clicking puppet eyes (RechtsDicht / LinksDicht) winks and shifts the boxes.
 * - Fixed centered puppet scrollbar that stays consistent when scaling down.
 * - Arrow keys (← / →), drag, and swipe support.
 */

// Configure auto-scroll speed (pixels per frame at 60fps)
const AUTO_SCROLL_SPEED = 0.55;

// ==========================================================================
// Works Data is loaded from works_data.js!
// To edit titles, images, and descriptions, open: works_data.js
// ==========================================================================
const worksData = window.worksData || {};

const cursor = document.getElementById("cursor");
const img = cursor ? cursor.querySelector("img") : null;

if (cursor) {
  document.addEventListener("mousemove", (e) => {
    cursor.style.left = e.clientX + "px";
    cursor.style.top = e.clientY + "px";
  });

  document.addEventListener("mousedown", () => {
    if (img) img.src = "Pointer_animation/3.png";
  });

  document.addEventListener("mouseup", () => {
    if (img) img.src = "Pointer_animation/1.png";
  });
}

// ---------------------------------------------------------------------------
// Shared Carousel Coordinates & State (Global Scope)
// ---------------------------------------------------------------------------
let currentX = 0;
let targetX = 0;
let colWidth = 0;
let dragStartTargetX = 0;
let streamTargetY = 0;
let streamCurrentY = 0;
let isRailDragging = false;
let railDragStartY = 0;
let railDragStartTargetY = 0;
let hasRailDragged = false;
let isHovered = false;
let isDragging = false;
let dragStartX = 0;
let isProjectViewActive = false;
let savedMainGridHTML = null;

// ---------------------------------------------------------------------------
// Artwork Aspect Ratios & Variable-Width Column Layout (No Cropping)
// ---------------------------------------------------------------------------
const artworkRatios = {
  'jan klaassen.jpg': 1.1162,
  '0c1a6774.jpg': 1.5000,
  'dsc08206 copy.jpg': 1.5049,
  'dsc08389 copy.jpg': 1.5049,
  'dsc08681 copy.jpg': 1.5049,
  '0c1a6848.jpg': 1.5000,
  'clownfamilg.png': 1.5000,
  'janklaassen2.jpg': 1.1771,
  'mepuppet.jpg': 1.3322,
  'lostmemory.jpg': 1.5000,
  'lostmemory.png': 1.5000,
  'final_knuffie.jpg': 0.7377,
  'knuffie.jpg': 0.7377,
  'coco.jpg': 0.8309,
  'schaapje.jpg': 0.8932,
  'leftovers.jpg': 1.5000,
  'dsc09312.jpg': 1.5049,
  'mouth.jpg': 2.1847,
  'arm.jpg': 1.2896,
  'arm.png': 1.2896,
  'portrait.jpg': 1.7150,
  'vis wasbak.png': 1.5050,
  'creaturelooking.gif': 1.7778,
  'creaturelooking.mp4': 1.7778,
  'butterflyflying.gif': 1.7778,
  'butterflyflying.mp4': 1.7778,
  'blackorangeflowers.gif': 1.7778,
  'blackorangeflowers.mp4': 1.7778,
  'linda_snellen_changingseasons_stopmotion.mp4': 1.7778,
  'calenderprint.jpeg': 0.6886,
  'calender.jpg': 1.5007,
  'coverpatterns.jpg': 1.5459,
  'patternspage1.jpg': 1.4183,
  'patternspage2.jpg': 1.4519,
  'patternspage3.png': 1.4214,
  'vreemde eend in de bijt.mp4': 1.3333,
  'duckforgif.gif': 1.3333,
  'final_becoming.mp4': 1.9439,
  'iamfreegif.gif': 1.9394,
  'leftovers/1.png': 0.4855,
  'sample_work_1.jpg': 1.4000,
  'sample_work_2.jpg': 2.1013,
  'sample_work_3.jpg': 2.1013
};

function getMediaRatio(el) {
  if (!el) return 1.4;

  let rawSrc = el.getAttribute('src') || el.src || '';
  if (!rawSrc && el.querySelector) {
    const srcTag = el.querySelector('source');
    if (srcTag) {
      rawSrc = srcTag.getAttribute('src') || srcTag.src || '';
    }
  }

  let decoded = '';
  try {
    decoded = decodeURIComponent(rawSrc).toLowerCase();
  } catch (e) {
    decoded = (rawSrc || '').toLowerCase();
  }

  for (const [key, r] of Object.entries(artworkRatios)) {
    if (decoded.includes(key)) {
      return r;
    }
  }

  if (el.tagName && el.tagName.toLowerCase() === 'video') {
    if (el.videoWidth && el.videoHeight) {
      return el.videoWidth / el.videoHeight;
    }
    return 16 / 9;
  }
  if (el.naturalWidth && el.naturalHeight) {
    return el.naturalWidth / el.naturalHeight;
  }
  return 1.4;
}

let activeProjectId = null;

function updateActiveStream(force = false) {
  const grid = document.getElementById('grid');
  const rail = document.getElementById('projectStreamRail');
  const track = document.getElementById('streamTrack');
  const titleEl = document.getElementById('streamProjectTitle');
  if (!grid || !track) return;

  const about = document.getElementById('aboutModal');
  const isAboutActive = (about && about.classList.contains('active')) || document.body.classList.contains('about-active');

  if (isProjectViewActive || isAboutActive) {
    if (rail) rail.style.display = 'none';
    return;
  } else {
    if (rail) rail.style.display = 'flex';
  }

  const cols = grid.querySelectorAll('.project-hero-col');
  if (!cols.length) return;

  // Focus area is in the central region of the main stroke (offset for right rail)
  const railWidth = rail ? rail.offsetWidth : 180;
  const focusX = (window.innerWidth - railWidth) * 0.5;

  let closestCol = null;
  let minDistance = Infinity;

  cols.forEach(col => {
    const rect = col.getBoundingClientRect();
    const colCenter = rect.left + rect.width / 2;
    const dist = Math.abs(colCenter - focusX);
    if (dist < minDistance) {
      minDistance = dist;
      closestCol = col;
    }
  });

  if (!closestCol) return;
  const projId = closestCol.getAttribute('data-project-id');
  if (!projId || (!force && projId === activeProjectId)) return;

  activeProjectId = projId;
  const work = (window.projectsById && window.projectsById[projId]) || (window.worksData && window.worksData[projId]);
  if (!work) return;

  if (typeof window.updateLeftInfoBar === 'function') {
    window.updateLeftInfoBar(work);
  }

  if (titleEl) {
    titleEl.textContent = work.title || 'Project';
  }

  // Update left-side vertical looping title marquee
  const t1 = document.getElementById('streamMarqueeText1');
  const t2 = document.getElementById('streamMarqueeText2');
  const marqueeInner = document.getElementById('streamMarqueeInner');
  if (t1 && t2) {
    const projTitle = work.title || 'Artwork';
    const repeatStr = (projTitle + ' \u00A0 \u00A0 ').repeat(30);
    t1.textContent = repeatStr;
    t2.textContent = repeatStr;

    if (marqueeInner) {
      // Gentle, calm speed: slightly faster than image stream (~36 px/s vs images at ~25 px/s)
      const h = t1.offsetHeight || t1.scrollHeight || 2500;
      const targetSpeed = 36; // px per second
      const duration = Math.max(30, Math.round(h / targetSpeed));
      marqueeInner.style.animationDuration = duration + 's';
    }
  }

  // Supporting pictures for the vertical stream (excluding hero, or all if 1)
  const allPics = work.pictures || work.images || [];
  let streamPics = allPics.length > 1 ? allPics.slice(1) : allPics;
  if (!streamPics.length && allPics.length) streamPics = allPics;

  // Duplicate items into two identical halves so the upward stream loops seamlessly
  let baseSet = [...streamPics];
  while (baseSet.length < 5) {
    baseSet = baseSet.concat(streamPics);
  }
  const repeatedPics = baseSet.concat(baseSet);

  let streamHTML = '';
  repeatedPics.forEach(src => {
    const isVid = src.toLowerCase().endsWith('.mp4');
    if (isVid) {
      streamHTML += `
        <div class="stream-item" data-media-src="${src}" data-media-type="video">
          <video muted loop playsinline preload="metadata">
            <source src="${src}" type="video/mp4">
          </video>
        </div>`;
    } else {
      streamHTML += `
        <div class="stream-item" data-media-src="${src}" data-media-type="image">
          <img src="${src}" alt="${work.title || 'Artwork'}">
        </div>`;
    }
  });

  track.innerHTML = streamHTML;
  const vids = track.querySelectorAll('video');
  vids.forEach(v => v.play().catch(() => { }));
}

function updateColumnWidths() {
  const grid = document.getElementById('grid');
  if (!grid) return;

  const rail = document.getElementById('projectStreamRail');
  const railWidth = (rail && window.innerWidth > 600) ? rail.offsetWidth : 0;
  const isMobile = window.innerWidth <= 600;
  const fullStageWidth = isMobile ? window.innerWidth : Math.round(window.innerWidth - railWidth);

  const cols = grid.querySelectorAll('.grid-column');
  cols.forEach(col => {
    if (col.classList.contains('project-hero-col') && !isProjectViewActive) {
      const box = col.querySelector('.work-box');
      const placeholder = col.querySelector('.empty-placeholder');
      const media = col.querySelector('img, video');
      const cs = box ? window.getComputedStyle(box) : null;
      const padX = cs ? (parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight)) : 40;
      const padY = cs ? (parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom)) : 120;
      const stageH = (placeholder && placeholder.clientHeight > 0)
        ? placeholder.clientHeight
        : Math.max(200, (window.innerHeight - 44) - padY);
      const ratio = getMediaRatio(media);
      const colWidth = Math.max(220, Math.round(stageH * ratio + padX));
      col.style.width = colWidth + 'px';
    } else {
      col.style.width = fullStageWidth + 'px';
    }
  });

  updateActiveStream();
}

function getColumnWidth() {
  const grid = document.getElementById('grid');
  if (!grid) return window.innerWidth / 4;
  const firstCol = grid.querySelector('.grid-column');
  return firstCol ? firstCol.getBoundingClientRect().width : (window.innerWidth / 4);
}

function resetCarouselPosition() {
  const grid = document.getElementById('grid');
  if (!grid) return;
  updateColumnWidths();
  const firstCol = grid.firstElementChild;
  const w = firstCol ? firstCol.getBoundingClientRect().width : (window.innerWidth / 4);
  currentX = -w;
  targetX = -w;
  dragStartTargetX = -w;
  streamTargetY = -w;
  streamCurrentY = -w;
  grid.style.transform = `translateX(${currentX}px)`;
}

// ---------------------------------------------------------------------------
// Works Category Navigation (Prints, Moving Image, Puppetry)
// ---------------------------------------------------------------------------
const categoryProjects = {
  'prints': ['calendar', 'patterns', 'photobook'],
  'moving-image': ['creature-butterfly', 'vreemde-eend', 'becoming'],
  'puppetry': ['jan-klaassen', 'stuffed-animals', 'leftovers']
};

function navigateToProject(projectId) {
  const grid = document.getElementById('grid');
  if (!grid) return;

  if (isProjectViewActive) {
    restoreMainGrid();
  }

  const cols = Array.from(grid.querySelectorAll('.project-hero-col'));
  const targetCol = cols.find(c => c.getAttribute('data-project-id') === projectId);
  if (!targetCol) return;

  const rail = document.getElementById('projectStreamRail');
  const railWidth = (rail && window.innerWidth > 600) ? rail.offsetWidth : 0;
  const focusX = (window.innerWidth - railWidth) * 0.5;

  const rect = targetCol.getBoundingClientRect();
  const colCenter = rect.left + rect.width / 2;
  const offset = colCenter - focusX;

  targetX -= offset;

  // Temporarily close dropdown after selection
  const dropdown = document.getElementById('worksCategoryDropdown');
  if (dropdown) {
    dropdown.classList.add('closed');
    setTimeout(() => {
      dropdown.classList.remove('closed');
    }, 400);
  }
}

function navigateToCategory(catKey) {
  const projects = categoryProjects[catKey];
  if (!projects || !projects.length) return;

  const currentIdx = projects.indexOf(activeProjectId);
  let nextProjectId = projects[0];
  if (currentIdx !== -1) {
    nextProjectId = projects[(currentIdx + 1) % projects.length];
  }

  navigateToProject(nextProjectId);
}

window.addEventListener('DOMContentLoaded', () => {
  const grid = document.getElementById('grid');
  const viewport = document.getElementById('viewport');
  const scrollbar = document.getElementById('Scrollbar');
  const hoverZone = document.getElementById('creatureHoverZone');

  if (!grid || !viewport) return;

  // -------------------------------------------------------------------------
  // Zero-Memory DOM Recycling Infinite Loop Architecture:
  // Instead of duplicating/cloning sets in memory, we keep ONLY the original 6
  // columns in the DOM. As columns scroll out of view on one side, they are
  // dynamically moved to the opposite side (circular DOM queue).
  // -------------------------------------------------------------------------
  // Pre-position 1 column buffer to the left so scrolling left or right has immediate coverage
  if (grid.lastElementChild) {
    grid.insertBefore(grid.lastElementChild, grid.firstElementChild);
  }

  resetCarouselPosition();
  // Stash the initial pre-shifted main grid markup (with calibrated building block widths)
  savedMainGridHTML = grid.innerHTML;

  window.addEventListener('resize', () => {
    resetCarouselPosition();
  });

  // Re-verify column widths once any lazy/async images load
  grid.querySelectorAll('img').forEach(im => {
    if (!im.complete) {
      im.addEventListener('load', () => {
        updateColumnWidths();
      });
    }
  });

  function moveColumnToEnd() {
    const first = grid.firstElementChild;
    if (!first) return;
    grid.appendChild(first);
    const vids = first.querySelectorAll('video');
    vids.forEach(v => {
      if (v.paused) v.play().catch(() => { });
    });
  }

  function moveColumnToStart() {
    const last = grid.lastElementChild;
    if (!last) return;
    grid.insertBefore(last, grid.firstElementChild);
    const vids = last.querySelectorAll('video');
    vids.forEach(v => {
      if (v.paused) v.play().catch(() => { });
    });
  }

  // -------------------------------------------------------------------------
  // Main Animation Loop: Smooth Right-to-Left Infinite Drift (Variable Widths)
  // -------------------------------------------------------------------------
  function animate() {
    if (!isHovered && !isDragging && !isRailDragging) {
      targetX -= AUTO_SCROLL_SPEED;
    }

    const prevX = currentX;
    currentX += (targetX - currentX) * 0.12;
    const delta = currentX - prevX;
    streamTargetY += delta;

    streamCurrentY += (streamTargetY - streamCurrentY) * 0.12;

    while (true) {
      const first = grid.firstElementChild;
      const second = first ? first.nextElementSibling : null;
      if (!first || !second) break;
      const w0 = first.getBoundingClientRect().width;
      const w1 = second.getBoundingClientRect().width;
      if (currentX <= -(w0 + w1)) {
        moveColumnToEnd();
        currentX += w0;
        targetX += w0;
        dragStartTargetX += w0;
      } else {
        break;
      }
    }

    while (currentX >= 0) {
      const last = grid.lastElementChild;
      if (!last) break;
      const wLast = last.getBoundingClientRect().width;
      moveColumnToStart();
      currentX -= wLast;
      targetX -= wLast;
      dragStartTargetX -= wLast;
    }

    grid.style.transform = `translateX(${currentX}px)`;

    // Both columns slide with the exact same speed when main moves;
    // Right stream can also be scrolled independently while main stays on current picture!
    const track = document.getElementById('streamTrack');
    if (track) {
      const halfHeight = track.scrollHeight / 2;
      if (halfHeight > 0) {
        const streamY = ((streamCurrentY % halfHeight) - halfHeight) % halfHeight;
        track.style.transform = `translateY(${streamY}px)`;
      }
    }

    updateActiveStream();
    requestAnimationFrame(animate);
  }

  requestAnimationFrame(animate);

  // Hover to Gently Pause Auto-Scroll
  viewport.addEventListener('mouseenter', () => { isHovered = true; });
  viewport.addEventListener('mouseleave', () => { isHovered = false; });

  // Mouse Wheel / Trackpad Horizontal Scroll Navigation
  window.addEventListener('wheel', (e) => {
    const about = document.getElementById('aboutModal');
    if (about && about.classList.contains('active')) return;

    // If scrolling on the right stream rail, do NOT move the main carousel!
    if (e.target.closest('#projectStreamRail')) return;

    const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    targetX -= delta * 0.8;
    hideHint();
  }, { passive: true });

  // -------------------------------------------------------------------------
  // Creature Scrollbar & Bottom Hand Behavior
  // -------------------------------------------------------------------------
  const bottomHand = document.getElementById('bottomHand');

  function revealPuppet() {
    const about = document.getElementById('aboutModal');
    if ((about && about.classList.contains('active')) || document.body.classList.contains('about-active')) return;
    if (scrollbar) scrollbar.classList.remove('retracted');
    if (bottomHand) bottomHand.classList.add('hidden');
  }

  function hidePuppet() {
    if (scrollbar) scrollbar.classList.add('retracted');
    if (bottomHand) bottomHand.classList.remove('hidden');
  }

  if (bottomHand) {
    bottomHand.addEventListener('mouseenter', revealPuppet);
    bottomHand.addEventListener('click', revealPuppet);
  }

  // -------------------------------------------------------------------------
  // Work Box Clicks and Hovers (Event Delegation on Grid)
  // -------------------------------------------------------------------------
  grid.addEventListener('click', (e) => {
    // If clicked back button underneath the title
    if (e.target.closest('.project-back-btn')) {
      e.preventDefault();
      restoreMainGrid();
      return;
    }
    // No pop-up when clicking images
  });

  // Vertical Stream Rail Interaction (Independent scroll & click)
  const streamRail = document.getElementById('projectStreamRail');
  if (streamRail) {
    // Hovering on right rail pauses carousel auto-drift
    streamRail.addEventListener('mouseenter', () => { isHovered = true; });
    streamRail.addEventListener('mouseleave', () => { isHovered = false; });

    // Scrolling on right rail moves ONLY the right column; main column stays on current picture!
    streamRail.addEventListener('wheel', (e) => {
      const about = document.getElementById('aboutModal');
      if (about && about.classList.contains('active')) return;

      e.preventDefault();
      hideHint();

      const delta = e.deltaY !== 0 ? e.deltaY : e.deltaX;
      streamTargetY -= delta * 0.8;
    }, { passive: false });

    // Dragging / scrolling vertically on right rail
    streamRail.addEventListener('mousedown', (e) => {
      isRailDragging = true;
      hasRailDragged = false;
      railDragStartY = e.clientY;
      railDragStartTargetY = streamTargetY;
    });

    window.addEventListener('mousemove', (e) => {
      if (!isRailDragging) return;
      const deltaY = e.clientY - railDragStartY;
      if (Math.abs(deltaY) > 5) {
        hasRailDragged = true;
      }
      streamTargetY = railDragStartTargetY + deltaY;
    });

    window.addEventListener('mouseup', () => {
      if (isRailDragging) {
        isRailDragging = false;
        setTimeout(() => { hasRailDragged = false; }, 80);
      }
    });

    // Touch support for right rail
    streamRail.addEventListener('touchstart', (e) => {
      isRailDragging = true;
      hasRailDragged = false;
      railDragStartY = e.touches[0].clientY;
      railDragStartTargetY = streamTargetY;
    }, { passive: true });

    window.addEventListener('touchmove', (e) => {
      if (!isRailDragging) return;
      const deltaY = e.touches[0].clientY - railDragStartY;
      if (Math.abs(deltaY) > 5) {
        hasRailDragged = true;
      }
      streamTargetY = railDragStartTargetY + deltaY;
    }, { passive: true });

    streamRail.addEventListener('touchend', () => {
      if (isRailDragging) {
        isRailDragging = false;
        setTimeout(() => { hasRailDragged = false; }, 80);
      }
    });

    // Swap clicked side image with the big main column image (No pop-up!)
    streamRail.addEventListener('click', (e) => {
      if (hasRailDragged) return;
      const item = e.target.closest('.stream-item');
      if (!item) return;

      const clickedSrc = item.getAttribute('data-media-src');
      if (!clickedSrc || !activeProjectId) return;

      const work = (window.projectsById && window.projectsById[activeProjectId]) || (window.worksData && window.worksData[activeProjectId]);
      if (!work || !Array.isArray(work.pictures) || work.pictures.length <= 1) return;

      // Find the clicked image in the project pictures list (index >= 1)
      const clickedIdx = work.pictures.findIndex((p, idx) => {
        if (idx === 0) return false;
        return p === clickedSrc || p.includes(clickedSrc) || clickedSrc.includes(p);
      });

      if (clickedIdx === -1) return;

      // SWAP: The clicked side image goes to the main big column (index 0)
      // The image that was currently in the big column moves to the side stream (index clickedIdx)
      const oldHeroSrc = work.pictures[0];
      work.pictures[0] = work.pictures[clickedIdx];
      work.pictures[clickedIdx] = oldHeroSrc;

      // Update the big column hero container in the DOM immediately
      const heroCol = document.querySelector(`.project-hero-col[data-project-id="${activeProjectId}"]`);
      if (heroCol) {
        const placeholder = heroCol.querySelector('.empty-placeholder') || heroCol.querySelector('.hero-work-box') || heroCol;
        const newHeroSrc = work.pictures[0];
        const isVid = newHeroSrc.toLowerCase().endsWith('.mp4');

        if (isVid) {
          placeholder.innerHTML = `
            <video autoplay muted loop playsinline preload="auto">
              <source src="${newHeroSrc}" type="video/mp4">
            </video>
          `;
          const vid = placeholder.querySelector('video');
          if (vid) {
            vid.addEventListener('loadedmetadata', () => updateColumnWidths(), { once: true });
            vid.play().catch(() => { });
          }
        } else {
          placeholder.innerHTML = `
            <img src="${newHeroSrc}" alt="${work.title || 'Artwork'}" loading="lazy">
          `;
          const im = placeholder.querySelector('img');
          if (im && !im.complete) {
            im.addEventListener('load', () => updateColumnWidths(), { once: true });
          }
        }
        updateColumnWidths();
      }

      // Re-render the side column stream with the updated picture positions
      updateActiveStream(true);
    });
  }

  grid.addEventListener('mouseover', (e) => {
    const box = e.target.closest('.work-box');
    if (box && e.clientY < window.innerHeight - 180) {
      hidePuppet();
    }
  });

  // Keep creature up when interacting directly with scrollbar
  if (scrollbar) {
    scrollbar.addEventListener('mouseenter', () => {
      if (!scrollbar.classList.contains('retracted')) {
        revealPuppet();
      }
    });

    scrollbar.addEventListener('mouseleave', (e) => {
      if (e.clientY < window.innerHeight - 160) {
        hidePuppet();
      }
    });
  }

  if (hoverZone) {
    hoverZone.addEventListener('mouseenter', revealPuppet);
  }

  // -------------------------------------------------------------------------
  // Scrollbar Eye Click Controls: Puppet Eyes Wink & Shift Grid
  // -------------------------------------------------------------------------
  function triggerEyeWink(eyeId) {
    const eye = document.getElementById(eyeId);
    if (eye) {
      eye.style.opacity = '0';
      setTimeout(() => { eye.style.opacity = ''; }, 260);
    }
  }

  function scrollRight() {
    hideHint();
    const visibleCol = grid.children[1] || grid.firstElementChild;
    const shiftW = visibleCol ? visibleCol.getBoundingClientRect().width : (window.innerWidth / 4);
    triggerEyeWink('RechtsDicht-2');
    targetX -= shiftW;
    revealPuppet();
  }

  function scrollLeft() {
    hideHint();
    const visibleCol = grid.firstElementChild;
    const shiftW = visibleCol ? visibleCol.getBoundingClientRect().width : (window.innerWidth / 4);
    triggerEyeWink('LinksDicht-2');
    targetX += shiftW;
    revealPuppet();
  }

  // Bind to eye elements (both open and closed layers so clicks always register)
  const rightEyeOpen = document.getElementById('RechtsDicht-2');
  const rightEyeClosed = document.getElementById('RechtsDicht');
  const leftEyeOpen = document.getElementById('LinksDicht-2');
  const leftEyeClosed = document.getElementById('LinksDicht');

  if (rightEyeOpen) rightEyeOpen.addEventListener('click', (e) => { e.stopPropagation(); scrollRight(); });
  if (rightEyeClosed) rightEyeClosed.addEventListener('click', (e) => { e.stopPropagation(); scrollRight(); });
  if (leftEyeOpen) leftEyeOpen.addEventListener('click', (e) => { e.stopPropagation(); scrollLeft(); });
  if (leftEyeClosed) leftEyeClosed.addEventListener('click', (e) => { e.stopPropagation(); scrollLeft(); });

  // Keyboard navigation
  window.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') {
      scrollRight();
    } else if (e.key === 'ArrowLeft') {
      scrollLeft();
    } else if (e.key === 'Escape') {
      if (isProjectViewActive) {
        restoreMainGrid();
      }
      closeAbout();
    }
  });

  // -------------------------------------------------------------------------
  // Mouse Drag / Touch Swipe Navigation
  // -------------------------------------------------------------------------
  let hasDragged = false;

  grid.addEventListener('dragstart', (e) => {
    e.preventDefault();
  });

  viewport.addEventListener('mousedown', (e) => {
    isDragging = true;
    hasDragged = false;
    dragStartX = e.clientX;
    dragStartTargetX = targetX;
  });

  window.addEventListener('mousemove', (e) => {
    if (!isDragging) return;
    const deltaX = e.clientX - dragStartX;
    if (Math.abs(deltaX) > 10) {
      hasDragged = true;
    }
    targetX = dragStartTargetX + deltaX;
  });

  window.addEventListener('mouseup', () => {
    isDragging = false;
    setTimeout(() => { hasDragged = false; }, 80);
  });

  viewport.addEventListener('touchstart', (e) => {
    isDragging = true;
    hasDragged = false;
    dragStartX = e.touches[0].clientX;
    dragStartTargetX = targetX;
  }, { passive: true });

  window.addEventListener('touchmove', (e) => {
    if (!isDragging) return;
    const deltaX = e.touches[0].clientX - dragStartX;
    if (Math.abs(deltaX) > 10) {
      hasDragged = true;
    }
    targetX = dragStartTargetX + deltaX;
  }, { passive: true });

  window.addEventListener('touchend', () => {
    isDragging = false;
    setTimeout(() => { hasDragged = false; }, 80);
  });

  // -------------------------------------------------------------------------
  // Top Navbar Links & Hash Routing (with Full-Screen Page Transitions)
  // -------------------------------------------------------------------------
  const navCenter = document.getElementById('navCenter');
  const navWorks = document.getElementById('navWorks');
  if (navWorks) {
    navWorks.addEventListener('click', (e) => {
      e.preventDefault();
      if (isProjectViewActive) {
        restoreMainGrid();
        return;
      }
      const about = document.getElementById('aboutModal');
      const isAboutOpen = about && about.classList.contains('active');
      if (isAboutOpen) {
        triggerPageTransition(() => {
          if (isProjectViewActive) {
            restoreMainGrid();
          }
          closeAbout();
          resetCarouselPosition();
          if (window.location.hash) history.pushState(null, '', window.location.pathname);
        }, 5000);
      } else {
        if (window.matchMedia('(hover: none)').matches && navCenter) {
          navCenter.classList.toggle('menu-open');
        } else {
          resetCarouselPosition();
        }
      }
    });
  }

  // Category dropdown click handlers
  const catButtons = document.querySelectorAll('.works-category-dropdown .cat-item');
  catButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const cat = btn.getAttribute('data-category');
      if (cat) {
        navigateToCategory(cat);
      }
    });
  });

  // Close dropdown on outside click
  window.addEventListener('click', (e) => {
    if (navCenter && !navCenter.contains(e.target)) {
      navCenter.classList.remove('menu-open');
    }
  });

  // -------------------------------------------------------------------------
  // Bottom-Left Corner Hands: 1 -> 2 -> 3 -> 1 -> 2 -> 3 loop on hover
  // -------------------------------------------------------------------------
  const cornerHands = document.getElementById('cornerHands');
  const h1 = document.getElementById('cornerHand1');
  const h2 = document.getElementById('cornerHand2');
  const h3 = document.getElementById('cornerHand3');

  if (cornerHands && h1 && h2 && h3) {
    let cornerCycleTimer = null;
    let handCount = 1;

    function renderCornerHands(count) {
      h1.classList.add('active');
      if (count >= 2) {
        h2.classList.add('active');
      } else {
        h2.classList.remove('active');
      }
      if (count >= 3) {
        h3.classList.add('active');
      } else {
        h3.classList.remove('active');
      }
    }

    cornerHands.addEventListener('mouseenter', () => {
      if (cornerCycleTimer) clearInterval(cornerCycleTimer);
      handCount = 1;
      renderCornerHands(handCount);

      cornerCycleTimer = setInterval(() => {
        handCount++;
        if (handCount > 3) {
          handCount = 1;
        }
        renderCornerHands(handCount);
      }, 300);
    });

    cornerHands.addEventListener('mouseleave', () => {
      if (cornerCycleTimer) {
        clearInterval(cornerCycleTimer);
        cornerCycleTimer = null;
      }
      handCount = 1;
      renderCornerHands(1);
    });

    cornerHands.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      openLeftInfoBar();
    });

    cornerHands.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openLeftInfoBar();
      }
    });
  }

  // -------------------------------------------------------------------------
  // Left Info Bar (White overlay bar with adaptive tilted Title/Desc/Materials)
  // -------------------------------------------------------------------------
  const leftInfoBar = document.getElementById('leftInfoBar');
  const leftInfoCloseBtn = document.getElementById('leftInfoCloseBtn');
  const leftInfoTitle = document.getElementById('leftInfoTitle');
  const leftInfoDesc = document.getElementById('leftInfoDesc');
  const leftInfoMaterials = document.getElementById('leftInfoMaterials');
  const leftInfoTitleSlot = document.getElementById('leftInfoTitleSlot');
  const leftInfoDescSlot = document.getElementById('leftInfoDescSlot');
  const leftInfoMaterialsSlot = document.getElementById('leftInfoMaterialsSlot');

  function getAdaptiveAngle(text, shortDeg, medDeg, longDeg, shortMax, medMax) {
    const len = (text || '').trim().length;
    if (len <= shortMax) return shortDeg;
    if (len <= medMax) return medDeg;
    return longDeg;
  }

  function applyAdaptiveSlotLayout(slotEl, textEl, text, shortDeg, medDeg, longDeg, shortMax, medMax) {
    if (!slotEl || !textEl) return;
    const trimmed = (text || '').trim();
    if (!trimmed) {
      slotEl.classList.add('empty');
      textEl.textContent = '';
      return;
    }
    slotEl.classList.remove('empty');
    textEl.textContent = '';
    const span = document.createElement('span');
    span.className = 'left-info-highlight';
    span.textContent = trimmed;
    textEl.appendChild(span);
    const deg = getAdaptiveAngle(trimmed, shortDeg, medDeg, longDeg, shortMax, medMax);
    textEl.style.transform = `rotate(${deg}deg)`;

    // Adjust vertical padding dynamically so tilted text never overlaps neighbors
    const rad = (Math.abs(deg) * Math.PI) / 180;
    const w = textEl.offsetWidth || Math.min(150, trimmed.length * 7);
    const extraPad = Math.ceil((w * Math.sin(rad)) / 2) + 4;
    slotEl.style.paddingTop = extraPad + 'px';
    slotEl.style.paddingBottom = extraPad + 'px';
  }

  function updateLeftInfoBar(work) {
    if (!leftInfoBar) return;
    const currentWork = work || (activeProjectId && ((window.projectsById && window.projectsById[activeProjectId]) || (window.worksData && window.worksData[activeProjectId])));
    if (!currentWork) return;

    applyAdaptiveSlotLayout(leftInfoTitleSlot, leftInfoTitle, currentWork.title, -20, -11, -5, 22, 48);
    applyAdaptiveSlotLayout(leftInfoDescSlot, leftInfoDesc, currentWork.description, 32, 12, 5, 24, 75);
    applyAdaptiveSlotLayout(leftInfoMaterialsSlot, leftInfoMaterials, currentWork.materials, -34, -14, -6, 24, 55);
  }

  function openLeftInfoBar() {
    if (!leftInfoBar) return;
    leftInfoBar.classList.add('active');
    leftInfoBar.setAttribute('aria-hidden', 'false');
    document.body.classList.add('info-bar-active');
    updateLeftInfoBar();
    // Recalculate padding once laid out & visible
    requestAnimationFrame(() => updateLeftInfoBar());
  }

  function closeLeftInfoBar() {
    if (!leftInfoBar) return;
    leftInfoBar.classList.remove('active');
    leftInfoBar.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('info-bar-active');
  }

  window.updateLeftInfoBar = updateLeftInfoBar;
  window.closeLeftInfoBar = closeLeftInfoBar;

  if (leftInfoCloseBtn) {
    leftInfoCloseBtn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      closeLeftInfoBar();
    });
  }

  if (leftInfoBar) {
    leftInfoBar.addEventListener('click', (e) => {
      e.stopPropagation();
    });

    document.addEventListener('click', (e) => {
      if (!leftInfoBar.classList.contains('active')) return;
      if (leftInfoBar.contains(e.target)) return;
      if (cornerHands && cornerHands.contains(e.target)) return;
      closeLeftInfoBar();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && leftInfoBar.classList.contains('active')) {
        closeLeftInfoBar();
      }
    });

    window.addEventListener('resize', () => {
      if (leftInfoBar.classList.contains('active')) {
        updateLeftInfoBar();
      }
    });
  }

  const navBrand = document.querySelector('.nav-brand');
  if (navBrand) {
    navBrand.addEventListener('click', (e) => {
      e.preventDefault();
      if (isProjectViewActive) {
        restoreMainGrid();
      }
      const about = document.getElementById('aboutModal');
      const isAboutOpen = about && about.classList.contains('active');
      if (isAboutOpen) {
        triggerPageTransition(() => {
          if (isProjectViewActive) {
            restoreMainGrid();
          }
          closeAbout();
          resetCarouselPosition();
          if (window.location.hash) history.pushState(null, '', window.location.pathname);
        }, 5000);
      } else {
        resetCarouselPosition();
      }
    });
  }

  const navAbout = document.getElementById('navAbout');
  if (navAbout) {
    navAbout.addEventListener('click', (e) => {
      e.preventDefault();
      const about = document.getElementById('aboutModal');
      const isAboutOpen = about && about.classList.contains('active');
      if (!isAboutOpen) {
        triggerPageTransition(() => {
          openAbout();
          history.pushState(null, '', '#about');
        }, 5000);
      }
    });
  }

  if (window.location.hash === '#about') {
    openAbout();
  }

  window.addEventListener('hashchange', () => {
    const about = document.getElementById('aboutModal');
    const isAboutOpen = about && about.classList.contains('active');
    if (window.location.hash === '#about') {
      if (!isAboutOpen) {
        openAbout();
      }
    } else {
      if (isAboutOpen) {
        closeAbout();
      }
    }
  });

  // Handle any other internal page link transitions
  document.querySelectorAll('a[href]').forEach(link => {
    const href = link.getAttribute('href');
    if (!href || href.startsWith('#') || href.startsWith('javascript:')) return;
    if (link.id === 'navWorks' || link.id === 'navAbout' || link.classList.contains('nav-brand')) return;
    link.addEventListener('click', (e) => {
      if (link.target === '_blank' || href.startsWith('http://') || href.startsWith('https://')) return;
      e.preventDefault();
      window.location.href = href;
    });
  });

  // -------------------------------------------------------------------------
  // Center Screen Refresh Hint Handling
  // -------------------------------------------------------------------------
  const centerHint = document.getElementById('centerHint');
  let hintTimeout = setTimeout(() => {
    hideHint();
  }, 4500);

  function hideHint() {
    if (centerHint) centerHint.classList.add('hidden');
    if (hintTimeout) {
      clearTimeout(hintTimeout);
      hintTimeout = null;
    }
  }

  window.addEventListener('wheel', hideHint, { passive: true, once: true });
  window.addEventListener('touchstart', hideHint, { passive: true, once: true });
  window.addEventListener('mousedown', hideHint, { once: true });
  window.addEventListener('keydown', hideHint, { once: true });
});

// --------------------------------------------------------------------------
// Full-Screen Page Transition Loader (#pageLoader)
// Alternates between videos in Loading_screens/ on every press of Works or About
// Duration: 5 seconds max (can also be skipped by clicking)
// --------------------------------------------------------------------------
const loadingScreens = [
  'Loading_screens/Loading_screen.mp4',
  'Loading_screens/VegetablesMicrowave.mp4',
  'Loading_screens/animationdots.mp4',
  'Loading_screens/background_about.mp4'
];
let currentLoadingScreenIndex = 0;
let transitionTimeoutId = null;
let transitionSwitchTimeoutId = null;
let isTransitioning = false;
let dotsInterval = null;

function startLoaderDots() {
  const dotsEl = document.getElementById('loaderDots');
  if (!dotsEl) return;
  let count = 1;
  dotsEl.textContent = '.';
  if (dotsInterval) clearInterval(dotsInterval);
  dotsInterval = setInterval(() => {
    count = (count % 3) + 1;
    dotsEl.textContent = '.'.repeat(count);
  }, 380);
}

function stopLoaderDots() {
  if (dotsInterval) {
    clearInterval(dotsInterval);
    dotsInterval = null;
  }
}

function triggerPageTransition(onSwitch, maxDurationMs = 5000) {
  const loader = document.getElementById('pageLoader');
  const video = document.getElementById('loaderVideo');
  if (!loader) {
    if (typeof onSwitch === 'function') onSwitch();
    return;
  }

  // Clear existing transition timers
  if (transitionTimeoutId) clearTimeout(transitionTimeoutId);
  if (transitionSwitchTimeoutId) clearTimeout(transitionSwitchTimeoutId);
  isTransitioning = true;

  // Alternate to the next video from Loading_screens
  const nextVideoSrc = loadingScreens[currentLoadingScreenIndex % loadingScreens.length];
  currentLoadingScreenIndex++;

  if (video) {
    const source = video.querySelector('source');
    if (source) {
      source.src = nextVideoSrc;
    } else {
      video.src = nextVideoSrc;
    }
    video.load();
    video.currentTime = 0;
    video.play().catch(() => { });
  }

  loader.classList.add('active');
  startLoaderDots();

  // Execute underlying page switch at 1.2s so content is loaded underneath
  transitionSwitchTimeoutId = setTimeout(() => {
    if (typeof onSwitch === 'function') onSwitch();
  }, 1200);

  // Auto-finish after maxDurationMs (5 seconds max)
  function finishTransition() {
    if (transitionTimeoutId) {
      clearTimeout(transitionTimeoutId);
      transitionTimeoutId = null;
    }
    if (transitionSwitchTimeoutId) {
      clearTimeout(transitionSwitchTimeoutId);
      transitionSwitchTimeoutId = null;
    }
    if (typeof onSwitch === 'function' && isTransitioning) {
      onSwitch();
    }
    loader.classList.remove('active');
    stopLoaderDots();
    if (video) {
      video.pause();
      video.onended = null;
    }
    isTransitioning = false;
    loader.removeEventListener('click', finishTransition);
  }

  // Allow clicking anywhere on the screen to skip early
  loader.addEventListener('click', finishTransition, { once: true });

  if (video) {
    video.onended = () => {
      finishTransition();
    };
  }

  transitionTimeoutId = setTimeout(finishTransition, maxDurationMs);
}

// ---------------------------------------------------------------------------
// Project Detail View: Clusters all photos from the project together
// with dedicated Project Information (Title, All Works button, Description, Materials)
// ---------------------------------------------------------------------------
function generateProjectColumnsHTML(work) {
  const pictures = (Array.isArray(work.pictures) && work.pictures.length > 0)
    ? work.pictures
    : (Array.isArray(work.images) && work.images.length > 0 ? work.images : ['works/sample_work_1.jpg']);

  const title = work.title || '';
  const description = work.description || '';
  const materials = work.materials || '';

  function renderPictureCard(src) {
    const isVideo = src.toLowerCase().endsWith('.mp4');
    if (isVideo) {
      return `
        <div class="work-box project-media-box">
          <div class="empty-placeholder">
            <video autoplay muted loop playsinline preload="metadata">
              <source src="${src}" type="video/mp4">
            </video>
          </div>
        </div>`;
    } else {
      return `
        <div class="work-box project-media-box">
          <div class="empty-placeholder">
            <img src="${src}" alt="${title}">
          </div>
        </div>`;
    }
  }

  const infoColHTML = `
    <!-- Project Info Column -->
    <div class="grid-column project-column project-info-column">
      <div class="work-box work-text-box work-title-box">
        <h2 class="work-text-title">${title}</h2>
        <button class="project-back-btn" type="button" aria-label="Back to all works">
          <img src="creature/pointer_hand_clean.png" alt="" class="back-hand hand-left">
          <span class="back-btn-text">All Works</span>
          <img src="creature/pointer_hand_clean.png" alt="" class="back-hand hand-right">
        </button>
      </div>
      <div class="work-box work-text-box work-desc-box">
        ${description ? `<p class="work-text-body">${description}</p>` : ''}
        ${materials ? `<p class="work-text-body work-materials-text" style="margin-top: 0.85rem; font-weight: 500; opacity: 0.8;">${materials}</p>` : ''}
      </div>
    </div>
  `;

  function buildPhotoColHTML(topSrc, botSrc, colNum) {
    return `
      <!-- Project Photos Column ${colNum} -->
      <div class="grid-column project-column project-photo-column">
        ${renderPictureCard(topSrc)}
        ${renderPictureCard(botSrc)}
      </div>
    `;
  }

  let colsHTML = '';
  // 6 columns for infinite carousel queue with photos clustered together:
  if (pictures.length >= 4) {
    // 4 photos: [Info] [P1, P2] [P3, P4] [Info] [P1, P2] [P3, P4]
    colsHTML += infoColHTML;
    colsHTML += buildPhotoColHTML(pictures[0], pictures[1], 2);
    colsHTML += buildPhotoColHTML(pictures[2], pictures[3], 3);
    colsHTML += infoColHTML;
    colsHTML += buildPhotoColHTML(pictures[0], pictures[1], 5);
    colsHTML += buildPhotoColHTML(pictures[2], pictures[3], 6);
  } else if (pictures.length === 3) {
    // 3 photos: [Info] [P1, P2] [P3, P1] [Info] [P1, P2] [P3, P1]
    colsHTML += infoColHTML;
    colsHTML += buildPhotoColHTML(pictures[0], pictures[1], 2);
    colsHTML += buildPhotoColHTML(pictures[2], pictures[0], 3);
    colsHTML += infoColHTML;
    colsHTML += buildPhotoColHTML(pictures[0], pictures[1], 5);
    colsHTML += buildPhotoColHTML(pictures[2], pictures[0], 6);
  } else if (pictures.length === 2) {
    // 2 photos: [Info] [P1, P2] [P1, P2] [Info] [P1, P2] [P1, P2]
    colsHTML += infoColHTML;
    colsHTML += buildPhotoColHTML(pictures[0], pictures[1], 2);
    colsHTML += buildPhotoColHTML(pictures[0], pictures[1], 3);
    colsHTML += infoColHTML;
    colsHTML += buildPhotoColHTML(pictures[0], pictures[1], 5);
    colsHTML += buildPhotoColHTML(pictures[0], pictures[1], 6);
  } else {
    // 1 photo: [Info] [P0, P0] [Info] [P0, P0] [Info] [P0, P0]
    colsHTML += infoColHTML;
    colsHTML += buildPhotoColHTML(pictures[0], pictures[0], 2);
    colsHTML += infoColHTML;
    colsHTML += buildPhotoColHTML(pictures[0], pictures[0], 4);
    colsHTML += infoColHTML;
    colsHTML += buildPhotoColHTML(pictures[0], pictures[0], 6);
  }

  return colsHTML;
}

function openProjectGrid(slotId) {
  const work = worksData[slotId];
  if (!work) return;

  const grid = document.getElementById('grid');

  if (!isProjectViewActive) {
    savedMainGridHTML = grid.innerHTML;
  }

  isProjectViewActive = true;
  document.body.classList.add('project-view-active');

  grid.innerHTML = generateProjectColumnsHTML(work);

  if (grid.lastElementChild) {
    grid.insertBefore(grid.lastElementChild, grid.firstElementChild);
  }

  resetCarouselPosition();
}

function restoreMainGrid() {
  if (!isProjectViewActive || !savedMainGridHTML) return;

  closeMediaLightbox();

  const grid = document.getElementById('grid');

  grid.innerHTML = savedMainGridHTML;
  isProjectViewActive = false;
  document.body.classList.remove('project-view-active');

  resetCarouselPosition();

  const vids = grid.querySelectorAll('video');
  vids.forEach(v => {
    if (v.paused) v.play().catch(() => { });
  });
}

// ---------------------------------------------------------------------------
// About Page View Controls & Creature Interactive Story Reveal
// ---------------------------------------------------------------------------
const creatureRunner = document.getElementById('aboutCreatureRunner');
let aboutRevealed = false;
let revealTimeouts = [];

function clearRevealTimeouts() {
  revealTimeouts.forEach(t => clearTimeout(t));
  revealTimeouts = [];
}

function revealAboutBlock(index) {
  const puppetHand = document.getElementById('aboutPuppetHand');
  if (puppetHand) {
    puppetHand.classList.add('hidden');
  }
  const block = document.getElementById('aboutBlock' + index);
  if (block) {
    block.classList.add('revealed');
  }
  if (index >= 4) {
    aboutRevealed = true;
  }
}

let puppetClickCount = 0;

function resetAboutStory() {
  clearRevealTimeouts();
  const blocks = document.querySelectorAll('.about-text-block');
  blocks.forEach(b => b.classList.add('revealed'));
  blocks.forEach(b => b.classList.remove('revealed'));
  const puppetHand = document.getElementById('aboutPuppetHand');
  if (puppetHand) puppetHand.classList.remove('hidden');
  aboutRevealed = false;
  puppetClickCount = 0;
}

function openAbout() {
  const about = document.getElementById('aboutModal');
  const rail = document.getElementById('projectStreamRail');
  const bottomHand = document.getElementById('bottomHand');
  const scrollbar = document.getElementById('Scrollbar');
  const centerHint = document.getElementById('centerHint');
  const bgVid = document.getElementById('aboutBgVideo');

  if (isProjectViewActive) restoreMainGrid();
  if (typeof window.closeLeftInfoBar === 'function') window.closeLeftInfoBar();
  resetAboutStory();
  document.body.classList.add('about-active');
  if (about) about.classList.add('active');
  if (rail) rail.style.display = 'none';
  if (bottomHand) bottomHand.classList.add('hidden');
  if (scrollbar) scrollbar.classList.add('retracted');
  if (centerHint) centerHint.classList.add('hidden');
  if (bgVid) {
    bgVid.currentTime = 0;
    bgVid.play().catch(() => { });
  }
}

function closeAbout() {
  const about = document.getElementById('aboutModal');
  const rail = document.getElementById('projectStreamRail');
  const bottomHand = document.getElementById('bottomHand');
  const bgVid = document.getElementById('aboutBgVideo');

  document.body.classList.remove('about-active');
  if (about) about.classList.remove('active');
  if (rail && !isProjectViewActive) rail.style.display = 'flex';
  if (bottomHand) bottomHand.classList.remove('hidden');
  if (bgVid) {
    bgVid.pause();
  }
  closeMeGifModal();
  closeZombieModal();
  resetAboutStory();
}

const modalBackdropEl = document.getElementById('modalBackdrop');
if (modalBackdropEl) {
  modalBackdropEl.addEventListener('click', () => {
    closeAbout();
  });
}

// ---------------------------------------------------------------------------
// Draggable Popup Windows: me_gif & LindaZombie 3D on About Page
// ---------------------------------------------------------------------------
let modalZIndexCounter = 10001;

const meGifModal = document.getElementById('meGifModal');
const meGifHeader = document.getElementById('meGifHeader');
const meGifCloseBtn = document.getElementById('meGifCloseBtn');

function openMeGifModal() {
  if (!meGifModal) return;
  if (!meGifModal.classList.contains('active')) {
    meGifModal.style.left = '42%';
    meGifModal.style.top = '48%';
    meGifModal.style.transform = 'translate(-50%, -50%)';
    meGifModal.classList.add('active');
  }
  meGifModal.style.zIndex = ++modalZIndexCounter;
}

function closeMeGifModal() {
  if (!meGifModal) return;
  meGifModal.classList.remove('active');
}

if (meGifCloseBtn) {
  meGifCloseBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    closeMeGifModal();
  });
}

if (meGifModal) {
  meGifModal.addEventListener('mousedown', () => {
    meGifModal.style.zIndex = ++modalZIndexCounter;
  });
}

// Draggable logic helper for modal headers
function makeDraggable(modalEl, headerEl, closeBtnEl) {
  if (!modalEl || !headerEl) return;
  let isDragging = false;
  let startX = 0;
  let startY = 0;
  let initialLeft = 0;
  let initialTop = 0;

  function startDrag(clientX, clientY) {
    isDragging = true;
    startX = clientX;
    startY = clientY;
    const rect = modalEl.getBoundingClientRect();
    initialLeft = rect.left;
    initialTop = rect.top;
    modalEl.style.transform = 'none';
    modalEl.style.left = initialLeft + 'px';
    modalEl.style.top = initialTop + 'px';
    modalEl.style.zIndex = ++modalZIndexCounter;
  }

  function doDrag(clientX, clientY) {
    if (!isDragging) return;
    const dx = clientX - startX;
    const dy = clientY - startY;
    let newLeft = initialLeft + dx;
    let newTop = initialTop + dy;

    const maxLeft = window.innerWidth - modalEl.offsetWidth;
    const maxTop = window.innerHeight - modalEl.offsetHeight;
    newLeft = Math.max(0, Math.min(newLeft, maxLeft));
    newTop = Math.max(0, Math.min(newTop, maxTop));

    modalEl.style.left = newLeft + 'px';
    modalEl.style.top = newTop + 'px';
  }

  function endDrag() {
    isDragging = false;
  }

  headerEl.addEventListener('mousedown', (e) => {
    if (closeBtnEl && e.target === closeBtnEl) return;
    e.preventDefault();
    startDrag(e.clientX, e.clientY);
  });

  window.addEventListener('mousemove', (e) => {
    if (isDragging) doDrag(e.clientX, e.clientY);
  });

  window.addEventListener('mouseup', () => {
    if (isDragging) endDrag();
  });

  headerEl.addEventListener('touchstart', (e) => {
    if (closeBtnEl && e.target === closeBtnEl) return;
    const touch = e.touches[0];
    startDrag(touch.clientX, touch.clientY);
  }, { passive: true });

  window.addEventListener('touchmove', (e) => {
    if (isDragging && e.touches.length > 0) {
      const touch = e.touches[0];
      doDrag(touch.clientX, touch.clientY);
    }
  }, { passive: true });

  window.addEventListener('touchend', () => {
    if (isDragging) endDrag();
  });
}

makeDraggable(meGifModal, meGifHeader, meGifCloseBtn);

// ---------------------------------------------------------------------------
// LindaZombie 3D Popup Window
// ---------------------------------------------------------------------------
const zombieModal = document.getElementById('zombieModal');
const zombieHeader = document.getElementById('zombieHeader');
const zombieCloseBtn = document.getElementById('zombieCloseBtn');
const zombieCanvas = document.getElementById('zombieCanvas');
const zombieLoading = document.getElementById('zombieLoading');

let zombieScene = null;
let zombieCamera = null;
let zombieRenderer = null;
let zombieControls = null;
let zombieMixer = null;
let zombieClock = null;
let zombieAnimId = null;
let zombieInitialized = false;
let zombieLoadingStarted = false;

function initZombie3D() {
  if (zombieInitialized || !zombieCanvas || typeof THREE === 'undefined') return;
  zombieInitialized = true;

  const width = zombieCanvas.clientWidth || 260;
  const height = zombieCanvas.clientHeight || 280;

  zombieScene = new THREE.Scene();
  zombieScene.background = new THREE.Color(0xffffff);

  zombieCamera = new THREE.PerspectiveCamera(45, width / height, 0.1, 2000);
  zombieCamera.position.set(0, 50, 150);

  zombieRenderer = new THREE.WebGLRenderer({ canvas: zombieCanvas, antialias: true, alpha: true });
  zombieRenderer.setSize(width, height);
  zombieRenderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  if (THREE.sRGBEncoding) zombieRenderer.outputEncoding = THREE.sRGBEncoding;

  // Lights
  const ambientLight = new THREE.AmbientLight(0xffffff, 1.3);
  zombieScene.add(ambientLight);

  const dirLight1 = new THREE.DirectionalLight(0xffffff, 0.9);
  dirLight1.position.set(50, 100, 80);
  zombieScene.add(dirLight1);

  const dirLight2 = new THREE.DirectionalLight(0xffffff, 0.5);
  dirLight2.position.set(-50, 50, -50);
  zombieScene.add(dirLight2);

  // OrbitControls
  if (typeof THREE.OrbitControls !== 'undefined') {
    zombieControls = new THREE.OrbitControls(zombieCamera, zombieCanvas);
    zombieControls.enableDamping = true;
    zombieControls.dampingFactor = 0.05;
    zombieControls.autoRotate = true;
    zombieControls.autoRotateSpeed = 2.0;
    zombieControls.enablePan = true;
    zombieControls.enableZoom = true;
  }

  zombieClock = new THREE.Clock();

  function onZombieLoaded(fbx) {
    if (zombieLoading) zombieLoading.style.display = 'none';

    // Auto-center and fit to view
    const box = new THREE.Box3().setFromObject(fbx);
    const center = new THREE.Vector3();
    box.getCenter(center);
    const size = new THREE.Vector3();
    box.getSize(size);

    fbx.position.x += (fbx.position.x - center.x);
    fbx.position.y += (fbx.position.y - center.y);
    fbx.position.z += (fbx.position.z - center.z);

    zombieScene.add(fbx);

    const maxDim = Math.max(size.x, size.y, size.z) || 100;
    const fov = zombieCamera.fov * (Math.PI / 180);
    let cameraDistance = Math.abs(maxDim / 2 / Math.tan(fov / 2)) * 1.5;
    if (cameraDistance < 10) cameraDistance = 150;

    zombieCamera.position.set(0, 0, cameraDistance);
    zombieCamera.lookAt(0, 0, 0);

    if (zombieControls) {
      zombieControls.target.set(0, 0, 0);
      zombieControls.update();
    }

    // Animation mixer
    if (fbx.animations && fbx.animations.length > 0) {
      zombieMixer = new THREE.AnimationMixer(fbx);
      const action = zombieMixer.clipAction(fbx.animations[0]);
      action.play();
    }

    if (zombieRenderer && zombieScene && zombieCamera) {
      zombieRenderer.render(zombieScene, zombieCamera);
    }
  }

  // Load FBX Model (Instant via embedded Base64 or fallback to file load)
  if (!zombieLoadingStarted && typeof THREE.FBXLoader !== 'undefined') {
    zombieLoadingStarted = true;
    const loader = new THREE.FBXLoader();

    if (typeof window.LINDA_ZOMBIE_FBX_BASE64 === 'string' && window.LINDA_ZOMBIE_FBX_BASE64.length > 0) {
      try {
        const binaryString = atob(window.LINDA_ZOMBIE_FBX_BASE64);
        const len = binaryString.length;
        const bytes = new Uint8Array(len);
        for (let i = 0; i < len; i++) {
          bytes[i] = binaryString.charCodeAt(i);
        }
        const fbx = loader.parse(bytes.buffer, 'works/');
        onZombieLoaded(fbx);
      } catch (err) {
        console.warn('Error parsing embedded FBX, falling back to file load:', err);
        loader.load('works/LindaZombie.fbx', onZombieLoaded, undefined, (e) => {
          console.error('Error loading LindaZombie.fbx:', e);
          if (zombieLoading) zombieLoading.textContent = 'Failed to load 3D';
        });
      }
    } else {
      loader.load('works/LindaZombie.fbx', onZombieLoaded, undefined, (err) => {
        console.error('Error loading LindaZombie.fbx:', err);
        if (zombieLoading) zombieLoading.textContent = 'Failed to load 3D';
      });
    }
  }

  function animateZombie() {
    if (!zombieModal || !zombieModal.classList.contains('active')) {
      zombieAnimId = null;
      return;
    }
    zombieAnimId = requestAnimationFrame(animateZombie);
    const delta = zombieClock ? zombieClock.getDelta() : 0.016;
    if (zombieMixer) zombieMixer.update(delta);
    if (zombieControls) zombieControls.update();
    if (zombieRenderer && zombieScene && zombieCamera) {
      zombieRenderer.render(zombieScene, zombieCamera);
    }
  }

  zombieModal._startAnim = function () {
    if (!zombieAnimId) {
      if (zombieClock) zombieClock.getDelta();
      animateZombie();
    }
  };
}

function resizeZombie() {
  if (!zombieCanvas || !zombieRenderer || !zombieCamera) return;
  const w = zombieCanvas.clientWidth;
  const h = zombieCanvas.clientHeight;
  if (w > 0 && h > 0) {
    zombieCamera.aspect = w / h;
    zombieCamera.updateProjectionMatrix();
    zombieRenderer.setSize(w, h);
  }
}

window.addEventListener('resize', () => {
  if (zombieModal && zombieModal.classList.contains('active')) {
    resizeZombie();
  }
});

function openZombieModal() {
  if (!zombieModal) return;
  if (!zombieModal.classList.contains('active')) {
    zombieModal.style.left = '58%';
    zombieModal.style.top = '52%';
    zombieModal.style.transform = 'translate(-50%, -50%)';
    zombieModal.classList.add('active');
  }
  zombieModal.style.zIndex = ++modalZIndexCounter;

  initZombie3D();
  setTimeout(() => {
    resizeZombie();
    if (zombieModal._startAnim) zombieModal._startAnim();
  }, 50);
}

function closeZombieModal() {
  if (!zombieModal) return;
  zombieModal.classList.remove('active');
}

if (zombieCloseBtn) {
  zombieCloseBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    closeZombieModal();
  });
}

if (zombieModal) {
  zombieModal.addEventListener('mousedown', () => {
    zombieModal.style.zIndex = ++modalZIndexCounter;
  });
}

makeDraggable(zombieModal, zombieHeader, zombieCloseBtn);

// Click or tap running creature on About page:
// Clicks 1-4 reveal one alinea (paragraph) of text per click.
// Click 5 opens me_gif popup screen.
// Click 6+ opens LindaZombie 3D popup screen!
if (creatureRunner) {
  creatureRunner.addEventListener('click', (e) => {
    e.stopPropagation();
    if (!creatureRunner.classList.contains('jumping')) {
      creatureRunner.classList.add('jumping');
      setTimeout(() => {
        creatureRunner.classList.remove('jumping');
      }, 650);
    }
    puppetClickCount++;
    if (puppetClickCount >= 1 && puppetClickCount <= 4) {
      revealAboutBlock(puppetClickCount);
    } else if (puppetClickCount === 5) {
      openMeGifModal();
    } else {
      openZombieModal();
    }
  });
}

// ---------------------------------------------------------------------------
// Project View: Media Lightbox (Enlarge Artwork in Box with 'X' Close Button)
// ---------------------------------------------------------------------------
function openMediaLightbox(src, type, alt) {
  const lightbox = document.getElementById('mediaLightbox');
  const imgEl = document.getElementById('lightboxImage');
  const videoEl = document.getElementById('lightboxVideo');
  if (!lightbox) return;

  const isVideo = (type === 'video') || src.toLowerCase().endsWith('.mp4');

  if (isVideo) {
    if (imgEl) {
      imgEl.style.display = 'none';
      imgEl.src = '';
    }
    if (videoEl) {
      videoEl.style.display = 'block';
      const source = videoEl.querySelector('source');
      if (source) source.src = src;
      else videoEl.src = src;
      videoEl.load();
      videoEl.play().catch(() => { });
    }
  } else {
    if (videoEl) {
      videoEl.pause();
      videoEl.style.display = 'none';
      const source = videoEl.querySelector('source');
      if (source) source.src = '';
      videoEl.src = '';
    }
    if (imgEl) {
      imgEl.src = src;
      imgEl.alt = alt || 'Artwork Detail';
      imgEl.style.display = 'block';
    }
  }

  lightbox.style.display = 'flex';
  void lightbox.offsetWidth; // Force reflow for smooth opacity transition
  lightbox.classList.add('active');
  document.body.classList.add('lightbox-active');
}

function closeMediaLightbox() {
  const lightbox = document.getElementById('mediaLightbox');
  const videoEl = document.getElementById('lightboxVideo');
  if (!lightbox) return;

  if (videoEl) {
    videoEl.pause();
  }

  lightbox.classList.remove('active');
  document.body.classList.remove('lightbox-active');

  setTimeout(() => {
    if (!lightbox.classList.contains('active')) {
      lightbox.style.display = 'none';
      const imgEl = document.getElementById('lightboxImage');
      if (imgEl) {
        imgEl.src = '';
        imgEl.style.display = 'none';
      }
      if (videoEl) {
        videoEl.style.display = 'none';
      }
    }
  }, 250);
}

// Lightbox close button ('x')
const closeLightboxBtn = document.getElementById('closeLightboxBtn');
if (closeLightboxBtn) {
  closeLightboxBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    closeMediaLightbox();
  });
}

// Lightbox backdrop click to close
const mediaLightboxEl = document.getElementById('mediaLightbox');
if (mediaLightboxEl) {
  const backdrop = mediaLightboxEl.querySelector('.lightbox-backdrop');
  if (backdrop) {
    backdrop.addEventListener('click', closeMediaLightbox);
  }
}

// Escape key to close lightbox
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    const lightbox = document.getElementById('mediaLightbox');
    if (lightbox && lightbox.classList.contains('active')) {
      closeMediaLightbox();
    }
  }
});
