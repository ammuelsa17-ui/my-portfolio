import React, { useState, useEffect, useRef } from 'react';
import './App.css';

const CONTACT_EMAIL = 'swipeharsh2001@gmail.com';
const GITHUB_URL = 'https://github.com/ammuelsa17-ui';
const LINKEDIN_URL = 'https://www.linkedin.com/in/harshini-ilakkiya';

function App() {
  const [activeSection, setActiveSection] = useState('home');
  const [activeProject, setActiveProject] = useState(null);
  const [activeDocument, setActiveDocument] = useState(null);
  const [showMoreProjects, setShowMoreProjects] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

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
        {/* Section 1: Hero / Modern Developer Studio */}
        <section
          id="home"
          ref={homeRef}
          className="relative bg-brand-creamPrimary text-brand-charcoalDark pt-28 md:pt-32 pb-16 md:pb-24 px-5 sm:px-8 md:px-12 overflow-hidden"
        >
          <div className="w-full max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center animate-studio-enter">
            {/* Left Column: Concise Identity, Display Headline, Badge & Primary Actions */}
            <div className="lg:col-span-7 text-left">
              <div className="inline-flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-xs font-bold text-brand-charcoalDark tracking-wider uppercase mb-5">
                <span className="inline-flex items-center gap-2 whitespace-nowrap">
                  <span className="w-2.5 h-2.5 rounded-sm bg-brand-redAccent inline-block flex-shrink-0" aria-hidden="true" />
                  <span>Harshini I.</span>
                </span>
                <span className="text-brand-charcoalDark/35 hidden xs:inline" aria-hidden="true">/</span>
                <span className="text-brand-charcoalMedium font-semibold">2nd-Year CSE · KIT, Coimbatore</span>
              </div>

              <h1 className="font-heading font-bold text-3xl sm:text-4xl lg:text-[2.9rem] tracking-tight leading-[1.12] mb-5 text-brand-charcoalDark max-w-2xl">
                Ideas into code.<br />
                <span className="text-brand-redAccent">Code into experiences.</span>
              </h1>

              <p className="text-base md:text-lg text-brand-charcoalMedium leading-relaxed max-w-lg mb-6">
                Full-stack web developer building practical React, Next.js, and AI-integrated applications while strengthening CS fundamentals.
              </p>

              {/* Compact Hackathon Achievement Badge */}
              <div className="mb-8">
                <button
                  type="button"
                  onClick={() => scrollToSection('achievements')}
                  className="inline-flex items-center gap-2.5 text-left font-mono text-xs font-semibold text-brand-charcoalDark bg-white border border-brand-charcoalDark/15 hover:border-brand-redAccent px-4 py-2.5 rounded-xl shadow-sm transition-all duration-200 hover:-translate-y-0.5 cursor-pointer"
                >
                  <span className="w-2 h-2 rounded-full bg-brand-redAccent flex-shrink-0" aria-hidden="true" />
                  <span>3rd Rank — AI-Powered Career Development Hackathon 2026</span>
                  <span aria-hidden="true" className="text-brand-redAccent font-bold">→</span>
                </button>
              </div>

              {/* Main Actions (View Projects + Download Résumé) */}
              <div className="flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => scrollToSection('projects')}
                  className="font-mono text-xs font-bold uppercase tracking-wider bg-brand-redAccent text-brand-creamPrimary hover:bg-brand-charcoalDark py-3.5 px-7 rounded-xl transition-all duration-200 hover:-translate-y-0.5 shadow-md cursor-pointer inline-flex items-center gap-2"
                >
                  View Projects <span aria-hidden="true">↗</span>
                </button>

                <a
                  href={`${process.env.PUBLIC_URL}/resume.pdf`}
                  download="Harshini_I_Resume.pdf"
                  className="font-mono text-xs font-bold uppercase tracking-wider bg-brand-charcoalDark text-brand-creamPrimary hover:bg-brand-redAccent py-3.5 px-7 rounded-xl transition-all duration-200 hover:-translate-y-0.5 no-underline inline-flex items-center gap-2"
                >
                  <svg className="w-3.5 h-3.5 fill-none stroke-current" strokeWidth="2.5" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                  </svg>
                  Download Résumé
                </a>
              </div>
            </div>

            {/* Right Column: Geometric Studio Frame with Existing Anime Illustration */}
            <div className="lg:col-span-5 flex justify-center lg:justify-end">
              <div className="relative w-full max-w-[420px]">
                {/* Offset geometric backdrop block */}
                <div
                  aria-hidden="true"
                  className="absolute -bottom-3 -right-3 w-full h-full rounded-3xl border-2 border-brand-charcoalDark/15 bg-brand-creamSecondary pointer-events-none"
                />

                {/* Architectural Corner Accents */}
                <div
                  aria-hidden="true"
                  className="absolute -top-2 -left-2 w-6 h-6 border-t-2 border-l-2 border-brand-redAccent rounded-tl-lg z-20 pointer-events-none"
                />
                <div
                  aria-hidden="true"
                  className="absolute -bottom-2 -right-2 w-6 h-6 border-b-2 border-r-2 border-brand-redAccent rounded-br-lg z-20 pointer-events-none"
                />

                {/* Main Studio Card Frame */}
                <div className="relative z-10 rounded-3xl border border-brand-charcoalDark/15 bg-[#f7efe6] p-5 sm:p-6 shadow-sm overflow-hidden">
                  {/* Top geometric header bar inside frame */}
                  <div className="flex items-center justify-between pb-3 mb-3 border-b border-brand-charcoalDark/10">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-brand-redAccent" aria-hidden="true" />
                      <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-brand-charcoalDark/75">
                        Developer Studio
                      </span>
                    </div>
                    <span className="font-mono text-[10px] text-brand-charcoalMedium">
                      Full-Stack &amp; AI
                    </span>
                  </div>

                  {/* Clean geometric grid behind illustration */}
                  <div className="relative rounded-2xl bg-brand-creamPrimary/70 border border-brand-charcoalDark/5 p-4 flex items-center justify-center">
                    <div
                      aria-hidden="true"
                      className="absolute top-3 right-3 w-12 h-12 rounded-full border border-brand-redAccent/20 pointer-events-none"
                    />
                    <img
                      src={`${process.env.PUBLIC_URL}/hero_illustration.png`}
                      alt="Developer illustration representing Harshini I."
                      className="w-full max-w-[330px] h-auto object-contain transition-transform duration-300 hover:-translate-y-1"
                      style={{
                        mixBlendMode: 'multiply',
                      }}
                    />
                  </div>

                  {/* Bottom frame caption */}
                  <div className="mt-3 pt-2.5 border-t border-brand-charcoalDark/10 flex items-center justify-between text-[11px] font-mono text-brand-charcoalMedium">
                    <span>Coimbatore, IN</span>
                    <span className="text-brand-charcoalDark font-semibold">Open to Remote Internships</span>
                  </div>
                </div>
              </div>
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

        {/* Section 4: Featured Projects (Charcoal Studio Feature Section) */}
        <section
          id="projects"
          ref={projectsRef}
          className="relative bg-brand-charcoalDark text-brand-creamPrimary py-16 md:py-24 px-5 sm:px-8 md:px-12 border-t border-brand-charcoalDark"
        >
          <div className="w-full max-w-7xl mx-auto relative z-30">
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
              <div className="text-left">
                <div className="inline-flex items-center gap-2 font-mono text-xs font-bold text-brand-redAccent uppercase tracking-widest mb-3">
                  <span>✦</span> 03 // Selected Work
                </div>
                <h2 className="font-heading font-bold text-3xl sm:text-4xl md:text-[2.75rem] tracking-tight leading-none text-brand-creamPrimary">
                  Featured Projects
                </h2>
              </div>
              <p className="text-white/70 max-w-md text-sm md:text-base text-left md:text-right">
                Full-stack case studies, hackathon builds, and systems engineering prototypes.
              </p>
            </div>

            {/* 1. CareerOS AI — Large Featured Case-Study Card */}
            {(() => {
              const careerOS = projects[0];
              return (
                <article className="rounded-3xl border border-white/15 bg-[#232323] hover:border-brand-redAccent/60 transition-all duration-300 hover:-translate-y-1 overflow-hidden grid grid-cols-1 lg:grid-cols-12 mb-8 shadow-xl">
                  {/* Left Architectural Visual Cover (no repeated title, description, or tech stack) */}
                  <div className="lg:col-span-5 bg-[#161616] border-b lg:border-b-0 lg:border-r border-white/10 p-7 sm:p-9 flex flex-col justify-between min-h-[240px]">
                    <div className="flex items-center justify-between font-mono text-[10px] tracking-widest uppercase text-white/55">
                      <span className="text-brand-redAccent font-bold">Case Study 01</span>
                      <span>8-Hour Build · 2026</span>
                    </div>

                    {/* Abstract Architecture / Workflow Motif */}
                    <div className="my-6 space-y-2.5">
                      <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3">
                        <span className="w-2 h-2 rounded-full bg-brand-redAccent flex-shrink-0" aria-hidden="true" />
                        <span className="font-mono text-xs text-white/85">01 · Career Compatibility Engine</span>
                      </div>
                      <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 translate-x-2">
                        <span className="w-2 h-2 rounded-full bg-white/50 flex-shrink-0" aria-hidden="true" />
                        <span className="font-mono text-xs text-white/85">02 · Deterministic Skill Gap Map</span>
                      </div>
                      <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3">
                        <span className="w-2 h-2 rounded-full bg-white/50 flex-shrink-0" aria-hidden="true" />
                        <span className="font-mono text-xs text-white/85">03 · Career Digital Twin &amp; Prep</span>
                      </div>
                    </div>

                    <div className="font-mono text-[11px] text-white/50">
                      Organised by UnsaidTalks Education
                    </div>
                  </div>

                  {/* Right Case-Study Body */}
                  <div className="lg:col-span-7 p-7 sm:p-9 flex flex-col justify-between">
                    <div>
                      <div className="inline-flex items-center gap-2 font-mono text-[11px] font-bold text-brand-creamPrimary bg-brand-redAccent px-3 py-1 rounded-full mb-4">
                        <span>3rd Rank (2nd Runner-Up)</span>
                      </div>

                      <h3 className="font-heading font-bold text-2xl sm:text-[1.75rem] text-brand-creamPrimary mb-3 tracking-tight">
                        {careerOS.title}
                      </h3>

                      <p className="text-sm sm:text-base text-white/80 leading-relaxed mb-6">
                        {careerOS.description}
                      </p>

                      <div className="flex flex-wrap gap-2 mb-7">
                        {careerOS.skills.slice(0, 4).map((skill) => (
                          <span
                            key={skill}
                            className="font-mono text-xs bg-white/[0.07] border border-white/10 text-white/85 py-1.5 px-3 rounded-lg"
                          >
                            {skill}
                          </span>
                        ))}
                        {careerOS.skills.length > 4 && (
                          <span className="font-mono text-xs bg-white/[0.04] border border-white/10 text-brand-redAccent py-1.5 px-3 rounded-lg">
                            +{careerOS.skills.length - 4} more
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-4 pt-5 border-t border-white/10">
                      <button
                        type="button"
                        onClick={() => setActiveProject(careerOS)}
                        className="font-mono text-xs font-bold uppercase tracking-wider text-brand-creamPrimary hover:text-brand-redAccent inline-flex items-center gap-1.5 bg-transparent border-none p-0 cursor-pointer transition-colors"
                      >
                        View Details <span aria-hidden="true">↗</span>
                      </button>

                      <div className="flex flex-wrap items-center gap-2.5">
                        <a
                          href={careerOS.github}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-mono text-xs font-bold uppercase tracking-wider border border-white/20 hover:border-brand-redAccent text-white hover:text-brand-redAccent py-2 px-4 rounded-xl transition-colors no-underline"
                        >
                          GitHub ↗
                        </a>
                        <a
                          href={careerOS.demo}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-mono text-xs font-bold uppercase tracking-wider bg-brand-redAccent hover:bg-white hover:text-brand-charcoalDark text-brand-creamPrimary py-2 px-4 rounded-xl transition-colors no-underline"
                        >
                          Live Demo ↗
                        </a>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })()}

            {/* 2. Two Supporting Feature Cards: StackSphere & KOSH-PRAMAAN */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-10">
              {[
                {
                  project: projects[1],
                  coverLabel: 'Case Study 02',
                  coverSteps: ['NextAuth + OTP', 'Q&A Voting APIs', 'Social & Billing'],
                },
                {
                  project: projects[3],
                  coverLabel: 'Case Study 03',
                  coverSteps: ['FDR Inventory', 'Mismatch Audit', 'Decision Gate'],
                },
              ].map(({ project, coverLabel, coverSteps }) => (
                <article
                  key={project.id}
                  className="rounded-3xl border border-white/15 bg-[#232323] hover:border-brand-redAccent/60 transition-all duration-300 hover:-translate-y-1 overflow-hidden flex flex-col justify-between shadow-lg"
                >
                  {/* Restrained Geometric Cover (no duplicated title/description/full list) */}
                  <div className="bg-[#161616] border-b border-white/10 p-6 flex flex-col justify-between min-h-[150px]">
                    <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-widest text-white/55">
                      <span className="text-brand-redAccent font-bold">{coverLabel}</span>
                      <span>Architecture</span>
                    </div>

                    <div className="mt-5 grid grid-cols-3 gap-2">
                      {coverSteps.map((step) => (
                        <div
                          key={step}
                          className="rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-2 text-center font-mono text-[10px] text-white/80 truncate"
                        >
                          {step}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Supporting Card Body */}
                  <div className="p-6 sm:p-7 flex-1 flex flex-col justify-between">
                    <div>
                      <span className="inline-block font-mono text-[10px] font-bold uppercase tracking-wider text-brand-redAccent bg-brand-redAccent/10 border border-brand-redAccent/30 px-3 py-1 rounded-full mb-3">
                        {project.status}
                      </span>

                      <h3 className="font-heading font-bold text-xl sm:text-2xl text-brand-creamPrimary mb-2.5 tracking-tight">
                        {project.title}
                      </h3>

                      <p className="text-sm text-white/75 leading-relaxed mb-5">
                        {project.description}
                      </p>

                      <div className="flex flex-wrap gap-1.5 mb-6">
                        {project.skills.slice(0, 4).map((skill) => (
                          <span
                            key={skill}
                            className="font-mono text-[11px] bg-white/[0.07] border border-white/10 text-white/85 py-1 px-2.5 rounded-md"
                          >
                            {skill}
                          </span>
                        ))}
                        {project.skills.length > 4 && (
                          <span className="font-mono text-[11px] bg-white/[0.04] border border-white/10 text-brand-redAccent py-1 px-2.5 rounded-md">
                            +{project.skills.length - 4} more
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-white/10">
                      <button
                        type="button"
                        onClick={() => setActiveProject(project)}
                        className="font-mono text-xs font-bold uppercase tracking-wider text-brand-creamPrimary hover:text-brand-redAccent inline-flex items-center gap-1 bg-transparent border-none p-0 cursor-pointer transition-colors"
                      >
                        View Details <span aria-hidden="true">↗</span>
                      </button>

                      <div className="flex items-center gap-2">
                        {project.github && (
                          <a
                            href={project.github}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-mono text-[11px] font-bold uppercase tracking-wider border border-white/20 hover:border-brand-redAccent text-white hover:text-brand-redAccent py-1.5 px-3 rounded-lg transition-colors no-underline"
                          >
                            GitHub ↗
                          </a>
                        )}
                        {project.demo && (
                          <a
                            href={project.demo}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-mono text-[11px] font-bold uppercase tracking-wider bg-brand-redAccent hover:bg-white hover:text-brand-charcoalDark text-brand-creamPrimary py-1.5 px-3 rounded-lg transition-colors no-underline"
                          >
                            Live Demo ↗
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            {/* 3. Other Projects — Compact Expandable Gallery */}
            <div className="rounded-3xl border border-white/10 bg-[#202020] p-6 sm:p-7">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h3 className="font-heading font-bold text-lg sm:text-xl text-brand-creamPrimary">
                    More Projects Gallery
                  </h3>
                  <p className="text-xs sm:text-sm text-white/65 mt-0.5">
                    Additional web platforms, datathon prototypes, and WebGL experiments.
                  </p>
                </div>

                <button
                  type="button"
                  aria-expanded={showMoreProjects}
                  aria-controls="more-projects-gallery"
                  onClick={() => setShowMoreProjects((prev) => !prev)}
                  className="inline-flex items-center justify-center gap-2 font-mono text-xs font-bold uppercase tracking-wider bg-white/10 hover:bg-brand-redAccent text-brand-creamPrimary border border-white/15 hover:border-brand-redAccent py-2.5 px-5 rounded-xl transition-all duration-200 cursor-pointer flex-shrink-0"
                >
                  <span>
                    {showMoreProjects ? 'Hide More Projects' : 'Explore More Projects (5)'}
                  </span>
                  <svg
                    className={`w-4 h-4 transition-transform duration-200 ${
                      showMoreProjects ? 'rotate-180' : ''
                    }`}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                  </svg>
                </button>
              </div>

              {showMoreProjects && (
                <div
                  id="more-projects-gallery"
                  className="mt-7 pt-7 border-t border-white/10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
                >
                  {[projects[2], projects[4], projects[5], projects[6], projects[7]].map((project) => (
                    <article
                      key={project.id}
                      className="group rounded-2xl border border-white/10 hover:border-brand-redAccent/60 bg-[#282828] overflow-hidden flex flex-col justify-between transition-all duration-300 hover:-translate-y-1"
                    >
                      <div className="h-40 w-full overflow-hidden bg-[#181818] border-b border-white/10">
                        {project.image ? (
                          <img
                            src={project.image}
                            alt={`${project.title} preview`}
                            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                          />
                        ) : (
                          <div className="w-full h-full p-5 flex flex-col justify-between">
                            <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-brand-redAccent">
                              WebGL Canvas
                            </span>
                            <div className="flex items-center gap-2">
                              <span className="w-8 h-8 rounded-full border border-white/25 flex items-center justify-center text-xs text-white/60">
                                ◇
                              </span>
                              <span className="font-mono text-xs text-white/65">
                                Interactive 3D Geometry
                              </span>
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="p-5 flex-1 flex flex-col justify-between">
                        <div>
                          <span className="inline-block font-mono text-[10px] font-semibold text-brand-redAccent bg-brand-redAccent/10 border border-brand-redAccent/25 px-2.5 py-0.5 rounded-full mb-2.5">
                            {project.status}
                          </span>
                          <h4 className="font-heading font-bold text-lg text-brand-creamPrimary mb-1.5">
                            {project.title}
                          </h4>
                          <p className="text-xs text-white/75 leading-relaxed mb-4">
                            {project.description}
                          </p>
                          <div className="flex flex-wrap gap-1.5 mb-5">
                            {project.skills.slice(0, 4).map((skill) => (
                              <span
                                key={skill}
                                className="font-mono text-[10px] bg-white/[0.06] border border-white/10 text-white/80 py-0.5 px-2 rounded"
                              >
                                {skill}
                              </span>
                            ))}
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-white/10">
                          <button
                            type="button"
                            onClick={() => setActiveProject(project)}
                            className="font-mono text-[11px] font-bold uppercase tracking-wider text-brand-creamPrimary hover:text-brand-redAccent bg-transparent border-none p-0 cursor-pointer"
                          >
                            View Details ↗
                          </button>

                          <div className="flex items-center gap-2">
                            {project.github && (
                              <a
                                href={project.github}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="font-mono text-[10px] font-bold uppercase border border-white/20 hover:border-brand-redAccent text-white hover:text-brand-redAccent py-1 px-2.5 rounded no-underline"
                              >
                                GitHub
                              </a>
                            )}
                            {project.demo && (
                              <a
                                href={project.demo}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="font-mono text-[10px] font-bold uppercase bg-brand-redAccent hover:bg-white hover:text-brand-charcoalDark text-brand-creamPrimary py-1 px-2.5 rounded no-underline"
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
              )}
            </div>

            {/* Preserved In Development Subsection: ThreadCraft 3D Studio */}
            <div className="mt-14 pt-12 border-t border-white/10">
              <div className="flex flex-col md:flex-row md:items-end justify-between mb-6">
                <div>
                  <span className="font-mono text-xs font-bold text-brand-redAccent uppercase tracking-widest block mb-2">
                    In Development
                  </span>
                  <h3 className="font-heading font-black text-2xl md:text-3xl text-brand-creamPrimary">
                    Personal Store Venture
                  </h3>
                </div>
                <p className="text-sm text-white/70 max-w-md mt-2 md:mt-0">
                  Building a customisable-product store, starting with an interactive 2D and 3D design studio.
                </p>
              </div>

              <article className="rounded-3xl p-6 md:p-8 border border-brand-charcoalDark/10 bg-brand-creamPrimary text-brand-charcoalDark grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                <div className="lg:col-span-7">
                  <div className="flex flex-wrap items-center gap-2 mb-3">
                    <span className="font-mono text-[10px] font-bold text-brand-redAccent bg-brand-creamSecondary py-1 px-2.5 rounded-full border border-brand-charcoalDark/10 uppercase tracking-wider">
                      In Development
                    </span>
                    <span className="font-mono text-[10px] font-bold text-brand-charcoalDark bg-brand-creamSecondary py-1 px-2.5 rounded-full border border-brand-charcoalDark/10">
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
                    <div className="bg-white border border-brand-charcoalDark/10 rounded-2xl p-4">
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

                    <div className="bg-brand-creamSecondary/60 border border-dashed border-brand-charcoalDark/20 rounded-2xl p-4">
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

                <div className="lg:col-span-5 flex flex-col justify-between h-full bg-white border border-brand-charcoalDark/10 rounded-2xl p-6">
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
