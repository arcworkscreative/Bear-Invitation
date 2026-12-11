document.addEventListener("DOMContentLoaded", () => {
  // Deployed Google Apps Script Web App URL
  const GOOGLE_SCRIPT_URL =
    "https://script.google.com/macros/s/AKfycbyiYOKpbaYhfs1onLX6PtjkYRslfKPpRMuudejPp6aDmSAfQfukcqUZw3J-BztW9nnG/exec";

  // Exact Google Maps URLs for Santuario De Santa Barbara Holy Family Parish & McDonald's
  const CHURCH_MAPS_URL =
    "https://www.google.com/maps/place//data=!4m2!3m1!19sChIJsSjfuU9CkTMR2qMuD5Dy8_k";
  const RECEPTION_MAPS_URL =
    "https://www.google.com/maps/place//data=!4m2!3m1!19sChIJ-zm0HABDkTMRLEiAwMPaG4E";

  const SPONSOR_STATE_STORAGE_KEY = "eli_sponsors_state_v2";

  // =========================================================================
  // CONFIGURABLE NINANG & NINONG LISTS (Case-insensitive matching)
  // =========================================================================
  const INITIAL_NINONG_NAMES = [
    "Xandrex Caigas",
    "Noel Paningbatan",
    "Von Birchfield",
    "Charles Supremido",
    "Lester Benigno",
    "Rick Jovero",
    "Adrian Fronda",
    "Alladin Devera",
    "Kari Domagas",
    "Marc Joseph Quiroz",
    "Genaro Legaspi",
    "John Lemuel Cabusas",
    "Sam Alfred Deleon",
  ];

  const INITIAL_NINANG_NAMES = [
    "Jevi Bainca De Nieva",
    "Maria Eliza Birchfield",
    "Abegail Marianne Roy",
    "Erica Ballesteros",
    "Jade Kyle Villanueva",
    "Edielyn Ocampo",
    "Jessica Mae Dalisay",
    "Joana Michelle Sulit",
    "Lyka Balolong",
    "Rica Ballesteros",
    "Noemi Grande",
    "Cloue Mae Alvarado",
    "Angel Tolentino",
  ];

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function normalizeName(name) {
    return String(name || "")
      .trim()
      .toLowerCase()
      .replace(/\s+/g, " ");
  }

  function loadSponsorState() {
    const fallback = {
      addedNinong: [],
      addedNinang: [],
      declined: [],
    };
    try {
      const raw = localStorage.getItem(SPONSOR_STATE_STORAGE_KEY);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return {
        addedNinong: Array.isArray(parsed.addedNinong) ? parsed.addedNinong.filter(Boolean) : [],
        addedNinang: Array.isArray(parsed.addedNinang) ? parsed.addedNinang.filter(Boolean) : [],
        declined: Array.isArray(parsed.declined)
          ? parsed.declined.map(normalizeName).filter(Boolean)
          : [],
      };
    } catch (_) {
      return fallback;
    }
  }

  function saveSponsorState(state) {
    try {
      localStorage.setItem(SPONSOR_STATE_STORAGE_KEY, JSON.stringify(state));
    } catch (_) {
      // Ignore storage quota / privacy mode restrictions
    }
  }

  let sponsorState = loadSponsorState();

  function getCombinedNinongList() {
    const map = new Map();
    [...INITIAL_NINONG_NAMES, ...sponsorState.addedNinong].forEach((name) => {
      const clean = String(name || "").trim().replace(/\s+/g, " ");
      const key = normalizeName(clean);
      if (!key || sponsorState.declined.includes(key)) return;
      if (!map.has(key)) map.set(key, clean);
    });
    return Array.from(map.values());
  }

  function getCombinedNinangList() {
    const map = new Map();
    [...INITIAL_NINANG_NAMES, ...sponsorState.addedNinang].forEach((name) => {
      const clean = String(name || "").trim().replace(/\s+/g, " ");
      const key = normalizeName(clean);
      if (!key || sponsorState.declined.includes(key)) return;
      if (!map.has(key)) map.set(key, clean);
    });
    return Array.from(map.values());
  }

  const ninongDisplayList = document.getElementById("ninong-display-list");
  const ninangDisplayList = document.getElementById("ninang-display-list");

  function renderGodparentLists() {
    const activeNinong = getCombinedNinongList();
    const activeNinang = getCombinedNinangList();

    if (ninongDisplayList) {
      ninongDisplayList.innerHTML = activeNinong.length
        ? activeNinong.map((name) => `<li>${escapeHtml(name)}</li>`).join("")
        : `<li class="empty-sponsor-note">No Ninong listed yet.</li>`;
    }

    if (ninangDisplayList) {
      ninangDisplayList.innerHTML = activeNinang.length
        ? activeNinang.map((name) => `<li>${escapeHtml(name)}</li>`).join("")
        : `<li class="empty-sponsor-note">No Ninang listed yet.</li>`;
    }
  }

  function addAcceptedSponsor(name, role) {
    const clean = String(name || "").trim().replace(/\s+/g, " ");
    const key = normalizeName(clean);
    if (!key || (role !== "Ninong" && role !== "Ninang")) return;

    sponsorState.declined = sponsorState.declined.filter((d) => d !== key);

    const inBaseNinong = INITIAL_NINONG_NAMES.some((n) => normalizeName(n) === key);
    const inBaseNinang = INITIAL_NINANG_NAMES.some((n) => normalizeName(n) === key);

    if (role === "Ninong" && !inBaseNinong) {
      if (!sponsorState.addedNinong.some((n) => normalizeName(n) === key)) {
        sponsorState.addedNinong.push(clean);
      }
      sponsorState.addedNinang = sponsorState.addedNinang.filter((n) => normalizeName(n) !== key);
    }

    if (role === "Ninang" && !inBaseNinang) {
      if (!sponsorState.addedNinang.some((n) => normalizeName(n) === key)) {
        sponsorState.addedNinang.push(clean);
      }
      sponsorState.addedNinong = sponsorState.addedNinong.filter((n) => normalizeName(n) !== key);
    }

    saveSponsorState(sponsorState);
    renderGodparentLists();
  }

  function removeSponsorName(name) {
    const key = normalizeName(name);
    if (!key) return;

    if (!sponsorState.declined.includes(key)) {
      sponsorState.declined.push(key);
    }
    sponsorState.addedNinong = sponsorState.addedNinong.filter((n) => normalizeName(n) !== key);
    sponsorState.addedNinang = sponsorState.addedNinang.filter((n) => normalizeName(n) !== key);

    saveSponsorState(sponsorState);
    renderGodparentLists();
  }

  renderGodparentLists();

  function detectRole(typedName) {
    const clean = normalizeName(typedName);

    const isNinang = [...INITIAL_NINANG_NAMES, ...sponsorState.addedNinang].some(
      (n) => normalizeName(n) === clean
    );
    if (isNinang) return "Ninang";

    const isNinong = [...INITIAL_NINONG_NAMES, ...sponsorState.addedNinong].some(
      (n) => normalizeName(n) === clean
    );
    if (isNinong) return "Ninong";

    return "Guest";
  }

  function getTitaOrTitoLabel(role, typedName) {
    if (role === "Ninang") return "Tita";
    if (role === "Ninong") return "Tito";

    const lower = normalizeName(typedName);
    if (lower.startsWith("tita ")) return "Tita";
    if (lower.startsWith("tito ")) return "Tito";
    return "Tito";
  }

  async function syncToGoogleSheets(payload) {
    if (!GOOGLE_SCRIPT_URL || GOOGLE_SCRIPT_URL.includes("PASTE_YOUR_DEPLOYED_WEB_APP_URL_HERE")) {
      throw new Error("Missing Google Apps Script Web App URL.");
    }

    const body = JSON.stringify(payload);

    // Single POST request using text/plain + no-cors so Google Apps Script executes exactly once
    await fetch(GOOGLE_SCRIPT_URL, {
      method: "POST",
      mode: "no-cors",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body,
    });

    return { status: "ok" };
  }

  let currentUserName = "";
  let currentUserRole = "Guest";

  // =========================================================================
  // 0. Smart Fallback Resolver for Images + Venue QR Codes
  // =========================================================================
  function resolveSmartImages() {
    const imgs = document.querySelectorAll("img[data-candidates]");
    imgs.forEach((img) => {
      const list = (img.getAttribute("data-candidates") || "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      if (!list.length) return;

      let idx = 0;
      const tryNext = () => {
        idx += 1;
        if (idx < list.length) {
          img.src = list[idx];
        } else {
          img.removeEventListener("error", tryNext);
        }
      };

      img.addEventListener("error", tryNext);
      img.src = list[0];
    });
  }
  resolveSmartImages();

  function renderVenueQrCodes() {
    const churchMapEl = document.getElementById("church-maps-link");
    const receptionMapEl = document.getElementById("reception-maps-link");
    if (churchMapEl) churchMapEl.href = CHURCH_MAPS_URL;
    if (receptionMapEl) receptionMapEl.href = RECEPTION_MAPS_URL;

    const qrTargets = [
      { id: "church-qr", url: CHURCH_MAPS_URL, label: "Church QR" },
      { id: "reception-qr", url: RECEPTION_MAPS_URL, label: "Reception QR" },
    ];

    qrTargets.forEach(({ id, url, label }) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.innerHTML = "";

      if (typeof window.QRCode === "function") {
        new window.QRCode(el, {
          text: url,
          width: 108,
          height: 108,
          colorDark: "#143656",
          colorLight: "#ffffff",
          correctLevel: window.QRCode.CorrectLevel.M,
        });
      } else {
        const img = document.createElement("img");
        img.src = `https://api.qrserver.com/v1/create-qr-code/?size=108x108&data=${encodeURIComponent(url)}`;
        img.alt = label;
        img.width = 108;
        img.height = 108;
        el.appendChild(img);
      }
    });
  }
  renderVenueQrCodes();

  // =========================================================================
  // 1. Animated Blue Bears & White Clouds Background
  // =========================================================================
  const skyContainer = document.getElementById("sky-container");
  if (skyContainer) {
    const itemCount = window.innerWidth < 600 ? 16 : 26;

    const blueBearSVG = `
      <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="17" cy="18" r="9" fill="#7CC2F7"/>
        <circle cx="17" cy="18" r="4.5" fill="#E3F3FF"/>
        <circle cx="47" cy="18" r="9" fill="#7CC2F7"/>
        <circle cx="47" cy="18" r="4.5" fill="#E3F3FF"/>
        <circle cx="32" cy="34" r="20" fill="#9BD3FA"/>
        <ellipse cx="32" cy="39" rx="9" ry="7" fill="#FFFFFF"/>
        <circle cx="25" cy="30" r="2.2" fill="#235784"/>
        <circle cx="39" cy="30" r="2.2" fill="#235784"/>
        <ellipse cx="32" cy="36.5" rx="3" ry="2.2" fill="#2D6DA3"/>
        <path d="M28.5 41.5C30 43.2 34 43.2 35.5 41.5" stroke="#2D6DA3" stroke-width="1.8" stroke-linecap="round"/>
      </svg>`;

    const whiteCloudSVG = `
      <svg viewBox="0 0 84 52" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M22 42H64C72.2843 42 79 35.2843 79 27C79 19.2116 73.066 12.809 65.468 12.0736C62.3935 5.6033 55.7988 1.125 48.1667 1.125C39.2913 1.125 31.8384 7.1636 29.6693 15.3512C27.5861 14.3266 25.2423 13.75 22.7619 13.75C14.0569 13.75 7 20.8069 7 29.5119C7 36.4106 11.4301 42 22 42Z" fill="#FFFFFF"/>
      </svg>`;

    for (let i = 0; i < itemCount; i++) {
      const item = document.createElement("span");
      const isBear = i % 2 === 0;
      item.className = isBear ? "floating-sky-item floating-bear" : "floating-sky-item floating-cloud";
      const size = isBear
        ? (Math.random() * 18 + 24).toFixed(0)
        : (Math.random() * 28 + 38).toFixed(0);

      item.style.width = `${size}px`;
      item.style.height = isBear ? `${size}px` : `${Math.round(size * 0.62)}px`;
      item.style.left = `${(Math.random() * 96).toFixed(2)}%`;
      item.style.top = `${(Math.random() * 96).toFixed(2)}%`;
      item.style.setProperty("--dur", `${(Math.random() * 6 + 7).toFixed(1)}s`);
      item.style.setProperty("--delay", `${(Math.random() * 5).toFixed(1)}s`);
      item.style.setProperty("--max-op", isBear ? "0.72" : "0.88");
      item.innerHTML = isBear ? blueBearSVG : whiteCloudSVG;
      skyContainer.appendChild(item);
    }
  }

  // =========================================================================
  // 2. Wax Seal Envelope Open, Elegant Name Prompt & Background Audio
  // =========================================================================
  const gate = document.getElementById("envelope-gate");
  const openBtn = document.getElementById("open-invitation-btn");
  const nameGate = document.getElementById("name-gate");
  const nameGateForm = document.getElementById("name-gate-form");
  const guestLookupInput = document.getElementById("guest-lookup-input");
  const nameGateError = document.getElementById("name-gate-error");

  const audioBar = document.getElementById("audio-bar");
  const audio = document.getElementById("bg-audio");
  const musicBtn = document.getElementById("music-toggle-btn");
  const musicStatus = document.getElementById("music-status-text");

  const godparentInviteSection = document.getElementById("godparent-invite");
  const proposalGreetingEl = document.getElementById("proposal-greeting");
  const proposalTitleEl = document.getElementById("proposal-title");
  const proposalAskLineEl = document.getElementById("proposal-ask-line");
  const acceptanceMessageSection = document.getElementById("acceptance-message-section");
  const acceptancePersonalizedText = document.getElementById("acceptance-personalized-text");

  const acceptBtn = document.getElementById("accept-godparent-btn");
  const declineBtn = document.getElementById("decline-godparent-btn");
  const acceptedWrapper = document.getElementById("accepted-details-wrapper");
  const declinedWrapper = document.getElementById("declined-message-wrapper");
  const rsvpSection = document.getElementById("rsvp");
  const fullNameInput = document.getElementById("fullName");

  let userPausedMusic = false;
  let isOpeningEnvelope = false;
  let startVenueSlideshowsFn = () => {};
  let startProposalSlideshowFn = () => {};

  const startMusic = () => {
    if (!audio || userPausedMusic) return;
    audio
      .play()
      .then(() => {
        if (musicStatus) musicStatus.textContent = "Pause Music";
      })
      .catch(() => {
        if (musicStatus) musicStatus.textContent = "Play Music";
      });
  };

  const revealInviteCard = () => {
    const gateTexts = document.querySelectorAll("#godparent-invite .text-reveal");
    gateTexts.forEach((el) => el.classList.add("in-view"));
  };

  if (openBtn && gate) {
    openBtn.addEventListener("click", () => {
      if (isOpeningEnvelope) return;
      isOpeningEnvelope = true;

      gate.classList.add("is-untied");

      setTimeout(() => {
        gate.classList.add("is-open");
        if (audioBar) audioBar.classList.remove("hidden");
        userPausedMusic = false;
        startMusic();

        if (nameGate) {
          nameGate.classList.remove("hidden");
          if (guestLookupInput) {
            setTimeout(() => guestLookupInput.focus(), 120);
          }
        } else {
          document.body.classList.remove("locked");
        }
      }, 780);
    });
  }

  function configureRsvpForRole(role, name) {
    if (fullNameInput) {
      fullNameInput.value = name;
    }

    const rsvpRoleBadge = document.getElementById("rsvp-role-badge");
    const radioGroup = document.getElementById("rsvp-radio-group");

    if (role === "Ninang" || role === "Ninong") {
      if (rsvpRoleBadge) {
        rsvpRoleBadge.textContent = `Godparent RSVP • ${role}: ${name}`;
        rsvpRoleBadge.classList.remove("hidden");
      }
      if (radioGroup) {
        radioGroup.innerHTML = `
          <label class="radio-option">
            <input type="radio" name="attendance" value="Accepts as ${role} & will attend." required />
            <span>Yes, I accept as ${role} and will attend.</span>
          </label>
          <label class="radio-option">
            <input type="radio" name="attendance" value="Accepts as ${role} & will attend with kid/s." />
            <span>Yes, I accept and will attend with my kid/s.</span>
          </label>
          <label class="radio-option">
            <input type="radio" name="attendance" value="Declines with regret." />
            <span>Declines with regret (I will not accept as ${role}).</span>
          </label>
        `;
      }
    } else {
      if (rsvpRoleBadge) {
        rsvpRoleBadge.textContent = `Guest RSVP • Guest: ${name}`;
        rsvpRoleBadge.classList.remove("hidden");
      }
      if (radioGroup) {
        radioGroup.innerHTML = `
          <label class="radio-option">
            <input type="radio" name="attendance" value="Guest — Will attend." checked required />
            <span>Guest — Will attend.</span>
          </label>
          <label class="radio-option">
            <input type="radio" name="attendance" value="Guest — Will attend with kid/s." />
            <span>Guest — Will attend with kid/s.</span>
          </label>
          <label class="radio-option">
            <input type="radio" name="attendance" value="Guest — Declines with regret." />
            <span>Guest — Declines with regret.</span>
          </label>
        `;
      }
    }

    bindAttendanceListeners();
    updateRsvpHighlightAndFields();
  }

  function showAcceptedInvitation(name, role, fromGodparentAccept = false) {
    if (godparentInviteSection) godparentInviteSection.classList.add("hidden");
    if (declinedWrapper) declinedWrapper.classList.add("hidden");
    if (acceptedWrapper) acceptedWrapper.classList.remove("hidden");
    if (rsvpSection) rsvpSection.classList.remove("hidden");

    if (fromGodparentAccept && (role === "Ninang" || role === "Ninong")) {
      addAcceptedSponsor(name, role);

      if (acceptanceMessageSection) {
        acceptanceMessageSection.classList.remove("hidden");
        if (acceptancePersonalizedText) {
          const titaOrTito = getTitaOrTitoLabel(role, name);
          acceptancePersonalizedText.innerHTML = `Dear <strong>${escapeHtml(titaOrTito)} ${escapeHtml(name)}</strong>, our hearts are overflowing with joy knowing you have accepted to guide <strong>Elijah “Eli” Millan</strong>. Your name is now listed in our <strong>${escapeHtml(role)}</strong> section! Kindly complete the RSVP form below to confirm your attendance on <strong>December 27, 2026</strong>!`;
        }
      }
      const acceptRadio = document.querySelector('input[name="attendance"][value^="Accepts as"]');
      if (acceptRadio) acceptRadio.checked = true;
      updateRsvpHighlightAndFields();
      startVenueSlideshowsFn();
      if (acceptanceMessageSection) {
        acceptanceMessageSection.scrollIntoView({ behavior: "smooth", block: "start" });
      }
      return;
    }

    if (acceptanceMessageSection) acceptanceMessageSection.classList.add("hidden");
    startVenueSlideshowsFn();
    if (acceptedWrapper) {
      acceptedWrapper.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function showDeclinedAndRemoveInvitation(name) {
    removeSponsorName(name);

    if (godparentInviteSection) godparentInviteSection.classList.add("hidden");
    if (acceptedWrapper) acceptedWrapper.classList.add("hidden");
    if (acceptanceMessageSection) acceptanceMessageSection.classList.add("hidden");
    if (declinedWrapper) declinedWrapper.classList.remove("hidden");
    if (rsvpSection) rsvpSection.classList.remove("hidden");

    const declineRadio = document.querySelector(
      'input[name="attendance"][value*="Declines with regret."]'
    );
    if (declineRadio) {
      declineRadio.checked = true;
    }
    updateRsvpHighlightAndFields();

    if (declinedWrapper) {
      declinedWrapper.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  if (nameGateForm) {
    nameGateForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const enteredName = guestLookupInput ? guestLookupInput.value.trim().replace(/\s+/g, " ") : "";
      if (!enteredName) {
        if (nameGateError) nameGateError.textContent = "Please enter your name to continue.";
        return;
      }

      if (nameGateError) nameGateError.textContent = "";

      currentUserName = enteredName;
      currentUserRole = detectRole(enteredName);

      if (nameGate) nameGate.classList.add("hidden");
      document.body.classList.remove("locked");

      configureRsvpForRole(currentUserRole, currentUserName);

      if (currentUserRole === "Ninang" || currentUserRole === "Ninong") {
        const titaOrTito = getTitaOrTitoLabel(currentUserRole, currentUserName);

        if (proposalGreetingEl) {
          proposalGreetingEl.textContent = `Dear ${titaOrTito} ${currentUserName},`;
        }
        if (proposalTitleEl) {
          proposalTitleEl.innerHTML =
            currentUserRole === "Ninang"
              ? "Will You Be My <em>Ninang?</em>"
              : "Will You Be My <em>Ninong?</em>";
        }
        if (proposalAskLineEl) {
          proposalAskLineEl.textContent =
            currentUserRole === "Ninang"
              ? "Will You Be My Ninang?"
              : "Will You Be My Ninong?";
        }

        if (declinedWrapper) declinedWrapper.classList.add("hidden");
        if (acceptedWrapper) acceptedWrapper.classList.add("hidden");
        if (rsvpSection) rsvpSection.classList.add("hidden");
        if (godparentInviteSection) {
          godparentInviteSection.classList.remove("hidden");
          revealInviteCard();
          startProposalSlideshowFn();
          godparentInviteSection.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      } else {
        showAcceptedInvitation(currentUserName, currentUserRole, false);
      }
    });
  }

  const unlockOnce = () => {
    if (gate && audio && !gate.classList.contains("is-open") && audio.paused && !userPausedMusic) {
      startMusic();
    }
  };
  document.addEventListener("pointerdown", unlockOnce, { once: true });

  if (musicBtn && audio) {
    musicBtn.addEventListener("click", () => {
      if (audio.paused) {
        userPausedMusic = false;
        audio
          .play()
          .then(() => {
            if (musicStatus) musicStatus.textContent = "Pause Music";
          })
          .catch(() => {
            if (musicStatus) musicStatus.textContent = "Add MP3 to assets/audio";
          });
      } else {
        userPausedMusic = true;
        audio.pause();
        if (musicStatus) musicStatus.textContent = "Play Music";
      }
    });
  }

  // =========================================================================
  // 3. Ninong & Ninang Accept / Decline Interactive Flow
  // =========================================================================
  if (acceptBtn) {
    acceptBtn.addEventListener("click", () => {
      acceptBtn.classList.add("is-selected");
      if (declineBtn) declineBtn.classList.remove("is-selected");
      showAcceptedInvitation(currentUserName, currentUserRole, true);
    });
  }

  if (declineBtn) {
    declineBtn.addEventListener("click", () => {
      declineBtn.classList.add("is-selected");
      if (acceptBtn) acceptBtn.classList.remove("is-selected");
      showDeclinedAndRemoveInvitation(currentUserName);
    });
  }

  // =========================================================================
  // 4. Proposal, Church & Reception Slideshows (with Ken Burns & Swipe)
  // =========================================================================
  function createSlideshow({
    containerId,
    dotsId,
    prevId,
    nextId,
    intervalMs = 3400,
    autoStart = false,
  }) {
    const container = document.getElementById(containerId);
    if (!container) return { start: () => {} };

    const slides = Array.from(container.querySelectorAll(".slide"));
    const dotsEl = dotsId ? document.getElementById(dotsId) : null;
    const prevBtn = prevId ? document.getElementById(prevId) : null;
    const nextBtn = nextId ? document.getElementById(nextId) : null;

    let current = 0;
    let timer = null;
    let isRunning = false;
    let touchStartX = 0;

    const kbClasses = ["kb-zoom-in", "kb-pan-right", "kb-zoom-out", "kb-pan-left"];
    slides.forEach((slide, idx) => {
      slide.classList.add(kbClasses[idx % kbClasses.length]);
    });

    const dots = slides.map((_, idx) => {
      if (!dotsEl) return null;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "slide-dot" + (idx === 0 ? " active" : "");
      btn.setAttribute("aria-label", `Go to slide ${idx + 1}`);
      btn.addEventListener("click", () => {
        goTo(idx);
        restart();
      });
      dotsEl.appendChild(btn);
      return btn;
    });

    function goTo(index) {
      if (!slides.length) return;
      current = (index + slides.length) % slides.length;
      slides.forEach((slide, i) => {
        const isActive = i === current;
        slide.classList.toggle("active", isActive);
        if (isActive) {
          const img = slide.querySelector("img");
          if (img) {
            img.style.animation = "none";
            void img.offsetWidth;
            img.style.animation = "";
          }
        }
      });
      dots.forEach((dot, i) => dot && dot.classList.toggle("active", i === current));
    }

    function next() {
      goTo(current + 1);
    }

    function prev() {
      goTo(current - 1);
    }

    function start() {
      if (isRunning || slides.length <= 1) return;
      isRunning = true;
      goTo(current);
      timer = setInterval(next, intervalMs);
    }

    function pause() {
      clearInterval(timer);
    }

    function restart() {
      clearInterval(timer);
      if (isRunning) {
        timer = setInterval(next, intervalMs);
      }
    }

    if (prevBtn) {
      prevBtn.addEventListener("click", () => {
        prev();
        restart();
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener("click", () => {
        next();
        restart();
      });
    }

    container.addEventListener("mouseenter", pause);
    container.addEventListener("mouseleave", () => {
      if (isRunning) restart();
    });

    container.addEventListener(
      "touchstart",
      (e) => {
        if (e.changedTouches && e.changedTouches.length > 0) {
          touchStartX = e.changedTouches[0].clientX;
        }
      },
      { passive: true }
    );

    container.addEventListener(
      "touchend",
      (e) => {
        if (!e.changedTouches || e.changedTouches.length === 0) return;
        const deltaX = e.changedTouches[0].clientX - touchStartX;
        if (Math.abs(deltaX) > 40) {
          if (deltaX < 0) next();
          else prev();
          restart();
        }
      },
      { passive: true }
    );

    goTo(0);
    if (autoStart) start();

    return { start };
  }

  const proposalSlideshow = createSlideshow({
    containerId: "proposal-slideshow",
    dotsId: "proposal-dots",
    prevId: "proposal-prev",
    nextId: "proposal-next",
    intervalMs: 3500,
    autoStart: false,
  });

  const churchSlideshow = createSlideshow({
    containerId: "church-slideshow",
    dotsId: "church-dots",
    prevId: "church-prev",
    nextId: "church-next",
    intervalMs: 3200,
    autoStart: false,
  });

  const receptionSlideshow = createSlideshow({
    containerId: "reception-slideshow",
    dotsId: "reception-dots",
    prevId: "reception-prev",
    nextId: "reception-next",
    intervalMs: 3200,
    autoStart: false,
  });

  startProposalSlideshowFn = () => {
    proposalSlideshow.start();
  };

  startVenueSlideshowsFn = () => {
    churchSlideshow.start();
    receptionSlideshow.start();
  };

  // =========================================================================
  // 5. Countdown to Sunday, December 27, 2026 at 10:00 AM (+08:00)
  // =========================================================================
  const eventDate = new Date("2026-12-27T10:00:00+08:00").getTime();
  const daysEl = document.getElementById("cd-days");
  const hoursEl = document.getElementById("cd-hours");
  const minsEl = document.getElementById("cd-minutes");
  const secsEl = document.getElementById("cd-seconds");

  function updateCountdown() {
    if (!daysEl) return;
    const now = Date.now();
    const diff = Math.max(0, eventDate - now);

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((diff / (1000 * 60)) % 60);
    const seconds = Math.floor((diff / 1000) % 60);

    daysEl.textContent = String(days).padStart(2, "0");
    if (hoursEl) hoursEl.textContent = String(hours).padStart(2, "0");
    if (minsEl) minsEl.textContent = String(minutes).padStart(2, "0");
    if (secsEl) secsEl.textContent = String(seconds).padStart(2, "0");
  }

  updateCountdown();
  setInterval(updateCountdown, 1000);

  // =========================================================================
  // 6. Dynamic RSVP Form + Sponsor Add/Remove + Yellow Highlight
  // =========================================================================
  const form = document.getElementById("rsvp-form");
  const statusEl = document.getElementById("rsvp-status");
  const submitBtn = document.getElementById("rsvp-submit-btn");
  const kidsSection = document.getElementById("kids-section");
  const companionSection = document.getElementById("companion-section");
  const additionalGuestsBlock = document.getElementById("additional-guests-block");
  const kidsInputsList = document.getElementById("kids-inputs-list");
  const addKidBtn = document.getElementById("add-kid-btn");
  const rsvpCardBox = document.getElementById("rsvp-card-box");

  let isSubmittingRsvp = false;

  function isAttendingSelection(val) {
    if (!val) return false;
    return !val.toLowerCase().includes("decline");
  }

  function setStatus(message, isError = false) {
    if (!statusEl) return;
    statusEl.textContent = message;
    statusEl.classList.toggle("is-error", isError);
  }

  function updateRsvpHighlightAndFields() {
    const selected = document.querySelector('input[name="attendance"]:checked');
    const val = selected ? selected.value : "";
    const attending = isAttendingSelection(val);

    const typedName = fullNameInput ? fullNameInput.value.trim() : currentUserName;
    const effectiveRole = typedName ? detectRole(typedName) : currentUserRole;

    const shouldHighlightYellow =
      (effectiveRole === "Ninang" || effectiveRole === "Ninong") && attending;

    if (rsvpCardBox) {
      rsvpCardBox.classList.toggle("rsvp-godparent-attending-yellow", shouldHighlightYellow);
    }

    document.querySelectorAll("#rsvp-radio-group .radio-option").forEach((opt) => {
      const inp = opt.querySelector('input[name="attendance"]');
      const optAttending = inp && isAttendingSelection(inp.value);
      opt.classList.toggle(
        "option-yellow-highlight",
        (effectiveRole === "Ninang" || effectiveRole === "Ninong") && optAttending && inp.checked
      );
    });

    if (!kidsSection || !companionSection || !kidsInputsList) return;

    const withKids = val.toLowerCase().includes("with kid/s");
    if (withKids) {
      if (additionalGuestsBlock) additionalGuestsBlock.classList.remove("hidden");
      kidsSection.classList.remove("hidden");
      companionSection.classList.remove("hidden");
      const firstKid = kidsInputsList.querySelector("input");
      if (firstKid) firstKid.required = true;
    } else if (!attending) {
      if (additionalGuestsBlock) additionalGuestsBlock.classList.add("hidden");
      kidsSection.classList.add("hidden");
      companionSection.classList.add("hidden");
      kidsInputsList.querySelectorAll("input").forEach((inp) => (inp.required = false));
    } else {
      if (additionalGuestsBlock) additionalGuestsBlock.classList.remove("hidden");
      kidsSection.classList.add("hidden");
      companionSection.classList.remove("hidden");
      kidsInputsList.querySelectorAll("input").forEach((inp) => (inp.required = false));
    }
  }

  function bindAttendanceListeners() {
    const radios = document.querySelectorAll('input[name="attendance"]');
    radios.forEach((radio) => {
      radio.addEventListener("change", updateRsvpHighlightAndFields);
    });
  }

  bindAttendanceListeners();

  if (fullNameInput) {
    fullNameInput.addEventListener("input", updateRsvpHighlightAndFields);
  }

  function refreshKidPlaceholders() {
    if (!kidsInputsList) return;
    const rows = kidsInputsList.querySelectorAll(".kid-row");
    rows.forEach((row, index) => {
      const input = row.querySelector("input");
      if (input) input.placeholder = `Kid ${index + 1} Full Name`;
    });
  }

  if (addKidBtn && kidsInputsList) {
    addKidBtn.addEventListener("click", () => {
      const count = kidsInputsList.querySelectorAll(".kid-row").length + 1;
      const row = document.createElement("div");
      row.className = "kid-row";

      const input = document.createElement("input");
      input.type = "text";
      input.name = "kidName[]";
      input.placeholder = `Kid ${count} Full Name`;
      input.required = true;

      const removeBtn = document.createElement("button");
      removeBtn.type = "button";
      removeBtn.className = "remove-kid-btn";
      removeBtn.setAttribute("aria-label", "Remove kid");
      removeBtn.textContent = "×";
      removeBtn.addEventListener("click", () => {
        row.remove();
        refreshKidPlaceholders();
      });

      row.appendChild(input);
      row.appendChild(removeBtn);
      kidsInputsList.appendChild(row);
      input.focus();
    });
  }

  if (form) {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (isSubmittingRsvp) return;

      const companionInput = document.getElementById("companionName");
      const fullName = fullNameInput ? fullNameInput.value.trim().replace(/\s+/g, " ") : "";
      const selectedRadio = document.querySelector('input[name="attendance"]:checked');
      const attendance = selectedRadio ? selectedRadio.value : "";

      if (!fullName || !attendance) {
        setStatus("Please enter your full name and select an option.", true);
        return;
      }

      const resolvedRole = detectRole(fullName);
      const attending = isAttendingSelection(attendance);
      const isGodparent = resolvedRole === "Ninang" || resolvedRole === "Ninong";

      const companionName = !attending || !companionInput ? "" : companionInput.value.trim();

      const kids =
        attending && attendance.toLowerCase().includes("with kid/s") && kidsInputsList
          ? Array.from(kidsInputsList.querySelectorAll("input"))
              .map((inp) => inp.value.trim())
              .filter(Boolean)
          : [];

      const sponsorStatus = isGodparent ? (attending ? "Accepted" : "Declined") : "N/A";
      const willAttend = attending ? "Attending" : "Not Attending";

      const payload = {
        action: isGodparent ? "godparent_rsvp" : "guest_rsvp",
        event: "Elijah Millan (Eli) - Christening & 1st Birthday",
        eventDate: "December 27, 2026",
        fullName,
        role: resolvedRole,
        willAttend,
        sponsorStatus,
        attendance,
        companionName,
        kids,
        totalHeadcount: attending ? 1 + (companionName ? 1 : 0) + kids.length : 0,
      };

      isSubmittingRsvp = true;
      const originalBtnText = submitBtn ? submitBtn.textContent : "Confirm RSVP";
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "Submitting...";
      }
      setStatus("Confirming and syncing your RSVP with Google Sheets...", false);

      try {
        await syncToGoogleSheets(payload);

        if (attending && isGodparent) {
          addAcceptedSponsor(fullName, resolvedRole);
          if (acceptedWrapper) acceptedWrapper.classList.remove("hidden");
          if (declinedWrapper) declinedWrapper.classList.add("hidden");
        } else if (!attending && isGodparent) {
          showDeclinedAndRemoveInvitation(fullName);
        }

        setStatus(
          !attending && isGodparent
            ? "Your decline has been synced to Google Sheets, and your name has been removed from the godparent list."
            : `Thank you! Your ${willAttend} RSVP has been recorded in Google Sheets.`,
          false
        );

        form.reset();
        if (fullNameInput && currentUserName) {
          fullNameInput.value = currentUserName;
        }
        if (kidsInputsList) {
          kidsInputsList.innerHTML = `
            <div class="kid-row">
              <input type="text" name="kidName[]" placeholder="Kid 1 Full Name" />
            </div>
          `;
        }
        updateRsvpHighlightAndFields();
      } catch (err) {
        console.error("RSVP error:", err);
        setStatus(
          "Unable to send RSVP to Google Sheets right now. Please check your connection and try again.",
          true
        );
      } finally {
        isSubmittingRsvp = false;
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = originalBtnText;
        }
      }
    });
  }
});