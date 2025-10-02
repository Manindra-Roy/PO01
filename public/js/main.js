// public/js/main.js

// --- START: CONSTELLATION BACKGROUND ANIMATION ---
let plexusAnimator = {
    frameId: null,
    onResize: null,
    onMouseMove: null,
    width: 0,
    height: 0,
};
function initPlexus() {
    if (plexusAnimator.frameId) return;
    const canvas = document.getElementById("constellation-bg");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const colors = ['#8338ec', '#3a86ff', '#33d1a4', '#ff006e', '#ffbe0b'];
    function hexToRgba(hex, alpha) {
        let r = 0, g = 0, b = 0;
        if (hex.length == 4) { r = "0x" + hex[1] + hex[1]; g = "0x" + hex[2] + hex[2]; b = "0x" + hex[3] + hex[3]; } else if (hex.length == 7) { r = "0x" + hex[1] + hex[2]; g = "0x" + hex[3] + hex[4]; b = "0x" + hex[5] + hex[6]; }
        return `rgba(${+r},${+g},${+b},${alpha})`;
    }
    let particles = [];
    const mouse = { x: -1000, y: -1000, radius: 150 };
    function setup() {
        const dpr = window.devicePixelRatio || 1;
        const rect = canvas.getBoundingClientRect();
        const newWidth = rect.width;
        const newHeight = rect.height;
        const isSignificantResize = newWidth !== plexusAnimator.width || Math.abs(newHeight - plexusAnimator.height) > 100;
        plexusAnimator.width = newWidth;
        plexusAnimator.height = newHeight;
        canvas.width = newWidth * dpr;
        canvas.height = newHeight * dpr;
        ctx.scale(dpr, dpr);
        if (isSignificantResize || particles.length === 0) {
            const particleCount = Math.floor(canvas.width * canvas.height / 18000 / (dpr * dpr));
            particles = [];
            for (let i = 0; i < particleCount; i++) {
                particles.push({ x: Math.random() * canvas.width / dpr, y: Math.random() * canvas.height / dpr, vx: Math.random() * 0.1 - 0.05, vy: Math.random() * 0.1 - 0.05, radius: Math.random() * 2 + 1, color: colors[Math.floor(Math.random() * colors.length)] });
            }
        }
    }
    plexusAnimator.onResize = setup;
    function draw() {
        const isDarkMode = document.body.classList.contains("dark-mode");
        const w = plexusAnimator.width;
        const h = plexusAnimator.height;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        particles.forEach(p => {
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
            ctx.fillStyle = p.color;
            ctx.fill();
            p.x += p.vx;
            p.y += p.vy;
            if (p.x < 0 || p.x > w) p.vx *= -1;
            if (p.y < 0 || p.y > h) p.vy *= -1;
        });
        for (let i = 0; i < particles.length; i++) {
            for (let j = i; j < particles.length; j++) {
                const dist = Math.sqrt(Math.pow(particles[i].x - particles[j].x, 2) + Math.pow(particles[i].y - particles[j].y, 2));
                if (dist < 120) {
                    ctx.beginPath();
                    ctx.moveTo(particles[i].x, particles[i].y);
                    ctx.lineTo(particles[j].x, particles[j].y);
                    const lineColor = isDarkMode ? hexToRgba(particles[i].color, 0.2) : hexToRgba(particles[i].color, 0.4);
                    ctx.strokeStyle = lineColor;
                    ctx.lineWidth = 0.5;
                    ctx.stroke();
                }
            }
            const distToMouse = Math.sqrt(Math.pow(particles[i].x - mouse.x, 2) + Math.pow(particles[i].y - mouse.y, 2));
            if (distToMouse < mouse.radius) {
                ctx.beginPath();
                ctx.moveTo(particles[i].x, particles[i].y);
                ctx.lineTo(mouse.x, mouse.y);
                const mouseLineColor = isDarkMode ? hexToRgba(particles[i].color, 0.5) : hexToRgba(particles[i].color, 0.8);
                ctx.strokeStyle = mouseLineColor;
                ctx.lineWidth = 1;
                ctx.stroke();
            }
        }
    }
    function animate() {
        draw();
        plexusAnimator.frameId = requestAnimationFrame(animate);
    }
    plexusAnimator.onMouseMove = (event) => {
        mouse.x = event.clientX;
        mouse.y = event.clientY;
    };
    window.addEventListener('resize', plexusAnimator.onResize);
    window.addEventListener('mousemove', plexusAnimator.onMouseMove);
    setup();
    animate();
}
function stopPlexus() {
    if (!plexusAnimator.frameId) return;
    cancelAnimationFrame(plexusAnimator.frameId);
    if (plexusAnimator.onResize) window.removeEventListener('resize', plexusAnimator.onResize);
    if (plexusAnimator.onMouseMove) window.removeEventListener('mousemove', plexusAnimator.onMouseMove);
    plexusAnimator.frameId = null;
}
// --- END: CONSTELLATION BACKGROUND ANIMATION ---


