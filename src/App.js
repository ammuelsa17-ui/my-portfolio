import React, { useState, useEffect, useRef } from 'react';
import './App.css';

const CONTACT_EMAIL = 'swipeharsh2001@gmail.com';
const GITHUB_URL = 'https://github.com/ammuelsa17-ui';
const LINKEDIN_URL = 'https://www.linkedin.com/in/harshini-ilakkiya';

function App() {
  const [activeSection, setActiveSection] = useState('home');
  const [activeProject, setActiveProject] = useState(null);
  const [activeDocument, setActiveDocument] = useState(null);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [audioPlaying, setAudioPlaying] = useState(false);
  const [welcomeCardVisible, setWelcomeCardVisible] = useState(true);

  // Refs for scroll spying and accessible modal focus management
  const homeRef = useRef(null);
  const aboutRef = useRef(null);
  const skillsRef = useRef(null);
  const projectsRef = useRef(null);
  const internshipRef = useRef(null);
  const achievementsRef = useRef(null);
  const contactRef = useRef(null);

  const projectModalCloseRef = useRef(null);
  const documentModalCloseRef = useRef(null);
  const lastFocusedElementRef = useRef(null);

  // Web Audio chime fallback
  const playChime = () => {
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      const ctx = new AudioContext();

      const playNote = (freq, time, duration) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, time);
        gain.gain.setValueAtTime(0, time);
        gain.gain.linearRampToValueAtTime(0.15, time + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(time);
        osc.stop(time + duration);
      };

      const now = ctx.currentTime;
      playNote(261.63, now, 0.6);
      playNote(329.63, now + 0.15, 0.6);
      playNote(392.0, now + 0.3, 0.6);
      playNote(523.25, now + 0.45, 0.8);
    } catch (err) {
      console.error('AudioContext failed:', err);
    }
  };

  // Speaks friendly greeting via Web Speech API or plays synthesized chime
  const handleGreetingPlay = () => {
    if (audioPlaying) {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      setAudioPlaying(false);
      return;
    }

    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance("Hi, I am Harshini. Welcome to my portfolio!");
      utterance.pitch = 1.1;
      utterance.rate = 0.95;

      const voices = window.speechSynthesis.getVoices();
      const englishVoice = voices.find(
        (v) =>
          v.lang.startsWith('en') &&
          (v.name.toLowerCase().includes('google') ||
            v.name.toLowerCase().includes('natural') ||
            v.name.toLowerCase().includes('female'))
      );
      if (englishVoice) {
        utterance.voice = englishVoice;
      }

      utterance.onstart = () => setAudioPlaying(true);
      utterance.onend = () => setAudioPlaying(false);
      utterance.onerror = () => setAudioPlaying(false);

      window.speechSynthesis.speak(utterance);
    } else {
      playChime();
      setAudioPlaying(true);
      setTimeout(() => setAudioPlaying(false), 1200);
    }
  };

  // Scroll reveal observer
  useEffect(() => {
    const prefersReducedMotion =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const elements = document.querySelectorAll('.reveal-element');

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      elements.forEach((el) => el.classList.add('revealed'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('revealed');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08 }
    );

    elements.forEach((el) => observer.observe(el));

    return () => {
      elements.forEach((el) => observer.unobserve(el));
    };
  }, []);

  // Navbar background change on scroll
  useEffect(() => {
    const handleNavbarScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleNavbarScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleNavbarScroll);
  }, []);

  // SectionSpy to detect active section in viewport
  useEffect(() => {
    const sections = [
      { id: 'home', ref: homeRef },
      { id: 'about', ref: aboutRef },
      { id: 'skills', ref: skillsRef },
      { id: 'projects', ref: projectsRef },
      { id: 'internship', ref: internshipRef },
      { id: 'achievements', ref: achievementsRef },
      { id: 'contact', ref: contactRef },
    ];

    let currentSection = 'home';

    const handleScroll = () => {
      const scrollPosition = window.scrollY + window.innerHeight / 3;
      for (const section of sections) {
        if (section.ref.current) {
          const top = section.ref.current.offsetTop;
          const height = section.ref.current.offsetHeight;
          if (scrollPosition >= top && scrollPosition < top + height) {
            if (currentSection !== section.id) {
              currentSection = section.id;
              setActiveSection(section.id);
            }
            break;
          }
        }
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Scroll progress tracker
  useEffect(() => {
    const handleScrollProgress = () => {
      const scrollTop = window.scrollY;
      const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (totalHeight > 0) {
        const progress = (scrollTop / totalHeight) * 100;
        const progressBar = document.getElementById('scroll-progress');
        if (progressBar) progressBar.style.width = `${progress}%`;
      }
    };
    window.addEventListener('scroll', handleScrollProgress, { passive: true });
    return () => window.removeEventListener('scroll', handleScrollProgress);
  }, []);

  // Accessible Modal Escape-to-close, body scroll lock, and focus restoration
  useEffect(() => {
    const isModalOpen = Boolean(activeProject || activeDocument);
    if (!isModalOpen) return undefined;

    lastFocusedElementRef.current = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = setTimeout(() => {
      if (activeProject && projectModalCloseRef.current) {
        projectModalCloseRef.current.focus();
      } else if (activeDocument && documentModalCloseRef.current) {
        documentModalCloseRef.current.focus();
      }
    }, 10);

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setActiveProject(null);
        setActiveDocument(null);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      clearTimeout(focusTimer);
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
      if (lastFocusedElementRef.current && typeof lastFocusedElementRef.current.focus === 'function') {
        lastFocusedElementRef.current.focus();
      }
    };
  }, [activeProject, activeDocument]);

  // Close mobile menu on Escape
  useEffect(() => {
    if (!mobileMenuOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileMenuOpen]);

  // Direct smooth scroll without artificial wipe delays
  const scrollToSection = (id) => {
    const element = document.getElementById(id);
    if (element) {
      const navOffset = 80;
      const elementPosition = element.getBoundingClientRect().top + window.scrollY;
      const offsetPosition = elementPosition - navOffset;
      const prefersReducedMotion =
        window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      window.scrollTo({
        top: offsetPosition,
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
      });
      setActiveSection(id);
    }
    setMobileMenuOpen(false);
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 3000);
    } catch {
      setCopiedEmail(false);
    }
  };

  const projects = [
    {
      id: 1,
      category: "CAREER INTELLIGENCE",
      status: "3rd Rank — Hackathon 2026",
      title: "CareerOS AI",
      description:
        "An adaptive career intelligence platform that helps students explore career options, identify skill gaps and follow personalised learning roadmaps.",
      achievement:
        "3rd Rank (2nd Runner-Up), AI-Powered Career Development Hackathon 2026, organised by UnsaidTalks Education.",
      buildContext:
        "Developed during an 8-hour challenge using AI-assisted development with Google Antigravity and ChatGPT.",
      problem:
        "Students often hold fragmented coursework and side projects without an objective way to measure readiness against target roles, pinpoint skill gaps, or prioritize weekly learning.",
      contribution:
        "Built the Next.js App Router application, deterministic career compatibility and gap classification workflows, Supabase PostgreSQL persistence, and server-side Google Gemini API integrations.",
      features: [
        "Career discovery",
        "Skill assessment and gap analysis",
        "Adaptive learning roadmaps",
        "Evidence-based Career Digital Twin",
        "AI-powered interview preparation",
        "Personalised career growth analytics",
      ],
      skills: [
        "Next.js",
        "React",
        "TypeScript",
        "Tailwind CSS",
        "Supabase",
        "PostgreSQL",
        "Google Gemini API",
      ],
      image: null,
      coverTag: "FEATURED // HACKATHON WINNER",
      coverSubtitle: "Adaptive Career Intelligence & Learning Roadmaps",
      github: "https://github.com/ammuelsa17-ui/careeros-ai",
      demo: "https://careeros-ai-gold.vercel.app/",
    },
    {
      id: 2,
      category: "INTERNSHIP PROJECT",
      status: "ElevanceSkills Internship Build",
      title: "StackSphere",
      description:
        "A community developer Q&A and social interaction platform built during my Full Stack Web Development internship at ElevanceSkills.",
      problem:
        "Designed to combine developer Q&A threads, peer voting, user profiles, and community feeds in a single authenticated Next.js web application.",
      contribution:
        "Implemented frontend views, NextAuth authentication flows (registration, phone OTP, password reset), MongoDB Mongoose models, Q&A voting/comment APIs, social feed/friend requests, rewards points, and subscription billing routes.",
      features: [
        "Developer Q&A threads with answers, comments, and upvote/downvote APIs",
        "NextAuth authentication with registration, OTP verification, and login history",
        "Community social feed, post reactions, friend requests, and notifications",
        "User profile dashboards, points transfers, and Razorpay/Stripe subscription routes",
      ],
      skills: [
        "Next.js",
        "React",
        "TypeScript",
        "Tailwind CSS",
        "MongoDB",
        "NextAuth.js",
        "Cloudinary",
      ],
      image: null,
      coverTag: "ELEVANCESKILLS INTERNSHIP",
      coverSubtitle: "Full-Stack Developer Q&A & Community Platform",
      github: "https://github.com/ammuelsa17-ui/StackSphere",
      demo: null,
    },
    {
      id: 3,
      category: "CIVIC & LEGAL TECH",
      status: "Deployed Web App",
      title: "InfoRight AI",
      description:
        "A civic and legal empowerment platform that translates plain-language citizen grievances into RTI drafts, rights guidance, and welfare eligibility checks.",
      problem:
        "Citizens often struggle to navigate municipal authorities, statutory dispute portals, and welfare schemes due to bureaucratic terminology and unclear jurisdiction rules.",
      contribution:
        "Built the Next.js full-stack application combining deterministic statutory rule engines with Gemini-assisted drafting and multilingual speech support.",
      features: [
        "RTI Section 6(1) drafting and authority routing",
        "Pan-India consumer, tenancy, and workplace rights navigator",
        "Rule-based welfare scheme eligibility reader",
        "Closed-loop civic rectification workflow",
      ],
      skills: [
        "Next.js",
        "React",
        "TypeScript",
        "Tailwind CSS",
        "Google Gemini API",
        "Sarvam AI",
      ],
      image: `${process.env.PUBLIC_URL}/inforight_ai.png`,
      github: "https://github.com/ammuelsa17-ui/inforight-ai",
      demo: "https://inforight-ai.vercel.app/",
    },
    {
      id: 4,
      category: "GOVTECH / FINTECH PROTOTYPE",
      status: "Ongoing SIH Project",
      title: "KOSH-PRAMAAN",
      description:
        "An automated Fixed Deposit Receipt (FDR) and security-deposit lifecycle management prototype built for Smart India Hackathon problem statement SIH26265.",
      problem:
        "Institutional tenders and departments often verify physical FDRs and security deposits manually across spreadsheets, making mismatch detection and clearance tracking error-prone.",
      contribution:
        "Built the React 19 + Vite executive dashboard and modular Express/PostgreSQL backend with parameterized SQL queries, clearance task gating, objection tracking, and a seeded fallback mode.",
      features: [
        "FDR inventory dashboard with search, status filters, and discrepancy badges",
        "Side-by-side mismatch comparison modal with simulated bank-record disclaimers",
        "Server-side decision gate and clearance task progression with audit trail",
        "PostgreSQL schema with row-level locking and resilient seeded fallback mode",
      ],
      skills: [
        "React",
        "Vite",
        "Node.js",
        "Express.js",
        "PostgreSQL",
        "SQL",
      ],
      image: null,
      coverTag: "ONGOING SIH PROJECT",
      coverSubtitle: "FDR & Security Deposit Lifecycle Management Prototype",
      github: "https://github.com/ammuelsa17-ui/kosh-pramaan",
      demo: "https://kosh-pramaan.vercel.app/",
    },
    {
      id: 5,
      category: "DATA ANALYTICS",
      status: "Datathon 2026 Prototype",
      title: "KSP Crime Analyst",
      description:
        "A datathon prototype built for the Karnataka State Police (KSP) Datathon 2026 to explore GIS incident mapping, crime trend visualization, and patrol planning on synthetic data.",
      problem:
        "Created as a competition prototype to explore how field incident logging, spatial visualization, and constraint-based patrol scheduling can be unified in one decision-support dashboard.",
      contribution:
        "Developed the React and MapLibre GL JS interface, FastAPI backend endpoints, and integration with a Random Forest demand model and Google OR-Tools solver trained on 12,000 synthetic records.",
      features: [
        "Interactive MapLibre GIS map (Dark, Light, and Satellite layers)",
        "FIR case registration and CSV export",
        "Spatio-temporal demand forecasting on synthetic data",
        "Google OR-Tools patrol unit allocation prototype",
      ],
      skills: [
        "React",
        "Vite",
        "MapLibre GL JS",
        "FastAPI",
        "Python",
        "Scikit-Learn",
        "Google OR-Tools",
      ],
      image: `${process.env.PUBLIC_URL}/ksp_crime_analytics.png`,
      github: "https://github.com/ammuelsa17-ui/ksp-crime-analytics",
      demo: null,
    },
    {
      id: 6,
      category: "WEB PLATFORM",
      status: "Campus Event Platform",
      title: "Asthra Event Website",
      description:
        "Event website for KIT's Asthra tech fest, supporting event information, student registrations, and automated Python certificate generation.",
      problem:
        "College tech-fest teams needed a centralized web portal for event discovery and schedules alongside a faster way to issue participation certificates.",
      contribution:
        "Built the responsive React and Tailwind CSS frontend and wrote a Python script to automate participation certificate generation.",
      features: [
        "Event listings and schedule overview",
        "Student registration workflow",
        "Custom event banners and mobile-friendly layout",
        "Automated Python certificate generation",
      ],
      skills: ["React", "JavaScript", "Tailwind CSS", "Python", "HTML5", "CSS3"],
      image: `${process.env.PUBLIC_URL}/asthra.png`,
      github: null,
      demo: "https://kitasthra.in/",
    },
    {
      id: 7,
      category: "FRONTEND DASHBOARD",
      status: "Hackathon Prototype",
      title: "EduNexa Platform",
      description:
        "A student-centric academic dashboard prototype featuring course progress views, attendance tracking, and syllabus milestone pathways.",
      problem:
        "Built to prototype a cleaner student portal that brings coursework, attendance, and academic schedules together in one interface.",
      contribution:
        "Designed and implemented the responsive React frontend, reusable dashboard cards, and state-driven progress views.",
      features: [
        "Course progress and grade overview",
        "Attendance tracker",
        "Syllabus milestone pathways",
        "Responsive dashboard layout",
      ],
      skills: ["React", "JavaScript", "Tailwind CSS", "CSS3", "Node.js"],
      image: `${process.env.PUBLIC_URL}/edunexa.png`,
      github: null,
      demo: null,
    },
    {
      id: 8,
      category: "3D GRAPHICS",
      status: "WebGL Experiment",
      title: "Nexus 3D Portal",
      description:
        "An interactive browser-based 3D experiment built with React Three Fiber and Three.js, featuring a particle field and animated wireframe geometry.",
      problem:
        "Personal frontend exploration focused on integrating Three.js WebGL scenes cleanly inside a React application.",
      contribution:
        "Implemented the 3D scene, particle system, lighting setup, and scroll-reactive geometry.",
      features: [
        "Interactive WebGL canvas",
        "Particle field and floating wireframe meshes",
        "Custom lighting and responsive camera framing",
      ],
      skills: ["Three.js", "React Three Fiber", "WebGL", "React", "Tailwind CSS"],
      image: null,
      coverTag: "WEBGL EXPERIMENT",
      coverSubtitle: "Interactive 3D Particle Field & Wireframe Geometry",
      github: null,
      demo: null,
    },
  ];

  const threadcraftVenture = {
    id: 9,
    category: "IN DEVELOPMENT // PERSONAL VENTURE",
    status: "In Development",
    title: "ThreadCraft 3D Studio",
    description:
      "Building a customisable-product store, starting with an interactive 2D and 3D design studio.",
    problem:
      "Personal part-time customisable-product store venture where the browser-based 2D and 3D design studio is being built first, ahead of the planned e-commerce storefront.",
    contribution:
      "Implemented the interactive 2D Fabric.js editor synchronized with a Three.js / React Three Fiber 3D product viewport, direct-on-3D raycast surface dragging, procedural PBR materials, IndexedDB project persistence, and PNG/SVG export tooling.",
    features: [
      "Implemented: Split 2D Fabric.js canvas and 3D Three.js product viewport",
      "Implemented: Direct-on-3D raycast layer selection and surface dragging",
      "Implemented: Multi-zone apparel/product templates and glTF/GLB custom asset studio",
      "Implemented: Procedural PBR fabric weaves and 300 DPI PNG / SVG export",
      "Planned: Storefront catalog, cart, checkout, and order workflows (not yet built)",
    ],
    skills: [
      "React",
      "TypeScript",
      "Three.js",
      "React Three Fiber",
      "Fabric.js",
      "Zustand",
      "Dexie (IndexedDB)",
      "Tailwind CSS",
    ],
    github: "https://github.com/ammuelsa17-ui/threadcraft-3d-studio",
    demo: null,
  };

  const internshipDocuments = [
    {
      id: 'certificate',
      title: 'Certificate of Internship',
      category: 'VERIFIED CREDENTIAL',
      issuer: 'ElevanceSkills',
      signee: 'Vetriselvan G. (Chief Executive Officer)',
      date: 'Aug 17, 2026',
      tenure: 'Jun 12, 2026 – Aug 12, 2026',
      docId: '6a80da6e6ede3c991b0604b2',
      image: `${process.env.PUBLIC_URL}/elevance_internship_certificate.png`,
      pdf: `${process.env.PUBLIC_URL}/elevance_internship_certificate.pdf`,
      description:
        'Officially certifies the successful completion of the Full Stack Web Development Internship (June 12, 2026 – August 12, 2026).',
    },
    {
      id: 'lor',
      title: 'Letter of Recommendation (LOR)',
      category: 'LEADERSHIP ENDORSEMENT',
      issuer: 'ElevanceSkills',
      signee: 'Jay Kumar (Chief Human Resources Officer)',
      date: 'Aug 17, 2026',
      tenure: 'Jun 12, 2026 – Aug 12, 2026',
      docId: 'LOR / ElevanceSkills',
      image: `${process.env.PUBLIC_URL}/elevance_lor_letter.png`,
      pdf: `${process.env.PUBLIC_URL}/elevance_lor_letter.pdf`,
      description:
        'Recommendation letter highlighting analytical thinking, problem-solving, quality delivery, perseverance, and team collaboration.',
      highlightQuote:
        'What truly stood out was Harshini Ilakkiya’s commitment to excellence and continuous improvement. His/Her curiosity, perseverance, and enthusiasm to take initiative made a lasting impact on our projects and team culture. I wholeheartedly recommend Harshini Ilakkiya.',
    },
    {
      id: 'experience',
      title: 'Work Experience Letter',
      category: 'SERVICE VERIFICATION',
      issuer: 'ElevanceSkills',
      signee: 'Jay Kumar (Chief Human Resources Officer)',
      date: 'Aug 17, 2026',
      tenure: 'Jun 12, 2026 – Aug 12, 2026',
      docId: 'EXP / ElevanceSkills',
      image: `${process.env.PUBLIC_URL}/elevance_experience_letter.png`,
      pdf: `${process.env.PUBLIC_URL}/elevance_experience_letter.pdf`,
      description:
        'Formal experience letter certifying tenure as a Full Stack Web Development Intern, noting diligence, professional delivery, and contribution to full-stack projects.',
      highlightQuote:
        'During his/her tenure with us, Harshini Ilakkiya performed his/her responsibilities with diligence and professionalism. He/She actively contributed to the Full Stack Web Development project and demonstrated strong problem-solving abilities and technical skills.',
    },
  ];

  const skillCategories = [
    {
      title: "Programming",
      skills: ["C", "C++", "Java", "Python", "JavaScript", "TypeScript"],
    },
    {
      title: "Frontend",
      skills: ["HTML5", "CSS3", "React", "Next.js", "Tailwind CSS"],
    },
    {
      title: "Backend & Databases",
      skills: ["Node.js", "Express.js", "SQL", "PostgreSQL", "Supabase", "MongoDB"],
    },
    {
      title: "Tools & Platforms",
      skills: ["Git", "GitHub", "VS Code", "Vercel", "Netlify"],
    },
  ];

  const navItems = [
    { id: 'home', label: 'Home' },
    { id: 'about', label: 'About' },
    { id: 'skills', label: 'Skills' },
    { id: 'projects', label: 'Projects' },
    { id: 'internship', label: 'Experience' },
    { id: 'achievements', label: 'Achievements' },
    { id: 'contact', label: 'Contact' },
  ];

  const stackSphereProject = projects.find((p) => p.title === 'StackSphere');

  return (
    <div className="relative min-h-screen bg-brand-creamPrimary text-brand-charcoalDark selection:bg-brand-redAccent selection:text-brand-creamWarm font-body overflow-x-hidden">
      {/* Skip to content link for keyboard users */}
      <a
        href="#home"
        onClick={(e) => {
          e.preventDefault();
          scrollToSection('home');
        }}
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:bg-brand-redAccent focus:text-brand-creamPrimary focus:px-4 focus:py-2 focus:rounded-lg focus:font-mono focus:text-xs focus:font-bold"
      >
        Skip to main content
      </a>

      {/* Scroll Progress Bar */}
      <div
        id="scroll-progress"
        aria-hidden="true"
        className="fixed top-0 left-0 h-1 bg-brand-redAccent z-50 transition-all duration-100 ease-out"
        style={{ width: '0%' }}
      />

      {/* Glassmorphic Sticky Header */}
      <header
        className={`fixed top-0 left-0 w-full z-40 transition-all duration-300 ${
          scrolled ? 'glass-nav py-3' : 'bg-transparent py-5'
        } px-6 md:px-12 flex justify-between items-center`}
      >
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            scrollToSection('home');
          }}
          className="font-heading font-extrabold text-xl tracking-widest text-brand-charcoalDark flex items-center gap-2 no-underline"
        >
          HARSHINI I.
        </a>

        {/* Desktop Navigation */}
        <nav aria-label="Primary Navigation" className="hidden md:flex items-center gap-7">
          <ul className="flex gap-7 list-none m-0 p-0">
            {navItems.map((item) => (
              <li key={item.id} className="relative">
                <button
                  type="button"
                  onClick={() => scrollToSection(item.id)}
                  className={`font-heading text-xs font-bold uppercase tracking-wider bg-transparent border-none cursor-pointer transition-colors duration-200 ${
                    activeSection === item.id
                      ? 'text-brand-redAccent'
                      : 'text-brand-charcoalMedium hover:text-brand-charcoalDark'
                  }`}
                >
                  {item.label}
                </button>
                {activeSection === item.id && (
                  <span
                    aria-hidden="true"
                    className="absolute -top-2.5 left-0 w-full h-[2px] bg-brand-redAccent rounded"
                  />
                )}
              </li>
            ))}
          </ul>
        </nav>

        {/* Header CTA Button */}
        <div className="hidden md:block">
          <button
            type="button"
            onClick={() => scrollToSection('contact')}
            className="font-mono text-xs font-bold uppercase tracking-wider bg-transparent border-2 border-brand-redAccent text-brand-redAccent hover:bg-brand-redAccent hover:text-brand-creamPrimary py-2 px-5 rounded-full transition-all duration-300 cursor-pointer"
          >
            Contact Me
          </button>
        </div>

        {/* Mobile Navigation Toggle */}
        <button
          type="button"
          aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileMenuOpen}
          className="md:hidden flex flex-col justify-center items-center w-9 h-9 bg-transparent border-none cursor-pointer z-50"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        >
          <span
            className={`block w-6 h-[2px] bg-brand-charcoalDark transition-transform duration-300 ${
              mobileMenuOpen ? 'rotate-45 translate-y-[5px]' : '-translate-y-1'
            }`}
          />
          <span
            className={`block w-6 h-[2px] bg-brand-charcoalDark transition-opacity duration-300 ${
              mobileMenuOpen ? 'opacity-0' : 'opacity-100 my-1'
            }`}
          />
          <span
            className={`block w-6 h-[2px] bg-brand-charcoalDark transition-transform duration-300 ${
              mobileMenuOpen ? '-rotate-45 -translate-y-[3px]' : 'translate-y-1'
            }`}
          />
        </button>

        {/* Mobile Dropdown Menu */}
        <div
          aria-hidden={!mobileMenuOpen}
          className={`fixed top-0 left-0 w-full h-screen bg-brand-creamPrimary/98 backdrop-blur-lg flex flex-col justify-center items-center gap-8 transition-transform duration-300 z-40 md:hidden ${
            mobileMenuOpen ? 'translate-x-0 pointer-events-auto' : 'translate-x-full pointer-events-none'
          }`}
        >
          <ul className="flex flex-col gap-5 list-none text-center p-0 m-0">
            {navItems.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  tabIndex={mobileMenuOpen ? 0 : -1}
                  onClick={() => scrollToSection(item.id)}
                  className={`font-heading text-2xl font-bold uppercase tracking-wider bg-transparent border-none cursor-pointer ${
                    activeSection === item.id ? 'text-brand-redAccent' : 'text-brand-charcoalDark'
                  }`}
                >
                  {item.label}
                </button>
              </li>
            ))}
          </ul>
          <a
            href={`${process.env.PUBLIC_URL}/resume.pdf`}
            download="Harshini_I_Resume.pdf"
            tabIndex={mobileMenuOpen ? 0 : -1}
            className="font-mono text-sm font-bold uppercase tracking-wider bg-brand-redAccent text-brand-creamPrimary hover:bg-brand-charcoalDark py-3 px-8 rounded-full transition-all duration-300 no-underline"
          >
            Download Resume
          </a>
        </div>
      </header>

      {/* Main Container */}
      <main className="relative z-10 w-full pointer-events-auto">
        {/* Section 1: Hero / Home */}
        <section
          id="home"
          ref={homeRef}
          className="relative text-brand-charcoalDark pt-28 md:pt-32 pb-16 md:pb-24 px-4 sm:px-6 md:px-12 flex flex-col justify-center items-center overflow-visible"
        >
          <div className="absolute inset-0 bg-brand-creamPrimary -z-20 pointer-events-none" />
          <div className="absolute inset-0 grid-pattern-dark grid-mask opacity-50 -z-20 pointer-events-none" />
          <div className="absolute top-1/4 left-1/4 w-[35rem] h-[35rem] bg-brand-redAccent/[0.02] blur-[120px] rounded-full -z-20 pointer-events-none" />
          <div className="absolute bottom-1/4 right-1/4 w-[30rem] h-[30rem] bg-brand-creamSecondary/40 blur-[100px] rounded-full -z-20 pointer-events-none" />

          <div className="w-full max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center relative z-20 overflow-visible">
            {/* Left Column Text Info */}
            <div className="lg:col-span-7 text-left pointer-events-auto w-full">
              <div className="inline-flex items-center gap-2 font-mono text-xs font-bold text-brand-redAccent uppercase tracking-widest mb-3">
                <span>✦</span> Harshini I.
              </div>

              <h1 className="font-heading font-black text-3xl sm:text-4xl md:text-5xl lg:text-[3.25rem] tracking-tight leading-[1.08] mb-5 text-brand-charcoalDark">
                Building useful web applications with thoughtful engineering.
              </h1>

              {/* Subtitle */}
              <div className="flex items-center gap-3 mb-5">
                <span className="hidden sm:block w-10 h-[1px] bg-brand-charcoalDark/40 flex-shrink-0" />
                <p className="font-heading font-bold text-xs sm:text-sm text-brand-redAccent tracking-wide">
                  Second-year CSE student • Full-stack developer • Aspiring software engineer
                </p>
              </div>

              <p className="text-base md:text-lg text-brand-charcoalMedium leading-relaxed max-w-xl mb-6">
                I’m a Computer Science and Engineering student at Karpagam Institute of Technology, Coimbatore. I build web applications with React, Next.js and AI integrations, while strengthening my programming and problem-solving foundations.
              </p>

              {/* Compact Achievement Highlight */}
              <div className="mb-7">
                <button
                  type="button"
                  onClick={() => scrollToSection('achievements')}
                  className="inline-flex items-center gap-2.5 text-left font-mono text-xs font-semibold text-brand-charcoalDark bg-brand-creamSecondary border border-brand-redAccent/25 hover:border-brand-redAccent hover:bg-brand-redAccent/5 px-4 py-2.5 rounded-xl transition-all duration-200 cursor-pointer"
                >
                  <span aria-hidden="true" className="text-brand-redAccent font-bold">🏆</span>
                  <span>3rd Rank — AI-Powered Career Development Hackathon 2026</span>
                  <span aria-hidden="true" className="text-brand-redAccent font-bold">→</span>
                </button>
              </div>

              {/* Primary Action Buttons */}
              <div className="flex flex-wrap gap-3.5">
                <button
                  type="button"
                  onClick={() => scrollToSection('projects')}
                  className="font-mono text-xs font-bold uppercase tracking-wider bg-brand-redAccent text-brand-creamPrimary hover:bg-brand-charcoalDark py-3.5 px-6 rounded-xl transition-all duration-300 cursor-pointer shadow-md flex items-center gap-2"
                >
                  View Projects <span aria-hidden="true">↗</span>
                </button>

                <a
                  href={`${process.env.PUBLIC_URL}/resume.pdf`}
                  download="Harshini_I_Resume.pdf"
                  className="font-mono text-xs font-bold uppercase tracking-wider bg-brand-charcoalDark text-brand-creamPrimary hover:bg-brand-redAccent py-3.5 px-6 rounded-xl transition-all duration-300 cursor-pointer no-underline flex items-center gap-2"
                >
                  <svg className="w-3.5 h-3.5 fill-none stroke-current" strokeWidth="2.5" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                  </svg>
                  Download Resume
                </a>

                <button
                  type="button"
                  onClick={() => scrollToSection('contact')}
                  className="font-mono text-xs font-bold uppercase tracking-wider bg-transparent border border-brand-charcoalDark/20 text-brand-charcoalDark hover:border-brand-redAccent hover:text-brand-redAccent py-3.5 px-6 rounded-xl transition-all duration-300 cursor-pointer flex items-center gap-2"
                >
                  Contact Me
                </button>
              </div>

              {/* Social Links */}
              <div className="mt-8 pt-6 border-t border-brand-charcoalDark/10">
                <div className="font-mono text-[10px] font-bold text-brand-charcoalMedium uppercase tracking-widest mb-3">
                  Profiles &amp; Direct Links
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <a
                    href={GITHUB_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Harshini I on GitHub"
                    className="w-10 h-10 rounded-xl border border-brand-charcoalDark/15 hover:border-brand-redAccent text-brand-charcoalDark hover:text-brand-redAccent flex items-center justify-center transition-all duration-300 bg-brand-creamSecondary/40 hover:bg-brand-redAccent/5"
                  >
                    <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.338.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
                    </svg>
                  </a>
                  <a
                    href={LINKEDIN_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Harshini I on LinkedIn"
                    className="w-10 h-10 rounded-xl border border-brand-charcoalDark/15 hover:border-brand-redAccent text-brand-charcoalDark hover:text-brand-redAccent flex items-center justify-center transition-all duration-300 bg-brand-creamSecondary/40 hover:bg-brand-redAccent/5"
                  >
                    <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.779-1.75-1.75s.784-1.75 1.75-1.75 1.75.779 1.75 1.75-.784 1.75-1.75 1.75zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
                    </svg>
                  </a>
                  <a
                    href={`mailto:${CONTACT_EMAIL}`}
                    aria-label="Email Harshini I."
                    className="w-10 h-10 rounded-xl border border-brand-charcoalDark/15 hover:border-brand-redAccent text-brand-charcoalDark hover:text-brand-redAccent flex items-center justify-center transition-all duration-300 bg-brand-creamSecondary/40 hover:bg-brand-redAccent/5"
                  >
                    <svg className="w-5 h-5 fill-none stroke-current" strokeWidth="2" viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                  </a>
                  <a
                    href={`${process.env.PUBLIC_URL}/resume.pdf`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-mono text-xs font-bold uppercase tracking-wider bg-transparent border border-brand-charcoalDark/15 hover:border-brand-redAccent text-brand-charcoalDark hover:text-brand-redAccent py-2.5 px-4 rounded-xl transition-all duration-300 cursor-pointer flex items-center gap-2 no-underline"
                  >
                    View Resume PDF
                  </a>
                </div>
              </div>
            </div>

            {/* Right Column Illustration & Welcome Card */}
            <div className="lg:col-span-5 relative w-full flex flex-col justify-center items-center z-20 pointer-events-auto mt-6 lg:mt-0 min-h-[280px] md:min-h-[460px] overflow-visible">
              {/* Red glow circle behind character */}
              <div
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  top: '50%',
                  left: '50%',
                  transform: 'translate(-50%, -50%)',
                  width: 'min(85vw, 420px)',
                  height: 'min(85vw, 420px)',
                  borderRadius: '50%',
                  background:
                    'radial-gradient(circle, rgba(220,50,50,0.28) 0%, rgba(230,57,70,0.14) 35%, rgba(255,120,120,0.05) 65%, transparent 80%)',
                  pointerEvents: 'none',
                  zIndex: 1,
                }}
              />

              {/* Hero character image */}
              <div
                className="hero-image-wrapper"
                style={{
                  overflow: 'visible',
                  position: 'relative',
                  zIndex: 2,
                  width: '100%',
                  display: 'flex',
                  justifyContent: 'center',
                }}
              >
                <div style={{ width: '100%', display: 'flex', justifyContent: 'center' }}>
                  <img
                    src={`${process.env.PUBLIC_URL}/hero_illustration.png`}
                    alt="Illustration of Harshini I."
                    className="hero-image"
                    style={{
                      width: '100%',
                      maxWidth: 'min(85vw, 460px)',
                      height: 'auto',
                      objectFit: 'contain',
                      mixBlendMode: 'multiply',
                      filter: 'drop-shadow(0px 20px 50px rgba(220, 50, 50, 0.28))',
                      background: 'transparent',
                      display: 'block',
                    }}
                  />
                </div>
              </div>

              {/* Floating Welcome Audio Card */}
              {welcomeCardVisible && (
                <div className="md:absolute md:bottom-2 md:right-0 relative mt-6 md:mt-0 z-30 w-full max-w-[340px] bg-white/95 backdrop-blur-md border border-brand-charcoalDark/10 rounded-3xl p-4 shadow-xl flex items-center gap-4 transition-all duration-300">
                  <button
                    type="button"
                    onClick={() => setWelcomeCardVisible(false)}
                    className="absolute top-2.5 right-2.5 w-6 h-6 rounded-full bg-brand-creamSecondary/70 hover:bg-brand-redAccent hover:text-brand-creamPrimary border border-brand-charcoalDark/10 flex items-center justify-center text-xs font-bold transition-all duration-200 cursor-pointer z-10"
                    aria-label="Dismiss welcome card"
                  >
                    ×
                  </button>

                  <div className="w-14 h-14 rounded-2xl overflow-hidden bg-brand-creamSecondary/50 border border-brand-charcoalDark/5 flex-shrink-0">
                    <img
                      src={`${process.env.PUBLIC_URL}/waving_avatar.png`}
                      alt="Harshini waving"
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div className="flex-1 flex flex-col">
                    <div className="font-heading font-black text-sm text-brand-charcoalDark leading-tight mb-0.5">
                      Hi, I’m <span className="text-brand-redAccent">Harshini I.</span>
                    </div>
                    <p className="text-[11px] text-brand-charcoalMedium mb-2 font-medium">
                      Welcome to my portfolio!
                    </p>

                    <div className="flex items-center gap-3">
                      <svg className="w-28 h-6 flex items-center" viewBox="0 0 100 30" aria-hidden="true">
                        <rect x="5" y="10" width="4" height="10" fill="#D72638" rx="2" className={audioPlaying ? "animate-wave-bar-1" : ""} />
                        <rect x="15" y="5" width="4" height="20" fill="#D72638" rx="2" className={audioPlaying ? "animate-wave-bar-2" : ""} />
                        <rect x="25" y="12" width="4" height="6" fill="#D72638" rx="2" className={audioPlaying ? "animate-wave-bar-3" : ""} />
                        <rect x="35" y="8" width="4" height="14" fill="#D72638" rx="2" className={audioPlaying ? "animate-wave-bar-4" : ""} />
                        <rect x="45" y="3" width="4" height="24" fill="#D72638" rx="2" className={audioPlaying ? "animate-wave-bar-5" : ""} />
                        <rect x="55" y="10" width="4" height="10" fill="#D72638" rx="2" className={audioPlaying ? "animate-wave-bar-1" : ""} />
                        <rect x="65" y="6" width="4" height="18" fill="#D72638" rx="2" className={audioPlaying ? "animate-wave-bar-2" : ""} />
                        <rect x="75" y="12" width="4" height="6" fill="#D72638" rx="2" className={audioPlaying ? "animate-wave-bar-3" : ""} />
                        <rect x="85" y="8" width="4" height="14" fill="#D72638" rx="2" className={audioPlaying ? "animate-wave-bar-4" : ""} />
                        <rect x="95" y="5" width="4" height="20" fill="#D72638" rx="2" className={audioPlaying ? "animate-wave-bar-5" : ""} />
                      </svg>

                      <button
                        type="button"
                        onClick={handleGreetingPlay}
                        className="w-8 h-8 rounded-full bg-brand-redAccent hover:bg-brand-charcoalDark text-brand-creamPrimary flex items-center justify-center transition-all duration-300 cursor-pointer shadow-md flex-shrink-0"
                        aria-label={audioPlaying ? "Stop voice greeting" : "Play voice greeting"}
                      >
                        <svg className="w-4 h-4 fill-current text-brand-creamPrimary" viewBox="0 0 24 24" aria-hidden="true">
                          <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z" />
                        </svg>
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Factual Quick Summary Bar */}
          <div className="w-full max-w-7xl mx-auto mt-16 md:mt-20 bg-brand-charcoalDark text-brand-creamPrimary rounded-3xl p-6 md:p-8 relative z-20 pointer-events-auto shadow-xl reveal-element grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="flex flex-col text-left">
              <span className="font-mono text-[10px] uppercase tracking-widest text-brand-redAccent font-bold mb-1">
                Education
              </span>
              <span className="font-heading font-bold text-base text-brand-creamPrimary">
                2nd-Year B.E. CSE
              </span>
              <span className="text-xs text-white/70">KIT, Coimbatore</span>
            </div>

            <div className="flex flex-col text-left lg:border-l lg:border-brand-creamPrimary/10 lg:pl-6">
              <span className="font-mono text-[10px] uppercase tracking-widest text-brand-redAccent font-bold mb-1">
                Internship
              </span>
              <span className="font-heading font-bold text-base text-brand-creamPrimary">
                ElevanceSkills
              </span>
              <span className="text-xs text-white/70">Full Stack Web Dev (2 Months)</span>
            </div>

            <div className="flex flex-col text-left lg:border-l lg:border-brand-creamPrimary/10 lg:pl-6">
              <span className="font-mono text-[10px] uppercase tracking-widest text-brand-redAccent font-bold mb-1">
                Recent Recognition
              </span>
              <span className="font-heading font-bold text-base text-brand-creamPrimary">
                3rd Rank — Hackathon 2026
              </span>
              <span className="text-xs text-white/70">CareerOS AI • UnsaidTalks</span>
            </div>

            <div className="flex flex-col text-left lg:border-l lg:border-brand-creamPrimary/10 lg:pl-6">
              <span className="font-mono text-[10px] uppercase tracking-widest text-brand-redAccent font-bold mb-1">
                Availability
              </span>
              <span className="font-heading font-bold text-base text-brand-creamPrimary">
                Remote Internships
              </span>
              <span className="text-xs text-white/70">SWE &amp; Full-Stack Roles</span>
            </div>
          </div>
        </section>

        {/* Section 2: About */}
        <section
          id="about"
          ref={aboutRef}
          className="relative text-brand-charcoalDark py-16 md:py-24 px-6 md:px-12 overflow-hidden border-t border-brand-charcoalDark/5"
        >
          <div className="absolute inset-0 bg-brand-creamPrimary -z-20 pointer-events-none" />
          <div className="absolute inset-0 grid-pattern-dark grid-mask opacity-30 -z-20 pointer-events-none" />

          <div className="w-full max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 relative z-30">
            {/* Left Column Introduction */}
            <div className="lg:col-span-6 text-left pointer-events-auto flex flex-col justify-start reveal-element">
              <div className="flex items-center gap-2 font-mono text-xs font-bold text-brand-redAccent uppercase tracking-widest mb-4">
                <span>✦</span> 01 // About
              </div>
              <h2 className="font-heading font-black text-3xl sm:text-4xl md:text-5xl tracking-tight leading-tight mb-6 text-brand-charcoalDark">
                Focused on practical software &amp; steady fundamentals
              </h2>
              <p className="text-brand-charcoalMedium text-base md:text-lg leading-relaxed mb-5">
                I’m Harshini I., a second-year Computer Science and Engineering student at Karpagam Institute of Technology (KIT), Coimbatore, with a strong interest in software engineering and full-stack web development.
              </p>
              <p className="text-brand-charcoalMedium text-base md:text-lg leading-relaxed mb-5">
                I enjoy building practical web applications using React, Next.js, TypeScript, and backend APIs—turning ideas into structured, working interfaces during hackathons, coursework, and my internship.
              </p>
              <p className="text-brand-charcoalMedium text-base md:text-lg leading-relaxed">
                Alongside project development, I’m currently learning Data Structures and Algorithms in C++ and strengthening my core computer science fundamentals. I’m open to remote internship and collaboration opportunities.
              </p>
            </div>

            {/* Right Column How I Work */}
            <div className="lg:col-span-6 pointer-events-auto relative flex flex-col justify-center items-center py-4">
              <div className="flex flex-col gap-6 w-full relative z-10">
                <div className="glass-card-dark p-6 md:p-7 border border-brand-charcoalDark/10 hover:border-brand-redAccent/30 transition-all duration-300 reveal-element">
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <h3 className="font-heading font-black text-lg md:text-xl text-brand-charcoalDark">
                      01. Scope &amp; Design
                    </h3>
                    <span className="text-[10px] font-mono font-bold text-brand-redAccent py-1 px-2.5 bg-brand-redAccent/10 rounded-full">
                      Planning
                    </span>
                  </div>
                  <p className="text-sm text-brand-charcoalMedium leading-relaxed">
                    Breaking user problems into clear screens, data models, and manageable milestones before writing code.
                  </p>
                </div>

                <div className="glass-card-dark p-6 md:p-7 border border-brand-charcoalDark/10 hover:border-brand-redAccent/30 transition-all duration-300 reveal-element reveal-delay-100">
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <h3 className="font-heading font-black text-lg md:text-xl text-brand-charcoalDark">
                      02. Full-Stack Implementation
                    </h3>
                    <span className="text-[10px] font-mono font-bold bg-brand-redAccent text-brand-creamPrimary py-1 px-2.5 rounded-full">
                      Building
                    </span>
                  </div>
                  <p className="text-sm text-brand-charcoalMedium leading-relaxed">
                    Building responsive React and Next.js interfaces connected to REST APIs, PostgreSQL/Supabase databases, and structured AI workflows.
                  </p>
                </div>

                <div className="glass-card-dark p-6 md:p-7 border border-brand-charcoalDark/10 hover:border-brand-redAccent/30 transition-all duration-300 reveal-element reveal-delay-200">
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <h3 className="font-heading font-black text-lg md:text-xl text-brand-charcoalDark">
                      03. Review &amp; Deployment
                    </h3>
                    <span className="text-[10px] font-mono font-bold text-brand-redAccent py-1 px-2.5 bg-brand-redAccent/10 rounded-full">
                      Shipping
                    </span>
                  </div>
                  <p className="text-sm text-brand-charcoalMedium leading-relaxed">
                    Testing edge cases, improving accessibility and mobile responsiveness, and deploying cleanly with Git and modern hosting platforms.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Section 3: Technical Skills & Learning in Public */}
        <section
          id="skills"
          ref={skillsRef}
          className="relative text-brand-charcoalDark py-16 md:py-24 px-6 md:px-12 border-t border-brand-charcoalDark/5"
        >
          <div className="absolute inset-0 bg-brand-creamPrimary -z-20 pointer-events-none" />

          <div className="w-full max-w-7xl mx-auto relative z-30">
            <div className="text-left mb-12 pointer-events-auto reveal-element">
              <div className="inline-flex items-center gap-2 font-mono text-xs font-bold text-brand-redAccent uppercase tracking-widest mb-4">
                <span>✦</span> 02 // Skills
              </div>
              <h2 className="font-heading font-black text-3xl sm:text-4xl md:text-5xl tracking-tight leading-none mb-4">
                Technical Skills
              </h2>
              <p className="text-brand-charcoalMedium max-w-xl text-base md:text-lg">
                Languages, frameworks, databases, and tools I use across coursework, hackathons, and full-stack projects.
              </p>
            </div>

            {/* Skills Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8 pointer-events-auto">
              {skillCategories.map((category, idx) => (
                <div
                  key={category.title}
                  className={`glass-card-dark border-l-4 border-l-brand-charcoalDark/20 hover:border-l-brand-redAccent p-6 transition-all duration-300 group/skill reveal-element ${
                    idx === 0 ? '' : idx === 1 ? 'reveal-delay-75' : idx === 2 ? 'reveal-delay-150' : 'reveal-delay-200'
                  }`}
                >
                  <h3 className="font-heading font-extrabold text-sm md:text-base text-brand-charcoalDark uppercase mb-5 tracking-tight flex items-center justify-between gap-2">
                    <span>{category.title}</span>
                    <span
                      aria-hidden="true"
                      className="text-xs font-mono font-bold text-brand-redAccent/50 group-hover/skill:text-brand-redAccent transition-colors duration-300 flex-shrink-0"
                    >
                      ✦
                    </span>
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {category.skills.map((skill) => (
                      <span
                        key={skill}
                        className="bg-brand-creamPrimary border border-brand-charcoalDark/10 text-brand-charcoalDark font-mono text-xs font-medium py-1.5 px-3 rounded-lg"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* Currently Learning & Learning in Public */}
            <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-6 reveal-element">
              <div className="lg:col-span-6 glass-card-dark border border-brand-charcoalDark/10 p-6 md:p-7 flex flex-col justify-between gap-4">
                <div>
                  <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-brand-redAccent block mb-1.5">
                    Currently Learning
                  </span>
                  <p className="text-sm md:text-base text-brand-charcoalDark font-semibold mb-2">
                    Data Structures &amp; Algorithms in C++ and core CS fundamentals
                  </p>
                  <p className="text-xs md:text-sm text-brand-charcoalMedium leading-relaxed">
                    Building consistency with algorithmic problem-solving alongside foundational computer science coursework.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {["DSA in C++", "Object-Oriented Programming", "DBMS", "Operating Systems"].map((topic) => (
                    <span
                      key={topic}
                      className="font-mono text-xs bg-brand-redAccent/10 text-brand-redAccent border border-brand-redAccent/20 py-1.5 px-3 rounded-lg font-semibold"
                    >
                      {topic}
                    </span>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-6 glass-card-dark border border-brand-charcoalDark/10 p-6 md:p-7 flex flex-col justify-between gap-4 bg-brand-creamSecondary/60">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                    <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-brand-redAccent">
                      Learning in Public
                    </span>
                    <span className="font-mono text-[10px] font-semibold bg-brand-creamPrimary border border-brand-charcoalDark/10 text-brand-charcoalMedium px-2.5 py-0.5 rounded-full">
                      Ongoing Practice Repo
                    </span>
                  </div>
                  <h3 className="font-heading font-black text-lg md:text-xl text-brand-charcoalDark mb-2">
                    DSA Journey
                  </h3>
                  <p className="text-xs md:text-sm text-brand-charcoalMedium leading-relaxed">
                    Documenting my progress as I learn data structures and algorithms in C++ and practise problem-solving.
                  </p>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-brand-charcoalDark/10">
                  <span className="font-mono text-[11px] text-brand-charcoalMedium">
                    Focus: C++ • Arrays, Trees, Graphs &amp; DP
                  </span>
                  <a
                    href="https://github.com/ammuelsa17-ui/DSA-Journey"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-mono text-xs font-bold uppercase tracking-wider text-brand-redAccent hover:underline no-underline"
                  >
                    View Repository ↗
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Section 4: Featured Projects & In Development */}
        <section
          id="projects"
          ref={projectsRef}
          className="relative text-brand-charcoalDark py-16 md:py-24 px-6 md:px-12 border-t border-brand-charcoalDark/5"
        >
          <div className="absolute inset-0 bg-brand-creamPrimary -z-20 pointer-events-none" />
          <div className="w-full max-w-7xl mx-auto relative z-30">
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 pointer-events-auto reveal-element">
              <div className="text-left">
                <div className="inline-flex items-center gap-2 font-mono text-xs font-bold text-brand-redAccent uppercase tracking-widest mb-4">
                  <span>✦</span> 03 // Projects
                </div>
                <h2 className="font-heading font-black text-3xl sm:text-4xl md:text-5xl tracking-tight leading-none">
                  Featured Projects
                </h2>
              </div>
              <p className="text-brand-charcoalMedium max-w-md text-sm md:text-base mt-4 md:mt-0 text-left md:text-right">
                Full-stack web applications, hackathon builds, internship work, and prototypes with verified links.
              </p>
            </div>

            {/* Grid of Projects (2-column balanced grid for readability) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pointer-events-auto">
              {projects.map((project, idx) => (
                <article
                  key={project.id}
                  className={`glass-card-dark flex flex-col overflow-hidden rounded-3xl group border border-brand-charcoalDark/10 hover:border-brand-redAccent/50 hover:shadow-xl transition-all duration-300 bg-brand-creamSecondary/70 reveal-element ${
                    idx % 2 === 1 ? 'reveal-delay-100' : ''
                  }`}
                >
                  {/* Visual or Typographic Cover */}
                  <div className="relative h-52 overflow-hidden w-full bg-brand-creamSecondary border-b border-brand-charcoalDark/10">
                    {project.image ? (
                      <img
                        src={project.image}
                        alt={`${project.title} preview`}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="w-full h-full bg-brand-charcoalDark text-brand-creamPrimary p-6 flex flex-col justify-between relative overflow-hidden">
                        <div className="absolute -right-8 -bottom-8 w-36 h-36 rounded-full bg-brand-redAccent/20 blur-xl pointer-events-none" />
                        <div className="font-mono text-[10px] font-bold uppercase tracking-widest text-brand-redAccent">
                          {project.coverTag || project.category}
                        </div>
                        <div>
                          <div className="font-heading font-black text-2xl tracking-tight text-brand-creamPrimary leading-tight">
                            {project.title}
                          </div>
                          <p className="text-xs text-white/75 mt-1 leading-snug">
                            {project.coverSubtitle}
                          </p>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {project.skills.slice(0, 4).map((s) => (
                            <span
                              key={s}
                              className="font-mono text-[10px] bg-white/10 text-white/90 px-2 py-0.5 rounded"
                            >
                              {s}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Card Body */}
                  <div className="p-6 md:p-7 flex-1 flex flex-col justify-between">
                    <div>
                      {/* Non-overlapping Badge Row */}
                      <div className="flex flex-wrap items-center gap-2 mb-3">
                        <span className="font-mono text-[10px] font-bold text-brand-redAccent bg-brand-creamPrimary py-1 px-2.5 rounded-full border border-brand-charcoalDark/10 tracking-wider uppercase">
                          {project.category}
                        </span>
                        {project.status && (
                          <span className="font-mono text-[10px] font-bold text-brand-creamPrimary bg-brand-redAccent py-1 px-2.5 rounded-full tracking-wide">
                            {project.status}
                          </span>
                        )}
                      </div>

                      <h3 className="font-heading font-black text-xl text-brand-charcoalDark mb-2.5 group-hover:text-brand-redAccent transition-colors duration-200">
                        {project.title}
                      </h3>

                      <p className="text-sm text-brand-charcoalMedium leading-relaxed mb-4">
                        {project.description}
                      </p>

                      {project.achievement && (
                        <p className="text-xs font-medium text-brand-charcoalDark bg-brand-redAccent/10 border border-brand-redAccent/20 rounded-xl p-3 mb-4">
                          {project.achievement}
                        </p>
                      )}

                      {/* Tech Stack Tags */}
                      <div className="flex flex-wrap gap-1.5 mb-6">
                        {project.skills.slice(0, 5).map((skill) => (
                          <span
                            key={skill}
                            className="bg-brand-creamPrimary border border-brand-charcoalDark/10 text-brand-charcoalMedium font-mono text-[10px] py-1 px-2.5 rounded"
                          >
                            {skill}
                          </span>
                        ))}
                        {project.skills.length > 5 && (
                          <span className="bg-brand-creamPrimary border border-brand-charcoalDark/10 text-brand-redAccent font-mono text-[10px] py-1 px-2.5 rounded">
                            +{project.skills.length - 5} more
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Footer Actions */}
                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-brand-charcoalDark/10 pt-4 mt-auto">
                      <button
                        type="button"
                        onClick={() => setActiveProject(project)}
                        className="text-xs font-mono font-bold uppercase tracking-wider text-brand-charcoalDark hover:text-brand-redAccent flex items-center gap-1 transition-colors duration-200 cursor-pointer bg-transparent border-none p-0"
                      >
                        View Details <span aria-hidden="true">↗</span>
                      </button>

                      <div className="flex items-center gap-2">
                        {project.github && (
                          <a
                            href={project.github}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-mono text-[10px] font-bold uppercase tracking-wider border border-brand-charcoalDark/20 hover:border-brand-redAccent text-brand-charcoalDark hover:text-brand-redAccent py-1.5 px-3 rounded-lg transition-all duration-200 no-underline"
                          >
                            GitHub
                          </a>
                        )}
                        {project.demo && (
                          <a
                            href={project.demo}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-mono text-[10px] font-bold uppercase tracking-wider bg-brand-redAccent text-brand-creamPrimary hover:bg-brand-charcoalDark py-1.5 px-3 rounded-lg transition-all duration-200 no-underline"
                          >
                            Live Demo
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            {/* In Development Subsection: ThreadCraft 3D Studio */}
            <div className="mt-14 pt-12 border-t border-brand-charcoalDark/10 reveal-element">
              <div className="flex flex-col md:flex-row md:items-end justify-between mb-6">
                <div>
                  <span className="font-mono text-xs font-bold text-brand-redAccent uppercase tracking-widest block mb-2">
                    In Development
                  </span>
                  <h3 className="font-heading font-black text-2xl md:text-3xl text-brand-charcoalDark">
                    Personal Store Venture
                  </h3>
                </div>
                <p className="text-sm text-brand-charcoalMedium max-w-md mt-2 md:mt-0">
                  Building a customisable-product store, starting with an interactive 2D and 3D design studio.
                </p>
              </div>

              <article className="glass-card-dark rounded-3xl p-6 md:p-8 border border-brand-charcoalDark/10 bg-brand-creamSecondary/70 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                <div className="lg:col-span-7">
                  <div className="flex flex-wrap items-center gap-2 mb-3">
                    <span className="font-mono text-[10px] font-bold text-brand-redAccent bg-brand-creamPrimary py-1 px-2.5 rounded-full border border-brand-charcoalDark/10 uppercase tracking-wider">
                      In Development
                    </span>
                    <span className="font-mono text-[10px] font-bold text-brand-charcoalDark bg-brand-creamPrimary py-1 px-2.5 rounded-full border border-brand-charcoalDark/10">
                      Design Studio Active • Storefront Planned
                    </span>
                  </div>

                  <h4 className="font-heading font-black text-2xl text-brand-charcoalDark mb-3">
                    {threadcraftVenture.title}
                  </h4>

                  <p className="text-sm md:text-base text-brand-charcoalMedium leading-relaxed mb-4">
                    {threadcraftVenture.description}
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
                    <div className="bg-brand-creamPrimary/90 border border-brand-charcoalDark/10 rounded-2xl p-4">
                      <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-brand-redAccent mb-2">
                        Implemented Design Studio
                      </div>
                      <ul className="list-disc pl-4 space-y-1 text-xs text-brand-charcoalMedium">
                        <li>Fabric.js 2D editor synced with Three.js 3D viewport</li>
                        <li>Direct-on-3D raycast layer selection &amp; dragging</li>
                        <li>glTF/GLB asset studio &amp; procedural PBR materials</li>
                        <li>300 DPI PNG, SVG, and IndexedDB project saving</li>
                      </ul>
                    </div>

                    <div className="bg-brand-creamPrimary/50 border border-dashed border-brand-charcoalDark/20 rounded-2xl p-4">
                      <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-brand-charcoalDark/70 mb-2">
                        Planned Storefront (Next Phase)
                      </div>
                      <ul className="list-disc pl-4 space-y-1 text-xs text-brand-charcoalMedium">
                        <li>Product catalog &amp; pricing pages</li>
                        <li>Shopping cart &amp; checkout flow</li>
                        <li>Order management &amp; payment integration</li>
                      </ul>
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-5 flex flex-col justify-between h-full bg-brand-creamPrimary/80 border border-brand-charcoalDark/10 rounded-2xl p-6">
                  <div>
                    <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-brand-charcoalDark mb-3">
                      Studio Stack
                    </div>
                    <div className="flex flex-wrap gap-1.5 mb-6">
                      {threadcraftVenture.skills.map((skill) => (
                        <span
                          key={skill}
                          className="bg-brand-creamSecondary border border-brand-charcoalDark/10 text-brand-charcoalMedium font-mono text-[10px] py-1 px-2.5 rounded"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-brand-charcoalDark/10">
                    <button
                      type="button"
                      onClick={() => setActiveProject(threadcraftVenture)}
                      className="font-mono text-xs font-bold uppercase tracking-wider text-brand-charcoalDark hover:text-brand-redAccent bg-transparent border-none p-0 cursor-pointer"
                    >
                      View Details ↗
                    </button>
                    <a
                      href={threadcraftVenture.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ml-auto font-mono text-xs font-bold uppercase tracking-wider bg-brand-charcoalDark text-brand-creamPrimary hover:bg-brand-redAccent py-2 px-4 rounded-xl transition-all duration-200 no-underline"
                    >
                      GitHub ↗
                    </a>
                  </div>
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* Section 5: Internship Experience */}
        <section
          id="internship"
          ref={internshipRef}
          className="relative text-brand-charcoalDark py-16 md:py-24 px-6 md:px-12 border-t border-brand-charcoalDark/5"
        >
          <div className="absolute inset-0 bg-brand-creamPrimary -z-20 pointer-events-none" />
          <div className="w-full max-w-7xl mx-auto relative z-30">
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 pointer-events-auto reveal-element">
              <div className="text-left">
                <div className="inline-flex items-center gap-2 font-mono text-xs font-bold text-brand-redAccent uppercase tracking-widest mb-4">
                  <span>✦</span> 04 // Experience
                </div>
                <h2 className="font-heading font-black text-3xl sm:text-4xl md:text-5xl tracking-tight leading-none">
                  Internship Experience
                </h2>
              </div>
              <p className="text-brand-charcoalMedium max-w-md text-sm md:text-base mt-4 md:mt-0 text-left md:text-right">
                Hands-on full-stack web development internship at ElevanceSkills with verified certificate, recommendation letter, and experience letter.
              </p>
            </div>

            {/* Internship Overview Card */}
            <div className="glass-card-dark rounded-3xl p-6 md:p-10 mb-10 border border-brand-charcoalDark/10 bg-brand-creamSecondary/70 reveal-element">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 border-b border-brand-charcoalDark/10">
                <div>
                  <div className="flex flex-wrap items-center gap-2.5 mb-2">
                    <span className="font-mono text-[10px] font-bold text-brand-redAccent bg-brand-redAccent/10 px-3 py-1 rounded-full border border-brand-redAccent/20 uppercase tracking-widest">
                      Full Stack Web Development
                    </span>
                    <span className="font-mono text-[10px] font-bold text-emerald-900 bg-emerald-100 px-3 py-1 rounded-full border border-emerald-300 uppercase tracking-widest">
                      Completed
                    </span>
                  </div>
                  <h3 className="font-heading font-black text-2xl md:text-3xl text-brand-charcoalDark">
                    ElevanceSkills
                  </h3>
                  <p className="font-mono text-xs text-brand-charcoalMedium mt-1">
                    Full Stack Web Development Intern • June 12, 2026 – August 12, 2026 (2 Months)
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <div className="bg-brand-creamPrimary border border-brand-charcoalDark/10 rounded-2xl py-2.5 px-4 text-center">
                    <span className="block font-heading font-black text-lg text-brand-redAccent">2 Months</span>
                    <span className="font-mono text-[10px] uppercase tracking-wider text-brand-charcoalMedium">Duration</span>
                  </div>
                  <div className="bg-brand-creamPrimary border border-brand-charcoalDark/10 rounded-2xl py-2.5 px-4 text-center">
                    <span className="block font-heading font-black text-lg text-brand-redAccent">3 Letters</span>
                    <span className="font-mono text-[10px] uppercase tracking-wider text-brand-charcoalMedium">Verified Docs</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-6">
                <div className="lg:col-span-7 text-left">
                  <h4 className="font-mono text-xs font-bold uppercase tracking-wider text-brand-charcoalDark mb-3">
                    Work &amp; Internship Project (StackSphere)
                  </h4>
                  <p className="text-sm md:text-base text-brand-charcoalMedium leading-relaxed mb-4">
                    Built <strong className="text-brand-charcoalDark">StackSphere</strong>, a full-stack community developer Q&amp;A platform implemented with Next.js, TypeScript, Tailwind CSS, NextAuth.js, and MongoDB—covering authentication, Q&amp;A threads, voting/comments, social posts, notifications, and subscription routes.
                  </p>
                  <p className="text-sm md:text-base text-brand-charcoalMedium leading-relaxed mb-5">
                    Collaborated on feature delivery under structured timelines and received a formal experience letter and Letter of Recommendation upon completion.
                  </p>

                  {/* Link directly to StackSphere in Projects & GitHub */}
                  <div className="flex flex-wrap items-center gap-3 mb-6">
                    {stackSphereProject && (
                      <button
                        type="button"
                        onClick={() => setActiveProject(stackSphereProject)}
                        className="font-mono text-xs font-bold uppercase tracking-wider bg-brand-redAccent text-brand-creamPrimary hover:bg-brand-charcoalDark py-2.5 px-4 rounded-xl transition-all duration-200 cursor-pointer"
                      >
                        Inspect StackSphere Details ↗
                      </button>
                    )}
                    <a
                      href="https://github.com/ammuelsa17-ui/StackSphere"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-mono text-xs font-bold uppercase tracking-wider bg-brand-creamPrimary border border-brand-charcoalDark/20 hover:border-brand-redAccent text-brand-charcoalDark hover:text-brand-redAccent py-2.5 px-4 rounded-xl transition-all duration-200 no-underline"
                    >
                      StackSphere Repository ↗
                    </a>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {["Next.js", "React", "TypeScript", "MongoDB", "NextAuth.js", "Tailwind CSS"].map((tag) => (
                      <span
                        key={tag}
                        className="font-mono text-[10px] font-semibold bg-brand-creamPrimary border border-brand-charcoalDark/10 text-brand-charcoalMedium py-1.5 px-3 rounded-lg"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="lg:col-span-5 bg-brand-creamPrimary/90 border border-brand-charcoalDark/10 rounded-2xl p-6 flex flex-col justify-between">
                  <div>
                    <div className="font-mono text-[10px] font-bold text-brand-redAccent uppercase tracking-widest mb-3">
                      ✦ Recommendation Excerpt
                    </div>
                    <blockquote className="text-xs md:text-sm text-brand-charcoalDark italic leading-relaxed">
                      "What truly stood out was Harshini Ilakkiya’s commitment to excellence and continuous improvement. His/Her curiosity, perseverance, and enthusiasm to take initiative made a lasting impact on our projects and team culture. I wholeheartedly recommend Harshini Ilakkiya."
                    </blockquote>
                  </div>
                  <div className="mt-4 pt-3 border-t border-brand-charcoalDark/10 text-right">
                    <span className="block font-heading font-black text-xs text-brand-charcoalDark">— Jay Kumar</span>
                    <span className="font-mono text-[10px] text-brand-charcoalMedium">Chief Human Resources Officer, ElevanceSkills</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Documents Showcase */}
            <div className="text-left mb-6 pointer-events-auto reveal-element">
              <h3 className="font-heading font-extrabold text-xl md:text-2xl text-brand-charcoalDark">
                Internship Documents
              </h3>
              <p className="font-mono text-xs text-brand-charcoalMedium mt-1">
                Inspect each credential or download the official PDF.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pointer-events-auto">
              {internshipDocuments.map((doc, idx) => (
                <article
                  key={doc.id}
                  className={`glass-card-dark flex flex-col overflow-hidden rounded-3xl group border border-brand-charcoalDark/10 hover:border-brand-redAccent/50 hover:shadow-xl transition-all duration-300 bg-brand-creamSecondary/70 reveal-element ${
                    idx === 0 ? '' : idx === 1 ? 'reveal-delay-100' : 'reveal-delay-200'
                  }`}
                >
                  <div className="relative h-52 overflow-hidden w-full bg-white border-b border-brand-charcoalDark/10 flex items-center justify-center p-3">
                    <img
                      src={doc.image}
                      alt={doc.title}
                      className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>

                  <div className="p-6 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono text-brand-charcoalMedium mb-2">
                        <span className="font-bold text-brand-redAccent uppercase tracking-wider">{doc.category}</span>
                        <span>{doc.date}</span>
                      </div>
                      <h4 className="font-heading font-black text-lg text-brand-charcoalDark mb-2 group-hover:text-brand-redAccent transition-colors duration-200">
                        {doc.title}
                      </h4>
                      <p className="text-xs text-brand-charcoalMedium leading-relaxed mb-4">
                        {doc.description}
                      </p>
                    </div>

                    <div className="flex items-center justify-between border-t border-brand-charcoalDark/10 pt-4 mt-auto">
                      <button
                        type="button"
                        onClick={() => setActiveDocument(doc)}
                        className="text-xs font-mono font-bold uppercase tracking-wider text-brand-charcoalDark hover:text-brand-redAccent flex items-center gap-1 transition-colors duration-200 cursor-pointer bg-transparent border-none p-0"
                      >
                        Inspect <span aria-hidden="true">↗</span>
                      </button>

                      <a
                        href={doc.pdf}
                        download
                        className="font-mono text-[10px] font-bold uppercase tracking-wider bg-brand-creamPrimary border border-brand-charcoalDark/15 hover:border-brand-redAccent hover:text-brand-redAccent text-brand-charcoalDark py-1.5 px-3 rounded-lg transition-all duration-200 flex items-center gap-1.5 no-underline"
                      >
                        <svg className="w-3 h-3 fill-none stroke-current" strokeWidth="2.5" viewBox="0 0 24 24" aria-hidden="true">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                        </svg>
                        PDF
                      </a>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Section 6: Achievements & Certifications */}
        <section
          id="achievements"
          ref={achievementsRef}
          className="relative text-brand-charcoalDark py-16 md:py-24 px-6 md:px-12 border-t border-brand-charcoalDark/5"
        >
          <div className="absolute inset-0 bg-brand-creamPrimary -z-20 pointer-events-none" />
          <div className="w-full max-w-7xl mx-auto relative z-30">
            <div className="text-left mb-12 pointer-events-auto reveal-element">
              <div className="inline-flex items-center gap-2 font-mono text-xs font-bold text-brand-redAccent uppercase tracking-widest mb-4">
                <span>✦</span> 05 // Achievements
              </div>
              <h2 className="font-heading font-black text-3xl sm:text-4xl md:text-5xl tracking-tight leading-none mb-4">
                Achievements &amp; Certifications
              </h2>
              <p className="text-brand-charcoalMedium max-w-xl text-base md:text-lg">
                Hackathon placements, mentorship credentials, and technical event recognitions.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 pointer-events-auto">
              {/* Achievement 1: CareerOS AI 3rd Rank */}
              <article className="glass-card-dark border-l-4 border-l-brand-redAccent p-7 hover:shadow-xl transition-all duration-300 relative overflow-hidden reveal-element">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-brand-redAccent/10 border border-brand-redAccent/20 flex items-center justify-center flex-shrink-0 text-xl" aria-hidden="true">
                    🥉
                  </div>
                  <div>
                    <span className="inline-block font-mono text-[10px] font-bold text-brand-redAccent bg-brand-redAccent/10 px-2.5 py-1 rounded-full border border-brand-redAccent/20 uppercase tracking-wider mb-3">
                      UnsaidTalks Hackathon 2026
                    </span>
                    <h3 className="font-heading font-black text-lg text-brand-charcoalDark leading-snug mb-2">
                      3rd Rank (2nd Runner-Up) — CareerOS AI
                    </h3>
                    <p className="text-sm text-brand-charcoalMedium leading-relaxed mb-4">
                      Placed 3rd in the AI-Powered Career Development Hackathon 2026 organised by UnsaidTalks Education, building CareerOS AI during an 8-hour challenge.
                    </p>
                    <div className="font-mono text-[11px] text-brand-charcoalMedium">
                      Organiser: UnsaidTalks Education • 2026
                    </div>
                  </div>
                </div>
              </article>

              {/* Achievement 2: Certificate of Excellence */}
              <article className="glass-card-dark border-l-4 border-l-brand-redAccent p-7 hover:shadow-xl transition-all duration-300 relative overflow-hidden reveal-element reveal-delay-75">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-brand-redAccent/10 border border-brand-redAccent/20 flex items-center justify-center flex-shrink-0 text-xl" aria-hidden="true">
                    📜
                  </div>
                  <div>
                    <span className="inline-block font-mono text-[10px] font-bold text-brand-redAccent bg-brand-redAccent/10 px-2.5 py-1 rounded-full border border-brand-redAccent/20 uppercase tracking-wider mb-3">
                      Mentorship Credential
                    </span>
                    <h3 className="font-heading font-black text-lg text-brand-charcoalDark leading-snug mb-2">
                      Certificate of Excellence
                    </h3>
                    <p className="text-sm text-brand-charcoalMedium leading-relaxed mb-4">
                      Issued by UnsaidTalks Mentorship Program — Starter.
                    </p>
                    <div className="space-y-1 font-mono text-[11px] text-brand-charcoalMedium">
                      <div>Issued: 5 December 2026</div>
                      <div>
                        Credential ID:{' '}
                        <span className="text-brand-charcoalDark font-bold">C30A739C6AB6</span>
                      </div>
                    </div>
                  </div>
                </div>
              </article>

              {/* Achievement 3: Mastermind 2K26 */}
              <article className="glass-card-dark border-l-4 border-l-brand-redAccent p-7 hover:shadow-xl transition-all duration-300 relative overflow-hidden reveal-element reveal-delay-150">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-brand-redAccent/10 border border-brand-redAccent/20 flex items-center justify-center flex-shrink-0 text-xl" aria-hidden="true">
                    🏆
                  </div>
                  <div>
                    <span className="inline-block font-mono text-[10px] font-bold text-brand-redAccent bg-brand-redAccent/10 px-2.5 py-1 rounded-full border border-brand-redAccent/20 uppercase tracking-wider mb-3">
                      Mastermind 2K26 • 1st Prize
                    </span>
                    <h3 className="font-heading font-black text-lg text-brand-charcoalDark leading-snug mb-2">
                      1st Prize Winner
                    </h3>
                    <p className="text-sm text-brand-charcoalMedium leading-relaxed mb-4">
                      Built a campus portal prototype for students and faculty and placed 1st among first-year teams at Mastermind 2K26, Karpagam Institute of Technology.
                    </p>
                    <div className="font-mono text-[11px] text-brand-charcoalMedium">
                      Karpagam Institute of Technology • 2026
                    </div>
                  </div>
                </div>
              </article>

              {/* Achievement 4: Hackversa */}
              <article className="glass-card-dark border-l-4 border-l-brand-redAccent p-7 hover:shadow-xl transition-all duration-300 relative overflow-hidden reveal-element">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-brand-redAccent/10 border border-brand-redAccent/20 flex items-center justify-center flex-shrink-0 text-xl" aria-hidden="true">
                    🥈
                  </div>
                  <div>
                    <span className="inline-block font-mono text-[10px] font-bold text-brand-redAccent bg-brand-redAccent/10 px-2.5 py-1 rounded-full border border-brand-redAccent/20 uppercase tracking-wider mb-3">
                      Hackversa • 2nd Prize
                    </span>
                    <h3 className="font-heading font-black text-lg text-brand-charcoalDark leading-snug mb-2">
                      2nd Prize Winner
                    </h3>
                    <p className="text-sm text-brand-charcoalMedium leading-relaxed mb-4">
                      Placed 2nd at Hackversa, an open competition across all academic years at Karpagam Institute of Technology.
                    </p>
                    <div className="font-mono text-[11px] text-brand-charcoalMedium">
                      Karpagam Institute of Technology • 2026
                    </div>
                  </div>
                </div>
              </article>

              {/* Achievement 5: OOSC 4.0 Hackathon */}
              <article className="glass-card-dark border-l-4 border-l-brand-redAccent p-7 hover:shadow-xl transition-all duration-300 relative overflow-hidden reveal-element reveal-delay-75">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-brand-redAccent/10 border border-brand-redAccent/20 flex items-center justify-center flex-shrink-0 text-xl" aria-hidden="true">
                    🎖️
                  </div>
                  <div>
                    <span className="inline-block font-mono text-[10px] font-bold text-brand-redAccent bg-brand-redAccent/10 px-2.5 py-1 rounded-full border border-brand-redAccent/20 uppercase tracking-wider mb-3">
                      OOSC 4.0 • IIIT Allahabad
                    </span>
                    <h3 className="font-heading font-black text-lg text-brand-charcoalDark leading-snug mb-2">
                      OOSC 4.0 Hackathon Participant
                    </h3>
                    <p className="text-sm text-brand-charcoalMedium leading-relaxed mb-4">
                      Participated in the OOSC 4.0 Hackathon of Opportunity Open Source Conference organised by IIIT Allahabad via Unstop.
                    </p>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <span className="font-mono text-[11px] text-brand-charcoalMedium">IIIT Allahabad • 2026</span>
                      <button
                        type="button"
                        onClick={() =>
                          setActiveDocument({
                            id: 'oosc',
                            title: 'OOSC 4.0 Hackathon — Certificate of Participation',
                            category: 'NATIONAL HACKATHON',
                            issuer: 'IIIT Allahabad & Unstop',
                            signee: 'OOSC 4.0 Organizing Team',
                            date: '2026',
                            tenure: 'OOSC 4.0 Hackathon',
                            docId: 'Unstop Verified',
                            image: `${process.env.PUBLIC_URL}/oosc_certificate.jpg`,
                            pdf: `${process.env.PUBLIC_URL}/oosc_certificate.jpg`,
                            description:
                              'Officially certifies that Harshini Ilakkiya from Karpagam Institute of Technology (KIT), Coimbatore participated in the OOSC 4.0 Hackathon of Opportunity Open Source Conference (OOSC) 4.0 organized by Indian Institute of Information Technology (IIIT), Allahabad.',
                          })
                        }
                        className="font-mono text-[11px] font-bold text-brand-redAccent hover:underline cursor-pointer bg-transparent border-none p-0"
                      >
                        Inspect Certificate ↗
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* Section 7: Contact */}
        <section
          id="contact"
          ref={contactRef}
          className="relative text-brand-charcoalDark pt-16 md:pt-24 pb-12 px-6 md:px-12 overflow-hidden flex flex-col justify-between border-t border-brand-charcoalDark/5"
        >
          <div className="absolute inset-0 bg-brand-creamPrimary -z-20 pointer-events-none" />

          <div className="w-full max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center relative z-10 pointer-events-auto">
            {/* Left side details */}
            <div className="lg:col-span-6 text-left reveal-element">
              <div className="inline-flex items-center gap-2 font-mono text-xs font-bold text-brand-redAccent uppercase tracking-widest mb-4">
                <span>✦</span> 06 // Contact
              </div>
              <h2 className="font-heading font-black text-3xl sm:text-4xl md:text-5xl tracking-tight leading-none mb-5">
                Let’s connect for <br />
                <span className="text-brand-redAccent">internships &amp; projects.</span>
              </h2>
              <p className="text-brand-charcoalMedium mb-8 max-w-md leading-relaxed">
                I’m open to remote software engineering and full-stack development internships, as well as collaborative student projects.
              </p>

              <div className="flex flex-col gap-5">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-brand-creamSecondary border border-brand-charcoalDark/10 text-brand-redAccent flex items-center justify-center font-bold" aria-hidden="true">
                    ✉
                  </div>
                  <div>
                    <div className="font-mono text-[10px] text-brand-charcoalMedium uppercase">Email</div>
                    <a
                      href={`mailto:${CONTACT_EMAIL}`}
                      className="font-bold text-sm text-brand-charcoalDark hover:text-brand-redAccent transition-colors no-underline"
                    >
                      {CONTACT_EMAIL}
                    </a>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-brand-creamSecondary border border-brand-charcoalDark/10 text-brand-redAccent flex items-center justify-center font-bold" aria-hidden="true">
                    📍
                  </div>
                  <div>
                    <div className="font-mono text-[10px] text-brand-charcoalMedium uppercase">Location</div>
                    <div className="font-bold text-sm">Coimbatore, Tamil Nadu, India</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right side Direct Email Action Card */}
            <div className="lg:col-span-6 glass-card-dark p-8 md:p-10 shadow-xl relative rounded-3xl border border-brand-charcoalDark/10 bg-brand-creamSecondary/70 reveal-element reveal-delay-100">
              <h3 className="font-heading font-black text-2xl text-brand-charcoalDark mb-3">
                Send an Email
              </h3>
              <p className="text-sm text-brand-charcoalMedium leading-relaxed mb-6">
                Reach out directly at{' '}
                <span className="font-mono font-semibold text-brand-charcoalDark">{CONTACT_EMAIL}</span>. Clicking the button below opens your default email app with a pre-filled subject line.
              </p>

              <div className="flex flex-col sm:flex-row gap-3 mb-6">
                <a
                  href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent('Internship / Collaboration Inquiry')}`}
                  className="flex-1 bg-brand-redAccent text-brand-creamPrimary font-mono text-xs font-bold uppercase tracking-wider py-4 px-6 rounded-xl hover:bg-brand-charcoalDark transition-all duration-300 text-center no-underline shadow-md"
                >
                  Open Email App ✉
                </a>

                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="flex-1 bg-brand-creamPrimary border border-brand-charcoalDark/20 hover:border-brand-redAccent text-brand-charcoalDark hover:text-brand-redAccent font-mono text-xs font-bold uppercase tracking-wider py-4 px-6 rounded-xl transition-all duration-300 cursor-pointer"
                >
                  {copiedEmail ? 'Email Copied ✓' : 'Copy Email Address'}
                </button>
              </div>

              <div className="pt-5 border-t border-brand-charcoalDark/10 flex flex-wrap items-center justify-between gap-4">
                <span className="font-mono text-xs text-brand-charcoalMedium">
                  Profiles:
                </span>
                <div className="flex items-center gap-4">
                  <a
                    href={GITHUB_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-mono text-xs font-bold text-brand-charcoalDark hover:text-brand-redAccent transition-colors no-underline"
                  >
                    GitHub ↗
                  </a>
                  <a
                    href={LINKEDIN_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-mono text-xs font-bold text-brand-charcoalDark hover:text-brand-redAccent transition-colors no-underline"
                  >
                    LinkedIn ↗
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Footer Area */}
          <footer className="w-full mt-20 border-t border-brand-charcoalDark/10 pt-12 pointer-events-auto">
            <div className="w-full max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8 text-left mb-12">
              <div>
                <h4 className="font-mono text-xs font-bold text-brand-charcoalDark uppercase tracking-wider mb-3">
                  Focus Areas
                </h4>
                <p className="text-xs text-brand-charcoalMedium leading-relaxed">
                  Full-Stack Web Development (React, Next.js) <br />
                  AI API Integrations &amp; Structured Workflows <br />
                  DSA in C++ &amp; CS Fundamentals
                </p>
              </div>
              <div>
                <h4 className="font-mono text-xs font-bold text-brand-charcoalDark uppercase tracking-wider mb-3">
                  Availability
                </h4>
                <p className="text-xs text-brand-charcoalMedium leading-relaxed">
                  Open to remote software engineering internships <br />
                  Email: {CONTACT_EMAIL}
                </p>
              </div>
              <div>
                <h4 className="font-mono text-xs font-bold text-brand-charcoalDark uppercase tracking-wider mb-3">
                  Links
                </h4>
                <div className="flex flex-wrap gap-4">
                  <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer" className="text-xs text-brand-charcoalMedium hover:text-brand-redAccent transition-colors">
                    GitHub
                  </a>
                  <a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer" className="text-xs text-brand-charcoalMedium hover:text-brand-redAccent transition-colors">
                    LinkedIn
                  </a>
                  <a
                    href={`${process.env.PUBLIC_URL}/resume.pdf`}
                    download="Harshini_I_Resume.pdf"
                    className="text-xs text-brand-charcoalMedium hover:text-brand-redAccent transition-colors"
                  >
                    Resume PDF
                  </a>
                </div>
              </div>
            </div>

            <div className="w-full max-w-7xl mx-auto text-center text-xs font-mono text-brand-charcoalMedium/70 pt-6 border-t border-brand-charcoalDark/5">
              © 2026 Harshini I. Built with React &amp; Tailwind CSS.
            </div>
          </footer>
        </section>
      </main>

      {/* Project Details Modal Overlay */}
      {activeProject && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brand-charcoalDark/60 backdrop-blur-sm animate-modal-fade-in"
          onClick={() => setActiveProject(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-modal-title"
            className="relative w-full max-w-4xl bg-[#fdf6f0] border border-brand-charcoalDark/15 rounded-3xl shadow-2xl overflow-y-auto max-h-[90vh] animate-modal-scale-up"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              ref={projectModalCloseRef}
              type="button"
              aria-label="Close project details"
              className="absolute top-4 right-4 z-10 w-9 h-9 bg-brand-creamSecondary hover:bg-brand-redAccent hover:text-brand-creamPrimary border border-brand-charcoalDark/15 text-brand-charcoalDark flex items-center justify-center font-bold rounded-full transition-all duration-200 cursor-pointer"
              onClick={() => setActiveProject(null)}
            >
              ×
            </button>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pt-14 pb-8 px-6 md:p-10">
              {/* Left Column: Media / Typographic Cover */}
              <div className="md:col-span-5 flex flex-col justify-start">
                {activeProject.image ? (
                  <img
                    src={activeProject.image}
                    alt={`${activeProject.title} preview`}
                    className="w-full h-56 md:h-64 object-cover rounded-2xl border border-brand-charcoalDark/10"
                  />
                ) : (
                  <div className="w-full h-56 md:h-64 bg-brand-charcoalDark text-brand-creamPrimary p-6 flex flex-col justify-between rounded-2xl border border-brand-charcoalDark/10">
                    <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-brand-redAccent">
                      {activeProject.coverTag || activeProject.category}
                    </span>
                    <div>
                      <div className="font-heading font-black text-2xl leading-tight">
                        {activeProject.title}
                      </div>
                      <p className="text-xs text-white/75 mt-1">
                        {activeProject.coverSubtitle || activeProject.description}
                      </p>
                    </div>
                  </div>
                )}

                <div className="mt-4 flex flex-wrap gap-2">
                  <span className="font-mono text-[10px] font-bold text-brand-redAccent bg-brand-creamSecondary py-1 px-3 rounded-full border border-brand-charcoalDark/10 tracking-wider uppercase">
                    {activeProject.category}
                  </span>
                  {activeProject.status && (
                    <span className="font-mono text-[10px] font-bold text-brand-creamPrimary bg-brand-redAccent py-1 px-3 rounded-full">
                      {activeProject.status}
                    </span>
                  )}
                </div>

                {activeProject.buildContext && (
                  <p className="mt-4 text-xs text-brand-charcoalMedium leading-relaxed bg-brand-creamSecondary/70 p-3 rounded-xl border border-brand-charcoalDark/10">
                    {activeProject.buildContext}
                  </p>
                )}
              </div>

              {/* Right Column: Structured Project Breakdown */}
              <div className="md:col-span-7 flex flex-col justify-between">
                <div>
                  <h3
                    id="project-modal-title"
                    className="font-heading font-black text-2xl md:text-3xl text-brand-charcoalDark mb-3 tracking-tight leading-tight pr-8"
                  >
                    {activeProject.title}
                  </h3>

                  <p className="text-sm text-brand-charcoalMedium leading-relaxed mb-4">
                    {activeProject.description}
                  </p>

                  {activeProject.achievement && (
                    <div className="bg-brand-redAccent/10 border border-brand-redAccent/20 rounded-xl p-3 mb-4 text-xs font-semibold text-brand-charcoalDark">
                      {activeProject.achievement}
                    </div>
                  )}

                  <div className="space-y-3 mb-5 text-xs md:text-sm text-brand-charcoalMedium">
                    <div>
                      <h4 className="font-mono text-[10px] font-bold uppercase tracking-wider text-brand-charcoalDark mb-1">
                        Problem &amp; Purpose
                      </h4>
                      <p className="leading-relaxed">{activeProject.problem}</p>
                    </div>

                    <div>
                      <h4 className="font-mono text-[10px] font-bold uppercase tracking-wider text-brand-charcoalDark mb-1">
                        My Contribution
                      </h4>
                      <p className="leading-relaxed">{activeProject.contribution}</p>
                    </div>

                    {activeProject.features && (
                      <div>
                        <h4 className="font-mono text-[10px] font-bold uppercase tracking-wider text-brand-charcoalDark mb-1.5">
                          Key Features
                        </h4>
                        <ul className="list-disc pl-5 space-y-1">
                          {activeProject.features.map((feat) => (
                            <li key={feat}>{feat}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>

                  {/* Tech Stack */}
                  <div className="mb-6">
                    <h4 className="font-mono text-[10px] font-bold uppercase tracking-wider text-brand-charcoalDark mb-2">
                      Technology Stack
                    </h4>
                    <div className="flex flex-wrap gap-1.5">
                      {activeProject.skills.map((skill) => (
                        <span
                          key={skill}
                          className="bg-brand-creamSecondary border border-brand-charcoalDark/10 text-brand-redAccent font-mono text-[10px] font-bold py-1 px-2.5 rounded-full"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap justify-end gap-3 border-t border-brand-charcoalDark/10 pt-5 mt-2">
                  <button
                    type="button"
                    className="font-mono text-xs font-bold uppercase tracking-wider bg-transparent border border-brand-charcoalDark/20 text-brand-charcoalDark hover:bg-brand-creamSecondary py-2.5 px-5 rounded-full transition-all duration-200 cursor-pointer"
                    onClick={() => setActiveProject(null)}
                  >
                    Close
                  </button>
                  {activeProject.github && (
                    <a
                      href={activeProject.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-mono text-xs font-bold uppercase tracking-wider bg-transparent border-2 border-brand-charcoalDark/20 text-brand-charcoalDark hover:border-brand-redAccent hover:text-brand-redAccent py-2.5 px-5 rounded-full transition-all duration-200 cursor-pointer no-underline flex items-center justify-center gap-1.5"
                    >
                      Source Code ↗
                    </a>
                  )}
                  {activeProject.demo && (
                    <a
                      href={activeProject.demo}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-mono text-xs font-bold uppercase tracking-wider bg-brand-redAccent text-brand-creamPrimary hover:bg-brand-charcoalDark py-2.5 px-5 rounded-full transition-all duration-200 cursor-pointer no-underline flex items-center justify-center gap-1.5"
                    >
                      Live Demo ↗
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Document Details Modal Overlay */}
      {activeDocument && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brand-charcoalDark/60 backdrop-blur-sm animate-modal-fade-in"
          onClick={() => setActiveDocument(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="document-modal-title"
            className="relative w-full max-w-4xl bg-[#fdf6f0] border border-brand-charcoalDark/15 rounded-3xl shadow-2xl overflow-y-auto max-h-[92vh] animate-modal-scale-up"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              ref={documentModalCloseRef}
              type="button"
              aria-label="Close document details"
              className="absolute top-4 right-4 z-10 w-9 h-9 bg-brand-creamSecondary hover:bg-brand-redAccent hover:text-brand-creamPrimary border border-brand-charcoalDark/15 text-brand-charcoalDark flex items-center justify-center font-bold rounded-full transition-all duration-200 cursor-pointer"
              onClick={() => setActiveDocument(null)}
            >
              ×
            </button>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pt-14 pb-8 px-6 md:p-10">
              {/* Left Column: High-Res Document Preview */}
              <div className="md:col-span-6 flex flex-col justify-start">
                <div className="w-full bg-white rounded-2xl border border-brand-charcoalDark/10 p-3 shadow-md overflow-hidden max-h-[65vh] flex items-center justify-center">
                  <img
                    src={activeDocument.image}
                    alt={activeDocument.title}
                    className="w-full h-auto max-h-[60vh] object-contain rounded-lg"
                  />
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <span className="font-mono text-[10px] font-bold text-brand-redAccent bg-brand-creamSecondary py-1 px-3 rounded-full border border-brand-charcoalDark/10 tracking-wider uppercase">
                    {activeDocument.category}
                  </span>
                  <span className="font-mono text-[10px] text-brand-charcoalMedium py-1 px-3 rounded-full bg-white border border-brand-charcoalDark/10">
                    {activeDocument.issuer}
                  </span>
                </div>
              </div>

              {/* Right Column: Detailed Verification Copy */}
              <div className="md:col-span-6 flex flex-col justify-between">
                <div>
                  <h3
                    id="document-modal-title"
                    className="font-heading font-black text-2xl md:text-3xl text-brand-charcoalDark mb-3 tracking-tight leading-tight pr-8"
                  >
                    {activeDocument.title}
                  </h3>

                  <div className="space-y-2 mb-5 text-xs text-brand-charcoalMedium border-y border-brand-charcoalDark/10 py-3">
                    <div className="flex justify-between gap-2">
                      <span className="font-mono font-bold text-brand-charcoalDark/70 uppercase">Organization:</span>
                      <span className="font-medium text-brand-charcoalDark text-right">{activeDocument.issuer}</span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="font-mono font-bold text-brand-charcoalDark/70 uppercase">Signatory:</span>
                      <span className="font-medium text-brand-charcoalDark text-right">{activeDocument.signee}</span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="font-mono font-bold text-brand-charcoalDark/70 uppercase">Tenure / Event:</span>
                      <span className="font-medium text-brand-charcoalDark text-right">{activeDocument.tenure}</span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="font-mono font-bold text-brand-charcoalDark/70 uppercase">Issue Date:</span>
                      <span className="font-medium text-brand-charcoalDark text-right">{activeDocument.date}</span>
                    </div>
                    {activeDocument.docId && (
                      <div className="flex justify-between items-center gap-2">
                        <span className="font-mono font-bold text-brand-charcoalDark/70 uppercase">Reference / ID:</span>
                        <span className="font-mono text-[10px] text-brand-redAccent bg-brand-redAccent/5 px-2 py-0.5 rounded border border-brand-redAccent/15">
                          {activeDocument.docId}
                        </span>
                      </div>
                    )}
                  </div>

                  <p className="text-xs md:text-sm text-brand-charcoalMedium leading-relaxed mb-4">
                    {activeDocument.description}
                  </p>

                  {activeDocument.highlightQuote && (
                    <div className="bg-brand-creamPrimary/80 border border-brand-charcoalDark/10 rounded-xl p-4 mb-4">
                      <div className="font-mono text-[9px] font-bold text-brand-redAccent uppercase tracking-widest mb-1.5">
                        ✦ Excerpt
                      </div>
                      <blockquote className="text-xs text-brand-charcoalDark italic leading-relaxed">
                        "{activeDocument.highlightQuote}"
                      </blockquote>
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap justify-end gap-3 border-t border-brand-charcoalDark/10 pt-5 mt-4">
                  <button
                    type="button"
                    className="font-mono text-xs font-bold uppercase tracking-wider bg-transparent border border-brand-charcoalDark/20 text-brand-charcoalDark hover:bg-brand-creamSecondary py-2.5 px-5 rounded-full transition-all duration-200 cursor-pointer"
                    onClick={() => setActiveDocument(null)}
                  >
                    Close
                  </button>
                  <a
                    href={activeDocument.pdf}
                    download
                    className="font-mono text-xs font-bold uppercase tracking-wider bg-brand-redAccent text-brand-creamPrimary hover:bg-brand-charcoalDark py-2.5 px-6 rounded-full transition-all duration-200 cursor-pointer no-underline flex items-center justify-center gap-2 shadow-md"
                  >
                    <svg className="w-3.5 h-3.5 fill-none stroke-current" strokeWidth="2.5" viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                    </svg>
                    Download Official File
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
