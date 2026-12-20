// Reduced motion check
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

// Scene variables
let scene, camera, renderer, controls;
let stage = 1; // 1: Entrance, 2: Archive, 3: Work
let scrollProgress = 0;
let lastScrollPos = 0;

// Initialize Three.js scene for Stage 1
function initStage1Scene() {
  const canvas = document.getElementById('stage-1-canvas');
  if (!canvas) return;
  
  // Scene
  scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x000000, 0.015);
  
  // Camera
  camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
  camera.position.set(0, 2, 8);
  
  // Renderer
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  
  // Lighting - cinematic, restrained
  // Ambient light
  const ambientLight = new THREE.AmbientLight(0x4a4a4a, 0.3);
  scene.add(ambientLight);
  
  // Directional light - moonlike, soft
  const dirLight = new THREE.DirectionalLight(0xffffff, 0.5);
  dirLight.position.set(5, 10, 7.5);
  dirLight.castShadow = true;
  scene.add(dirLight);
  
  // Secondary fill light
  const fillLight = new THREE.DirectionalLight(0x4a90e2, 0.2);
  fillLight.position.set(-5, -5, -7.5);
  scene.add(fillLight);
  
  // Create the "substantial presence" - a monolithic abstract structure
  const structureSize = 6;
  
  // Base platform
  const platformGeometry = new THREE.PlaneGeometry(structureSize * 3, structureSize * 3);
  const platformMaterial = new THREE.MeshStandardMaterial({
    color: 0x2a2a2a,
    roughness: 0.8
  });
  const platform = new THREE.Mesh(platformGeometry, platformMaterial);
  platform.rotation.x = -Math.PI / 2;
  platform.position.y = -0.5;
  scene.add(platform);
  
  // Main monolithic structure - abstract, celestial presence
  // A large block with subtle variations
  const structureGeometry = new THREE.BoxGeometry(structureSize, structureSize * 2.5, structureSize);
  const structureMaterial = new THREE.MeshStandardMaterial({
    color: 0x1a1a1a,
    metalness: 0.3,
    roughness: 0.6
  });
  const structure = new THREE.Mesh(structureGeometry, structureMaterial);
  structure.position.y = structureGeometry.parameters.height / 2;
  structure.castShadow = true;
  structure.receiveShadow = true;
  scene.add(structure);
  
  // Add vertical elements rising from the structure
  for (let i = 0; i < 4; i++) {
    const elementGeometry = new THREE.BoxGeometry(1.5, structureSize * 1.5, 1.5);
    const elementMaterial = new THREE.MeshStandardMaterial({
      color: i % 2 === 0 ? 0x252525 : 0x3d3d3d,
      metalness: 0.2,
      roughness: 0.7
    });
    const element = new THREE.Mesh(elementGeometry, elementMaterial);
    element.position.set(
      (i - 1.5) * 2.5,
      structureGeometry.parameters.height / 2 + elementGeometry.parameters.height / 2,
      0
    );
    element.position.y += structureGeometry.parameters.height / 2;
    element.castShadow = true;
    scene.add(element);
  }
  
  // Suspended elements - floating debris/dust catchers
  for (let i = 0; i < 6; i++) {
    const geometry = new THREE.SphereGeometry(0.3 + Math.random() * 0.5, 16, 16);
    const color = i % 3 === 0 ? 0xb8860b : // brass accent
                  i % 3 === 1 ? 0xe8e8e8 : // muted silver
                  0x5a5a5a; // charcoal
    const material = new THREE.MeshStandardMaterial({
      color: color,
      metalness: i % 3 === 0 ? 0.8 : 0,
      roughness: i % 3 === 0 ? 0.3 : 0.7,
      transparent: i % 3 === 0 ? false : true,
      opacity: i % 3 === 0 ? 1 : 0.6
    });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(
      (Math.random() - 0.5) * 15,
      Math.random() * 8,
      (Math.random() - 0.5) * 15
    );
    mesh.castShadow = false;
    scene.add(mesh);
  }
  
  // Particle system - dust and debris in the atmosphere
  const particleCount = 500;
  const particleGeometry = new THREE.BufferGeometry();
  const particlePositions = new Float32Array(particleCount * 3);
  const particleSizes = new Float32Array(particleCount);
  
  for (let i = 0; i < particleCount; i++) {
    particlePositions[i * 3] = (Math.random() - 0.5) * 30;
    particlePositions[i * 3 + 1] = Math.random() * 10;
    particlePositions[i * 3 + 2] = (Math.random() - 0.5) * 30;
    particleSizes[i] = Math.random() * 2 + 0.5;
  }
  
  particleGeometry.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
  particleGeometry.setAttribute('size', new THREE.BufferAttribute(particleSizes, 1));
  
  const particleMaterial = new THREE.PointsMaterial({
    color: 0x999999,
    size: 0.5,
    transparent: true,
    opacity: 0.4,
    sizeAttenuation: true
  });
  
  const particles = new THREE.Points(particleGeometry, particleMaterial);
  scene.add(particles);
  
  // Camera controls - limited, orbit-based but constrained
  controls = new THREE.OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.05;
  controls.maxPolarAngle = Math.PI / 2.1; // Don't go too far up
  controls.minPolarAngle = Math.PI / 6; // Don't go too low
  controls.enableZoom = false; // No zooming, only movement
  controls.enablePan = false;
  
  // Animate
  animate();
  
  // Handle resize
  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });
}