// --- PRELOADER 3D ANIMATION ---
let preloaderAnimator = {
    frameId: null,
    renderer: null,
    onResize: null
};
let isPageLoaded = false;
const explosionColors = [
    0xff006e, // Pink
    0x8338ec, // Purple
    0x3a86ff, // Blue
    0x00bbf9, // Lighter Blue
    0x33d1a4, // Green
    0xffbe0b  // Yellow/Orange
];
function initPreloaderThreeJS() {
    const container = document.getElementById("preloader-three-bg");
    if (!container || container.clientWidth === 0) { setTimeout(initPreloaderThreeJS, 100); return; }
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(90, container.clientWidth / container.clientHeight, 0.1, 1000);
    preloaderAnimator.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    preloaderAnimator.renderer.setSize(container.clientWidth, container.clientHeight);
    container.appendChild(preloaderAnimator.renderer.domElement);
    const pieces = [];
    const initialMaterial = new THREE.MeshBasicMaterial({ color: 0x3a86ff, transparent: true, opacity: 1 });
    for (let i = 0; i < 216; i++) {
        const pieceMaterial = initialMaterial.clone();
        const piece = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.01, 0.01), pieceMaterial);
        piece.position.set((i % 6 - 2.5) * 0.01, (Math.floor(i / 6) % 6 - 2.5) * 0.01, (Math.floor(i / 36) - 2.5) * 0.01);
        piece.userData = {
            velocity: new THREE.Vector3((Math.random() - .5) * .1, (Math.random() - .5) * .1, (Math.random() - .5) * .1),
            rotationSpeed: new THREE.Vector3((Math.random() - .5) * .02, (Math.random() - .5) * .02, (Math.random() - .5) * .02),
            targetColor: explosionColors[Math.floor(Math.random() * explosionColors.length)],
            colorStep: new THREE.Color()
        };
        pieces.push(piece); scene.add(piece);
    }
    camera.position.z = 0.6;
    let colorTransitionProgress = 0;
    function animatePreloader() {
        preloaderAnimator.frameId = requestAnimationFrame(animatePreloader);
        if (!isPageLoaded) {
            pieces.forEach(p => { p.position.applyAxisAngle(new THREE.Vector3(0, 1, 0), .005); p.position.applyAxisAngle(new THREE.Vector3(1, 0, 0), .0025); });
        } else {
            if (colorTransitionProgress < 1) {
                colorTransitionProgress += 0.02;
                pieces.forEach(p => {
                    p.position.add(p.userData.velocity);
                    p.rotation.x += p.userData.rotationSpeed.x;
                    p.rotation.y += p.userData.rotationSpeed.y;
                    p.rotation.z += p.userData.rotationSpeed.z;
                    p.material.color.lerpColors(
                        initialMaterial.color,
                        new THREE.Color(p.userData.targetColor),
                        Math.min(colorTransitionProgress, 1)
                    );
                });
            } else {
                pieces.forEach(p => {
                    p.position.add(p.userData.velocity);
                    p.rotation.x += p.userData.rotationSpeed.x;
                    p.rotation.y += p.userData.rotationSpeed.y;
                    p.rotation.z += p.userData.rotationSpeed.z;
                });
            }
        }
        preloaderAnimator.renderer.render(scene, camera);
    }
    preloaderAnimator.onResize = () => {
        if (!preloaderAnimator.renderer) return;
        camera.aspect = container.clientWidth / container.clientHeight;
        camera.updateProjectionMatrix();
        preloaderAnimator.renderer.setSize(container.clientWidth, container.clientHeight);
    };
    window.addEventListener('resize', preloaderAnimator.onResize);
    animatePreloader();
}
function hidePreloader() {
    document.getElementById("preloader").classList.add("hidden");
    document.body.classList.remove("no-scroll");
    if (preloaderAnimator.frameId) cancelAnimationFrame(preloaderAnimator.frameId);
    if (preloaderAnimator.onResize) window.removeEventListener('resize', preloaderAnimator.onResize);
    const canvas = document.getElementById("preloader-three-bg").querySelector("canvas");
    if (canvas) canvas.remove();
    if (preloaderAnimator.renderer) { preloaderAnimator.renderer.dispose(); }
    preloaderAnimator = { frameId: null, renderer: null, onResize: null };
}
// --- END: PRELOADER 3D ANIMATION ---


// --- MAIN SITE INITIALIZATION ---
document.addEventListener("DOMContentLoaded", function () {
    document.body.classList.add("no-scroll");
    checkDarkModePreference();
    initPreloaderThreeJS();
    const minimumDisplayTime = 1500;
    const explosionDisplayTime = 1500;
    const startTime = performance.now();
    window.addEventListener("load", () => {
        const elapsedTime = performance.now() - startTime;
        const remainingTime = Math.max(0, minimumDisplayTime - elapsedTime);
        setTimeout(() => {
            isPageLoaded = true;
        }, remainingTime);
        setTimeout(() => {
            hidePreloader();
            checkBackgroundPreference();
        }, remainingTime + explosionDisplayTime);
    });
    const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    if (!isTouchDevice) {
        VanillaTilt.init(document.querySelectorAll("[data-tilt]"), { max: 15, speed: 400, glare: true, "max-glare": 0.5 });
        const cursorDot = document.querySelector(".cursor-dot");
        const cursorOutline = document.querySelector(".cursor-outline");
        window.addEventListener("mousemove", function (e) {
            const posX = e.clientX;
            const posY = e.clientY;
            cursorDot.style.left = `${posX}px`;
            cursorDot.style.top = `${posY}px`;
            cursorOutline.style.left = `${posX}px`;
            cursorOutline.style.top = `${posY}px`;
        });
        document.querySelectorAll("a, button, .project-card").forEach((el) => {
            el.addEventListener("mouseenter", () => cursorOutline.classList.add("cursor-interact"));
            el.addEventListener("mouseleave", () => cursorOutline.classList.remove("cursor-interact"));
        });
    }
});

// --- THEME (DARK/LIGHT MODE) TOGGLE ---
const themeToggle = document.getElementById("themeToggle");
function updateThemeIcon(isDarkMode) { themeToggle.querySelector("i").className = isDarkMode ? "fas fa-sun" : "fas fa-moon"; }
function toggleDarkMode() {
    document.body.classList.toggle("dark-mode");
    localStorage.setItem("darkMode", document.body.classList.contains("dark-mode"));
    updateThemeIcon(document.body.classList.contains("dark-mode"));
    document.getElementById("preloader").classList.toggle("dark-mode", document.body.classList.contains("dark-mode"));
    if (localStorage.getItem("backgroundActive") !== "false") { stopPlexus(); initPlexus(); }
}
function checkDarkModePreference() {
    const localStorageDarkMode = localStorage.getItem("darkMode"); const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const isDark = localStorageDarkMode === "true" || (localStorageDarkMode === null && prefersDark);
    if (isDark) { document.body.classList.add("dark-mode"); document.getElementById("preloader").classList.add("dark-mode"); }
    updateThemeIcon(isDark);
}
themeToggle.addEventListener("click", toggleDarkMode);

// --- BACKGROUND ANIMATION TOGGLE ---
const backgroundToggle = document.getElementById("backgroundToggle");
const bgElement = document.getElementById("constellation-bg");
function updateBackgroundIcon(isActive) { backgroundToggle.querySelector("i").className = isActive ? "fas fa-cube" : "fas fa-eye-slash"; }
function toggleBackground() {
    const isHidden = bgElement.classList.toggle("hidden");
    localStorage.setItem("backgroundActive", !isHidden);
    if (!isHidden) { initPlexus(); } else { stopPlexus(); }
    updateBackgroundIcon(!isHidden);
}
function checkBackgroundPreference() {
    const isActive = localStorage.getItem("backgroundActive") !== "false";
    bgElement.classList.toggle("hidden", !isActive);
    updateBackgroundIcon(isActive);
    if (isActive) initPlexus();
}
backgroundToggle.addEventListener("click", toggleBackground);