function animate() {
  requestAnimationFrame(animate);
  
  if (controls) {
    controls.update();
  }
  
  // Subtle rotation of the main structure
  const structure = scene.children.find(c => c.isMesh && c.position.y > 2);
  if (structure) {
    structure.rotation.y += 0.002;
  }
  
  renderer.render(scene, camera);
}

// Initialize Stage 2 Archive
function initStage2() {
  // Pocket watch click handler
  const pocketWatch = document.getElementById('pocketWatch');
  if (pocketWatch) {
    pocketWatch.addEventListener('click', () => {
      openTimeline();
    });
  }
  
  // Other object interactions
  const fieldBook = document.getElementById('fieldBook');
  if (fieldBook) {
    fieldBook.addEventListener('click', () => {
      showFieldReportInfo();
    });
  }
  
  const projectsScreen = document.getElementById('projectsScreen');
  if (projectsScreen) {
    projectsScreen.addEventListener('click', () => {
      scrollToStage(3);
    });
  }
}

// Open timeline when pocket watch is clicked
function openTimeline() {
  // Create timeline overlay
  const overlay = document.createElement('div');
  overlay.className = 'timeline-overlay';
  overlay.innerHTML = `
    <div class="timeline-content">
      <button class="close-timeline">&times;</button>
      <h2>Professional Journey Timeline</h2>
      <div class="timeline-line"></div>
      
      <div class="timeline-event">
        <div class="event-date">2024-2028</div>
        <div class="event-desc">
          <h3>B.Tech Computer Science &amp; Technology (Honours - AI/ML)</h3>
          <p>Shri Shankaracharya Professional University</p>
        </div>
      </div>
      
      <div class="timeline-event">
        <div class="event-date">Nov-Dec 2026</div>
        <div class="event-desc">
          <h3>LPG Agency Management Software</h3>
          <p>Freelance desktop application for agency management</p>
        </div>
      </div>
      
      <div class="timeline-event">
        <div class="event-date">Ongoing</div>
        <div class="event-desc">
          <h3>MonsoonCast - Rainfall Forecasting</h3>
          <p>30-day forecasting system for farmers</p>
        </div>
      </div>
      
      <div class="timeline-event">
        <div class="event-date">Various</div>
        <div class="event-desc">
          <h3>FieldMitra</h3>
          <p>Figma Makethon First Place, NIT Raipur</p>
        </div>
      </div>
      
      <div class="timeline-event">
        <div class="event-date">Various</div>
        <div class="event-desc">
          <h3>Hand-Gesture Recognition</h3>
          <p>Second place model competition</p>
        </div>
      </div>
      
      <button class="close-timeline">Close</button>
    </div>
  `;
  
  overlay.addEventListener('click', (e) => {
    if (e.target.className === 'timeline-overlay' || e.target.className === 'close-timeline') {
      overlay.remove();
    }
  });
  
  document.body.appendChild(overlay);
}

// Show field report info
function showFieldReportInfo() {
  const overlay = document.createElement('div');
  overlay.className = 'timeline-overlay';
  overlay.innerHTML = `
    <div class="timeline-content">
      <button class="close-timeline">&times;</button>
      <h2>Field Report Tools</h2>
      <div class="project-info">
        <h3>PDF Cropping with Overlapping Crop Boxes</h3>
        <p>Students can select overlapping crop boxes to crop PDFs efficiently before printing.</p>
        
        <h3>Mixed PDF and Image Printing Layouts</h3>
        <p>Flexible layouts that mix PDF content with embedded images for lab reports.</p>
        
        <h3>Automated College-Format Front Pages</h3>
        <p>Generates college-format front pages, certificates, and indexes automatically.</p>
      </div>
      <button class="close-timeline">Close</button>
    </div>
  `;
  
  overlay.addEventListener('click', (e) => {
    if (e.target.className === 'timeline-overlay' || e.target.className === 'close-timeline') {
      overlay.remove();
    }
  });
  
  document.body.appendChild(overlay);
}