// --- MOBILE MENU & FOCUS TRAPPING ---
const mobileMenuBtn = document.getElementById("mobileMenuBtn");
const navLinks = document.querySelector(".nav-links");
let menuOpen = false;
let lastFocusedElement;
const focusableElements = navLinks.querySelectorAll('a[href], button');
const firstFocusableEl = focusableElements[0];
const lastFocusableEl = focusableElements[focusableElements.length - 1];
function toggleMenu() {
    menuOpen = !menuOpen;
    navLinks.classList.toggle("active");
    if (menuOpen) {
        lastFocusedElement = document.activeElement;
        navLinks.addEventListener('keydown', handleFocusTrap);
        firstFocusableEl.focus();
    } else {
        navLinks.removeEventListener('keydown', handleFocusTrap);
        if (lastFocusedElement) { lastFocusedElement.focus(); }
    }
}
function handleFocusTrap(e) {
    if (e.key === 'Tab' || e.keyCode === 9) {
        if (e.shiftKey) { if (document.activeElement === firstFocusableEl) { e.preventDefault(); lastFocusableEl.focus(); } } else { if (document.activeElement === lastFocusableEl) { e.preventDefault(); firstFocusableEl.focus(); } }
    }
    if (e.key === 'Escape') { toggleMenu(); }
}
mobileMenuBtn.addEventListener("click", toggleMenu);
navLinks.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
    if (navLinks.classList.contains("active")) { toggleMenu(); }
}));
document.addEventListener('click', function (event) {
    if (menuOpen && !navLinks.contains(event.target) && !mobileMenuBtn.contains(event.target)) { toggleMenu(); }
});

// --- UTILITY & UX ENHANCEMENTS ---
document.querySelectorAll('a[href^="#"]').forEach(anchor => { anchor.addEventListener("click", function (e) { e.preventDefault(); const targetElement = document.querySelector(this.getAttribute("href")); if (targetElement) window.scrollTo({ top: targetElement.offsetTop, behavior: "smooth" }); }); });
const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
        if (entry.target.id === "skills") {
            const skillBars = entry.target.querySelectorAll(".skill-progress");
            if (entry.isIntersecting) { skillBars.forEach(bar => { bar.style.width = bar.getAttribute("data-width") + "%"; }); } else { skillBars.forEach(bar => { bar.style.width = "0%"; }); }
        }
    });
}, { threshold: 0.1 });
document.querySelectorAll("section").forEach(section => observer.observe(section));
document.getElementById("year").textContent = new Date().getFullYear();


// --- NEW CONTACT FORM SUBMISSION SCRIPT FOR VERCEL DEPLOYMENT ---
const contactForm = document.getElementById('contactForm');
const formMessage = document.getElementById('formMessage');

// CRITICAL CHANGE: Use a relative path so Vercel routes it to the Serverless Function
const API_ENDPOINT = '/api/contact'; 

contactForm.addEventListener('submit', async function (e) {
    e.preventDefault();
    formMessage.textContent = 'Sending...';
    formMessage.style.color = '#3a86ff';

    const formData = new FormData(contactForm);
    const data = Object.fromEntries(formData);

    try {
        const response = await fetch(API_ENDPOINT, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json', // Sending data as JSON
            },
            body: JSON.stringify(data),
        });

        if (response.ok) {
            formMessage.textContent = 'Message sent successfully!';
            formMessage.style.color = '#33d1a4'; // Green color for success
            contactForm.reset();
        } else {
            const error = await response.json();
            formMessage.textContent = `Error: ${error.message || 'Failed to send message.'}`;
            formMessage.style.color = '#ff006e'; // Pink/Red color for error
        }
    } catch (error) {
        console.error('Submission failed:', error);
        formMessage.textContent = 'Network error. Please try again.';
        formMessage.style.color = '#ff006e';
    }
});