// Scroll-driven navigation
function initScrollNavigation() {
  const scrollProgress = document.getElementById('scrollProgress');
  const scrollHint = document.getElementById('scrollHint');
  const mainContent = document.getElementById('mainContent');
  const sections = document.querySelectorAll('.stage');
  const navLinks = document.querySelectorAll('.nav-links a');
  const exploreBtn = document.getElementById('exploreBtn');
  
  // Check for reduced motion
  function hasReducedMotion() {
    return prefersReducedMotion.matches;
  }
  
  // Update scroll progress bar
  function updateScrollProgress() {
    const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
    const scrollPos = window.scrollY;
    const progress = scrollPos / scrollHeight;
    
    if (scrollProgress) {
      scrollProgress.style.width = `${progress * 100}%`;
    }
    
    // Update stage based on scroll position
    updateStageFromScroll(scrollPos, hasReducedMotion());
  }
  
  // Update active stage based on scroll
  function updateStageFromScroll(scrollPos, allowAnimation) {
    const sections = document.querySelectorAll('.stage');
    
    let newStage = 1;
    for (let i = 0; i < sections.length; i++) {
      const sectionTop = sections[i].offsetTop;
      const sectionHeight = sections[i].offsetHeight;
      
      if (scrollPos >= sectionTop - window.innerHeight / 2 && scrollPos < sectionTop + sectionHeight - window.innerHeight / 2) {
        newStage = i + 1;
        break;
      }
    }
    
    if (stage !== newStage) {
      stage = newStage;
      handleStageChange(stage, allowAnimation);
    }
  }
  
  // Handle stage changes
  function handleStageChange(newStage, allowAnimation) {
    // Update nav hint
    const navHint = document.getElementById('navHint');
    const exploreBtn = document.getElementById('exploreBtn');
    const scrollArrow = document.querySelector('.scroll-arrow');
    
    sections = document.querySelectorAll('.stage');
    
    // Hide all stages
    sections.forEach(section => {
      section.style.display = 'none';
    });
    
    // Show current stage
    const currentSection = document.getElementById(`stage-${newStage}`);
    if (currentSection) {
      currentSection.style.display = 'block';
    }
    
    // Update scroll hint visibility
    if (navHint) {
      if (newStage === 1 && !hasReducedMotion()) {
        navHint.style.display = 'block';
        scrollHint.style.display = 'block';
        if (scrollArrow) {
          scrollArrow.style.animation = 'scroll-down 2s ease-in-out infinite';
        }
      } else {
        navHint.style.display = 'none';
        scrollHint.style.display = 'none';
      }
    }
    
    // Initialize scene if needed
    if (newStage === 1) {
      if (!scene) {
        initStage1Scene();
      }
    }
    
    // GSAP animations for stage transitions (if not reduced motion)
    if (!hasReducedMotion() && allowAnimation) {
      gsap.fromTo(currentSection, 
        { opacity: 0, y: 50 },
        { opacity: 1, y: 0, duration: 1 }
      );
    } else {
      currentSection.style.opacity = '1';
      currentSection.style.transform = 'none';
    }
    
    // Update active nav link
    navLinks.forEach(link => {
      link.classList.remove('active');
      if (parseInt(link.getAttribute('href').split('#')[1]) === newStage) {
        link.classList.add('active');
      }
    });
  }
  
  // Explore button - transition to stage 2
  if (exploreBtn) {
    exploreBtn.addEventListener('click', (e) => {
      e.preventDefault();
      scrollToStage(2);
    });
  }
  
  // Scroll to specific stage
  window.scrollToStage = function(stageNum) {
    const targetSection = document.getElementById(`stage-${stageNum}`);
    if (targetSection) {
      const scrollPos = targetSection.offsetTop - 80;
      window.scrollTo({
        top: scrollPos,
        behavior: hasReducedMotion() ? 'instant' : 'smooth'
      });
    }
  };
  
  // Nav links for stage switching
  const navBack = document.querySelector('.nav-back');
  const navForward = document.querySelector('.nav-forward');
  
  if (navBack) {
    navBack.addEventListener('click', (e) => {
      e.preventDefault();
      const currentStage = parseInt(document.querySelector('.stage.active')?.closest('.stage')?.id?.split('-')[1] || '1');
      if (currentStage > 1) {
        scrollToStage(currentStage - 1);
      }
    });
  }
  
  if (navForward) {
    navForward.addEventListener('click', (e) => {
      e.preventDefault();
      const currentStage = parseInt(document.querySelector('.stage.active')?.closest('.stage')?.id?.split('-')[1] || '1');
      if (currentStage < 3) {
        scrollToStage(currentStage + 1);
      }
    });
  }
  
  // Initial update
  updateScrollProgress();
  
  // Scroll event listener
  window.addEventListener('scroll', updateScrollProgress, {
    passive: true
  });
  
  // Initial check
  updateStageFromScroll(window.scrollY, hasReducedMotion());
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  initScrollNavigation();
  
  // Mobile menu toggle for small screens
  const navContainer = document.querySelector('.nav-container');
  if (navContainer && window.innerWidth < 768) {
    // Mobile nav is already hidden in CSS, no toggle needed
  }
  
  // Handle window resize
  let resizeTimeout;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimeout);
    resizeTimeout = setTimeout(() => {
      // Reinitialize Three.js on resize
      if (scene) {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
      }
    }, 100);
  });
});
