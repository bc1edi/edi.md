(() => {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const I18N = {
    en: {
      metaTitle: "edi.md — Vibecoder, Orchestrator, Enthusiast",
      metaDesc: "I build digital products with code, AI agents, and human direction. Explore Edi's projects across vibecoding, automation, and Bitcoin.",
      skipLink: "Skip to content",
      brandAria: "edi.md, back to top",
      nav: {
        who: "about",
        projects: "projects",
        skills: "skills",
        process: "workflow",
        contacts: "contact",
      },
      cta: {
        talk: "let's talk!",
        closeMenu: "close ×",
        openMenuAria: "Open menu",
        closeMenuAria: "Close menu",
        langGroupAria: "Language",
        audioOnAria: "Enable audio",
        audioOffAria: "Mute audio",
        treeNextAria: "Next Christmas track",
      },
      hero: {
        srTitle: "Vibe first, code follows",
        sub: "human direction, autonomous execution",
        explore: "explore projects",
        desc: "Digital products built with code, AI agents, and human direction — between the faktotum lab, AI publishing, and Bitcoin infrastructure.",
        scroll: "scroll",
        soundCue: "sound on",
        hudShip: "SHIPPED!",
        hudSpin: "360°!",
        hudNailed: "MERRY SHIPMAS!",
      },
      about: {
        srTitle: "About edi.md",
        copy: "I don't spend my day typing code line by line: I decide what needs to happen. I design systems, shape architectures, write the right prompts, and set AI agents up to build real products. It's not delegation, it's orchestration: understanding the problem stays human, turning it into reality becomes a team effort between human and machines.",
        highlights: ["orchestration", "agents", "reality"],
        stat1: "mandatory cloud — everything can run locally",
        stat2: "years on Bitcoin (since 2016)",
        stat3: "open systems shipped across AI & Bitcoin",
      },
      marqueeTop: ["AI agents", "vibecoding", "local LLM", "CLI", "bitcoin", "lightning", "local hardware setup", "self-hosted"],
      marqueeBottom: ["christmas edition · shipping in the snow", "human direction", "zero cloud", "prompt to deploy", "autonomous systems", "web MVP", "open source"],
      who: {
        title: "WHO AM I?",
        p1: "<strong>Hi, I'm Edi.</strong> Before AI agents existed, I spent over ten years leading real-world operations teams — and since 2016 I've been building and running Bitcoin infrastructure hands-on.",
        p2: "Today I run the <strong>faktotum</strong> personal lab: local CPU/GPU rigs, self-hosted LLMs, custom CLIs, and Lightning/RGB tools shipped in the open. No agency layers, no endless slide decks — straight from real constraints to running code.",
        p3: "When you work with me, you get a working product fast and keep full ownership of everything: <strong>clean repo, local-first stack, zero mandatory cloud lock-in.</strong>",
        pillar1Title: "idea to live MVP",
        pillar1Text: "From brief to a working prototype, CLI, or web app in days — tested in the real world, not stuck in slides.",
        pillar2Title: "you own your stack",
        pillar2Text: "Local-first, self-hosted, and open systems: your code, models, and keys stay yours with zero cloud lock-in.",
        pillar3Title: "metal to agents",
        pillar3Text: "End-to-end execution: from local hardware setup and on-device LLMs to autonomous agents and Bitcoin/Lightning rails.",
      },
      projects: {
        title: "projects",
        lead: "Eight systems ordered from newest to oldest across local AI wallets, autonomous Bitcoin agents, publishing, CLIs, and R&D. Open any card to see how it works.",
        detailWhatHow: "What it is & How it works",
        detailWhy: "Why it exists",
        privateTag: "Private R&D · faktotum lab",
        items: {
          metevo: {
            meta: "Oct 2026 · Hackathon BLOX Turin · Local AI & Bitcoin",
            summary: "Voice-native, screen-free self-custodial USDm wallet on Bitcoin L2 (RGB + Lightning), powered by 100% on-device QVAC AI.",
            whatHow: "Built at the «Agentic Dollars on Bitcoin – Powered by Local AI» hackathon (Oct 17–18, 2026 at BLOX Turin, organized by RGB Protocol Association & BitPolito, sponsored by Tether WDK/QVAC & Utexo). React Native/Expo app + Go LSP fork + Docker RGB-Lightning stack running Whisper STT, Qwen intent parsing, and TTS 100% on-device, with biometric confirmation and phone-to-phone invoice relay.",
            why: "Financial inclusion for visually impaired and low-literacy users: sovereign digital dollars over Bitcoin without screens, custodians, or cloud AI. Role in Team METEVO: marketability, frontend implementation, and protocol.",
          },
          "addr-onlysats": {
            meta: "Sep 2026 · Autonomous Bitcoin Agents",
            summary: "Two complementary Bitcoin editorial & analysis agents: local Ollama news digests (addr1) and autonomous 1w/1M technical + on-chain reports (addr2).",
            whatHow: "addr1 runs 100% locally on a CPU-only mini-PC with Ollama (deterministic filters, one LLM call per digest to Telegram). addr2-analyst automates weekly (1w) and monthly (1M) closed-candle BTC technical & on-chain analysis into a static Italian blog with Beginner/Pro views, charts, store-of-value metrics grounded strictly in report numbers, GitHub Actions scheduling, and Telegram alerts.",
            why: "Not your AI, not your intelligence — deterministic, zero-hallucination Bitcoin publishing under full human and local control.",
          },
          habilis: {
            meta: "Jul 2026 · Orchestrated AI Book",
            summary: "«Habilis — Enciclica Artificiale» (definitive edition Jul 2026): 12 AI chapters + handwritten human Ch. 13 + 64 verified claims.",
            whatHow: "Intro plus 12 AI-authored chapters (~51,500 words) orchestrated across architect, researcher, writer, reviewer, and producer roles — closed by Chapter 13 («La penna»), handwritten outside any AI model by an anonymous human reader. Ships in A5 PDF & ePub with 5 appendices, 64 tracked claims in claims.md, and the full public orchestration audit trail.",
            why: "Prove the difference between blind AI generation and verifiable human orchestration — down to every source, voice rule, and human signature.",
            link1: "Read the book",
            link2: "Ch. 1 preview",
          },
          bitcode: {
            meta: "Jul 2026 · CLI Coding Agent · Bitcoin",
            summary: "«Not your code, not your Sats.» Terminal coding agent & Linux desktop workspace for Bitcoin, Lightning, RGB, Cashu & QVAC local AI.",
            whatHow: "Node.js 22+ terminal coding agent and Linux desktop workspace supporting Bitcoin, Lightning, RGB assets, plus optional Cashu (cdk-cli) and Wavelength wallet binaries. Runs cloud providers (Anthropic, OpenAI, OpenRouter, Groq, Kimi) or 100% locally via Ollama, LM Studio, and QVAC local inference. Testnet by default, explicit approval per payment, code-enforced spending caps, keys kept in ~/.bitcode.",
            why: "Write code and transact on Bitcoin from the same sovereign terminal, without trusting prompts for spending limits or leaking a single key.",
          },
          "edi-md": {
            meta: "Jun 2026 · Vibe Coding · Lab",
            summary: "My personal portfolio & design playground — built end-to-end with AI agent orchestration.",
            whatHow: "Static, zero-dependency portfolio built with custom 16-bit pixel sprites, scroll-driven animation, bilingual EN/IT switching, custom design tokens, and automated Playwright visual verification — zero cloud backend required.",
            why: "Be the working proof, not the pitch — the exact same orchestration workflow on display.",
          },
          faktotum: {
            meta: "2026 · Private R&D Lab",
            summary: "The incubator behind bitcode, habilis, and addr2 — private R&D on autonomous agents, local hardware, and workflows.",
            whatHow: "Internal R&D lab where multi-agent pipelines, local LLM benchmarks, hardware setups, and Bitcoin tooling are prototyped and stress-tested before becoming public open-source releases.",
            why: "Break things fast on local metal so every public release ships battle-tested.",
          },
          promptos: {
            meta: "Apr 2026 · Open-Source Web App",
            summary: "Single-file offline Prompt Engineering Hub aggregating 58 techniques from the 2024 Prompt Report.",
            whatHow: "Zero-dependency single HTML file packing 58 research-backed prompting techniques (Schulhoff et al., 2024): searchable Library, interactive Builder, LLM Advisor, Output Comparison, Prompt Analyzer, Academy, and localStorage Favorites — works completely offline in Demo Mode without any API key.",
            why: "Turn academic prompt research into a fast, portable workbench anyone can open locally in one click.",
          },
          "zero-to-bitcoin": {
            meta: "Mar 2026 · Open Course · 20 Lessons",
            summary: "20-lesson structured Bitcoin course in Markdown, built for self-study and AI-assisted learning.",
            whatHow: "Modular 20-lesson open curriculum (lezione-01.md through lezione-20.md) formatted cleanly as an AI Agent Course in plain Markdown so humans and local models alike can study, query, and remix every concept.",
            why: "Make solid Bitcoin fundamentals accessible, versioned, and machine-readable without paywalls.",
          },
        },
      },
      skills: {
        eyebrow: "what I build",
        title: "what I<br>ship for you",
        lead: "Four concrete areas where I take you from raw idea to running software — cloud-optional, hardware-aware, and built to last.",
        c1Title: "AI Agents & Workflows",
        c1Desc: "Multi-agent pipelines, custom CLIs, and repeatable automations (like the five-agent workflow behind Habilis) built around your real tasks.",
        c2Title: "Web App & MVP",
        c2Desc: "Clickable prototypes, web and mobile MVPs like METEVO, and custom design systems shipped in days with full code ownership.",
        c3Title: "Local AI & Hardware Setup",
        c3Desc: "Local LLM rigs (Ryzen 7 8845HS, 42GB RAM, Ollama), companion Raspberry Pi 4 displays, and private self-hosted stacks with zero mandatory cloud.",
        c4Title: "Bitcoin / Lightning Tools",
        c4Desc: "Lightning, RGB, Cashu, and on-chain tools like Bitcode wired into agents with explicit approval and code-enforced spending limits.",
        clipPause: "Pause {name} clip",
        clipPlay: "Play {name} clip",
        clipNames: {
          habilis: "Habilis",
          metevo: "METEVO",
          "local-ai": "Local Stack",
          bitcode: "Bitcode",
        },
      },
      process: {
        eyebrow: "how a project ships",
        title: "from idea to <span>deploy</span>",
        lead: "Four clear steps to turn a raw brief into working software — fast feedback loops, zero bureaucracy, full ownership.",
        marqueeTop: ["01 · Idea & Constraints", "02 · Vibe & Prototype", "03 · Agents & Code", "04 · Deploy & Ownership"],
        marqueeBottom: ["brief & architecture", "clickable prototype", "multi-agent code", "automated tests", "local or cloud deploy", "full code ownership"],
        cta: "start from step 01",
      },
      contacts: {
        eyebrow: "ready to build?",
        title: "let's talk!",
        lead: "Founder, startup, Bitcoin project, company, or creator? Whether you need AI agents, a fast MVP, local LLM hardware, or Lightning tooling — tell me what you're building.",
        step1: "direct reply within 24h",
        step2: "30-min technical call to align on scope & constraints",
        step3: "clear plan with architecture, prototype & timeline",
        bubbleInitial: "Psst! fill the form",
        mascotAria: "Tap Edi",
        honeypotLabel: "Leave this field empty",
        nameLabel: "your name",
        namePlaceholder: "Alex Rivera",
        emailLabel: "email",
        emailPlaceholder: "alex@company.com",
        companyLabel: 'project or company <span class="field-optional">(optional)</span>',
        companyPlaceholder: "Product or team name",
        scopesLabel: 'areas of work <span class="field-optional">(optional)</span>',
        msgLabel: "message",
        msgPlaceholder: "Tell me what you want to build, your constraints, and where agents can help...",
        submit: "send it!",
        successTitle: "brief ready!",
        successText: "Your brief is validated and ready to send. Open your pre-filled email client or draft another message.",
        mailtoBtn: "open in email",
        resetBtn: "write another",
        errName: "Please enter your name (at least 2 characters).",
        errEmail: "Please enter a valid email address.",
        errMsg: "Tell me a bit more, at least 10 characters.",
        mailSubjectPrefix: "New project from",
        mailFieldName: "Name",
        mailFieldEmail: "Email",
        mailFieldCompany: "Project / Company",
        mailFieldScopes: "Areas",
      },
      footer: {
        bio: "Vibecoder, orchestrator, enthusiast. Digital products built with code, AI agents, and human direction.",
        explore: "explore",
        projects: "projects",
        sayHi: "say hi",
        top: "back to top ↑",
        copy: "© 2026 edi.md — personal lab orchestrated with AI agents",
        tech: "Pixelify Sans · Montserrat · edi.md palette (#f7f7f4 / #26251e / #f54e00)",
      },
      mascotReplies: [
        "ho ho hodl!",
        "shipped before xmas eve",
        "0-conf sleigh landing!",
        "stay humble, stack sats",
        "zero cloud, pure snow",
      ],
      mascotLivePrefix: "Edi:",
    },
    it: {
      metaTitle: "edi.md — Vibecoder, Orchestrator, Enthusiast",
      metaDesc: "Creo prodotti digitali con codice, agenti AI e una direzione umana. Esplora i progetti di Edi tra vibecoding, automazione e Bitcoin.",
      skipLink: "Salta al contenuto",
      brandAria: "edi.md, torna all'inizio",
      nav: {
        who: "chi sono",
        projects: "progetti",
        skills: "competenze",
        process: "metodo",
        contacts: "contatti",
      },
      cta: {
        talk: "parliamone!",
        closeMenu: "chiudi ×",
        openMenuAria: "Apri il menu",
        closeMenuAria: "Chiudi il menu",
        langGroupAria: "Lingua",
        audioOnAria: "Attiva audio",
        audioOffAria: "Disattiva audio",
        treeNextAria: "Cambia brano natalizio",
      },
      hero: {
        srTitle: "Vibe first, code follows",
        sub: "direzione umana, esecuzione autonoma",
        explore: "esplora i progetti",
        desc: "Prodotti digitali con codice, agenti AI e una direzione umana — tra laboratorio faktotum, editoria AI e infrastruttura Bitcoin.",
        scroll: "scorri",
        soundCue: "attiva audio",
        hudShip: "SHIPPED!",
        hudSpin: "360°!",
        hudNailed: "MERRY SHIPMAS!",
      },
      about: {
        srTitle: "A proposito di edi.md",
        copy: "Non passo la giornata a scrivere codice riga per riga: decido cosa deve succedere. Progetto sistemi, disegno architetture, scrivo i prompt giusti e metto gli agenti AI nelle condizioni di costruire prodotti concreti. Non è delega, è orchestrazione: capire il problema resta umano, trasformarlo in realtà diventa un lavoro di squadra tra uomo e macchine.",
        highlights: ["orchestrazione", "agenti", "realtà"],
        stat1: "cloud obbligatorio — tutto può girare in locale",
        stat2: "anni su Bitcoin (dal 2016)",
        stat3: "sistemi open rilasciati tra AI e Bitcoin",
      },
      marqueeTop: ["agenti AI", "vibecoding", "local LLM", "CLI", "bitcoin", "lightning", "local hardware setup", "self-hosted"],
      marqueeBottom: ["christmas edition · si spedisce sotto la neve", "direzione umana", "zero cloud", "dal prompt al deploy", "sistemi autonomi", "web MVP", "open source"],
      who: {
        title: "CHI SONO?",
        p1: "<strong>Ciao, sono Edi.</strong> Prima ancora degli agenti AI, ho guidato per oltre dieci anni team operativi sul campo — e dal 2016 lavoro e costruisco in prima persona su infrastruttura Bitcoin.",
        p2: "Oggi porto avanti il laboratorio personale <strong>faktotum</strong>: macchine locali CPU/GPU, LLM self-hosted, CLI su misura e strumenti Lightning/RGB rilasciati in open source. Niente filtri d'agenzia né slide infinite: si parte dai vincoli reali dritti al codice funzionante.",
        p3: "Lavorare con me significa arrivare in fretta a un prodotto vero restando padrone di tutto: <strong>repo pulito, stack local-first e zero lock-in cloud obbligatorio.</strong>",
        pillar1Title: "dall'idea all'MVP live",
        pillar1Text: "Dal brief a un prototipo funzionante, una CLI o una web app in giorni — testato sul campo, non fermo sulle slide.",
        pillar2Title: "lo stack resta tuo",
        pillar2Text: "Sistemi local-first, self-hosted e open: codice, modelli e chiavi restano sotto il tuo controllo, zero lock-in cloud.",
        pillar3Title: "dall'hardware agli agenti",
        pillar3Text: "Esecuzione end-to-end: dal setup hardware locale e LLM on-device fino ad agenti autonomi e pagamenti Bitcoin/Lightning.",
      },
      projects: {
        title: "i progetti",
        lead: "Otto sistemi ordinati dal più recente tra wallet AI locali, agenti Bitcoin autonomi, editoria, CLI e R&D. Apri ogni scheda per vedere cosa fa e come funziona.",
        detailWhatHow: "Cos'è & Come funziona",
        detailWhy: "Perché esiste",
        privateTag: "R&D privato · laboratorio faktotum",
        items: {
          metevo: {
            meta: "Ott 2026 · Hackathon BLOX Torino · Local AI & Bitcoin",
            summary: "Wallet vocale self-custodial per USDm su Bitcoin L2 (RGB + Lightning), senza schermo e con AI 100% on-device via QVAC.",
            whatHow: "Nato all'hackathon ufficiale «Agentic Dollars on Bitcoin – Powered by Local AI» (17–18 ott 2026 da BLOX Torino, organizzato da RGB Protocol Association e BitPolito, sponsor Tether WDK/QVAC e Utexo). App React Native/Expo + fork Go di utexo-lsp + stack Docker RGB-Lightning con pipeline QVAC 100% on-device (Whisper STT, Qwen, TTS), conferma biometrica e relay invoice phone-to-phone.",
            why: "Inclusione finanziaria per utenti ipovedenti o a bassa alfabetizzazione: dollari digitali sovrani su Bitcoin senza schermi, custodi né AI in cloud. Ruolo nel team METEVO: marketability, implementazione frontend e protocollo.",
          },
          "addr-onlysats": {
            meta: "Set 2026 · Agenti Bitcoin Autonomi",
            summary: "Due agenti Bitcoin complementari: rassegna locale su Ollama (addr1) e analisi autonoma 1w/1M tecnica e on-chain su blog statico (addr2).",
            whatHow: "addr1 gira 100% in locale su mini-PC CPU-only con Ollama (filtri deterministici, una chiamata LLM per digest su Telegram). addr2-analyst automatizza analisi BTC su candele chiuse 1w e 1M (tecnica + on-chain) generando un blog statico con doppia lettura Principiante/Pro, grafici, sezione riserva di valore ancorata ai soli numeri del report, GitHub Actions e notifiche Telegram.",
            why: "Not your AI, not your intelligence — editoria e analisi Bitcoin deterministiche, senza allucinazioni e sotto pieno controllo locale.",
          },
          habilis: {
            meta: "Lug 2026 · Libro Orchestrato AI",
            summary: "«Habilis — Enciclica Artificiale» (edizione definitiva lug 2026): 12 capitoli AI + Cap. 13 umano scritto a mano + 64 claim verificati.",
            whatHow: "Introduzione più 12 capitoli AI (~51.500 parole) orchestrati tra architetto, ricercatore, scrittore, revisore e produttore — chiusi dal Capitolo 13 («La penna»), scritto a mano fuori da ogni modello da un lettore umano anonimo. Edizione PDF A5 ed ePub con 5 appendici, 64 claim tracciati in claims.md e intero audit trail pubblico.",
            why: "Dimostrare la differenza tra generazione cieca e orchestrazione umana verificabile — fino a ogni fonte, regola di voce e firma umana.",
            link1: "Leggi il libro",
            link2: "Anteprima cap. 1",
          },
          bitcode: {
            meta: "Lug 2026 · CLI Coding Agent · Bitcoin",
            summary: "«Not your code, not your Sats.» Coding agent da terminale + app desktop Linux per Bitcoin, Lightning, RGB, Cashu e AI locale QVAC.",
            whatHow: "Coding agent da terminale (Node.js 22+) e app desktop Linux per Bitcoin, Lightning, asset RGB e binari opzionali Cashu (cdk-cli) e Wavelength. Gira con provider cloud (Anthropic, OpenAI, OpenRouter, Groq, Kimi) oppure 100% in locale con Ollama, LM Studio e QVAC. Testnet di default, approvazione esplicita per ogni pagamento, limiti di spesa imposti da codice e chiavi locali in ~/.bitcode.",
            why: "Scrivere codice e operare su Bitcoin dallo stesso terminale sovrano, con limiti di spesa imposti dal codice (non dal prompt) e zero chiavi in cloud.",
          },
          "edi-md": {
            meta: "Giu 2026 · Vibe Coding · Lab",
            summary: "Il mio portfolio e laboratorio visivo — progettato e costruito end-to-end orchestrando agenti AI.",
            whatHow: "Portfolio statico senza dipendenze costruito con sprite pixel-art 16-bit su misura, animazioni legate allo scroll, bilinguismo EN/IT, design token proprietari e verifica visiva Playwright — zero backend cloud obbligatorio.",
            why: "Essere la prova funzionante, non lo slogan — lo stesso metodo di orchestrazione mostrato dal vivo.",
          },
          faktotum: {
            meta: "2026 · Laboratorio R&D Privato",
            summary: "L'incubatore dietro bitcode, habilis e addr2 — R&D privato su agenti autonomi, hardware locale e workflow.",
            whatHow: "Laboratorio interno dove pipeline multi-agente, benchmark su LLM locali, setup hardware e strumenti Bitcoin vengono prototipati e stress-testati prima di diventare rilasci open-source.",
            why: "Rompere e testare tutto sul proprio hardware locale prima che ogni progetto diventi pubblico.",
          },
          promptos: {
            meta: "Apr 2026 · Web App Open-Source",
            summary: "Prompt Engineering Hub open-source in singolo file offline con 58 tecniche dal Prompt Report 2024.",
            whatHow: "Singolo file HTML senza dipendenze che raccoglie 58 tecniche di prompt engineering validate (Schulhoff et al., 2024): Libreria, Builder, LLM Advisor, Output Comparison, Prompt Analyzer, Academy e Preferiti locali — funziona anche offline in Demo Mode senza API key.",
            why: "Trasformare la ricerca sul prompt engineering in uno strumento portatile e immediato, apribile offline con un clic.",
          },
          "zero-to-bitcoin": {
            meta: "Mar 2026 · Corso Open · 20 Lezioni",
            summary: "Corso Bitcoin strutturato in 20 lezioni in Markdown, progettato per studio autonomo e apprendimento assistito da agenti AI.",
            whatHow: "Percorso aperto e modulare di 20 lezioni (lezione-01.md → lezione-20.md) formattato come AI Agent Course in Markdown puro, leggibile sia da umani sia da modelli locali per studiare e interrogare ogni concetto.",
            why: "Rendere i fondamentali di Bitcoin accessibili, versionati e leggibili anche dagli agenti AI, senza paywall.",
          },
        },
      },
      skills: {
        eyebrow: "cosa costruisco",
        title: "cosa costruisco<br>per te",
        lead: "Quattro aree concrete in cui ti porto dall'idea al sistema funzionante — senza cloud obbligatorio, vicino all'hardware e pronto a durare.",
        c1Title: "AI Agents & Workflows",
        c1Desc: "Pipeline multi-agente, CLI su misura e automazioni ripetibili (come il workflow a cinque agenti dietro Habilis) modellate sul tuo lavoro reale.",
        c2Title: "Web App & MVP",
        c2Desc: "Prototipi cliccabili, MVP web e mobile come METEVO e design system su misura rilasciati in giorni, con piena proprietà del codice.",
        c3Title: "Local AI & Hardware Setup",
        c3Desc: "Macchine per LLM locali (Ryzen 7 8845HS, 42GB RAM, Ollama), companion display su Raspberry Pi 4 e stack privati con zero cloud obbligatorio.",
        c4Title: "Bitcoin / Lightning Tools",
        c4Desc: "Strumenti Lightning, RGB, Cashu e on-chain come Bitcode collegati agli agenti, con approvazione esplicita e limiti di spesa imposti da codice.",
        clipPause: "Metti in pausa la clip {name}",
        clipPlay: "Riproduci la clip {name}",
        clipNames: {
          habilis: "Habilis",
          metevo: "METEVO",
          "local-ai": "Local Stack",
          bitcode: "Bitcode",
        },
      },
      process: {
        eyebrow: "metodo di lavoro",
        title: "dall'idea al <span>deploy</span>",
        lead: "Quattro passi chiari per trasformare un brief in software vero — iterazioni rapide, zero burocrazia, piena proprietà.",
        marqueeTop: ["01 · Idea & Vincoli", "02 · Vibe & Prototipo", "03 · Agenti & Codice", "04 · Deploy & Consegna"],
        marqueeBottom: ["brief e architettura", "prototipo cliccabile", "codice multi-agente", "test automatici", "deploy locale o cloud", "piena proprietà del codice"],
        cta: "inizia dallo step 01",
      },
      contacts: {
        eyebrow: "pronto a costruire?",
        title: "parliamone!",
        lead: "Founder, startup, progetto Bitcoin, azienda o creator? Che ti servano agenti AI, un MVP veloce, hardware per LLM locali o tool Lightning — raccontami cosa vuoi costruire.",
        step1: "risposta diretta entro 24 ore",
        step2: "call tecnica di 30 min per allineare scope e vincoli",
        step3: "piano chiaro con architettura, prototipo e tempi",
        bubbleInitial: "Psst! compila il modulo",
        mascotAria: "Tocca Edi",
        honeypotLabel: "Lascia questo campo vuoto",
        nameLabel: "il tuo nome",
        namePlaceholder: "Marco Rossi",
        emailLabel: "email",
        emailPlaceholder: "marco@azienda.it",
        companyLabel: 'progetto o azienda <span class="field-optional">(facoltativo)</span>',
        companyPlaceholder: "Nome del prodotto o del team",
        scopesLabel: 'ambiti di lavoro <span class="field-optional">(facoltativo)</span>',
        msgLabel: "messaggio",
        msgPlaceholder: "Raccontami cosa vuoi costruire, quali vincoli hai e dove possono aiutare gli agenti...",
        submit: "invialo!",
        successTitle: "brief pronto!",
        successText: "Il tuo brief è pronto per l'invio. Apri il tuo client email già precompilato oppure scrivi un altro messaggio.",
        mailtoBtn: "apri in email",
        resetBtn: "scrivi un altro",
        errName: "Inserisci il tuo nome (almeno 2 caratteri).",
        errEmail: "Inserisci un indirizzo email valido.",
        errMsg: "Raccontami qualcosa in più, almeno 10 caratteri.",
        mailSubjectPrefix: "Nuovo progetto da",
        mailFieldName: "Nome",
        mailFieldEmail: "Email",
        mailFieldCompany: "Progetto / Azienda",
        mailFieldScopes: "Ambiti",
      },
      footer: {
        bio: "Vibecoder, orchestrator, enthusiast. Prodotti digitali costruiti con codice, agenti AI e direzione umana.",
        explore: "esplorare",
        projects: "progetti",
        sayHi: "saluta",
        top: "torna su ↑",
        copy: "© 2026 edi.md — laboratorio personale orchestrato con agenti AI",
        tech: "Pixelify Sans · Montserrat · palette edi.md (#f7f7f4 / #26251e / #f54e00)",
      },
      mascotReplies: [
        "ho ho hodl!",
        "shipped prima della vigilia",
        "slitta atterrata 0-conf!",
        "stay humble, stack sats",
        "zero cloud, solo neve",
      ],
      mascotLivePrefix: "Edi:",
    },
  };

  let currentLang = "en";
  let twTimer = 0;
  let twHasStarted = false;
  let refreshHeroStage = null;
  let updateSkillClipLabels = null;
  let syncAudioLabels = null;
  const xmasAudio = () => window.EdiXmasAudio || null;
  const wordLitEl = document.querySelector("[data-word-lit]");

  const getPath = (obj, path) => path.split(".").reduce((acc, k) => (acc && acc[k] !== undefined ? acc[k] : undefined), obj);

  const renderWordLit = (lang) => {
    if (!wordLitEl) return;
    const dict = I18N[lang].about;
    const hiSet = new Set(dict.highlights.map((s) => s.toLowerCase()));
    const words = dict.copy.split(" ");
    wordLitEl.style.setProperty("--count", String(words.length));
    wordLitEl.innerHTML = words
      .map((word, idx) => {
        const clean = word.toLowerCase().replace(/[^a-zàèéìòù]/g, "");
        const cls = hiSet.has(clean) ? "word-lit__word word-lit__word--hi" : "word-lit__word";
        return `<span class="${cls}" style="--i:${idx}">${word.replace(/&/g, "&amp;").replace(/</g, "&lt;")}</span>`;
      })
      .join(" ");
  };

  const XMAS_MARQUEE_ICONS = [
    // Pixel snowflake
    (fill) => `<svg viewBox="0 0 7 7" shape-rendering="crispEdges" class="marquee-xmas-icon" aria-hidden="true" focusable="false"><path d="M3 0h1v7H3zM0 3h7v1H0zM1 1h1v1H1zM5 1h1v1H5zM1 5h1v1H1zM5 5h1v1H5z" style="fill:${fill}"></path></svg>`,
    // Pixel pine tree
    (fill) => `<svg viewBox="0 0 7 7" shape-rendering="crispEdges" class="marquee-xmas-icon" aria-hidden="true" focusable="false"><path d="M3 0h1v1H3zM2 1h3v1H2zM1 2h5v1H1zM2 3h3v1H2zM0 4h7v1H0zM3 5h1v2H3z" style="fill:${fill}"></path></svg>`,
    // Pixel star
    (fill) => `<svg viewBox="0 0 7 7" shape-rendering="crispEdges" class="marquee-xmas-icon" aria-hidden="true" focusable="false"><path d="M3 0h1v2H3zM2 2h3v1H2zM0 3h7v1H0zM2 4h3v1H2zM3 5h1v2H3z" style="fill:${fill}"></path></svg>`,
  ];

  const renderMarquee = (lang) => {
    const dict = I18N[lang];
    const renderRibbon = (ribbonSel, items, xmasIconFill = null) => {
      const lists = document.querySelectorAll(`${ribbonSel} .marquee-list`);
      lists.forEach((ul) => {
        if (xmasIconFill) {
          ul.innerHTML = items
            .map((word, i) => {
              const iconSvg = XMAS_MARQUEE_ICONS[i % XMAS_MARQUEE_ICONS.length](xmasIconFill);
              return `<li class="marquee-item"><span class="marquee-word">${word}</span>${iconSvg}</li>`;
            })
            .join("");
          return;
        }
        const spans = ul.querySelectorAll(".marquee-word");
        spans.forEach((sp, i) => {
          if (items[i] !== undefined) sp.textContent = items[i];
        });
      });
    };
    renderRibbon("#what-we-do .ribbon--accent", dict.marqueeTop, "var(--ink)");
    renderRibbon("#what-we-do .ribbon--ink", dict.marqueeBottom, "var(--accent)");
    renderRibbon("#process .ribbon--accent", dict.process.marqueeTop);
    renderRibbon("#process .ribbon--ink", dict.process.marqueeBottom);
  };

  const updateTypewriterLang = (lang) => {
    const twEl = document.querySelector("[data-typewriter]");
    if (!twEl) return;
    const text = I18N[lang].who.title;
    twEl.dataset.typewriter = text;
    const sr = twEl.querySelector(".sr-only");
    const typed = twEl.querySelector("[data-tw-typed]");
    const rest = twEl.querySelector("[data-tw-rest]");
    if (sr) sr.textContent = text;
    if (twHasStarted) {
      if (twTimer) window.clearInterval(twTimer);
      if (typed) typed.textContent = text;
      if (rest) rest.textContent = "";
    } else {
      if (typed) typed.textContent = "";
      if (rest) rest.textContent = text;
    }
  };

  const langButtons = document.querySelectorAll("[data-set-lang]");
  const langPopup = document.getElementById("lang-popup");

  const applyLanguage = (lang, persist = true) => {
    const next = lang === "it" ? "it" : "en";
    currentLang = next;
    const dict = I18N[next];

    document.documentElement.lang = next;
    document.title = dict.metaTitle;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute("content", dict.metaDesc);

    langButtons.forEach((btn) => {
      btn.setAttribute("aria-pressed", btn.dataset.setLang === next ? "true" : "false");
    });

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const val = getPath(dict, el.dataset.i18n);
      if (typeof val === "string") el.textContent = val;
    });

    document.querySelectorAll("[data-i18n-html]").forEach((el) => {
      const val = getPath(dict, el.dataset.i18nHtml);
      if (typeof val === "string") el.innerHTML = val;
    });

    document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
      const val = getPath(dict, el.dataset.i18nPlaceholder);
      if (typeof val === "string") el.setAttribute("placeholder", val);
    });

    document.querySelectorAll("[data-i18n-aria]").forEach((el) => {
      const val = getPath(dict, el.dataset.i18nAria);
      if (typeof val === "string") el.setAttribute("aria-label", val);
    });

    renderWordLit(next);
    renderMarquee(next);
    updateTypewriterLang(next);

    if (typeof refreshHeroStage === "function") window.requestAnimationFrame(() => refreshHeroStage());
    if (typeof updateSkillClipLabels === "function") updateSkillClipLabels(next);
    if (typeof syncAudioLabels === "function") syncAudioLabels();

    document.querySelectorAll("[data-mascot-stage]").forEach((stage) => {
      if (stage.dataset.clicked === "true") return;
      const bubble = stage.querySelector("[data-mascot-bubble]");
      if (bubble) {
        bubble.textContent = dict.contacts.bubbleInitial;
      }
    });

    if (persist) {
      try {
        window.localStorage.setItem("edimd-lang", next);
      } catch {}
      if (langPopup) langPopup.hidden = true;
    }
  };

  /* ── 0. Initial language + offline Italy suggestion popup ────────────── */
  const urlParams = new URLSearchParams(window.location.search);
  const queryLang = urlParams.get("lang");
  const previewItPopup = urlParams.get("preview-it-popup") === "1";
  let savedLang = null;
  let promptDismissed = false;
  try {
    savedLang = window.localStorage.getItem("edimd-lang");
    promptDismissed = window.localStorage.getItem("edimd-lang-prompt") === "dismissed";
  } catch {}

  const initialLang = queryLang === "it" || queryLang === "en"
    ? queryLang
    : savedLang === "it" || savedLang === "en"
      ? savedLang
      : "en";

  applyLanguage(initialLang, false);

  langButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      xmasAudio()?.playUiClick();
      applyLanguage(btn.dataset.setLang, true);
    });
  });

  /* ── 0b. Christmas Edition Audio Toggle, Track Toast & First-Tap Unlock */
  const audioToggleBtns = Array.from(document.querySelectorAll("[data-audio-toggle]"));
  const audioCueBtn = document.querySelector("[data-audio-cue]");
  const trackToastEl = document.getElementById("xmas-track-toast");
  const trackCounterEl = trackToastEl ? trackToastEl.querySelector("[data-track-counter]") : null;
  const trackTitleEl = trackToastEl ? trackToastEl.querySelector("[data-track-title]") : null;
  const trackSubEl = trackToastEl ? trackToastEl.querySelector("[data-track-sub]") : null;
  const trackNextBtns = Array.from(document.querySelectorAll("[data-track-next]"));
  let audioCueDismissed = false;
  let trackToastTimer = 0;
  let trackToastPinned = false;

  const showTrackToast = (info) => {
    if (!trackToastEl || !info || !info.track) return;
    if (!info.enabled) {
      trackToastEl.hidden = true;
      return;
    }
    if (trackCounterEl) trackCounterEl.textContent = `xmas_player.exe · ${info.track.num}/${info.total}`;
    if (trackTitleEl) trackTitleEl.textContent = info.track.title;
    if (trackSubEl) trackSubEl.textContent = info.track.sub;
    trackToastEl.hidden = false;
    window.clearTimeout(trackToastTimer);
    if (!trackToastPinned) {
      trackToastTimer = window.setTimeout(() => {
        if (!trackToastPinned) trackToastEl.hidden = true;
      }, 4600);
    }
  };

  if (trackToastEl) {
    trackToastEl.addEventListener("mouseenter", () => {
      trackToastPinned = true;
      window.clearTimeout(trackToastTimer);
    });
    trackToastEl.addEventListener("mouseleave", () => {
      trackToastPinned = false;
      trackToastTimer = window.setTimeout(() => {
        if (!trackToastPinned) trackToastEl.hidden = true;
      }, 2200);
    });
  }

  const syncAudioUI = (isOn) => {
    const dict = I18N[currentLang].cta;
    const a = xmasAudio();
    const info = a && typeof a.getCurrentTrack === "function" ? a.getCurrentTrack() : null;
    audioToggleBtns.forEach((btn) => {
      btn.setAttribute("aria-pressed", isOn ? "true" : "false");
      btn.setAttribute("aria-label", isOn ? dict.audioOffAria : dict.audioOnAria);
      if (isOn && info && info.track) {
        btn.setAttribute("title", `${info.track.num}/${info.total} · ${info.track.title}`);
      } else {
        btn.setAttribute("title", dict.audioOnAria);
      }
    });
    if (audioCueBtn) {
      audioCueBtn.hidden = isOn || audioCueDismissed;
    }
    if (!isOn && trackToastEl) {
      trackToastEl.hidden = true;
    }
  };

  syncAudioLabels = () => {
    const a = xmasAudio();
    syncAudioUI(Boolean(a && a.isEnabled()));
  };

  const initAudioControls = () => {
    const a = xmasAudio();
    syncAudioUI(Boolean(a && a.isEnabled()));
    if (!a) return;

    a.onChange((isOn) => {
      if (isOn) audioCueDismissed = true;
      syncAudioUI(isOn);
    });

    if (typeof a.onTrackChange === "function") {
      a.onTrackChange((info) => {
        syncAudioUI(Boolean(info.enabled));
        showTrackToast(info);
      });
    }

    audioToggleBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        audioCueDismissed = true;
        a.toggle();
      });
    });

    if (audioCueBtn) {
      audioCueBtn.addEventListener("click", () => {
        audioCueDismissed = true;
        a.enable();
      });
    }

    trackNextBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        audioCueDismissed = true;
        a.nextTrack();
      });
    });

    // Returning visitors who previously enabled audio unlock cleanly on first gesture
    let savedAudioPref = null;
    try {
      savedAudioPref = window.localStorage.getItem("edimd-xmas-audio");
    } catch {}
    if (savedAudioPref === "on") {
      const unlockOnce = (e) => {
        if (
          e.target &&
          e.target.closest &&
          (e.target.closest("[data-audio-toggle]") ||
            e.target.closest("[data-audio-cue]") ||
            e.target.closest("[data-xmas-tree]") ||
            e.target.closest("[data-track-next]"))
        ) {
          return;
        }
        window.removeEventListener("pointerdown", unlockOnce, true);
        window.removeEventListener("keydown", unlockOnce, true);
        if (!a.isEnabled()) {
          audioCueDismissed = true;
          a.enable();
        }
      };
      window.addEventListener("pointerdown", unlockOnce, { capture: true, passive: true });
      window.addEventListener("keydown", unlockOnce, { capture: true, passive: true });
    }
  };

  initAudioControls();

  const isLikelyInItaly = () => {
    if (previewItPopup) return true;
    try {
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
      if (tz === "Europe/Rome") return true;
    } catch {}
    const langs = Array.isArray(navigator.languages) && navigator.languages.length
      ? navigator.languages
      : [navigator.language || ""];
    return langs.some((l) => String(l).toLowerCase().startsWith("it"));
  };

  const dismissPopup = () => {
    if (!langPopup) return;
    langPopup.hidden = true;
    try {
      window.localStorage.setItem("edimd-lang-prompt", "dismissed");
    } catch {}
  };

  if (langPopup) {
    const acceptBtn = document.getElementById("lang-popup-accept");
    const dismissBtn = document.getElementById("lang-popup-dismiss");
    const closeBtn = document.getElementById("lang-popup-close");

    if (acceptBtn) acceptBtn.addEventListener("click", () => applyLanguage("it", true));
    if (dismissBtn) dismissBtn.addEventListener("click", dismissPopup);
    if (closeBtn) closeBtn.addEventListener("click", dismissPopup);
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !langPopup.hidden) dismissPopup();
    });

    const shouldShowPopup =
      initialLang === "en" &&
      (previewItPopup || (!savedLang && !promptDismissed && !queryLang && isLikelyInItaly()));

    if (shouldShowPopup) {
      window.setTimeout(() => {
        if (currentLang === "en") langPopup.hidden = false;
      }, 900);
    }
  }

  /* ── 1. Header scroll state, 48-step progress & active nav ───────────── */
  const header = document.getElementById("site-header");
  const progressBar = document.getElementById("scroll-progress");
  const navLinks = Array.from(document.querySelectorAll(".desktop-nav .nav-link"));
  const sectionIds = ["hero", "about", "who-we-are", "projects", "skills", "process", "contacts"];

  let rafScroll = 0;
  const updateHeaderScroll = () => {
    rafScroll = 0;
    const scrollMax = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = scrollMax > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollMax)) : 0;
    const stepped = Math.round(48 * ratio) / 48;
    if (header) header.classList.toggle("is-scrolled", window.scrollY > 16);
    if (progressBar) progressBar.style.transform = `scaleX(${stepped})`;
  };

  const onScroll = () => {
    if (!rafScroll) rafScroll = window.requestAnimationFrame(updateHeaderScroll);
  };

  updateHeaderScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });

  if ("IntersectionObserver" in window) {
    const observed = sectionIds.map((id) => document.getElementById(id)).filter(Boolean);
    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.id;
          navLinks.forEach((link) => {
            if (link.getAttribute("href") === `#${id}`) {
              link.setAttribute("aria-current", "true");
            } else {
              link.removeAttribute("aria-current");
            }
          });
        });
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    observed.forEach((el) => spy.observe(el));
  }

  /* ── 2. Mobile Menu Drawer ───────────────────────────────────────────── */
  const menuToggle = document.getElementById("menu-toggle");
  const mobileMenu = document.getElementById("mobile-menu");
  const menuClose = document.getElementById("menu-close");

  const closeMobileMenu = (restoreFocus = false) => {
    if (!mobileMenu || !menuToggle) return;
    mobileMenu.hidden = true;
    menuToggle.setAttribute("aria-expanded", "false");
    document.body.style.overflow = "";
    if (restoreFocus) menuToggle.focus({ preventScroll: true });
  };

  const openMobileMenu = () => {
    if (!mobileMenu || !menuToggle) return;
    mobileMenu.hidden = false;
    menuToggle.setAttribute("aria-expanded", "true");
    document.body.style.overflow = "hidden";
    if (menuClose) menuClose.focus({ preventScroll: true });
  };

  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener("click", openMobileMenu);
    if (menuClose) menuClose.addEventListener("click", () => closeMobileMenu(true));
    mobileMenu.querySelectorAll("a[href^='#']").forEach((a) => {
      a.addEventListener("click", () => closeMobileMenu(false));
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !mobileMenu.hidden) {
        closeMobileMenu(true);
      }
    });
  }

  /* ── 2b. Christmas Edition Interactions (#1 Lights, #6 Tree, #10 Sparks) ─ */
  const spawnDomPixelBurst = (anchorEl, colors = ["#ffd600", "#f54e00", "#ffffff", "#2cc97e"]) => {
    if (!anchorEl || prefersReducedMotion) return;
    const r = anchorEl.getBoundingClientRect();
    const cx = r.left + r.width * 0.5;
    const cy = r.top + r.height * 0.35;
    for (let i = 0; i < 12; i += 1) {
      const sp = document.createElement("span");
      sp.className = "xmas-spark";
      const ang = (Math.PI * 2 * i) / 12 + (Math.random() - 0.5) * 0.3;
      const dist = 24 + Math.random() * 34;
      sp.style.left = `${Math.round(cx)}px`;
      sp.style.top = `${Math.round(cy)}px`;
      sp.style.backgroundColor = colors[i % colors.length];
      sp.style.setProperty("--sx", `${Math.round(Math.cos(ang) * dist)}px`);
      sp.style.setProperty("--sy", `${Math.round(Math.sin(ang) * dist - 14)}px`);
      document.body.appendChild(sp);
      window.setTimeout(() => sp.remove(), 720);
    }
  };

  const xmasLightsEl = document.querySelector("[data-xmas-lights]");
  const BULB_PALETTE = [
    { col: "#f54e00", glow: "rgba(245, 78, 0, 0.50)" },
    { col: "#2cc97e", glow: "rgba(44, 201, 126, 0.50)" },
    { col: "#ffd600", glow: "rgba(255, 214, 0, 0.55)" },
    { col: "#28cdff", glow: "rgba(40, 205, 255, 0.50)" },
  ];
  let xmasBulbCount = 0;
  const buildXmasLights = () => {
    if (!xmasLightsEl) return;
    const count = Math.max(10, Math.min(34, Math.floor(window.innerWidth / 46)));
    if (count === xmasBulbCount) return;
    xmasBulbCount = count;
    const frag = document.createDocumentFragment();
    for (let i = 0; i < count; i += 1) {
      const b = document.createElement("span");
      b.className = "xmas-bulb";
      const p = BULB_PALETTE[i % BULB_PALETTE.length];
      b.style.setProperty("--bulb-col", p.col);
      b.style.setProperty("--bulb-glow", p.glow);
      b.style.setProperty("--bulb-delay", `${-((i % 4) * 0.4).toFixed(2)}s`);
      frag.appendChild(b);
    }
    xmasLightsEl.textContent = "";
    xmasLightsEl.appendChild(frag);
  };
  buildXmasLights();
  window.addEventListener("resize", buildXmasLights, { passive: true });
  window.addEventListener(
    "scroll",
    () => {
      if (!xmasLightsEl) return;
      const shift = Math.floor(window.scrollY / 90) % 4;
      const bulbs = xmasLightsEl.children;
      for (let i = 0; i < bulbs.length; i += 1) {
        const p = BULB_PALETTE[(i + shift) % BULB_PALETTE.length];
        bulbs[i].style.setProperty("--bulb-col", p.col);
        bulbs[i].style.setProperty("--bulb-glow", p.glow);
      }
    },
    { passive: true }
  );

  const xmasTrees = Array.from(document.querySelectorAll("[data-xmas-tree]"));
  const treeHintEl = document.getElementById("xmas-tree-hint");
  const treeHintTextEl = document.getElementById("xmas-tree-hint-text");
  const treeHintDotsEl = document.getElementById("xmas-tree-hint-dots");
  const toastProgressEl = document.getElementById("xmas-toast-progress");
  const toastGiftLinkEl = document.getElementById("xmas-toast-gift-link");
  const giftBackdropEl = document.getElementById("xmas-gift-backdrop");
  const giftBarEl = document.getElementById("xmas-gift-bar");
  const giftTitleEl = document.getElementById("xmas-gift-title");
  const giftDescEl = document.getElementById("xmas-gift-desc");
  const giftCtaEl = document.getElementById("xmas-gift-cta");
  const giftLaterEl = document.getElementById("xmas-gift-later");
  const giftCloseEl = document.getElementById("xmas-gift-close");

  const GIFT_TAPS_REQUIRED = 3;
  let treeTapCount = 0;
  let giftUnlocked = false;
  try {
    if (window.localStorage.getItem("edimd-xmas-gift-unlocked") === "1") {
      giftUnlocked = true;
      treeTapCount = GIFT_TAPS_REQUIRED;
    }
  } catch {}

  const syncGiftUI = () => {
    const isIt = currentLang === "it";
    const clamped = Math.min(GIFT_TAPS_REQUIRED, treeTapCount);
    const rem = Math.max(0, GIFT_TAPS_REQUIRED - clamped);

    if (treeHintEl) {
      treeHintEl.classList.toggle("is-unlocked", giftUnlocked);
    }
    if (treeHintTextEl) {
      if (giftUnlocked) {
        treeHintTextEl.textContent = isIt ? "regalo ↓" : "gift ↓";
      } else if (clamped === 0) {
        treeHintTextEl.textContent = isIt ? "tocca ×3" : "tap ×3";
      } else if (rem === 2) {
        treeHintTextEl.textContent = isIt ? "mancano 2!" : "2 left!";
      } else {
        treeHintTextEl.textContent = isIt ? "manca 1!" : "1 left!";
      }
    }
    if (treeHintDotsEl) {
      Array.from(treeHintDotsEl.children).forEach((dot, i) => {
        dot.classList.toggle("is-lit", i < clamped);
      });
    }
    if (toastProgressEl) {
      toastProgressEl.hidden = giftUnlocked;
      if (!giftUnlocked) {
        toastProgressEl.textContent = isIt
          ? `tocca l'albero ×3 per il regalo (${clamped}/3)`
          : `tap tree ×3 for a gift (${clamped}/3)`;
      }
    }
    if (toastGiftLinkEl) {
      toastGiftLinkEl.hidden = !giftUnlocked;
      toastGiftLinkEl.textContent = isIt
        ? "apri il regalo MP3 gratis (11 brani) ↓"
        : "open free MP3 gift (11 tracks) ↓";
    }
    if (giftBarEl) {
      giftBarEl.textContent = isIt ? "xmas_gift.exe · SBLOCCATO!" : "xmas_gift.exe · UNLOCKED!";
    }
    if (giftTitleEl) {
      giftTitleEl.textContent = isIt ? "Regalo di Natale sbloccato!" : "Xmas Gift Unlocked!";
    }
    if (giftDescEl) {
      giftDescEl.textContent = isIt
        ? "Hai trovato il regalo nascosto con 3 tap sull'albero: ascolta e scarica gratis tutte le 11 tracce natalizie 0% copyright fatte con gli agenti AI."
        : "You found the secret 3-tap tree gift: listen and download all 11 free 0% copyright Christmas tracks composed locally by AI agents.";
    }
    if (giftCtaEl) {
      giftCtaEl.textContent = isIt ? "apri gli MP3 gratis ↓" : "open free MP3 pack ↓";
    }
    if (giftLaterEl) {
      giftLaterEl.textContent = isIt ? "continua sul sito" : "keep exploring";
    }
  };

  const openGiftModal = () => {
    if (!giftBackdropEl) return;
    syncGiftUI();
    giftBackdropEl.hidden = false;
  };

  const closeGiftModal = () => {
    if (!giftBackdropEl) return;
    giftBackdropEl.hidden = true;
  };

  if (giftCloseEl) giftCloseEl.addEventListener("click", closeGiftModal);
  if (giftLaterEl) giftLaterEl.addEventListener("click", closeGiftModal);
  if (giftBackdropEl) {
    giftBackdropEl.addEventListener("click", (e) => {
      if (e.target === giftBackdropEl) closeGiftModal();
    });
  }
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && giftBackdropEl && !giftBackdropEl.hidden) closeGiftModal();
  });

  // Keep gift copy synced whenever user switches EN/IT
  const prevSyncAudioLabels = syncAudioLabels;
  syncAudioLabels = () => {
    if (typeof prevSyncAudioLabels === "function") prevSyncAudioLabels();
    syncGiftUI();
  };
  syncGiftUI();

  let treeLightModeIdx = 0;
  const treeLightModes = ["twinkle", "party"];
  xmasTrees.forEach((treeBtn) => {
    treeBtn.addEventListener("click", () => {
      treeLightModeIdx = (treeLightModeIdx + 1) % treeLightModes.length;
      const nextMode = treeLightModes[treeLightModeIdx];
      xmasTrees.forEach((t) => {
        t.dataset.mode = nextMode;
      });
      spawnDomPixelBurst(treeBtn, ["#ffd600", "#ffffff", "#2cc97e", "#f54e00", "#28cdff"]);
      audioCueDismissed = true;

      // 3-tap secret Christmas gift unlock!
      const wasUnlocked = giftUnlocked;
      treeTapCount += 1;
      if (treeTapCount >= GIFT_TAPS_REQUIRED) {
        giftUnlocked = true;
        try {
          window.localStorage.setItem("edimd-xmas-gift-unlocked", "1");
        } catch {}
      }
      syncGiftUI();

      if (!wasUnlocked && giftUnlocked) {
        // Big double confetti burst + open pixel Christmas gift window!
        window.setTimeout(() => {
          spawnDomPixelBurst(treeBtn, ["#B6F23C", "#ffd600", "#f54e00", "#28cdff", "#ffffff"]);
        }, 120);
        window.setTimeout(openGiftModal, 260);
      } else if (wasUnlocked && treeTapCount % 3 === 0) {
        // Every 3 extra taps re-offers the gift modal cleanly
        openGiftModal();
      }

      const a = xmasAudio();
      if (a && typeof a.nextTrack === "function") {
        a.nextTrack().then(() => a.playTreeClick());
      } else {
        a?.playTreeClick();
      }
    });
  });

  /* ── 3. Contact Mascot & Hero Platformer Cutscene (raspy-inspired) ───── */
  document.querySelectorAll("[data-mascot-stage]").forEach((stage) => {
    const btn = stage.querySelector("[data-mascot-kickflip]");
    const flip = stage.querySelector(".mascot-flip");
    const bubbleText = stage.querySelector("[data-mascot-bubble]");
    const live = stage.querySelector("[data-mascot-live]");
    let idx = 0;

    if (!btn || !flip) return;
    btn.addEventListener("click", () => {
      stage.dataset.clicked = "true";
      if (!prefersReducedMotion) {
        flip.classList.remove("is-ollie");
        void flip.offsetWidth;
        flip.classList.add("is-ollie");
      }
      spawnDomPixelBurst(btn, ["#ffd600", "#f7931a", "#ffffff", "#28cdff", "#f54e00"]);
      xmasAudio()?.playEdiContact(idx);
      const replies = I18N[currentLang].mascotReplies;
      const nextMsg = replies[idx % replies.length];
      idx += 1;
      if (bubbleText) bubbleText.textContent = nextMsg;
      if (live) live.textContent = `${I18N[currentLang].mascotLivePrefix} ${nextMsg}`;
    });
  });

  const heroStageEl = document.querySelector("[data-hero-stage]");
  const heroCanvas = heroStageEl ? heroStageEl.querySelector("[data-hero-canvas]") : null;
  const heroSnowCanvas = heroStageEl ? heroStageEl.querySelector("[data-hero-snow]") : null;
  if (heroStageEl && heroCanvas) {
    const ctx = heroCanvas.getContext("2d");
    const headerEl = document.querySelector(".site-header");
    let snowEngine = null;

    const initSnowEngine = () => {
      if (snowEngine || !heroSnowCanvas || typeof window.createHeroSnowThree !== "function") return;
      snowEngine = window.createHeroSnowThree(heroSnowCanvas);
      if (snowEngine && stageW > 0 && stageH > 0) {
        snowEngine.resize(stageW, stageH);
        registerSnowSurfaces();
      }
    };
    window.addEventListener("hero-snow-ready", initSnowEngine);

    const SPRITE_SPEC = {
      stand: { src: "./assets/sprites/edi-stand.png", frames: 1, w: 45, h: 86 },
      walk: { src: "./assets/sprites/edi-walk.png", frames: 8, w: 55, h: 87 },
      jump: { src: "./assets/sprites/edi-jump.png", frames: 3, w: 55, h: 87 },
      type: { src: "./assets/sprites/edi-type.png", frames: 4, w: 45, h: 86 },
      scratch: { src: "./assets/sprites/edi-scratch.png", frames: 4, w: 45, h: 86 },
      cheer: { src: "./assets/sprites/edi-cheer.png", frames: 4, w: 55, h: 86 },
      dance: { src: "./assets/sprites/edi-dance.png", frames: 12, w: 55, h: 86 },
      snowboard: { src: "./assets/sprites/edi-snowboard.png", frames: 4, w: 55, h: 94 },
      snowboardBack: { src: "./assets/sprites/edi-snowboard-back.png", frames: 1, w: 55, h: 94 },
      fallen: { src: "./assets/sprites/edi-fallen.png", frames: 1, w: 88, h: 80 },
      board: { src: "./assets/sprites/snowboard.png", frames: 1, w: 48, h: 14 },
    };

    const sprites = {};
    let loadedCount = 0;
    const totalSprites = Object.keys(SPRITE_SPEC).length;

    // Offscreen scratch canvas for raspy hologram shader
    const holoCanvas = document.createElement("canvas");
    holoCanvas.width = 64;
    holoCanvas.height = 96;
    const holoCtx = holoCanvas.getContext("2d", { willReadFrequently: true });

    const DUST_COLORS = ["#d8d0c2", "#beb8ac", "#e8e0d2", "#a8a298"];
    const SPARK_COLORS = ["#f54e00", "#2cc97e", "#ffd600", "#28cdff", "#f050be", "#26251e"];
    const CONFETTI_COLORS = ["#2cc97e", "#f54e00", "#ffd600", "#28cdff", "#26251e"];
    const CODE_MOTE_COLORS = ["#2cc97e", "#28cdff", "#f54e00"];

    const pseudo = (index, salt) => {
      const val = Math.sin(index * 12.9898 + salt * 78.233) * 43758.5453;
      return val - Math.floor(val);
    };

    // Choreographed loop segments: exact word/char platforms + word-gap jumps + Bitcoin farming on "B"
    // line1 chars: 0:V 1:I 2:B 3:E | [space] | 4:F 5:I 6:R 7:S 8:T
    // line2 chars: 0:C 1:O 2:D 3:E | [space] | 4:F 5:O 6:L 7:L 8:O 9:W 10:S
    const SEQUENCE = [
      { kind: "holo_in", plat: "floor", u: 0.14, facing: 1, dur: 1.35 },
      { kind: "walk", plat: "floor", u0: 0.14, u1: 0.34, dur: 0.95 },
      // Regular bottom-to-top CTA climb on smartphone (explore -> let's talk), side-by-side on desktop (let's talk -> explore)
      { kind: "jump", from: { plat: "floor", u: 0.34 }, to: { plat: "ctaFirst", u: 0.30 }, dur: 0.56, lift: 34 },
      { kind: "walk", plat: "ctaFirst", u0: 0.30, u1: 0.80, dur: 0.45 },
      { kind: "jump", from: { plat: "ctaFirst", u: 0.80 }, to: { plat: "ctaSecond", u: 0.24 }, dur: 0.54, lift: 36 },
      { kind: "walk", plat: "ctaSecond", u0: 0.24, u1: 0.78, dur: 0.44 },
      // Jump up onto "W" of FOLLOWS
      { kind: "jump", from: { plat: "ctaSecond", u: 0.78 }, to: { line: "line2", char: 9 }, dur: 0.66, lift: 44 },
      // Walk left along FOLLOWS (W -> F), stopping right before the word space
      { kind: "walk_chars", line: "line2", fromChar: 9, toChar: 4, dur: 1.15 },
      // Crisp jump across the word gap between FOLLOWS (F) and CODE (E)
      { kind: "jump", from: { line: "line2", char: 4 }, to: { line: "line2", char: 3 }, dur: 0.44, lift: 24 },
      // Walk left along CODE (E -> O)
      { kind: "walk_chars", line: "line2", fromChar: 3, toChar: 1, dur: 0.56 },
      { kind: "scratch", target: { line: "line2", char: 1 }, facing: 1, dur: 0.95 },
      // Jump up from CODE (O) onto VIBE (V)
      { kind: "jump", from: { line: "line2", char: 1 }, to: { line: "line1", char: 0 }, dur: 0.62, lift: 38 },
      // Walk right from V -> I -> B
      { kind: "walk_chars", line: "line1", fromChar: 0, toChar: 2, dur: 0.56 },
      // Farm Bitcoin by stomping 4 times on the "B" of VIBE! (Easter egg: "hodl" + PC "+1..4 BTC")
      { kind: "farm_btc", target: { line: "line1", char: 2 }, facing: 1, hops: 4, dur: 2.35 },
      // Step from B -> E, stopping at the edge before the word space
      { kind: "walk_chars", line: "line1", fromChar: 2, toChar: 3, dur: 0.28 },
      // Crisp jump across the word gap between VIBE (E) and FIRST (F)
      { kind: "jump", from: { line: "line1", char: 3 }, to: { line: "line1", char: 4 }, dur: 0.44, lift: 26 },
      // Walk right along FIRST (F -> R)
      { kind: "walk_chars", line: "line1", fromChar: 4, toChar: 6, dur: 0.56 },
      // Jump up from FIRST (R) onto the summit badge
      { kind: "jump", from: { line: "line1", char: 6 }, to: { plat: "badge", u: 0.50 }, dur: 0.62, lift: 36 },
      { kind: "type", target: { plat: "badge", u: 0.50 }, facing: 1, dur: 2.05 },
      { kind: "cheer", target: { plat: "badge", u: 0.50 }, facing: 1, dur: 2.15, hud: "hudShip", hudColor: "#f54e00", fx: "rocket" },
      // ── ACT 2: THREE.JS SURFACE-BOUND SNOW + REAL GRAVITY DESCENT + HORIZONTAL 360° ──
      { kind: "snow_build", target: { plat: "badge", u: 0.50 }, facing: -1, dur: 2.80 },
      { kind: "strap_board", target: { plat: "badge", u: 0.16 }, facing: 1, dur: 1.25 },
      { kind: "slope_morph", target: { plat: "badge", u: 0.16 }, facing: 1, dur: 2.05 },
      { kind: "phys_run", dur: 20.0 }, // Driven by real gravity & surface contact; advances cleanly upon wipeout
      { kind: "dizzy_stars", dur: 2.05 },
      { kind: "pop_up_dance", dur: 2.30, hud: "hudNailed", hudColor: "#2cc97e" },
      { kind: "alpine_reset", dur: 1.85 },
      { kind: "holo_out", target: { plat: "floor", u: 0.14 }, facing: 1, dur: 0.95 },
      { kind: "pause", target: { plat: "floor", u: 0.14 }, facing: 1, dur: 0.45 },
    ];

    let stageW = 0;
    let stageH = 0;
    let headerBottom = 64;
    let spriteScale = 1;
    let platforms = {};
    let solidSurfaces = [];
    let charMaps = { line1: [], line2: [] };
    let alpineGeo = null;

    const particles = [];
    const btcCoins = [];
    let pcToast = null; // { count, age, maxAge, bumpAge, anchorX, anchorY, facing }
    let activeRocket = null;
    let activeConfetti = null;
    let detachedBoard = null; // { mode: "fly"|"stuck", x, y, vx, vy, rot, omega, floorY, alpha }
    let steppedCharEl = null;
    let steppedElTimer = 0;
    let steppedElRef = null;
    let btcHitTimer = 0;
    let btcHitEl = null;
    let typingBadgeOn = false;

    // Alpine environment & real 2D gravity physics state
    let snowOpacity = 0;
    let snowFallRate = 0;
    let slopeMorph = 0;
    let isAlpineApplied = false;
    let sparkAccum = 0;
    let phys = null;
    // Live damped spring state for snow-weight sag & tilt on the badge + Option B 4-block rigid-body solver
    let badgeLiveY = 0;
    let badgeLiveRad = 0;
    let badgeVelY = 0;
    let badgeVelRad = 0;
    let badgeFreezeProgress = 0;
    let badgeShattered = false;
    const makeBlockDyn = () => ({ x: 0, vx: 0, y: 0, vy: 0, ang: 0, vAng: 0 });
    const wordDyn = {
      first: makeBlockDyn(),
      vibe: makeBlockDyn(),
      code: makeBlockDyn(),
      follows: makeBlockDyn(),
      explore: makeBlockDyn(),
    };
    const resetWordDyn = () => {
      Object.values(wordDyn).forEach((b) => {
        b.x = 0;
        b.vx = 0;
        b.y = 0;
        b.vy = 0;
        b.ang = 0;
        b.vAng = 0;
      });
    };
    let mobVibeActive = 0;
    let mobSubCleared = 0;
    let mobCodeActive = 0;
    let mobExploreActive = 0;
    let mobBoxDrop = 0;
    let rampsSeeded = false;
    // Rider knee compression / weight-absorption damped spring
    let kneeComp = 0;
    let kneeVel = 0;
    let kneeTarget = 0;

    const triggerKneeLanding = (impactVy) => {
      const mag = Math.max(0.75, Math.min(3.1, Math.abs(impactVy) * 0.0052));
      kneeVel += mag;
    };
    const triggerKneeTakeoff = (popPower = 2.1) => {
      kneeVel -= popPower;
    };

    const heroSubEl = heroStageEl.querySelector(".hero-sub");
    let subCharItems = []; // { el, ch, freezeAt, dropAt, frozen, dropped }
    let lastSubText = "";

    const rebuildSubChars = () => {
      if (!heroSubEl) return;
      const hasSpans = Boolean(heroSubEl.querySelector(".hero-sub__char"));
      const currentText = hasSpans
        ? (heroSubEl.getAttribute("aria-label") || heroSubEl.textContent).trim()
        : heroSubEl.textContent.trim();
      if (hasSpans && currentText === lastSubText && subCharItems.length) return;
      lastSubText = currentText;
      heroSubEl.setAttribute("aria-label", currentText);
      heroSubEl.textContent = "";

      const words = currentText.split(" ");
      const items = [];
      let charCounter = 0;
      const frag = document.createDocumentFragment();
      words.forEach((word, wi) => {
        const wSpan = document.createElement("span");
        wSpan.className = "hero-sub__word";
        wSpan.setAttribute("aria-hidden", "true");
        for (let ci = 0; ci < word.length; ci += 1) {
          const ch = word[ci];
          const cSpan = document.createElement("span");
          cSpan.className = "hero-sub__char";
          cSpan.textContent = ch;
          wSpan.appendChild(cSpan);
          const jitter = pseudo(charCounter, 73);
          items.push({
            el: cSpan,
            ch,
            order: charCounter,
            jitter,
            frozen: false,
            dropped: false,
          });
          charCounter += 1;
        }
        frag.appendChild(wSpan);
        if (wi < words.length - 1) frag.appendChild(document.createTextNode(" "));
      });
      heroSubEl.appendChild(frag);

      const total = Math.max(1, items.length);
      items.forEach((it, idx) => {
        const norm = idx / total;
        it.freezeAt = Math.min(0.96, norm * 0.52 + it.jitter * 0.44);
        it.dropAt = Math.min(0.96, norm * 0.42 + it.jitter * 0.54);
      });
      subCharItems = items;
    };

    const resetSubChars = () => {
      for (let i = 0; i < subCharItems.length; i += 1) {
        const it = subCharItems[i];
        it.frozen = false;
        it.dropped = false;
        it.el.classList.remove("is-frozen", "is-dropped");
      }
    };

    const updateSubFreezeCascade = (freezePhase, dropPhase) => {
      if (!subCharItems.length || !heroStageEl) return;
      let hRect = null;
      let fontSize = 16;
      for (let i = 0; i < subCharItems.length; i += 1) {
        const it = subCharItems[i];
        if (!it.frozen && freezePhase >= it.freezeAt) {
          it.frozen = true;
          it.el.classList.add("is-frozen");
        }
        if (!it.dropped && dropPhase >= it.dropAt) {
          if (!hRect) {
            hRect = heroStageEl.getBoundingClientRect();
            const cs = window.getComputedStyle(heroSubEl);
            fontSize = parseFloat(cs.fontSize) || 16;
          }
          const r = it.el.getBoundingClientRect();
          const cx = r.left - hRect.left + r.width * 0.5;
          const cy = r.top - hRect.top + r.height * 0.5;
          it.dropped = true;
          it.el.classList.add("is-dropped");
          xmasAudio()?.playFrozenDrop();
          if (snowEngine) {
            snowEngine.dropFrozenChar(it.ch, cx, cy, fontSize);
          }
        }
      }
    };

    rebuildSubChars();

    const setBadgeVisualState = (mode) => {
      const el = platforms.badge ? platforms.badge.el : null;
      if (!el) return;
      el.classList.toggle("is-freezing", mode === "freezing");
      el.classList.toggle("is-shattered", mode === "shattered");
      if (mode === "restore") {
        el.classList.remove("is-freezing", "is-shattered");
        el.classList.remove("is-holo-restore");
        void el.offsetWidth;
        el.classList.add("is-holo-restore");
      } else if (mode === "normal") {
        el.classList.remove("is-freezing", "is-shattered", "is-holo-restore");
      }
      if (mode !== "freezing") {
        heroStageEl.style.removeProperty("--badge-shake-x");
        heroStageEl.style.removeProperty("--badge-shake-y");
      }
    };

    const easeInOutCubic = (v) => (v < 0.5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2);

    const emitSnowBurst = (x, y, count = 14, spreadVx = 76, upVy = 72) => {
      if (snowEngine) {
        snowEngine.emitSnowBurst(x, y, count, spreadVx, upVy);
        return;
      }
      const colors = ["#ffffff", "#edf7fc", "#d4e9f7"];
      for (let i = 0; i < count; i += 1) {
        const r1 = Math.random();
        const r2 = Math.random();
        particles.push({
          kind: "snow",
          x: x + (r1 - 0.5) * 16,
          y: y - 2 - r2 * 8,
          vx: (r1 - 0.5) * spreadVx * 2,
          vy: -(18 + r2 * upVy),
          age: 0,
          life: 0.48 + r2 * 0.34,
          size: Math.max(2, Math.round((2 + (i % 3)) * Math.max(0.75, spriteScale))),
          color: colors[i % colors.length],
        });
      }
    };

    const emitPowderSpray = (x, y, dirX = 1) => {
      if (snowEngine) {
        snowEngine.emitPowderSpray(x, y, dirX, 1.1);
        return;
      }
      const sign = dirX >= 0 ? 1 : -1;
      particles.push({
        kind: "snow",
        x: x + sign * 10 * spriteScale,
        y: y - 3,
        vx: sign * (24 + Math.random() * 40),
        vy: -(22 + Math.random() * 34),
        age: 0,
        life: 0.4,
        size: Math.max(2, Math.round(3 * spriteScale)),
        color: "#ffffff",
      });
    };

    const emitRailSparks = (x, y, dirX = -1) => {
      if (snowEngine) {
        snowEngine.emitRailSparks(x, y, dirX);
        return;
      }
      const sign = dirX >= 0 ? 1 : -1;
      particles.push({
        kind: "spark",
        x: x + sign * 6,
        y: y - 1,
        vx: sign * (42 + Math.random() * 68),
        vy: -(26 + Math.random() * 46),
        age: 0,
        life: 0.28,
        size: Math.max(2, Math.round(3 * spriteScale)),
        color: "#f54e00",
      });
    };

    const setBoxGrinding = (on) => {
      if (platforms.ctaTalk && platforms.ctaTalk.el) {
        platforms.ctaTalk.el.classList.toggle("is-grinding", Boolean(on));
      }
    };

    const registerSnowSurfaces = () => {
      if (!snowEngine || !platforms.floor) return;
      const specs = [];
      const isMob = stageW < 640;
      if (platforms.badge) {
        specs.push({
          id: "badge",
          kind: "badge",
          cx: (platforms.badge.left + platforms.badge.right) * 0.5,
          cy: platforms.badge.y,
          width: platforms.badge.right - platforms.badge.left + 12,
          angle: 0,
          bins: 26,
          maxH: isMob ? 9 : 13,
          z: 8,
        });
      }
      ["line1", "line2"].forEach((key, lineIdx) => {
        const chars = charMaps[key] || [];
        for (let i = 0; i < chars.length; i += 1) {
          const ch = chars[i];
          const isRampChar =
            (key === "line1" && i >= 6) ||
            (key === "line2" && (i <= 2 || i >= 9));
          specs.push({
            id: `${key}-${i}`,
            kind: "letter",
            cx: ch.cx,
            cy: ch.y,
            width: Math.max(12, ch.right - ch.left + 2),
            angle: 0,
            bins: 10,
            maxH: isMob
              ? (isRampChar ? 11 : lineIdx === 0 ? 9 : 7)
              : (isRampChar ? 16 : lineIdx === 0 ? 14 : 10),
            z: 6 - lineIdx,
          });
        }
      });
      // Grounded snow-drift joint fillets bridging ONLY the narrow interlocked word notches (VIBE/FIRST, CODE/FOLLOWS)
      specs.push({
        id: "joint-vibe-first",
        kind: "joint",
        enabled: false,
        cx: stageW * 0.5,
        cy: platforms.line1 ? platforms.line1.y : 240,
        width: 24,
        angle: 0,
        bins: 10,
        maxH: isMob ? 9 : 13,
        z: 6,
      });
      specs.push({
        id: "joint-code-follows",
        kind: "joint",
        enabled: false,
        cx: stageW * 0.5,
        cy: platforms.line2 ? platforms.line2.y : 310,
        width: 24,
        angle: 0,
        bins: 12,
        maxH: isMob ? 11 : 16,
        z: 5,
      });
      if (platforms.ctaTalk) {
        specs.push({
          id: "cta-talk",
          kind: "cta",
          cx: (platforms.ctaTalk.left + platforms.ctaTalk.right) * 0.5,
          cy: platforms.ctaTalk.y,
          width: platforms.ctaTalk.right - platforms.ctaTalk.left + 12,
          angle: 0,
          bins: 20,
          maxH: isMob ? 7 : 10,
          z: 5,
        });
      }
      if (platforms.ctaExplore) {
        specs.push({
          id: "cta-explore",
          kind: "cta",
          cx: (platforms.ctaExplore.left + platforms.ctaExplore.right) * 0.5,
          cy: platforms.ctaExplore.y,
          width: platforms.ctaExplore.right - platforms.ctaExplore.left + 6,
          angle: 0,
          bins: 16,
          maxH: isMob ? 5 : 7,
          z: 4,
        });
      }
      specs.push({
        id: "floor",
        kind: "floor",
        cx: (platforms.floor.left + platforms.floor.right) * 0.5,
        cy: platforms.floor.y,
        width: platforms.floor.right - platforms.floor.left + 16,
        angle: 0,
        bins: 96,
        maxH: isMob ? 18 : 26,
        z: 2,
      });
      snowEngine.setSurfaces(specs);
    };

    // Sculpt wind-packed snow ramps, halfpipe valley cushion & landing pillows strictly onto real letters & floor
    const seedOptionBSnowRamps = () => {
      if (!snowEngine || !alpineGeo) return;
      const isMob = stageW < 640;
      if (isMob) {
        // Cushioned snow landing pillow on R-S-T of FIRST
        snowEngine.setSurfaceRamp("line1-6", 5.5, 7.5, 0.7, 1.5);
        snowEngine.setSurfaceRamp("line1-7", 7.5, 9.0, 0.5, 1.6);
        snowEngine.setSurfaceRamp("line1-8", 8.0, 6.0, 0.3, 1.2);
        // Halfpipe drop-in cushion on O-D-E of CODE (curves smoothly into the V-valley!)
        snowEngine.setSurfaceRamp("line2-1", 6.0, 8.2, 0.65, 1.4);
        snowEngine.setSurfaceRamp("line2-2", 7.5, 9.5, 0.75, 1.6);
        snowEngine.setSurfaceRamp("line2-3", 9.0, 10.5, 0.85, 1.5);
        // Upward snow kicker lip on W-S of FOLLOWS (launches right into the 360°!)
        snowEngine.setSurfaceRamp("line2-9", 5.5, 8.5, 0.85, 1.4);
        snowEngine.setSurfaceRamp("line2-10", 8.5, 11.0, 0.92, 1.6);
        // Landing pillow on high-right side of explore projects
        snowEngine.setSurfaceRamp("cta-explore", 3.2, 5.8, 0.80, 1.4);
        // Left-side floor snow pillows catching Edi's left wipeout & planted snowboard!
        snowEngine.seedFloorMound(alpineGeo.wipePos.x, 82, 13);
        snowEngine.seedFloorMound(alpineGeo.boardStuckPos.x, 54, 12);
      } else {
        // Desktop landing pillow on R-S-T of FIRST
        snowEngine.setSurfaceRamp("line1-6", 8.5, 11.0, 0.65, 2.0);
        snowEngine.setSurfaceRamp("line1-7", 11.0, 12.5, 0.5, 2.2);
        snowEngine.setSurfaceRamp("line1-8", 11.5, 9.0, 0.3, 1.5);
        // Halfpipe drop-in & transition cushion on O-D-E of CODE
        snowEngine.setSurfaceRamp("line2-1", 9.5, 12.0, 0.6, 2.0);
        snowEngine.setSurfaceRamp("line2-2", 11.5, 13.5, 0.75, 2.2);
        snowEngine.setSurfaceRamp("line2-3", 13.0, 14.5, 0.88, 2.0);
        // Wind-packed upward launch kicker lip on W-S of FOLLOWS (launches high-right into 360°!)
        snowEngine.setSurfaceRamp("line2-9", 8.5, 12.2, 0.82, 1.8);
        snowEngine.setSurfaceRamp("line2-10", 12.2, 15.5, 0.92, 2.2);
        // Cushioned snow landing pillow on high-right side of explore projects
        snowEngine.setSurfaceRamp("cta-explore", 4.5, 7.2, 0.82, 1.8);
        // Left-side floor snow mounds catching Edi's left wipeout & detached snowboard!
        snowEngine.seedFloorMound(alpineGeo.wipePos.x, 180, 20);
        snowEngine.seedFloorMound(alpineGeo.boardStuckPos.x, 110, 17);
      }
    };

    const getBlockSnowLoad = (lineKey, startIdx, endIdx) => {
      if (!snowEngine) return { mass: 0, torque: 0 };
      let massSum = 0;
      let momentSum = 0;
      const count = Math.max(1, endIdx - startIdx + 1);
      for (let i = startIdx; i <= endIdx; i += 1) {
        const ld = snowEngine.getSurfaceLoad(`${lineKey}-${i}`);
        const uSigned = count > 1 ? ((i - startIdx) / (count - 1)) * 2 - 1 : 0;
        massSum += ld.mass;
        momentSum += ld.mass * uSigned + ld.torque * 0.25;
      }
      return {
        mass: Math.min(1, massSum / count),
        torque: Math.max(-1, Math.min(1, momentSum / Math.max(0.5, count * 0.45))),
      };
    };

    // Apply real landing impulse (vertical depression + lever-arm rotational torque) + snow compression to a block!
    const impulseBlock = (blockKey, impactVy, worldX, impactY) => {
      const b = wordDyn[blockKey];
      const meta = alpineGeo && alpineGeo.words ? alpineGeo.words[blockKey] : null;
      const speed = Math.max(60, Math.abs(impactVy));
      if (b) {
        const refCx = meta ? meta.cx + b.x : (blockKey === "explore" && alpineGeo ? alpineGeo.exploreCx : worldX);
        const refHalfW = meta ? Math.max(24, meta.halfW) : (blockKey === "explore" && alpineGeo ? Math.max(36, (alpineGeo.exploreRightX - alpineGeo.exploreLeftX) * 0.5) : 50);
        const lever = Math.max(-1, Math.min(1, (worldX - refCx) / refHalfW));
        b.vy += Math.min(115, Math.max(26, speed * 0.25));
        b.vAng += lever * Math.min(0.58, Math.max(0.12, speed * 0.0017));
      }
      if (snowEngine) {
        const depth = Math.min(5.6, Math.max(1.8, speed * 0.0115));
        snowEngine.compressAt(worldX, impactY + 3, 18 * spriteScale, depth);
      }
    };

    const applyAlpineDom = (m, skyAlpha, dtStep = 0.016, riderContact = null) => {
      const isMob = stageW < 640;
      const hasWordMotion =
        Math.abs(wordDyn.first.y) > 0.1 ||
        Math.abs(wordDyn.vibe.y) > 0.1 ||
        Math.abs(wordDyn.code.y) > 0.1 ||
        Math.abs(wordDyn.follows.y) > 0.1 ||
        Math.abs(wordDyn.code.x) > 0.15 ||
        Math.abs(wordDyn.explore.ang) > 0.002;
      const active =
        m > 0.002 ||
        skyAlpha > 0.002 ||
        Math.abs(badgeLiveY) > 0.05 ||
        Math.abs(badgeLiveRad) > 0.001 ||
        mobVibeActive > 0.002 ||
        mobSubCleared > 0.002 ||
        mobCodeActive > 0.002 ||
        mobExploreActive > 0.002 ||
        mobBoxDrop > 0.002 ||
        hasWordMotion;
      if (active !== isAlpineApplied) {
        isAlpineApplied = active;
        heroStageEl.classList.toggle("is-alpine", active);
      }
      heroStageEl.style.setProperty("--alpine-sky", skyAlpha.toFixed(3));

      const riderBlock = riderContact && typeof riderContact === "object" ? riderContact.blockKey : null;
      const riderX = riderContact && typeof riderContact === "object" ? riderContact.x : 0;
      const riderWeight = riderContact && typeof riderContact === "object" ? (riderContact.weight ?? 1) : 0;
      const ediBadgeOffset = typeof riderContact === "number"
        ? riderContact
        : (riderBlock === "badge" && alpineGeo
          ? Math.max(-1, Math.min(1, (riderX - alpineGeo.bdCx) / Math.max(40, alpineGeo.bdHalfW)))
          : null);

      // 1. Badge snow-weight + Edi weight critically damped spring
      const bdLoad = !badgeShattered && snowEngine ? snowEngine.getSurfaceLoad("badge") : { mass: 0, torque: 0, leftEdge: 0, rightEdge: 0 };
      const ediWeightY = !badgeShattered && ediBadgeOffset !== null ? 3.0 : 0;
      const ediTorqueDeg = !badgeShattered && ediBadgeOffset !== null ? ediBadgeOffset * 2.8 : 0;
      const snowWeightY = bdLoad.mass * 5.2;
      const snowTorqueDeg = bdLoad.torque * 2.4 + (bdLoad.rightEdge - bdLoad.leftEdge) * 1.4;

      const badgeBaseTilt = isMob ? 0 : 5.2 * m;
      const targetBadgeY = active && !badgeShattered ? snowWeightY + ediWeightY + m * 2.0 : 0;
      const targetBadgeRad = active && !badgeShattered ? ((badgeBaseTilt + snowTorqueDeg + ediTorqueDeg) * Math.PI) / 180 : 0;

      const kPos = 55;
      const cPos = 13;
      badgeVelY += ((targetBadgeY - badgeLiveY) * kPos - badgeVelY * cPos) * dtStep;
      badgeLiveY += badgeVelY * dtStep;

      const kAng = 48;
      const cAng = 12;
      badgeVelRad += ((targetBadgeRad - badgeLiveRad) * kAng - badgeVelRad * cAng) * dtStep;
      badgeLiveRad += badgeVelRad * dtStep;

      // 2. Option B: 4 Articulated Rigid Word Blocks (FIRST, VIBE, CODE, FOLLOWS) + Explore spring solver
      const words = alpineGeo ? alpineGeo.words : null;
      const stepBlockSpring = (b, tx, ty, tang) => {
        const kp = 70;
        const cp = 13.8;
        const ka = 58;
        const ca = 12.0;
        b.vx += ((tx - b.x) * kp - b.vx * cp) * dtStep;
        b.x += b.vx * dtStep;
        b.vy += ((ty - b.y) * kp - b.vy * cp) * dtStep;
        b.y += b.vy * dtStep;
        b.vAng += ((tang - b.ang) * ka - b.vAng * ca) * dtStep;
        b.ang += b.vAng * dtStep;
      };

      const deg = (d) => (d * Math.PI) / 180;
      const riderLoadFor = (key, meta) => {
        if (riderBlock !== key || !meta || riderWeight <= 0) return { y: 0, ang: 0 };
        const lever = Math.max(-1, Math.min(1, (riderX - (meta.cx + wordDyn[key].x)) / Math.max(24, meta.halfW)));
        return {
          y: riderWeight * (isMob ? 4.4 : 6.0),
          ang: deg(lever * riderWeight * (isMob ? 3.5 : 2.8)),
        };
      };

      if (words) {
        const subDrop = alpineGeo.subDropY || (isMob ? 48 : 36);
        const fLoad = getBlockSnowLoad("line1", 4, 8);
        const vLoad = getBlockSnowLoad("line1", 0, 3);
        const cLoad = getBlockSnowLoad("line2", 0, 3);
        const foLoad = getBlockSnowLoad("line2", 4, 10);

        let fTx = 0; let fTy = 0; let fTa = 0;
        let vTx = 0; let vTy = 0; let vTa = 0;
        let cTx = 0; let cTy = 0; let cTa = 0;
        let foTx = 0; let foTy = 0; let foTa = 0;

        if (isMob) {
          const vm = mobVibeActive;
          const cm = mobCodeActive;
          // 1. VIBE FIRST: high-right (-10.5deg) -> steeper down-left (-16.5deg)
          fTa = deg(-10.5 * vm);
          fTy = -6 * vm;
          vTa = deg(-16.5 * vm);
          const firstLeftDy = fTy + (words.first.left - words.first.cx) * Math.tan(fTa);
          const vibeRightDy = firstLeftDy + 4.5 * vm;
          vTy = (vibeRightDy - (words.vibe.right - words.vibe.cx) * Math.tan(vTa)) * vm;

          // 2. HALFPIPE BOWL: CODE shifts far LEFT & pitches steeply down-right (+26deg) catching V's drop;
          //    FOLLOWS interlocks right at E with snow-packed V-valley & pitches UP-RIGHT (-8deg) as 360° launch kicker!
          const preDrop = Math.max(mobSubCleared * 0.72, cm);
          cTx = alpineGeo.codeHalfpipeShiftX * cm;
          cTa = deg(26.0 * cm);
          cTy = subDrop * preDrop + 8 * cm;

          const codeRightWorldX = words.code.cx + cTx + (words.code.right - words.code.cx) * Math.cos(cTa);
          const codeRightWorldY = words.code.y + cTy + (words.code.right - words.code.cx) * Math.sin(cTa);
          foTa = deg(-8.0 * cm);
          const folTargetLeftX = codeRightWorldX + 11;
          const folTargetLeftY = codeRightWorldY + 4;
          foTx = cm > 0.01
            ? (folTargetLeftX - words.follows.cx - (words.follows.left - words.follows.cx) * Math.cos(foTa))
            : 0;
          foTy = cm > 0.01
            ? (folTargetLeftY - words.follows.y - (words.follows.left - words.follows.cx) * Math.sin(foTa))
            : subDrop * preDrop;
        } else {
          // DESKTOP UNIFIED HALFPIPE FLOW:
          // 1. VIBE FIRST: high-right (-8.5deg) -> steeper down-left (-14.5deg)
          fTa = deg(-8.5 * m);
          fTy = -14 * m;
          vTa = deg(-14.5 * m);
          const firstLeftDy = fTy + (words.first.left - words.first.cx) * Math.tan(fTa);
          const vibeRightDy = firstLeftDy + 5.5 * m;
          vTy = (vibeRightDy - (words.vibe.right - words.vibe.cx) * Math.tan(vTa)) * m;

          // 2. HALFPIPE BOWL: CODE shifts LEFT under V & pitches steeply down-right (+22deg);
          //    FOLLOWS shifts LEFT to interlock at E & pitches UP-RIGHT (-14deg) launching Edi into the right-side 360°!
          cTx = alpineGeo.codeHalfpipeShiftX * m;
          cTa = deg(22.0 * m);
          cTy = (subDrop * 1.45) * m;

          const codeRightWorldX = words.code.cx + cTx + (words.code.right - words.code.cx) * Math.cos(cTa);
          const codeRightWorldY = words.code.y + cTy + (words.code.right - words.code.cx) * Math.sin(cTa);
          foTa = deg(-14.0 * m);
          const folTargetLeftX = codeRightWorldX + 16;
          const folTargetLeftY = codeRightWorldY + 6;
          foTx = (folTargetLeftX - words.follows.cx - (words.follows.left - words.follows.cx) * Math.cos(foTa)) * m;
          foTy = (folTargetLeftY - words.follows.y - (words.follows.left - words.follows.cx) * Math.sin(foTa)) * m;
        }

        // Combine snow weight + live moving rider weight & torque on every block!
        const fR = riderLoadFor("first", words.first);
        const vR = riderLoadFor("vibe", words.vibe);
        const cR = riderLoadFor("code", words.code);
        const foR = riderLoadFor("follows", words.follows);

        const sMul = isMob ? 2.0 : 3.4;
        stepBlockSpring(wordDyn.first, fTx, active ? fTy + fLoad.mass * sMul + fR.y : 0, active ? fTa + deg(fLoad.torque * 1.4) + fR.ang : 0);
        stepBlockSpring(wordDyn.vibe, vTx, active ? vTy + vLoad.mass * sMul + vR.y : 0, active ? vTa + deg(vLoad.torque * 1.4) + vR.ang : 0);
        stepBlockSpring(wordDyn.code, cTx, active ? cTy + cLoad.mass * sMul + cR.y : 0, active ? cTa + deg(cLoad.torque * 1.4) + cR.ang : 0);
        stepBlockSpring(wordDyn.follows, foTx, active ? foTy + foLoad.mass * sMul + foR.y : 0, active ? foTa + deg(foLoad.torque * 1.4) + foR.ang : 0);

        // 3. EXPLORE PROJECTS (both desktop & mobile): shifts RIGHT under the 360° landing zone & tilts DOWN-LEFT (-20..-21deg) feeding straight onto let's talk!
        const expM = isMob ? Math.max(mobSubCleared * 0.85, mobExploreActive) : m;
        const expLiveCx = alpineGeo.exploreCx + wordDyn.explore.x;
        const expHalfW = Math.max(36, (alpineGeo.exploreRightX - alpineGeo.exploreLeftX) * 0.5);
        const expR = riderBlock === "explore"
          ? {
            y: riderWeight * 4.8,
            ang: deg(Math.max(-1, Math.min(1, (riderX - expLiveCx) / expHalfW)) * riderWeight * 3.0),
          }
          : { y: 0, ang: 0 };
        const expLoad = snowEngine ? snowEngine.getSurfaceLoad("cta-explore") : { mass: 0, torque: 0 };
        const expTx = alpineGeo.exploreShiftX * expM;
        const expTy = alpineGeo.exploreDropY * expM + expLoad.mass * 1.8 + expR.y;
        const expTa = deg((isMob ? -21.0 : -19.5) * expM + expLoad.torque * 1.2) + expR.ang;
        stepBlockSpring(wordDyn.explore, active ? expTx : 0, active ? expTy : 0, active ? expTa : 0);
      }

      const bdDeg = (badgeLiveRad * 180) / Math.PI;
      const boxM = isMob ? mobBoxDrop : m;
      const dropDx = alpineGeo ? alpineGeo.boxShiftX * boxM : 0;
      const dropDy = alpineGeo ? alpineGeo.boxDropDy * boxM : 0;
      const expX = wordDyn.explore.x;
      const expY = wordDyn.explore.y;
      const expRad = wordDyn.explore.ang;
      const expDeg = (expRad * 180) / Math.PI;

      if (!active) {
        badgeLiveY = 0;
        badgeLiveRad = 0;
        badgeVelY = 0;
        badgeVelRad = 0;
        resetWordDyn();
        setBoxGrinding(false);
        heroStageEl.style.removeProperty("--badge-y");
        heroStageEl.style.removeProperty("--badge-rot");
        heroStageEl.style.removeProperty("--badge-shake-x");
        heroStageEl.style.removeProperty("--badge-shake-y");
        heroStageEl.style.removeProperty("--kicker-x");
        heroStageEl.style.removeProperty("--kicker-y");
        heroStageEl.style.removeProperty("--kicker-rot");
        heroStageEl.style.removeProperty("--explore-x");
        heroStageEl.style.removeProperty("--explore-y");
        heroStageEl.style.removeProperty("--explore-rot");
        ["line1", "line2"].forEach((key) => {
          (charMaps[key] || []).forEach((ch) => {
            ch.el.style.removeProperty("--char-mx");
            ch.el.style.removeProperty("--char-my");
            ch.el.style.removeProperty("--char-rot");
          });
        });
      } else {
        heroStageEl.style.setProperty("--badge-y", `${badgeLiveY.toFixed(2)}px`);
        heroStageEl.style.setProperty("--badge-rot", `${bdDeg.toFixed(3)}deg`);
        heroStageEl.style.setProperty("--kicker-x", `${dropDx.toFixed(1)}px`);
        heroStageEl.style.setProperty("--kicker-y", `${dropDy.toFixed(1)}px`);
        heroStageEl.style.setProperty("--kicker-rot", "0deg");
        heroStageEl.style.setProperty("--explore-x", `${expX.toFixed(2)}px`);
        heroStageEl.style.setProperty("--explore-y", `${expY.toFixed(2)}px`);
        heroStageEl.style.setProperty("--explore-rot", `${expDeg.toFixed(2)}deg`);
      }

      if (snowEngine && platforms.badge && !badgeShattered) {
        snowEngine.updateSurfaceTransform(
          "badge",
          (platforms.badge.left + platforms.badge.right) * 0.5,
          platforms.badge.y + badgeLiveY,
          badgeLiveRad
        );
      }
      if (snowEngine && platforms.ctaTalk) {
        const ctaLoad = snowEngine.getSurfaceLoad("cta-talk");
        const ctaSag = active ? ctaLoad.mass * 2.0 : 0;
        snowEngine.updateSurfaceTransform(
          "cta-talk",
          (platforms.ctaTalk.left + platforms.ctaTalk.right) * 0.5 + dropDx,
          platforms.ctaTalk.y + dropDy + ctaSag,
          0
        );
      }
      if (snowEngine && platforms.ctaExplore) {
        snowEngine.updateSurfaceTransform(
          "cta-explore",
          (platforms.ctaExplore.left + platforms.ctaExplore.right) * 0.5 + expX,
          platforms.ctaExplore.y + expY,
          expRad
        );
      }

      // 3. Place every letter rigidly along its articulated Option B word block + sync 1:1 with Three.js!
      const applyWordChars = (lineKey, blockKey, meta) => {
        const chars = charMaps[lineKey] || [];
        if (!meta || !chars.length) return;
        const b = wordDyn[blockKey];
        const cosA = Math.cos(b.ang);
        const sinA = Math.sin(b.ang);
        const rotDeg = (b.ang * 180) / Math.PI;
        for (let i = meta.startIdx; i <= meta.endIdx && i < chars.length; i += 1) {
          const ch = chars[i];
          const dx = ch.cx - meta.cx;
          // True rigid-body rotation around the word block center (keeps letter spacing exact with zero shear!)
          const mx = b.x + dx * (cosA - 1);
          const my = b.y + dx * sinA;
          if (active) {
            ch.el.style.setProperty("--char-mx", `${mx.toFixed(2)}px`);
            ch.el.style.setProperty("--char-my", `${my.toFixed(2)}px`);
            ch.el.style.setProperty("--char-rot", `${rotDeg.toFixed(3)}deg`);
          }
          if (snowEngine) {
            snowEngine.updateSurfaceTransform(`${lineKey}-${i}`, ch.cx + mx, ch.y + my, b.ang);
          }
        }
      };

      if (words) {
        applyWordChars("line1", "vibe", words.vibe);
        applyWordChars("line1", "first", words.first);
        applyWordChars("line2", "code", words.code);
        applyWordChars("line2", "follows", words.follows);

        // 4. Update grounded snow-drift joint bridges nestled strictly inside the V-notches between interlocked words!
        if (snowEngine) {
          const edgeWorld = (meta, b, localX) => {
            const dx = localX - meta.cx;
            return {
              x: meta.cx + b.x + dx * Math.cos(b.ang),
              y: meta.y + b.y + dx * Math.sin(b.ang),
            };
          };
          const l1Fill = active ? (isMob ? mobVibeActive : m) * snowOpacity : 0;
          const vEnd = edgeWorld(words.vibe, wordDyn.vibe, words.vibe.right);
          const fStart = edgeWorld(words.first, wordDyn.first, words.first.left);
          const eSnow = snowEngine.getSnowHeightAt("line1-3", vEnd.x);
          const fSnow = snowEngine.getSnowHeightAt("line1-4", fStart.x);
          snowEngine.updateJointBridge("joint-vibe-first", vEnd.x, vEnd.y, fStart.x, fStart.y, l1Fill, Math.max(4, eSnow), Math.max(4, fSnow));

          const l2Fill = active ? (isMob ? mobCodeActive : m) * snowOpacity : 0;
          const cEnd = edgeWorld(words.code, wordDyn.code, words.code.right);
          const foStart = edgeWorld(words.follows, wordDyn.follows, words.follows.left);
          const ceSnow = snowEngine.getSnowHeightAt("line2-3", cEnd.x);
          const foSnow = snowEngine.getSnowHeightAt("line2-4", foStart.x);
          snowEngine.updateJointBridge("joint-code-follows", cEnd.x, cEnd.y, foStart.x, foStart.y, l2Fill, Math.max(4, ceSnow), Math.max(4, foSnow));
        }
      }
    };

    const clearSteppedChar = () => {
      if (steppedCharEl) {
        steppedCharEl.classList.remove("is-stepped");
        steppedCharEl = null;
      }
    };

    const pulseBtcChar = (el) => {
      if (!el) return;
      if (btcHitEl && btcHitEl !== el) btcHitEl.classList.remove("is-btc-hit");
      btcHitEl = el;
      el.classList.remove("is-btc-hit");
      void el.offsetWidth;
      el.classList.add("is-btc-hit");
      if (btcHitTimer) window.clearTimeout(btcHitTimer);
      btcHitTimer = window.setTimeout(() => {
        if (btcHitEl) btcHitEl.classList.remove("is-btc-hit");
        btcHitEl = null;
        btcHitTimer = 0;
      }, 210);
    };

    const emitGoldSparks = (x, y) => {
      const colors = ["#f7931a", "#ffd600", "#fff3c4", "#f54e00"];
      for (let i = 0; i < 8; i += 1) {
        const angle = -Math.PI * (0.15 + (i / 7) * 0.70);
        const speed = 42 + pseudo(i + particles.length, 13) * 46;
        particles.push({
          kind: "gold",
          x: x + (pseudo(i, 5) - 0.5) * 12,
          y: y - 4,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 18,
          age: 0,
          life: 0.42 + pseudo(i, 9) * 0.18,
          size: Math.max(2, Math.round((i % 2 === 0 ? 3.5 : 2.5) * spriteScale)),
          color: colors[i % colors.length],
        });
      }
      if (particles.length > 64) particles.splice(0, particles.length - 64);
    };

    const spawnBtcCoin = (originX, originY, facing, coinNum) => {
      // Coin bursts upward out of the "B", spins, then arcs neatly into Edi's laptop!
      const side = coinNum % 2 === 1 ? -1 : 1;
      btcCoins.push({
        startX: originX + side * (6 * spriteScale),
        startY: originY - 8,
        apexX: originX + side * (28 * spriteScale) + facing * (12 * spriteScale),
        apexY: originY - (78 + (coinNum % 2) * 14) * spriteScale,
        age: 0,
        dur: 0.66,
        coinNum,
        facing,
        notified: false,
      });
    };

    const pulsePlatformElement = (el) => {
      if (!el) return;
      if (steppedElRef && steppedElRef !== el) {
        steppedElRef.classList.remove("is-stepped");
      }
      steppedElRef = el;
      el.classList.add("is-stepped");
      if (steppedElTimer) window.clearTimeout(steppedElTimer);
      steppedElTimer = window.setTimeout(() => {
        if (steppedElRef) steppedElRef.classList.remove("is-stepped");
        steppedElRef = null;
        steppedElTimer = 0;
      }, 170);
    };

    const setBadgeTyping = (on) => {
      if (typingBadgeOn === on) return;
      typingBadgeOn = on;
      const badgeEl = platforms.badge ? platforms.badge.el : null;
      if (badgeEl) badgeEl.classList.toggle("is-typing", on);
    };

    const emitDust = (x, y, facing, burst = false) => {
      const count = burst ? 6 : 3;
      for (let i = 0; i < count; i += 1) {
        const spread = pseudo(i + particles.length, 7);
        const dir = burst ? (i % 2 === 0 ? -1 : 1) : -facing;
        const speed = burst ? 24 + spread * 38 : 14 + i * 7 + spread * 10;
        particles.push({
          kind: "dust",
          x: x + dir * (3 + i * 2),
          y: y - 1 - (i % 3) * 1.5,
          vx: dir * speed,
          vy: -(12 + spread * 22),
          age: 0,
          life: 0.30 + spread * 0.14,
          size: (i % 2 === 0 ? 3 : 2) * Math.max(0.75, spriteScale),
          color: DUST_COLORS[(i + Math.floor(spread * 10)) % DUST_COLORS.length],
        });
      }
      if (particles.length > 48) particles.splice(0, particles.length - 48);
    };

    const emitCodeMote = (x, y, facing) => {
      const spread = Math.random();
      particles.push({
        kind: "mote",
        x: x + facing * (12 * spriteScale) + (spread - 0.5) * 10,
        y: y - 48 * spriteScale,
        vx: (spread - 0.5) * 16 + facing * 6,
        vy: -(24 + spread * 24),
        age: 0,
        life: 0.65 + spread * 0.35,
        size: Math.max(2, Math.round(3 * spriteScale)),
        color: CODE_MOTE_COLORS[Math.floor(Math.random() * CODE_MOTE_COLORS.length)],
      });
    };

    const measurePlatforms = () => {
      const hRect = heroStageEl.getBoundingClientRect();
      if (!hRect.width || !hRect.height) return;
      const wasAlpine = heroStageEl.classList.contains("is-alpine");
      if (wasAlpine) heroStageEl.classList.remove("is-alpine");
      stageW = hRect.width;
      stageH = hRect.height;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const targetW = Math.round(stageW * dpr);
      const targetH = Math.round(stageH * dpr);
      if (heroCanvas.width !== targetW || heroCanvas.height !== targetH) {
        heroCanvas.width = targetW;
        heroCanvas.height = targetH;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingEnabled = false;

      headerBottom = headerEl ? Math.max(56, headerEl.getBoundingClientRect().bottom - Math.min(0, hRect.top)) : 64;

      const badgeEl = heroStageEl.querySelector('[data-platform="badge"]');
      const line1El = heroStageEl.querySelector('[data-platform="line1"]');
      const line2El = heroStageEl.querySelector('[data-platform="line2"]');
      const ctaTalkEl = heroStageEl.querySelector('[data-platform="cta-talk"]');
      const ctaExploreEl = heroStageEl.querySelector('[data-platform="cta-explore"]');
      const floorLineEl = heroStageEl.querySelector(".hero-floor-track__line");

      const rectOf = (el) => {
        if (!el) return null;
        const r = el.getBoundingClientRect();
        return {
          el,
          left: r.left - hRect.left,
          right: r.right - hRect.left,
          top: r.top - hRect.top,
          bottom: r.bottom - hRect.top,
          width: r.width,
          height: r.height,
        };
      };

      const bR = rectOf(badgeEl);
      const l1R = rectOf(line1El);
      const l2R = rectOf(line2El);
      const tR = rectOf(ctaTalkEl);
      const eR = rectOf(ctaExploreEl);
      const fR = rectOf(floorLineEl);

      // Compute clean sprite scale so Edi fits comfortably on top of the badge below the navbar on every viewport
      const desiredScale = stageW >= 1024 ? 0.96 : stageW >= 640 ? 0.80 : 0.64;
      const badgeHeadroom = bR ? Math.max(44, bR.top - (headerEl ? headerEl.offsetHeight : 64) - 6) : 84;
      const maxHeadroomScale = badgeHeadroom / 87;
      spriteScale = Math.max(0.50, Math.min(desiredScale, maxHeadroomScale));

      const floorFallback = {
        el: null,
        left: 24,
        right: stageW - 24,
        y: stageH - 88,
      };

      // Map dynamic CTA climb order: smartphone climbs bottom-to-top (explore -> let's talk), desktop left-to-right (let's talk -> explore)
      const ctaOrderMob = stageW < 640 && tR && eR && eR.top > tR.top;
      platforms = {
        floor: fR ? { el: null, left: fR.left + 8, right: fR.right - 8, y: fR.bottom } : floorFallback,
        ctaTalk: tR ? { el: ctaTalkEl, left: tR.left + 8, right: tR.right - 8, y: tR.top + 1 } : floorFallback,
        ctaExplore: eR ? { el: ctaExploreEl, left: eR.left + 4, right: eR.right - 4, y: eR.top + 3 } : floorFallback,
        line2: l2R ? { el: line2El, left: l2R.left + 4, right: l2R.right - 4, y: l2R.top + Math.round(l2R.height * 0.14) } : floorFallback,
        line1: l1R ? { el: line1El, left: l1R.left + 4, right: l1R.right - 4, y: l1R.top + Math.round(l1R.height * 0.14) } : floorFallback,
        badge: bR ? { el: badgeEl, left: bR.left + 10, right: bR.right - 10, y: bR.top + 1 } : floorFallback,
      };
      platforms.ctaFirst = ctaOrderMob ? platforms.ctaExplore : platforms.ctaTalk;
      platforms.ctaSecond = ctaOrderMob ? platforms.ctaTalk : platforms.ctaExplore;

      const mapChars = (containerEl, surfaceY) => {
        if (!containerEl) return [];
        return Array.from(containerEl.querySelectorAll(".hero-char")).map((ch) => {
          const r = ch.getBoundingClientRect();
          const left = r.left - hRect.left;
          const right = r.right - hRect.left;
          return { el: ch, left, right, cx: (left + right) * 0.5, y: surfaceY };
        });
      };
      charMaps = {
        line1: mapChars(line1El, platforms.line1.y),
        line2: mapChars(line2El, platforms.line2.y),
      };

      // Build word-accurate solid surfaces (excluding word spaces so shadows drop cleanly through gaps!)
      const wordSpan = (chars, startIdx, endIdx) => {
        if (!chars || chars.length <= endIdx) return null;
        return {
          left: chars[startIdx].left,
          right: chars[endIdx].right,
          y: chars[startIdx].y,
        };
      };
      solidSurfaces = [
        platforms.floor,
        platforms.ctaTalk,
        platforms.ctaExplore,
        wordSpan(charMaps.line2, 0, 3),  // CODE
        wordSpan(charMaps.line2, 4, 10), // FOLLOWS
        wordSpan(charMaps.line1, 0, 3),  // VIBE
        wordSpan(charMaps.line1, 4, 8),  // FIRST
        platforms.badge,
      ].filter(Boolean);

      // Compute exact physical surface descriptors for real gravity descent (Desktop slope + Mobile serpentine!)
      const fl = platforms.floor;
      const bd = platforms.badge;
      const l1 = charMaps.line1;
      const l2 = charMaps.line2;
      const kt = platforms.ctaTalk;
      const ex = platforms.ctaExplore;
      const isMob = stageW < 640;
      const l1MaxDrop = isMob ? 20 : 68;
      const l1RightLift = isMob ? 10 : 12;
      const l2MaxDrop = isMob ? 26 : 58;
      const l2RightLift = isMob ? -6 : 16;

      const bdCx = (bd.left + bd.right) * 0.5;
      const bdHalfW = (bd.right - bd.left) * 0.5;
      const bdAngle = (5.2 * Math.PI) / 180;
      const bdHeight = bR ? bR.height : 38;

      const vibeChars = l1.map((ch, i) => {
        const u = l1.length > 1 ? i / (l1.length - 1) : 0.5;
        const my = (1 - u) * l1MaxDrop - u * l1RightLift;
        const angle = (-(isMob ? 13.5 : 10.5 + (1 - u) * 2.5) * Math.PI) / 180;
        return { id: `line1-${i}`, el: ch.el, left: ch.left, right: ch.right, cx: ch.cx, baseY: ch.y, cy: ch.y + my, angle };
      });
      const codeChars = l2.map((ch, i) => {
        const u = l2.length > 1 ? i / (l2.length - 1) : 0.5;
        const my = isMob ? (u * l2MaxDrop - (1 - u) * l2RightLift) : ((1 - u) * l2MaxDrop - u * l2RightLift);
        const angle = ((isMob ? 13.5 : -(9.5 + (1 - u) * 2.5)) * Math.PI) / 180;
        return { id: `line2-${i}`, el: ch.el, left: ch.left, right: ch.right, cx: ch.cx, baseY: ch.y, cy: ch.y + my, angle };
      });

      const vibeRightX = vibeChars.length ? vibeChars[vibeChars.length - 1].right : stageW * 0.75;
      const vibeLeftX = vibeChars.length ? vibeChars[0].left : stageW * 0.25;
      const vibeSCharX = vibeChars.length >= 8 ? vibeChars[7].cx : vibeRightX - 24; // "S" of FIRST!
      const codeLeftX = codeChars.length ? codeChars[0].left : stageW * 0.25;
      const codeRightX = codeChars.length ? codeChars[codeChars.length - 1].right : stageW * 0.75;
      const gapLeftX = vibeChars.length >= 5 ? vibeChars[3].right + 2 : -1;
      const gapRightX = vibeChars.length >= 5 ? vibeChars[4].left - 2 : -1;
      const codeGapLeftX = codeChars.length >= 5 ? codeChars[3].right + 2 : -1;
      const codeGapRightX = codeChars.length >= 5 ? codeChars[4].left - 2 : -1;

      const ktBottom = tR ? tR.bottom : kt.y + 42;
      const ktHeight = tR ? tR.height : 42;
      const boxDropDy = Math.max(24, fl.y - ktBottom);
      const boxTopY = fl.y - ktHeight;
      const boxShiftX = 0;
      const boxLeftX = kt.left - 2 + boxShiftX;
      const boxRightX = kt.right + 2 + boxShiftX;

      const exploreCx = ex ? (ex.left + ex.right) * 0.5 : stageW * 0.5;
      const exploreLeftX = ex ? ex.left : stageW * 0.35;
      const exploreRightX = ex ? ex.right : stageW * 0.65;
      const exploreY = ex ? ex.y : stageH * 0.58;
      // Shift explore projects RIGHT so its low-left exit continues with full leftward momentum straight onto the middle ("a") of parliamone! / let's talk!
      const exploreShiftX = isMob
        ? Math.min(134, Math.max(96, (stageW - 4) - exploreRightX + 16))
        : Math.min(230, Math.max(120, Math.min((stageW - 48) - exploreRightX, (boxRightX + 260) - exploreLeftX)));
      const exploreDropY = isMob
        ? Math.min(34, Math.max(14, (boxTopY - exploreY) * 0.20))
        : Math.min(34, Math.max(14, (boxTopY - exploreY) * 0.18));

      // Wipeout & detached snowboard land to the LEFT of let's talk! (matching both sketches!)
      const floorLandX = Math.max(fl.left + (isMob ? 30 : 84), boxLeftX - (isMob ? 48 : 130));
      const wipeX = Math.max(fl.left + (isMob ? 42 : 96), boxLeftX - (isMob ? 46 : 118));
      const boardStuckX = Math.max(fl.left + (isMob ? 14 : 36), wipeX - (isMob ? 26 : 54));

      const codeCenterCx = codeChars.length ? (codeChars[0].left + codeChars[codeChars.length - 1].right) * 0.5 : stageW * 0.5;
      // Shift CODE far left to form the steep halfpipe drop-in wall directly below/left of V!
      const codeHalfpipeShiftX = isMob
        ? -Math.min(68, Math.max(36, codeLeftX - 12))
        : -Math.min(240, Math.max(110, codeLeftX - Math.max(54, stageW * 0.085)));
      const codeMaxLeftShift = codeHalfpipeShiftX;

      // Measure the exact vertical corridor freed when .hero-sub freezes & drops away
      const subR = heroSubEl ? rectOf(heroSubEl) : null;
      const subSpaceH = subR ? Math.max(32, Math.min(92, subR.height)) : (isMob ? 64 : 44);
      const subDropY = isMob
        ? Math.min(Math.max(48, subSpaceH * 0.86), Math.max(34, (exploreY + exploreDropY - platforms.line2.y) - 102))
        : Math.min(Math.max(52, subSpaceH * 1.25), Math.max(38, (fl.y - platforms.line2.y) * 0.16));

      const makeWordMeta = (key, lineKey, chars, startIdx, endIdx) => {
        if (!chars || chars.length <= endIdx) return null;
        const left = chars[startIdx].left;
        const right = chars[endIdx].right;
        return {
          key,
          line: lineKey,
          startIdx,
          endIdx,
          left,
          right,
          cx: (left + right) * 0.5,
          y: chars[startIdx].y,
          halfW: Math.max(16, (right - left) * 0.5),
        };
      };
      const words = {
        vibe: makeWordMeta("vibe", "line1", l1, 0, 3),
        first: makeWordMeta("first", "line1", l1, 4, 8),
        code: makeWordMeta("code", "line2", l2, 0, 3),
        follows: makeWordMeta("follows", "line2", l2, 4, 10),
      };

      alpineGeo = {
        bdCx,
        bdY: bd.y,
        bdHeight,
        bdHalfW,
        bdAngle,
        bdLeftX: bd.left + 8,
        bdRightX: Math.min(bd.right + 2, vibeRightX - (isMob ? 16 : 24)),
        vibeChars,
        codeChars,
        words,
        subDropY,
        vibeRightX,
        vibeLeftX,
        vibeSCharX,
        codeCenterCx,
        codeMaxLeftShift,
        codeHalfpipeShiftX,
        codeLeftX,
        codeRightX,
        gapLeftX,
        gapRightX,
        codeGapLeftX,
        codeGapRightX,
        exploreCx,
        exploreLeftX,
        exploreRightX,
        exploreY,
        exploreShiftX,
        exploreDropY,
        boxShiftX,
        boxDropDy,
        boxTopY,
        boxLeftX,
        boxRightX,
        floorLeftX: fl.left,
        floorRightX: fl.right,
        floorLandX,
        floorY: fl.y,
        wipePos: { x: wipeX, y: fl.y },
        boardStuckPos: { x: boardStuckX, y: fl.y },
      };

      if (snowEngine) {
        snowEngine.resize(stageW, stageH);
        registerSnowSurfaces();
      } else {
        initSnowEngine();
      }
      if (wasAlpine) heroStageEl.classList.add("is-alpine");
    };

    const getBadgeSurfaceY = (x) => {
      if (!alpineGeo) return 180;
      const base = alpineGeo.bdY + badgeLiveY + (x - alpineGeo.bdCx) * Math.tan(badgeLiveRad);
      const snowH = !badgeShattered && snowEngine ? snowEngine.getSnowHeightAt("badge", x) * 0.55 : 0;
      return base - snowH;
    };

    // Query exact live world surface height & slope along an articulated Option B word block (including snow cap & grounded joint bridge!)
    const queryWordBlockAt = (blockKey, x) => {
      const meta = alpineGeo && alpineGeo.words ? alpineGeo.words[blockKey] : null;
      if (!meta) return null;
      const b = wordDyn[blockKey];
      const cosA = Math.cos(b.ang);
      const sinA = Math.sin(b.ang);
      const liveCx = meta.cx + b.x;
      const liveY = meta.y + b.y;
      const halfSpanX = meta.halfW * Math.abs(cosA);
      if (x < liveCx - halfSpanX - 5 || x > liveCx + halfSpanX + 5) return null;
      const localDx = Math.max(-meta.halfW, Math.min(meta.halfW, (x - liveCx) / Math.max(0.25, cosA)));
      const baseY = liveY + localDx * sinA;
      // Find closest letter in this word to read live Three.js snow cap thickness
      const chars = charMaps[meta.line] || [];
      let bestId = `${meta.line}-${meta.startIdx}`;
      let bestEl = null;
      let bestD = Infinity;
      for (let i = meta.startIdx; i <= meta.endIdx && i < chars.length; i += 1) {
        const ch = chars[i];
        const chWorldX = liveCx + (ch.cx - meta.cx) * cosA;
        const d = Math.abs(x - chWorldX);
        if (d < bestD) {
          bestD = d;
          bestId = `${meta.line}-${i}`;
          bestEl = ch.el;
        }
      }
      const snowH = snowEngine ? snowEngine.getSnowHeightAt(bestId, x) : 3;
      return {
        y: baseY - snowH * 0.60,
        angle: b.ang,
        el: bestEl,
        id: bestId,
        blockKey,
        snowH,
        leftX: liveCx - halfSpanX,
        rightX: liveCx + halfSpanX,
      };
    };

    const queryJointBridgeAt = (leftKey, rightKey, jointId, x) => {
      if (!alpineGeo || !alpineGeo.words) return null;
      const mL = alpineGeo.words[leftKey];
      const mR = alpineGeo.words[rightKey];
      if (!mL || !mR) return null;
      const bL = wordDyn[leftKey];
      const bR = wordDyn[rightKey];
      const x1 = mL.cx + bL.x + (mL.right - mL.cx) * Math.cos(bL.ang);
      const y1 = mL.y + bL.y + (mL.right - mL.cx) * Math.sin(bL.ang);
      const x2 = mR.cx + bR.x + (mR.left - mR.cx) * Math.cos(bR.ang);
      const y2 = mR.y + bR.y + (mR.left - mR.cx) * Math.sin(bR.ang);
      if (x < x1 - 3 || x > x2 + 3) return null;
      const u = Math.max(0, Math.min(1, (x - x1) / Math.max(1, x2 - x1)));
      const snowH = snowEngine ? snowEngine.getSnowHeightAt(jointId, x) : 4;
      return {
        y: y1 + (y2 - y1) * u - snowH * 0.60,
        angle: Math.atan2(y2 - y1, Math.max(4, x2 - x1)),
        el: null,
        id: jointId,
        blockKey: u < 0.5 ? leftKey : rightKey,
        snowH,
        isJoint: true,
      };
    };

    const getVibeSurfaceAt = (x) => {
      const f = queryWordBlockAt("first", x);
      const v = queryWordBlockAt("vibe", x);
      if (f && v) return f.y <= v.y ? f : v;
      if (f) return f;
      if (v) return v;
      // Seamless glide over the grounded snow-drift fillet nestled in the FIRST/VIBE notch!
      return queryJointBridgeAt("vibe", "first", "joint-vibe-first", x);
    };

    const getCodeSurfaceAt = (x) => {
      const c = queryWordBlockAt("code", x);
      const fo = queryWordBlockAt("follows", x);
      if (c && fo) return c.y <= fo.y ? c : fo;
      if (c) return c;
      if (fo) return fo;
      // Seamless glide over the grounded snow-drift fillet nestled in the CODE/FOLLOWS interlock!
      return queryJointBridgeAt("code", "follows", "joint-code-follows", x);
    };

    const getExploreSurfaceAt = (x) => {
      if (!alpineGeo) return null;
      const angle = wordDyn.explore.ang;
      const cosA = Math.cos(angle);
      const sinA = Math.sin(angle);
      const liveCx = alpineGeo.exploreCx + wordDyn.explore.x;
      const liveY = alpineGeo.exploreY + wordDyn.explore.y;
      const halfW = Math.max(32, (alpineGeo.exploreRightX - alpineGeo.exploreLeftX) * 0.5);
      const halfSpanX = halfW * Math.abs(cosA);
      if (x < liveCx - halfSpanX - 10 || x > liveCx + halfSpanX + 10) return null;
      const localDx = Math.max(-halfW, Math.min(halfW, (x - liveCx) / Math.max(0.25, cosA)));
      const snowH = snowEngine ? snowEngine.getSnowHeightAt("cta-explore", x) : 2;
      const y = liveY + localDx * sinA - snowH * 0.55;
      return {
        y,
        angle,
        blockKey: "explore",
        snowH,
        leftX: liveCx - halfSpanX,
        rightX: liveCx + halfSpanX,
      };
    };

    const getFloorSurfaceY = (x) => {
      if (!alpineGeo) return stageH - 80;
      const snowH = snowEngine ? snowEngine.getSnowHeightAt("floor", x) * 0.62 : 2;
      return alpineGeo.floorY - snowH;
    };

    const getFloorSlopeAt = (x) => {
      const yL = getFloorSurfaceY(x - 6);
      const yR = getFloorSurfaceY(x + 6);
      return Math.atan2(yR - yL, 12);
    };

    const getPlatPoint = (platId, u) => {
      const p = platforms[platId] || platforms.floor;
      if (!p) return { x: stageW * 0.5, y: stageH * 0.8 };
      const pad = Math.min(18 * spriteScale, Math.max(0, (p.right - p.left) * 0.25));
      const minX = p.left + pad;
      const maxX = Math.max(minX, p.right - pad);
      const x = minX + (maxX - minX) * Math.min(1, Math.max(0, u));
      return { x, y: p.y };
    };

    const getCharPoint = (lineKey, charIdx) => {
      const chars = charMaps[lineKey] || [];
      const ch = chars[Math.min(chars.length - 1, Math.max(0, charIdx))];
      if (ch) return { x: ch.cx, y: ch.y, el: ch.el };
      return getPlatPoint(lineKey, 0.5);
    };

    const resolveTarget = (target) => {
      if (!target) return getPlatPoint("floor", 0.5);
      if (target.line !== undefined) return getCharPoint(target.line, target.char);
      return getPlatPoint(target.plat, target.u);
    };

    const findSurfaceBelow = (x, footY) => {
      let bestY = platforms.floor ? platforms.floor.y : stageH - 80;
      let bestDist = Infinity;
      for (let i = 0; i < solidSurfaces.length; i += 1) {
        const p = solidSurfaces[i];
        if (!p) continue;
        if (x >= p.left - 4 && x <= p.right + 4 && p.y >= footY - 4) {
          const d = p.y - footY;
          if (d < bestDist) {
            bestDist = d;
            bestY = p.y;
          }
        }
      }
      return bestY;
    };

    // True 1/z vertical height perspective scaling:
    // Piano 0 (floor, closest to viewer) = 1.80x,
    // Ultimo piano (badge summit, highest/farthest) = exact current size (1.00x),
    // Intermediate planes smoothly foreshortened along true 1/z depth!
    const getDepthScale = (footY) => {
      const yTop = platforms.badge ? platforms.badge.y : stageH * 0.24;
      const yBot = platforms.floor ? platforms.floor.y : stageH * 0.85;
      const span = Math.max(80, yBot - yTop);
      const tDepth = Math.max(0, Math.min(1.04, (footY - yTop) / span));
      const maxFactor = 1.80;
      const z = maxFactor - (maxFactor - 1.0) * tDepth;
      return spriteScale * (maxFactor / Math.max(0.92, z));
    };

    const getHeightNorm = (footY) => {
      const yTop = platforms.badge ? platforms.badge.y : stageH * 0.24;
      const yBot = platforms.floor ? platforms.floor.y : stageH * 0.85;
      const span = Math.max(80, yBot - yTop);
      return Math.max(0, Math.min(1, (yBot - footY) / span));
    };

    const drawSpriteFrame = (name, frameIdx, footX, footY, facing, opts = {}) => {
      const sp = sprites[name];
      if (!sp || !sp.img) return;
      const idx = ((frameIdx % sp.frames) + sp.frames) % sp.frames;
      const sx = idx * sp.w;
      const effScale = getDepthScale(footY);
      const scaleX = (opts.scaleX || 1) * effScale;
      const scaleY = (opts.scaleY || 1) * effScale;
      const drawW = sp.w * scaleX;
      const drawH = sp.h * scaleY;
      // Foot pixels sit 2px above sprite bottom
      const anchorOffsetY = 2 * scaleY;

      if (opts.hologram !== undefined && holoCtx) {
        const progress = Math.min(1, Math.max(0, opts.hologram));
        const age = opts.holoAge || 0;
        holoCtx.clearRect(0, 0, holoCanvas.width, holoCanvas.height);
        holoCtx.imageSmoothingEnabled = false;
        holoCtx.drawImage(sp.img, sx, 0, sp.w, sp.h, 0, 0, sp.w, sp.h);
        const imgData = holoCtx.getImageData(0, 0, sp.w, sp.h);
        const data = imgData.data;
        const revealTop = Math.floor(sp.h * (1 - Math.min(1, progress / 0.58)));
        const solidify = progress > 0.7 ? (progress - 0.7) / 0.3 : 0;
        const scanShift = Math.floor(age * 28);
        const glitchActive = Math.floor(age * 14) % 4 === 0;
        const glitchBand = Math.floor(pseudo(Math.floor(age * 14), 3) * Math.max(1, sp.h - 8));

        for (let y = 0; y < sp.h; y += 1) {
          const isHidden = y < revealTop;
          const isEdge = y >= revealTop && y < revealTop + 2;
          const isScan = (y + scanShift) % 4 === 0;
          const shiftX = glitchActive && y >= glitchBand && y < glitchBand + 6 ? 2 : 0;
          for (let x = 0; x < sp.w; x += 1) {
            const srcX = (x - shiftX + sp.w) % sp.w;
            const i = (y * sp.w + srcX) * 4;
            const a = data[i + 3];
            if (a === 0) continue;
            if (isHidden) {
              data[i + 3] = 0;
              continue;
            }
            if (isEdge && solidify < 0.8) {
              data[i] = 255;
              data[i + 1] = 255;
              data[i + 2] = 255;
              data[i + 3] = Math.min(255, Math.round(a * 0.95));
              continue;
            }
            const r = data[i];
            const g = data[i + 1];
            const b = data[i + 2];
            const light = (r + g + b) / (3 * 255);
            const hr = Math.min(255, 40 * (0.55 + light * 0.8));
            const hg = Math.min(255, 205 * (0.55 + light * 0.8));
            const hb = Math.min(255, 255 * (0.55 + light * 0.8));
            data[i] = Math.round(hr * (1 - solidify) + r * solidify);
            data[i + 1] = Math.round(hg * (1 - solidify) + g * solidify);
            data[i + 2] = Math.round(hb * (1 - solidify) + b * solidify);
            let outA = a * (0.82 * (1 - solidify) + solidify);
            if (isScan && solidify < 0.9) outA *= 0.28 + 0.72 * solidify;
            data[i + 3] = Math.round(outA);
          }
        }
        holoCtx.putImageData(imgData, 0, 0);

        // Upgraded cyan floor emitter pad underneath feet
        const padAlpha = Math.max(0, 1 - solidify) * 0.85;
        if (padAlpha > 0.02) {
          const padW = Math.round(34 * spriteScale * (0.65 + 0.35 * Math.min(1, progress * 1.8)));
          ctx.save();
          ctx.fillStyle = `rgba(40, 205, 255, ${(padAlpha * 0.28).toFixed(2)})`;
          ctx.fillRect(Math.round(footX - padW * 0.65), Math.round(footY - 3), Math.round(padW * 1.3), 5);
          ctx.fillStyle = `rgba(40, 205, 255, ${padAlpha.toFixed(2)})`;
          ctx.fillRect(Math.round(footX - padW * 0.5), Math.round(footY - 2), padW, 3);
          ctx.fillStyle = `rgba(255, 255, 255, ${(padAlpha * 0.9).toFixed(2)})`;
          ctx.fillRect(Math.round(footX - padW * 0.32), Math.round(footY - 1), Math.round(padW * 0.64), 1);
          ctx.restore();
        }

        ctx.save();
        ctx.translate(Math.round(footX), Math.round(footY + anchorOffsetY));
        if (facing < 0) ctx.scale(-1, 1);
        ctx.drawImage(holoCanvas, 0, 0, sp.w, sp.h, Math.round(-drawW / 2), Math.round(-drawH), Math.round(drawW), Math.round(drawH));
        ctx.restore();
        return;
      }

      // Exact measured head-top & neck coordinates per sprite frame for crisp pixel Santa hat + fluttering red scarf (#3)
      const getHatAnchor = (sName, fIdx) => {
        if (sName === "snowboard") return { cx: -7, topY: [10, 13, 15, 14][fIdx] ?? 12, scarf: true };
        if (sName === "snowboardBack") return { cx: -6.5, topY: 10, scarf: false };
        if (sName === "jump") return { cx: -7, topY: [7, 1, 2][fIdx] ?? 2, scarf: true };
        if (sName === "walk") return { cx: -7, topY: 1, scarf: true };
        if (sName === "cheer") return { cx: -7, topY: 4, scarf: true };
        if (sName === "dance") {
          const dCx = [-3.5, -2.5, -1.5, -1.5, -0.5, 0.5, 1.5, 0.5, -0.5, -1.5, -1.5, -2.5][fIdx] ?? -1.5;
          const dTy = [8, 9, 7, 6, 6, 7, 8, 9, 7, 6, 6, 7][fIdx] ?? 7;
          return { cx: dCx, topY: dTy, scarf: true };
        }
        if (sName === "fallen") return { cx: 0, topY: 3, scarf: false, tilted: true };
        return { cx: -7, topY: 0, scarf: true };
      };

      ctx.save();
      ctx.translate(Math.round(footX), Math.round(footY + anchorOffsetY));
      if (opts.rotation) {
        const pivotY = (opts.pivotY !== undefined ? opts.pivotY : 0) * drawH;
        ctx.translate(0, -pivotY);
        ctx.rotate(opts.rotation);
        ctx.translate(0, pivotY);
      }
      if (facing < 0) ctx.scale(-1, 1);
      ctx.drawImage(sp.img, sx, 0, sp.w, sp.h, Math.round(-drawW / 2), Math.round(-drawH), Math.round(drawW), Math.round(drawH));

      // Draw pixel-matched Santa hat + fluttering red scarf (#3) in sprite pixel coordinates!
      if (name !== "board") {
        const anc = getHatAnchor(name, idx);
        const hx = anc.cx * scaleX;
        const hy = -drawH + anc.topY * scaleY;
        const px = (v) => v * scaleX;
        const py = (v) => v * scaleY;

        // Fluttering red pixel scarf tail behind neck (reacts to speed & time)
        if (anc.scarf) {
          const flutter = Math.sin((performance.now() * 0.012) + footX * 0.04) * 2.2;
          const speedDrag = phys ? Math.min(6, Math.abs(phys.vx) * 0.022) : (name === "walk" || name === "jump" ? 3.2 : 1.0);
          const neckX = hx - px(6);
          const neckY = hy + py(23);
          // Collar wrap
          ctx.fillStyle = "#26251e";
          ctx.fillRect(Math.round(hx - px(9)), Math.round(neckY - py(1)), Math.round(px(16)), Math.round(py(5)));
          ctx.fillStyle = "#e63317";
          ctx.fillRect(Math.round(hx - px(8)), Math.round(neckY), Math.round(px(14)), Math.round(py(3)));
          // Trailing fluttering scarf tail
          const t1x = neckX - px(4 + speedDrag * 0.6);
          const t1y = neckY + py(2 + flutter * 0.5);
          const t2x = t1x - px(5 + speedDrag * 0.8);
          const t2y = t1y + py(2 + flutter);
          ctx.fillStyle = "#26251e";
          ctx.fillRect(Math.round(t1x - px(1)), Math.round(t1y - py(1)), Math.round(px(7)), Math.round(py(5)));
          ctx.fillRect(Math.round(t2x - px(1)), Math.round(t2y - py(1)), Math.round(px(6)), Math.round(py(4)));
          ctx.fillStyle = "#e63317";
          ctx.fillRect(Math.round(t1x), Math.round(t1y), Math.round(px(5)), Math.round(py(3)));
          ctx.fillStyle = "#ff5a36";
          ctx.fillRect(Math.round(t2x), Math.round(t2y), Math.round(px(4)), Math.round(py(2)));
          // Tiny gold tassel tip
          ctx.fillStyle = "#ffd600";
          ctx.fillRect(Math.round(t2x - px(1)), Math.round(t2y), Math.round(px(2)), Math.round(py(2)));
        }

        // Crisp pixel Santa hat perched right on Edi's head
        ctx.save();
        ctx.translate(hx, hy + py(2));
        if (anc.tilted) ctx.rotate(-0.28);
        // Dark ink silhouette
        ctx.fillStyle = "#26251e";
        ctx.fillRect(Math.round(px(-10)), Math.round(py(-4)), Math.round(px(20)), Math.round(py(5)));
        ctx.fillRect(Math.round(px(-8)), Math.round(py(-9)), Math.round(px(15)), Math.round(py(6)));
        ctx.fillRect(Math.round(px(-5)), Math.round(py(-13)), Math.round(px(10)), Math.round(py(5)));
        ctx.fillRect(Math.round(px(-12)), Math.round(py(-10)), Math.round(px(6)), Math.round(py(6)));
        // Red knit cap
        ctx.fillStyle = "#e63317";
        ctx.fillRect(Math.round(px(-7)), Math.round(py(-8)), Math.round(px(13)), Math.round(py(4)));
        ctx.fillRect(Math.round(px(-4)), Math.round(py(-12)), Math.round(px(8)), Math.round(py(4)));
        // Bright highlight pixel
        ctx.fillStyle = "#ff5a36";
        ctx.fillRect(Math.round(px(-2)), Math.round(py(-11)), Math.round(px(4)), Math.round(py(2)));
        // White fluffy brim
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(Math.round(px(-9)), Math.round(py(-3)), Math.round(px(18)), Math.round(py(3)));
        // Trailing white pom-pom (dangling slightly behind his head!)
        ctx.fillRect(Math.round(px(-11)), Math.round(py(-9)), Math.round(px(4)), Math.round(py(4)));
        ctx.restore();
      }
      ctx.restore();
    };

    const drawContactShadow = (footX, footY, alphaMul = 1) => {
      const surfaceY = findSurfaceBelow(footX, footY);
      const heightAbove = Math.max(0, surfaceY - footY);
      const factor = Math.max(0.22, 1 - heightAbove / 170);
      const effScale = getDepthScale(surfaceY);
      const w = Math.round(28 * effScale * factor);
      const h = Math.max(3, Math.round(5 * effScale * factor));
      const a = 0.20 * factor * alphaMul;
      if (a <= 0.01) return;
      ctx.save();
      ctx.fillStyle = `rgba(38, 37, 30, ${a.toFixed(3)})`;
      ctx.fillRect(Math.round(footX - w / 2), Math.round(surfaceY - h / 2), w, h);
      ctx.fillStyle = `rgba(38, 37, 30, ${(a * 0.65).toFixed(3)})`;
      ctx.fillRect(Math.round(footX - w * 0.32), Math.round(surfaceY - h / 2 - 1), Math.round(w * 0.64), h + 2);
      ctx.restore();
    };

    const drawHudPill = (text, dotColor, footX, footY, alpha = 1) => {
      if (!text || alpha <= 0.02) return;
      ctx.save();
      ctx.globalAlpha = alpha;
      const fontSize = stageW < 640 ? 14 : 17;
      ctx.font = `700 ${fontSize}px 'Pixelify Sans', monospace`;
      const textW = Math.ceil(ctx.measureText(text).width);
      const padX = stageW < 640 ? 10 : 12;
      const dotSize = stageW < 640 ? 6 : 7;
      const gap = 7;
      const boxW = padX * 2 + dotSize + gap + textW;
      const boxH = fontSize + 14;

      const effScale = getDepthScale(footY);
      const headY = footY - 94 * effScale;
      const minTop = (headerEl ? headerEl.offsetHeight : 64) + 12;
      let bx = Math.round(footX - boxW / 2);
      let by = Math.round(headY - boxH - 10);

      // If Edi is near the navbar or pill would cover the badge while on the title, tuck beside shoulder
      const badgeBox = platforms.badge && platforms.badge.el ? platforms.badge : null;
      const overlapsBadge =
        badgeBox &&
        footY > badgeBox.y + 12 &&
        by + boxH > badgeBox.y - 4 &&
        by < badgeBox.y + 42 &&
        bx + boxW > badgeBox.left - 12 &&
        bx < badgeBox.right + 12;

      if (by < minTop || overlapsBadge) {
        const rightX = Math.round(footX + 28 * effScale);
        bx = rightX + boxW < stageW - 10 ? rightX : Math.round(footX - 28 * effScale - boxW);
        by = Math.max(minTop, Math.round(headY + 4));
      }
      bx = Math.max(10, Math.min(stageW - boxW - 10, bx));

      // Crisp 3px hard pixel drop shadow
      ctx.fillStyle = "#26251e";
      ctx.fillRect(bx + 3, by + 3, boxW, boxH);
      // High-contrast fill + crisp 2.5px border
      ctx.fillStyle = "#fff8f2";
      ctx.fillRect(bx, by, boxW, boxH);
      ctx.strokeStyle = "#26251e";
      ctx.lineWidth = 2.5;
      ctx.strokeRect(bx + 1, by + 1, boxW - 2, boxH - 2);
      // Status square dot
      ctx.fillStyle = dotColor;
      ctx.fillRect(bx + padX, Math.round(by + (boxH - dotSize) / 2), dotSize, dotSize);
      // Crisp text
      ctx.fillStyle = "#26251e";
      ctx.textBaseline = "middle";
      ctx.fillText(text, bx + padX + dotSize + gap, Math.round(by + boxH / 2 + 0.5));
      ctx.restore();
    };

    // Pixel-art thought bubble ("hodl") with larger crisp typography & ascending thought dots
    const drawThoughtBubble = (text, footX, footY, alpha = 1) => {
      if (!text || alpha <= 0.02) return;
      ctx.save();
      ctx.globalAlpha = alpha;
      const fontSize = stageW < 640 ? 15 : 18;
      ctx.font = `700 ${fontSize}px 'Pixelify Sans', monospace`;
      const textW = Math.ceil(ctx.measureText(text).width);
      const padX = stageW < 640 ? 12 : 14;
      const boxW = padX * 2 + textW;
      const boxH = fontSize + 14;

      const effScale = getDepthScale(footY);
      const headY = footY - 94 * effScale;
      const minTop = (headerEl ? headerEl.offsetHeight : 64) + 12;
      const badgeBox = platforms.badge && platforms.badge.el ? platforms.badge : null;

      let bx = Math.round(footX - boxW - 16 * effScale);
      let by = Math.round(headY - boxH - 12);
      let sideMode = false;

      const overlapsBadge =
        badgeBox &&
        by + boxH > badgeBox.y - 4 &&
        by < badgeBox.y + 44 &&
        bx + boxW > badgeBox.left - 10 &&
        bx < badgeBox.right + 10;

      if (by < minTop || overlapsBadge) {
        sideMode = true;
        bx = Math.round(footX - boxW - 26 * effScale);
        by = Math.max(minTop, Math.round(headY + 4));
      }
      if (bx < 8) {
        bx = 8;
      }

      // Pixel-rounded thought cloud shape
      ctx.fillStyle = "#26251e";
      ctx.fillRect(bx + 4, by + 3, boxW - 2, boxH);
      ctx.fillRect(bx + 3, by + 4, boxW, boxH - 2);
      ctx.fillRect(bx + 2, by, boxW - 4, boxH);
      ctx.fillRect(bx, by + 2, boxW, boxH - 4);
      ctx.fillStyle = "#fffdf8";
      ctx.fillRect(bx + 2, by + 2, boxW - 4, boxH - 4);
      ctx.fillRect(bx + 3, by + 1, boxW - 6, boxH - 2);
      ctx.fillRect(bx + 1, by + 3, boxW - 2, boxH - 6);

      ctx.fillStyle = "#26251e";
      ctx.textBaseline = "middle";
      ctx.fillText(text, bx + padX, Math.round(by + boxH / 2 + 0.5));

      const drawDot = (dx, dy, size) => {
        ctx.fillStyle = "#26251e";
        ctx.fillRect(Math.round(dx), Math.round(dy), size + 2, size + 2);
        ctx.fillStyle = "#fffdf8";
        ctx.fillRect(Math.round(dx + 1), Math.round(dy + 1), size, size);
      };
      if (sideMode) {
        const d1x = footX - 18 * effScale;
        const d1y = headY + 14 * effScale;
        const d2x = bx + boxW + 4;
        const d2y = by + boxH * 0.55;
        drawDot(d1x, d1y, 3);
        drawDot((d1x + d2x) * 0.5 - 1, (d1y + d2y) * 0.5 - 2, 4);
      } else {
        const startX = footX - 12 * effScale;
        const startY = headY + 2;
        const endX = bx + boxW - 10;
        const endY = by + boxH + 3;
        drawDot(startX, startY, 3);
        drawDot((startX + endX) * 0.5, (startY + endY) * 0.5, 4);
      }
      ctx.restore();
    };

    // Pixel-art spinning Bitcoin coin
    const drawPixelBtcCoin = (cx, cy, spinScaleX, radius) => {
      const r = Math.max(5, Math.round(radius));
      const rx = Math.max(2, Math.round(r * Math.max(0.22, Math.abs(spinScaleX))));
      const x0 = Math.round(cx - rx);
      const y0 = Math.round(cy - r);
      const w = rx * 2;
      const h = r * 2;
      ctx.save();
      // Ink outline (pixel octagon)
      ctx.fillStyle = "#26251e";
      ctx.fillRect(x0 + 1, y0, Math.max(1, w - 2), h);
      ctx.fillRect(x0, y0 + 1, w, Math.max(1, h - 2));
      // Bitcoin gold body (#f7931a)
      ctx.fillStyle = "#f7931a";
      ctx.fillRect(x0 + 1, y0 + 1, Math.max(1, w - 2), Math.max(1, h - 2));
      // Bright inner highlight rim
      if (rx >= 4) {
        ctx.fillStyle = "#ffd600";
        ctx.fillRect(x0 + 2, y0 + 2, Math.max(1, w - 4), 2);
        // Tiny pixel "₿" glyph in center
        ctx.fillStyle = "#fff9e6";
        const midX = Math.round(cx);
        const midY = Math.round(cy);
        ctx.fillRect(midX - 1, midY - 3, 2, 7);
        if (rx >= 5) {
          ctx.fillRect(midX + 1, midY - 2, 2, 2);
          ctx.fillRect(midX + 1, midY + 1, 2, 2);
        }
      } else {
        // Edge glint when spinning side-on
        ctx.fillStyle = "#fff3c4";
        ctx.fillRect(Math.round(cx - 1), y0 + 2, 2, Math.max(1, h - 4));
      }
      ctx.restore();
    };

    // Mini retro PC notification popping right above Edi's laptop screen
    const drawPcNotification = (toast) => {
      if (!toast) return;
      const fadeIn = Math.min(1, toast.age / 0.12);
      const fadeOut = Math.min(1, (toast.maxAge - toast.age) / 0.35);
      const alpha = Math.max(0, Math.min(fadeIn, fadeOut));
      if (alpha <= 0.02) return;

      const bump = toast.bumpAge < 0.18 ? Math.sin((toast.bumpAge / 0.18) * Math.PI) * 5 : 0;
      const laptopX = toast.anchorX + toast.facing * (18 * spriteScale);
      const laptopY = toast.anchorY - 44 * spriteScale;

      ctx.save();
      ctx.globalAlpha = alpha;

      // Crisp green/gold ping ring radiating from the laptop screen on each coin received
      if (toast.bumpAge < 0.32) {
        const rp = toast.bumpAge / 0.32;
        const rr = Math.round((5 + rp * 14) * spriteScale);
        ctx.strokeStyle = `rgba(44, 201, 126, ${(1 - rp) * 0.85})`;
        ctx.lineWidth = 2;
        ctx.strokeRect(Math.round(laptopX - rr), Math.round(laptopY - rr * 0.7), rr * 2, Math.round(rr * 1.4));
      }

      const label = `+${toast.count} BTC`;
      const fontSize = stageW < 640 ? 10 : 11;
      ctx.font = `700 ${fontSize}px 'Pixelify Sans', monospace`;
      const textW = Math.ceil(ctx.measureText(label).width);
      const iconW = 9;
      const padX = 6;
      const gap = 5;
      const boxW = padX * 2 + iconW + gap + textW;
      const boxH = fontSize + 10;

      let bx = Math.round(laptopX + (toast.facing >= 0 ? 8 * spriteScale : -boxW - 8 * spriteScale));
      let by = Math.round(laptopY - boxH - 8 - bump);
      bx = Math.max(8, Math.min(stageW - boxW - 8, bx));

      // Connector pixel tail pointing down-left to laptop screen
      ctx.fillStyle = "#26251e";
      ctx.fillRect(bx + 4, by + boxH, 4, 3);
      ctx.fillStyle = "#2cc97e";
      ctx.fillRect(bx + 5, by + boxH, 2, 2);

      // Mini dark terminal-style PC toast (visually distinct from thought cloud & HUD pill!)
      ctx.fillStyle = "#26251e";
      ctx.fillRect(bx + 2, by + 2, boxW, boxH);
      ctx.fillStyle = "#1c1b16";
      ctx.fillRect(bx, by, boxW, boxH);
      // Crisp green top accent bar (laptop OS notification)
      ctx.fillStyle = "#2cc97e";
      ctx.fillRect(bx + 1, by + 1, boxW - 2, 2);
      ctx.strokeStyle = "#26251e";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(bx + 0.75, by + 0.75, boxW - 1.5, boxH - 1.5);

      // Tiny gold coin icon inside toast
      const ix = bx + padX;
      const iy = Math.round(by + (boxH - 6) / 2 + 1);
      ctx.fillStyle = "#f7931a";
      ctx.fillRect(ix, iy, 7, 7);
      ctx.fillStyle = "#ffd600";
      ctx.fillRect(ix + 1, iy + 1, 5, 2);
      ctx.fillStyle = "#fff9e6";
      ctx.fillRect(ix + 3, iy + 2, 1, 4);

      // Counter text
      ctx.fillStyle = "#fafaf5";
      ctx.textBaseline = "middle";
      ctx.fillText(label, bx + padX + iconW + gap, Math.round(by + boxH / 2 + 1.5));
      ctx.restore();
    };

    const drawBurst = (cx, cy, age, radius, seed) => {
      if (age < 0 || age > 1.2) return;
      const fade = 1 - age / 1.2;
      const rays = 20;
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, fade * 1.15));
      for (let ray = 0; ray < rays; ray += 1) {
        const angle = (ray * 2 * Math.PI) / rays + seed;
        const reach = radius * (0.58 + 0.42 * pseudo(ray, seed + 1)) * (1 - Math.pow(1 - age / 1.2, 2));
        const x = cx + Math.cos(angle) * reach;
        const y = cy + Math.sin(angle) * reach + 68 * age * age * 0.4;
        const size = fade > 0.6 ? 4 : fade > 0.35 ? 3 : 2;
        const color = SPARK_COLORS[(ray + seed) % SPARK_COLORS.length];
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(x - Math.cos(angle) * size * 1.7, y - Math.sin(angle) * size * 1.7);
        ctx.lineTo(x, y);
        ctx.stroke();
        ctx.fillStyle = color;
        ctx.fillRect(Math.round(x - size / 2), Math.round(y - size / 2), size, size);
      }
      ctx.restore();
    };

    const drawRocketFx = (fx) => {
      const age = fx.age;
      const climb = 0.82;
      const launchX = fx.x;
      const startY = fx.startY;
      const peakY = fx.peakY;
      if (age < climb) {
        const p = Math.pow(age / climb, 1.55);
        const y = startY - (startY - peakY) * p;
        // Wobbling raspy flame trail
        for (let i = 0; i < 6; i += 1) {
          const ty = y + 12 + i * 5;
          const wob = Math.sin(age * 32 + i) * 2.2;
          ctx.fillStyle = i < 3 ? "#ffd600" : i < 5 ? "#f54e00" : "#9a968e";
          ctx.fillRect(Math.round(launchX - 2 + wob), Math.round(ty), 4, 3);
        }
        // Rocket body (exact raspy palette)
        const rx = Math.round(launchX);
        const ry = Math.round(y);
        ctx.fillStyle = "#fafaf5";
        ctx.strokeStyle = "#26251e";
        ctx.lineWidth = 1.5;
        ctx.fillRect(rx - 3, ry, 6, 11);
        ctx.strokeRect(rx - 3, ry, 6, 11);
        // Orange nose cone
        ctx.fillStyle = "#f54e00";
        ctx.beginPath();
        ctx.moveTo(rx - 3, ry);
        ctx.lineTo(rx + 3, ry);
        ctx.lineTo(rx, ry - 7);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Cyan porthole
        ctx.fillStyle = "#28cdff";
        ctx.fillRect(rx - 1, ry + 4, 2, 3);
        // Fins
        ctx.fillStyle = "#f54e00";
        ctx.fillRect(rx - 6, ry + 9, 3, 4);
        ctx.fillRect(rx + 3, ry + 9, 3, 4);
        return;
      }
      const burstAge = age - climb;
      drawBurst(launchX, peakY, burstAge, 52 * Math.max(0.75, spriteScale), 1);
      drawBurst(launchX, peakY, burstAge - 0.24, 34 * Math.max(0.75, spriteScale), 3);
    };

    const drawConfettiFx = (fx) => {
      const age = fx.age;
      const count = stageW < 640 ? 28 : 42;
      const span = Math.min(260, stageW * 0.56);
      ctx.save();
      for (let i = 0; i < count; i += 1) {
        const delay = pseudo(i, 2) * 0.45;
        const local = age - delay;
        if (local < 0 || local > 2.1) continue;
        const fade = local > 1.5 ? Math.max(0, (2.1 - local) / 0.6) : 1;
        const sx = fx.x - span * 0.5 + pseudo(i, 1) * span;
        const sy = fx.y + local * (68 + pseudo(i, 3) * 52);
        const sway = Math.sin(local * 3.6 + i) * 7;
        const flip = Math.floor(local * 6 + i) % 2;
        ctx.globalAlpha = fade;
        ctx.fillStyle = CONFETTI_COLORS[i % CONFETTI_COLORS.length];
        ctx.fillRect(Math.round(sx + sway), Math.round(sy), flip ? 4 : 2, flip ? 2 : 4);
      }
      ctx.restore();
    };

    // Draw crisp pixel frost cracks spreading across the freezing badge on mobile before it shatters!
    const drawBadgeFrostCracks = (progress) => {
      if (!alpineGeo || badgeShattered || progress <= 0.08) return;
      const cx = alpineGeo.bdCx;
      const topY = alpineGeo.bdY + badgeLiveY;
      const w = alpineGeo.bdHalfW * 2;
      const h = alpineGeo.bdHeight || 38;
      ctx.save();
      ctx.translate(cx, topY);
      ctx.rotate(badgeLiveRad);

      // Subtle translucent icy frost glaze
      ctx.fillStyle = `rgba(180, 232, 255, ${(progress * 0.28).toFixed(3)})`;
      ctx.fillRect(-w * 0.5, 0, w, h);

      // 3 jagged branching crack lines propagating with progress
      const cracks = [
        [[-w * 0.12, 0], [-w * 0.04, h * 0.36], [-w * 0.10, h * 0.68], [-w * 0.02, h]],
        [[w * 0.22, 0], [w * 0.16, h * 0.42], [w * 0.26, h * 0.74], [w * 0.18, h]],
        [[-w * 0.34, h * 0.22], [-w * 0.20, h * 0.48], [-w * 0.28, h * 0.92]],
      ];
      cracks.forEach((pts, idx) => {
        const localP = Math.max(0, Math.min(1, (progress - idx * 0.18) / 0.55));
        if (localP <= 0.02) return;
        const maxSeg = Math.max(1, Math.ceil(localP * (pts.length - 1)));
        // White ice highlight next to dark fracture
        ctx.strokeStyle = "rgba(255, 255, 255, 0.85)";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(pts[0][0] + 1, pts[0][1]);
        for (let s = 1; s <= maxSeg; s += 1) ctx.lineTo(pts[s][0] + 1, pts[s][1]);
        ctx.stroke();

        ctx.strokeStyle = "#193a4d";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(pts[0][0], pts[0][1]);
        for (let s = 1; s <= maxSeg; s += 1) ctx.lineTo(pts[s][0], pts[s][1]);
        ctx.stroke();
      });
      ctx.restore();
    };

    // Draw crisp horizontal orbital spin streaks during the horizontal 360° snowboard spin
    const drawHorizontalSpinRing = (footX, footY, yaw, alpha) => {
      if (alpha <= 0.02) return;
      const effScale = getDepthScale(footY);
      const cy = footY - 30 * effScale;
      const rx = 28 * effScale;
      const ry = 8 * effScale;
      ctx.save();
      ctx.globalAlpha = alpha * 0.85;
      for (let k = 0; k < 2; k += 1) {
        const baseA = yaw + k * Math.PI;
        ctx.strokeStyle = k === 0 ? "#f54e00" : "#ffffff";
        ctx.lineWidth = Math.max(2, Math.round(2.5 * effScale));
        ctx.beginPath();
        for (let s = 0; s <= 10; s += 1) {
          const a = baseA - s * 0.14;
          const px = footX + Math.cos(a) * rx;
          const py = cy + Math.sin(a) * ry;
          if (s === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
      }
      ctx.restore();
    };

    const drawDetachedBoard = (db) => {
      if (!db || !sprites.board || !sprites.board.img) return;
      const sp = sprites.board;
      const effScale = getDepthScale(db.y);
      const drawW = sp.w * effScale;
      const drawH = sp.h * effScale;
      ctx.save();
      ctx.globalAlpha = db.alpha !== undefined ? db.alpha : 1;
      ctx.translate(Math.round(db.x), Math.round(db.y));
      ctx.rotate(db.rot);
      ctx.drawImage(sp.img, 0, 0, sp.w, sp.h, Math.round(-drawW / 2), Math.round(-drawH / 2), Math.round(drawW), Math.round(drawH));
      ctx.restore();
    };

    const drawDizzyStars = (cx, headY, age, effScale = spriteScale) => {
      const colors = ["#f54e00", "#ffd600", "#2cc97e"];
      const rx = 20 * effScale;
      const ry = 6 * effScale;
      ctx.save();
      for (let i = 0; i < 3; i += 1) {
        const ang = age * 4.4 + (i * Math.PI * 2) / 3;
        const sx = Math.round(cx + Math.cos(ang) * rx);
        const sy = Math.round(headY - 8 * effScale + Math.sin(ang) * ry);
        const sz = Math.max(2, Math.round(2.5 * effScale));
        // Crisp pixel 4-point star
        ctx.fillStyle = "#26251e";
        ctx.fillRect(sx - sz - 1, sy - 1, sz * 2 + 2, sz + 2);
        ctx.fillRect(sx - 1, sy - sz - 1, sz + 2, sz * 2 + 2);
        ctx.fillStyle = colors[i];
        ctx.fillRect(sx - sz, sy, sz * 2, sz);
        ctx.fillRect(sx, sy - sz, sz, sz * 2);
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(sx, sy, Math.max(1, sz - 1), Math.max(1, sz - 1));
      }
      ctx.restore();
    };

    // Runtime state
    let segIdx = 0;
    let segTime = 0;
    let lastTs = 0;
    let rafId = 0;
    let isHeroVisible = true;
    let lastWalkStepFrame = -1;
    let moteAccum = 0;
    let lastFacing = 1;
    let squashTimer = 0;
    let squashKind = "none"; // "land" | "takeoff"
    let rocketFiredForSeg = false;
    let lastFarmHitIdx = -1;
    let wipeoutLanded = false;
    let strapPopped = false;

    const enterSegment = (idx) => {
      segIdx = idx % SEQUENCE.length;
      segTime = 0;
      lastWalkStepFrame = -1;
      lastFarmHitIdx = -1;
      moteAccum = 0;
      sparkAccum = 0;
      rocketFiredForSeg = false;
      wipeoutLanded = false;
      strapPopped = false;

      const seg = SEQUENCE[segIdx];
      setBadgeTyping(seg.kind === "type");
      setBoxGrinding(false);

      if (seg.kind === "holo_in") {
        snowFallRate = 0;
        snowOpacity = 0;
        slopeMorph = 0;
        badgeFreezeProgress = 0;
        badgeShattered = false;
        mobVibeActive = 0;
        mobSubCleared = 0;
        mobCodeActive = 0;
        mobExploreActive = 0;
        mobBoxDrop = 0;
        rampsSeeded = false;
        kneeComp = 0;
        kneeVel = 0;
        kneeTarget = 0;
        resetWordDyn();
        setBadgeVisualState("normal");
        resetSubChars();
        detachedBoard = null;
        phys = null;
        if (snowEngine) snowEngine.clearAll();
        applyAlpineDom(0, 0);
        xmasAudio()?.setAlpineMood(0);
        xmasAudio()?.setGlide(0, false);
        xmasAudio()?.playHolo("in");
      } else if (seg.kind === "holo_out") {
        xmasAudio()?.setGlide(0, false);
        xmasAudio()?.playHolo("out");
      } else if (seg.kind === "phys_run" && alpineGeo) {
        const isMob = stageW < 640;
        if (!rampsSeeded) {
          rampsSeeded = true;
          seedOptionBSnowRamps();
        }
        if (isMob) {
          // SHATTER THE FROZEN BADGE IN THREE.JS -> Edi falls straight onto the "S" of FIRST!
          badgeFreezeProgress = 0;
          badgeShattered = true;
          setBadgeVisualState("shattered");
          xmasAudio()?.playBadgeShatter();
          if (snowEngine) {
            snowEngine.shatterBox("badge", alpineGeo.bdCx, alpineGeo.bdY + badgeLiveY, alpineGeo.bdHalfW * 2 + 12, alpineGeo.bdHeight, badgeLiveRad);
          }
          const startX = alpineGeo.vibeSCharX;
          phys = {
            state: "mob_badge_fall",
            x: startX,
            y: getBadgeSurfaceY(startX),
            vx: -14,
            vy: 15,
            facing: -1,
            angle: 0,
            airAge: 0,
            airDur: 1,
            yaw: 0,
            stateAge: 0,
            carveCooldown: 0,
            contactBlock: null,
          };
        } else {
          const startX = alpineGeo.bdLeftX + (alpineGeo.bdRightX - alpineGeo.bdLeftX) * 0.14;
          phys = {
            state: "badge_slide",
            x: startX,
            y: getBadgeSurfaceY(startX),
            vx: 46,
            vy: 0,
            facing: 1,
            angle: alpineGeo.bdAngle,
            airAge: 0,
            airDur: 1,
            yaw: 0,
            stateAge: 0,
            carveCooldown: 0,
            contactBlock: "badge",
          };
        }
      } else if (seg.kind === "pop_up_dance") {
        if (alpineGeo) emitSnowBurst(alpineGeo.wipePos.x, alpineGeo.floorY, 12, 54, 48);
        triggerKneeTakeoff(2.0);
        xmasAudio()?.setGlide(0, false);
        xmasAudio()?.playDanceWin();
      }

      if (seg.kind === "jump") {
        squashKind = "takeoff";
        squashTimer = 0.12;
        const fromPt = resolveTarget(seg.from);
        const toPt = resolveTarget(seg.to);
        lastFacing = toPt.x >= fromPt.x ? 1 : -1;
        emitDust(fromPt.x, fromPt.y, lastFacing, true);
        xmasAudio()?.playJump(getHeightNorm(fromPt.y));
        clearSteppedChar();
      } else if (seg.kind === "walk") {
        const p0 = getPlatPoint(seg.plat, seg.u0);
        const p1 = getPlatPoint(seg.plat, seg.u1);
        lastFacing = p1.x >= p0.x ? 1 : -1;
      } else if (seg.kind === "walk_chars") {
        const p0 = getCharPoint(seg.line, seg.fromChar);
        const p1 = getCharPoint(seg.line, seg.toChar);
        lastFacing = p1.x >= p0.x ? 1 : -1;
      } else if (seg.facing) {
        lastFacing = seg.facing;
      }
    };

    const onLandedOnTarget = (target, landX, landY) => {
      squashKind = "land";
      squashTimer = 0.14;
      emitDust(landX, landY, lastFacing, true);
      xmasAudio()?.playLand(0.55, false);
      if (target && target.plat && (target.plat === "ctaTalk" || target.plat === "ctaExplore" || target.plat === "ctaFirst" || target.plat === "ctaSecond" || target.plat === "badge")) {
        pulsePlatformElement(platforms[target.plat]?.el);
      } else if (target && target.line) {
        updateSteppedLetter(target.line, landX);
      }
    };

    const updateSteppedLetter = (platId, x) => {
      if (platId !== "line1" && platId !== "line2") {
        clearSteppedChar();
        return;
      }
      const chars = charMaps[platId] || [];
      let found = null;
      for (let i = 0; i < chars.length; i += 1) {
        if (x >= chars[i].left - 2 && x <= chars[i].right + 2) {
          found = chars[i].el;
          break;
        }
      }
      if (found !== steppedCharEl) {
        if (steppedCharEl) steppedCharEl.classList.remove("is-stepped");
        steppedCharEl = found;
        if (steppedCharEl) steppedCharEl.classList.add("is-stepped");
      }
    };

    const renderStaticReducedMotion = () => {
      measurePlatforms();
      ctx.clearRect(0, 0, stageW, stageH);
      const pt = getPlatPoint("floor", 0.16);
      drawContactShadow(pt.x, pt.y, 1);
      drawSpriteFrame("stand", 0, pt.x, pt.y, 1);
    };

    const tick = (ts) => {
      rafId = 0;
      if (!isHeroVisible || document.hidden) return;
      if (!lastTs) lastTs = ts;
      const dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
      lastTs = ts;

      segTime += dt;
      if (squashTimer > 0) squashTimer = Math.max(0, squashTimer - dt);

      let seg = SEQUENCE[segIdx];
      if (segTime >= seg.dur) {
        // Trigger landing reaction if exiting a jump
        if (seg.kind === "jump") {
          const dest = resolveTarget(seg.to);
          onLandedOnTarget(seg.to, dest.x, dest.y);
        }
        enterSegment(segIdx + 1);
        seg = SEQUENCE[segIdx];
      }

      const t = Math.min(1, segTime / seg.dur);

      // Update particles
      for (let i = particles.length - 1; i >= 0; i -= 1) {
        const pt = particles[i];
        pt.age += dt;
        if (pt.age >= pt.life) {
          particles.splice(i, 1);
          continue;
        }
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        if (pt.kind === "dust") {
          pt.vx *= 0.92;
          pt.vy += 26 * dt;
        } else if (pt.kind === "gold" || pt.kind === "spark") {
          pt.vx *= 0.95;
          pt.vy += 145 * dt;
        } else if (pt.kind === "snow") {
          pt.vx *= 0.96;
          pt.vy += 130 * dt;
        } else {
          pt.vx *= 0.96;
        }
      }

      // Update ballistic detached snowboard under real gravity -> sticks into snow mound!
      if (detachedBoard && detachedBoard.mode === "fly") {
        const boardG = stageW < 640 ? 780 : 1020;
        detachedBoard.vy += boardG * dt;
        detachedBoard.x += detachedBoard.vx * dt;
        detachedBoard.y += detachedBoard.vy * dt;
        detachedBoard.rot += detachedBoard.omega * dt;
        const groundStopY = detachedBoard.floorY - 14 * spriteScale;
        if (detachedBoard.y >= groundStopY && detachedBoard.vy > 0) {
          detachedBoard.y = groundStopY;
          detachedBoard.mode = "stuck";
          detachedBoard.rot = detachedBoard.vx < 0 ? -1.18 : 1.18; // Planted diagonally into the snow mound matching direction of flight!
          emitSnowBurst(detachedBoard.x, detachedBoard.floorY, 10, 44, 42);
        }
      }

      if (activeRocket) {
        activeRocket.age += dt;
        if (activeRocket.age > 2.35) activeRocket = null;
      }
      if (activeConfetti) {
        activeConfetti.age += dt;
        if (activeConfetti.age > 2.6) activeConfetti = null;
      }

      // Compute Edi position, sprite, frame, rotation, horizontal yaw, and HUD/thought state
      let x = stageW * 0.5;
      let y = platforms.floor ? platforms.floor.y : stageH - 80;
      let facing = lastFacing;
      let spriteName = "stand";
      let frameIdx = 0;
      let spriteRot = 0;
      let spritePivotY = 0;
      let extraScaleX = 1;
      let spinRingYaw = null;
      let spinRingAlpha = 0;
      let holoProgress;
      let holoAge = 0;
      let shadowAlpha = 1;
      let hudText = "";
      let hudColor = "#2cc97e";
      let hudAlpha = 0;
      let thoughtText = "";
      let thoughtAlpha = 0;
      let showDizzyStars = false;
      let dizzyAge = 0;
      let visible = true;
      let snowMeltFlag = false;

      if (seg.kind === "holo_in") {
        const p = getPlatPoint(seg.plat, seg.u);
        x = p.x;
        y = p.y;
        facing = seg.facing;
        spriteName = "stand";
        holoProgress = t;
        holoAge = segTime;
        shadowAlpha = Math.min(1, t * 1.4);
        clearSteppedChar();
      } else if (seg.kind === "holo_out") {
        const p = resolveTarget(seg.target);
        x = p.x;
        y = p.y;
        facing = seg.facing;
        spriteName = "stand";
        holoProgress = 1 - t;
        holoAge = segTime;
        shadowAlpha = Math.max(0, 1 - t * 1.2);
        clearSteppedChar();
      } else if (seg.kind === "pause") {
        visible = false;
        clearSteppedChar();
      } else if (seg.kind === "walk") {
        const p0 = getPlatPoint(seg.plat, seg.u0);
        const p1 = getPlatPoint(seg.plat, seg.u1);
        const smooth = t < 0.12 ? (t / 0.12) * 0.12 : t > 0.88 ? 1 - ((1 - t) / 0.12) * 0.12 : t;
        x = p0.x + (p1.x - p0.x) * smooth;
        y = p0.y;
        facing = p1.x >= p0.x ? 1 : -1;
        lastFacing = facing;
        spriteName = "walk";
        const dist = Math.abs(p1.x - p0.x);
        const walkRate = Math.max(7.5, Math.min(13, (dist / Math.max(0.2, seg.dur)) * 0.068));
        frameIdx = Math.floor(segTime * walkRate) % 8;
        if ((frameIdx === 2 || frameIdx === 6) && frameIdx !== lastWalkStepFrame) {
          lastWalkStepFrame = frameIdx;
          emitDust(x, y, facing, false);
          xmasAudio()?.playStep(getHeightNorm(y));
        }
        clearSteppedChar();
      } else if (seg.kind === "walk_chars") {
        const p0 = getCharPoint(seg.line, seg.fromChar);
        const p1 = getCharPoint(seg.line, seg.toChar);
        const smooth = t < 0.1 ? (t / 0.1) * 0.1 : t > 0.9 ? 1 - ((1 - t) / 0.1) * 0.1 : t;
        x = p0.x + (p1.x - p0.x) * smooth;
        y = p0.y;
        facing = p1.x >= p0.x ? 1 : -1;
        lastFacing = facing;
        spriteName = "walk";
        const dist = Math.abs(p1.x - p0.x);
        const walkRate = Math.max(8, Math.min(13, (dist / Math.max(0.18, seg.dur)) * 0.072));
        frameIdx = Math.floor(segTime * walkRate) % 8;
        if ((frameIdx === 2 || frameIdx === 6) && frameIdx !== lastWalkStepFrame) {
          lastWalkStepFrame = frameIdx;
          emitDust(x, y, facing, false);
          xmasAudio()?.playStep(getHeightNorm(y));
        }
        updateSteppedLetter(seg.line, x);
      } else if (seg.kind === "jump") {
        const fromPt = resolveTarget(seg.from);
        const toPt = resolveTarget(seg.to);
        facing = toPt.x >= fromPt.x ? 1 : -1;
        lastFacing = facing;
        const crouchFrac = 0.14;
        if (t < crouchFrac) {
          x = fromPt.x;
          y = fromPt.y;
          spriteName = "jump";
          frameIdx = 0; // Crouch anticipation
        } else {
          const jt = (t - crouchFrac) / (1 - crouchFrac);
          const lift = (seg.lift || 34) * Math.max(0.75, spriteScale);
          const peakY = Math.min(fromPt.y, toPt.y) - lift;
          const ctrlY = 2 * peakY - 0.5 * (fromPt.y + toPt.y);
          const inv = 1 - jt;
          x = fromPt.x + (toPt.x - fromPt.x) * jt;
          y = inv * inv * fromPt.y + 2 * inv * jt * ctrlY + jt * jt * toPt.y;
          spriteName = "jump";
          frameIdx = jt < 0.52 ? 1 : 2; // Jump up -> Fall down
        }
        clearSteppedChar();
      } else if (seg.kind === "farm_btc") {
        const basePt = resolveTarget(seg.target);
        const hops = seg.hops || 4;
        const hopDur = seg.dur / hops;
        const hopIdx = Math.min(hops - 1, Math.floor(segTime / hopDur));
        const ht = Math.min(1, (segTime - hopIdx * hopDur) / hopDur);

        x = basePt.x;
        facing = seg.facing || 1;
        lastFacing = facing;

        // Rhythmic Mario stomp: crouch (0..0.18) -> jump up & drop (0.18..0.82) -> stomp impact (0.82..1.0)
        if (ht < 0.16) {
          y = basePt.y;
          spriteName = "jump";
          frameIdx = 0;
        } else if (ht < 0.84) {
          const arcT = (ht - 0.16) / 0.68;
          const hopH = 27 * Math.max(0.76, spriteScale);
          y = basePt.y - Math.sin(arcT * Math.PI) * hopH;
          spriteName = "jump";
          frameIdx = arcT < 0.5 ? 1 : 2;
        } else {
          y = basePt.y;
          spriteName = "jump";
          frameIdx = 0;
          if (lastFarmHitIdx < hopIdx) {
            lastFarmHitIdx = hopIdx;
            squashKind = "land";
            squashTimer = 0.14;
            emitDust(basePt.x, basePt.y, facing, true);
            emitGoldSparks(basePt.x, basePt.y);
            pulseBtcChar(basePt.el);
            spawnBtcCoin(basePt.x, basePt.y, facing, hopIdx + 1);
            xmasAudio()?.playCoin(hopIdx + 1);
          }
        }

        // Edi's inner thought bubble: "hodl" (stays crisp throughout all 4 stomps)
        thoughtText = "hodl";
        thoughtAlpha = Math.min(1, segTime / 0.18, (seg.dur - segTime) / 0.14);
        clearSteppedChar();
      } else if (seg.kind === "scratch") {
        const p = resolveTarget(seg.target);
        x = p.x;
        y = p.y;
        facing = seg.facing || 1;
        spriteName = "scratch";
        frameIdx = Math.floor(segTime * 5) % 4;
        hudText = I18N[currentLang].hero[seg.hud] || "";
        hudColor = seg.hudColor;
        hudAlpha = Math.min(1, segTime / 0.18, (seg.dur - segTime) / 0.22);
        if (seg.target && seg.target.line) updateSteppedLetter(seg.target.line, x);
      } else if (seg.kind === "type") {
        const p = resolveTarget(seg.target);
        x = p.x;
        y = p.y;
        facing = seg.facing || 1;
        spriteName = "type";
        frameIdx = Math.floor(segTime * 8) % 4;
        hudText = I18N[currentLang].hero[seg.hud] || "";
        hudColor = seg.hudColor;
        hudAlpha = Math.min(1, segTime / 0.18, (seg.dur - segTime) / 0.2);
        moteAccum += dt;
        if (moteAccum >= 0.18) {
          moteAccum = 0;
          emitCodeMote(x, y, facing);
          xmasAudio()?.playTypeTick();
        }
      } else if (seg.kind === "cheer") {
        const p = resolveTarget(seg.target);
        x = p.x;
        y = p.y;
        facing = seg.facing || 1;
        spriteName = "cheer";
        frameIdx = Math.floor(segTime * 7.5) % 4;
        hudText = I18N[currentLang].hero[seg.hud] || "";
        hudColor = seg.hudColor;
        hudAlpha = Math.min(1, segTime / 0.16, (seg.dur - segTime) / 0.25);

        if (seg.fx === "rocket" && !rocketFiredForSeg) {
          rocketFiredForSeg = true;
          xmasAudio()?.playShipRocket();
          const rocketX = Math.min(stageW - 44, x + Math.round(46 * spriteScale));
          const minPeak = (headerEl ? headerEl.offsetHeight : 64) + 26;
          const peakY = Math.max(minPeak, y - Math.round(98 * spriteScale));
          activeRocket = {
            x: rocketX,
            startY: y - Math.round(10 * spriteScale),
            peakY,
            age: 0,
          };
          activeConfetti = {
            x,
            y: Math.max(minPeak, y - Math.round(86 * spriteScale)),
            age: -0.78,
          };
        }
      } else if (seg.kind === "snow_build") {
        const p = resolveTarget(seg.target);
        x = p.x;
        facing = t < 0.45 ? 1 : -1;
        lastFacing = facing;
        spriteName = t > 0.35 && t < 0.8 ? "scratch" : "stand";
        frameIdx = spriteName === "scratch" ? Math.floor(segTime * 4.5) % 4 : 0;
        snowFallRate = Math.min(1, t * 1.4);
        snowOpacity = Math.min(1, t * 1.3);
        updateSubFreezeCascade(t * 0.78, -1);
        applyAlpineDom(0, snowOpacity * 0.65, dt, 0);
        y = getBadgeSurfaceY(x);
        spriteRot = badgeLiveRad;
        clearSteppedChar();
      } else if (seg.kind === "strap_board") {
        const isMob = stageW < 640;
        const p0 = resolveTarget({ plat: "badge", u: 0.50 });
        // On smartphone, hop directly over the "S" of FIRST! On desktop, hop to the left side of the badge.
        const destX = isMob && alpineGeo ? alpineGeo.vibeSCharX : resolveTarget(seg.target).x;
        const hopT = Math.min(1, t / 0.48);
        x = p0.x + (destX - p0.x) * hopT;
        const ediNorm = alpineGeo ? Math.max(-1, Math.min(1, (x - alpineGeo.bdCx) / Math.max(40, alpineGeo.bdHalfW))) : 0;
        applyAlpineDom(0, 0.72, dt, hopT >= 0.48 ? ediNorm : null);
        y = getBadgeSurfaceY(x) - Math.sin(hopT * Math.PI) * (20 * spriteScale);
        spriteRot = hopT >= 0.48 ? badgeLiveRad : 0;
        facing = isMob ? (hopT < 0.45 ? 1 : -1) : (hopT < 0.45 ? -1 : 1);
        lastFacing = facing;
        if (t < 0.44) {
          spriteName = "jump";
          frameIdx = hopT < 0.5 ? 1 : 2;
        } else {
          spriteName = "snowboard";
          frameIdx = 0;
          if (!strapPopped) {
            strapPopped = true;
            squashKind = "land";
            squashTimer = 0.14;
            emitSnowBurst(x, getBadgeSurfaceY(x), 12, 46, 40);
            xmasAudio()?.playLand(0.6, true);
          }
        }
        snowFallRate = 1;
        snowOpacity = 1;
        updateSubFreezeCascade(0.78 + t * 0.28, t * 0.24);
        hudText = I18N[currentLang].hero[seg.hud] || "";
        hudColor = seg.hudColor;
        hudAlpha = t > 0.42 ? Math.min(1, (t - 0.42) / 0.18, (1 - t) / 0.16) : 0;
      } else if (seg.kind === "slope_morph") {
        const isMob = stageW < 640;
        const m = easeInOutCubic(t);
        slopeMorph = isMob ? 0 : m;
        mobBoxDrop = isMob ? m : 0;
        snowFallRate = 1;
        snowOpacity = 1;
        updateSubFreezeCascade(1.1, 0.24 + t * 0.80);

        if (isMob) {
          // MOBILE: Freeze & crack the badge under snow weight while let's talk! drops to floor and CODE FOLLOWS settles into freed .hero-sub space!
          badgeFreezeProgress = t;
          mobSubCleared = Math.max(0, Math.min(1, (t - 0.35) / 0.55));
          setBadgeVisualState("freezing");
          if (t > 0.35) {
            const shakeAmp = (t - 0.35) * 2.8;
            heroStageEl.style.setProperty("--badge-shake-x", `${(Math.sin(segTime * 54) * shakeAmp).toFixed(1)}px`);
            heroStageEl.style.setProperty("--badge-shake-y", `${(Math.cos(segTime * 46) * shakeAmp * 0.6).toFixed(1)}px`);
          }
          x = alpineGeo ? alpineGeo.vibeSCharX : stageW * 0.7;
          const ediNorm = alpineGeo ? Math.max(-1, Math.min(1, (x - alpineGeo.bdCx) / Math.max(40, alpineGeo.bdHalfW))) : 0.6;
          applyAlpineDom(0, 0.72 + 0.28 * m, dt, ediNorm);
          y = getBadgeSurfaceY(x);
          facing = -1;
          lastFacing = -1;
          spriteName = "snowboard";
          frameIdx = t > 0.6 ? 1 : 0;
          spriteRot = badgeLiveRad;
        } else {
          const startX = alpineGeo ? alpineGeo.bdLeftX + (alpineGeo.bdRightX - alpineGeo.bdLeftX) * 0.14 : stageW * 0.45;
          const p0 = resolveTarget({ plat: "badge", u: 0.16 });
          x = p0.x + (startX - p0.x) * m;
          const ediNorm = alpineGeo ? Math.max(-1, Math.min(1, (x - alpineGeo.bdCx) / Math.max(40, alpineGeo.bdHalfW))) : -0.6;
          applyAlpineDom(m, 0.72 + 0.28 * m, dt, ediNorm * (1 - m * 0.6));
          y = getBadgeSurfaceY(x);
          facing = 1;
          lastFacing = 1;
          spriteName = "snowboard";
          frameIdx = t > 0.65 ? 1 : 0;
          spriteRot = badgeLiveRad;
        }

        if (t > 0.72 && !rampsSeeded && alpineGeo) {
          rampsSeeded = true;
          seedOptionBSnowRamps();
        }
        if (t > 0.88 && !strapPopped && alpineGeo) {
          strapPopped = true;
          emitSnowBurst((alpineGeo.boxLeftX + alpineGeo.boxRightX) * 0.5, alpineGeo.floorY, 14, 68, 38);
          seedOptionBSnowRamps();
        }
      } else if (seg.kind === "phys_run" && phys && alpineGeo) {
        const isMob = stageW < 640;
        slopeMorph = isMob ? 0 : 1;
        mobBoxDrop = isMob ? 1 : 0;
        mobSubCleared = isMob ? 1 : 0;
        snowFallRate = 1;
        snowOpacity = 1;
        const riderContact = phys.contactBlock
          ? { blockKey: phys.contactBlock, x: phys.x, weight: 1.0 }
          : null;
        applyAlpineDom(isMob ? 0 : 1, 1, dt, riderContact);

        const G = isMob ? 780 : 1040;
        phys.stateAge += dt;
        phys.carveCooldown = Math.max(0, phys.carveCooldown - dt);

        // Helper for live word-block left/right bounds
        const wordBounds = (key) => {
          const meta = alpineGeo.words && alpineGeo.words[key];
          if (!meta) return { left: 0, right: stageW };
          const b = wordDyn[key];
          const halfSpan = meta.halfW * Math.abs(Math.cos(b.ang));
          return { left: meta.cx + b.x - halfSpan, right: meta.cx + b.x + halfSpan };
        };

        // Live bounds of shifted explore projects & floor rail box
        const liveExploreBounds = () => {
          const halfW = Math.max(32, (alpineGeo.exploreRightX - alpineGeo.exploreLeftX) * 0.5);
          const halfSpan = halfW * Math.abs(Math.cos(wordDyn.explore.ang));
          const cx = alpineGeo.exploreCx + wordDyn.explore.x;
          return { left: cx - halfSpan, right: cx + halfSpan, cx };
        };

        if (phys.state === "mob_badge_fall") {
          // MOBILE: Free-fall straight from shattered badge onto cushioned "S" of FIRST!
          phys.contactBlock = null;
          phys.vy += G * dt;
          phys.x += phys.vx * dt;
          phys.y += phys.vy * dt;
          phys.facing = -1;
          phys.angle = Math.max(-0.22, Math.min(0.18, phys.vy * 0.00035));
          spriteName = "snowboard";
          frameIdx = 2;

          const surf = getVibeSurfaceAt(phys.x);
          if (surf && phys.y >= surf.y && phys.vy > 0) {
            const impactVy = phys.vy;
            phys.y = surf.y;
            phys.vy = 0;
            phys.vx = -52;
            mobVibeActive = 1;
            mobCodeActive = 1; // Halfpipe bowl (CODE +26° / FOLLOWS -8°) locks cleanly into position as Edi drops in!
            phys.contactBlock = surf.blockKey || "first";
            phys.state = "vibe_carve";
            phys.stateAge = 0;
            impulseBlock(phys.contactBlock, impactVy, phys.x, phys.y);
            triggerKneeLanding(impactVy);
            emitSnowBurst(phys.x, phys.y, 16, 68, 56);
            xmasAudio()?.playLand(Math.min(1.1, impactVy / 340), true);
          }
        } else if (phys.state === "badge_slide") {
          // DESKTOP: Real slope gravity acceleration down live sagging/tilted badge (L -> R)
          phys.contactBlock = "badge";
          const slopeA = Math.max(0.06, badgeLiveRad);
          phys.vx += G * Math.sin(slopeA) * 1.62 * dt;
          phys.vx *= 1 - 0.16 * dt;
          phys.x += phys.vx * dt;
          phys.y = getBadgeSurfaceY(phys.x);
          phys.facing = 1;
          phys.angle = badgeLiveRad;
          spriteName = "snowboard";
          frameIdx = 1;
          if (snowEngine && phys.carveCooldown <= 0) {
            phys.carveCooldown = 0.045;
            snowEngine.carveAt(phys.x, phys.y + 4, phys.vx, 14 * spriteScale);
          }
          if (phys.x >= alpineGeo.bdRightX) {
            phys.contactBlock = null;
            phys.state = "badge_drop";
            phys.stateAge = 0;
            phys.vy = phys.vx * Math.tan(badgeLiveRad);
            triggerKneeTakeoff(1.4);
            emitSnowBurst(phys.x, phys.y, 7, 38, 28);
            xmasAudio()?.playTakeoff(false);
          }
        } else if (phys.state === "badge_drop") {
          phys.contactBlock = null;
          phys.vy += G * dt;
          phys.x += phys.vx * dt;
          phys.y += phys.vy * dt;
          phys.facing = 1;
          phys.angle = Math.min(0.24, phys.vy * 0.00045);
          spriteName = "snowboard";
          frameIdx = 2;

          const surf = getVibeSurfaceAt(phys.x);
          if (surf && phys.y >= surf.y && phys.vy > 0) {
            const impactVy = phys.vy;
            phys.y = surf.y;
            phys.vy = 0;
            phys.contactBlock = surf.blockKey || "first";
            phys.state = "vibe_carve";
            phys.stateAge = 0;
            phys.vx = Math.min(phys.vx, 92);
            impulseBlock(phys.contactBlock, impactVy, phys.x, phys.y);
            triggerKneeLanding(impactVy);
            emitSnowBurst(phys.x, phys.y, 12, 58, 48);
            xmasAudio()?.playLand(Math.min(1.1, impactVy / 340), true);
          } else if (phys.y >= alpineGeo.floorY) {
            phys.y = getFloorSurfaceY(phys.x);
            phys.state = "wipeout_air";
            phys.stateAge = 0;
          }
        } else if (phys.state === "vibe_carve") {
          // UNIFIED STAGE 1 (Desktop & Smartphone): Glide R -> L down FIRST -> snow-packed joint -> steeper VIBE!
          const surf = getVibeSurfaceAt(phys.x);
          if (surf) {
            phys.contactBlock = surf.blockKey || "first";
            const effAngle = Math.min(isMob ? -0.17 : -0.14, surf.angle);
            const brakeBoost = phys.vx > 0 ? 3.6 : 1.56;
            const snowDrag = phys.vx < 0 ? 0.045 + Math.min(0.06, (surf.snowH || 0) * 0.005) : 0;
            phys.vx += (G * Math.sin(effAngle) * brakeBoost + snowDrag * G * Math.cos(effAngle) * 0.32) * dt;
            phys.vx = Math.max(isMob ? -230 : -355, phys.vx);
            phys.x += phys.vx * dt;
            const nextSurf = getVibeSurfaceAt(phys.x);
            if (nextSurf) {
              phys.y = nextSurf.y;
              phys.vy = 0;
              phys.angle += (nextSurf.angle - phys.angle) * Math.min(1, dt * 16);
              phys.contactBlock = nextSurf.blockKey || phys.contactBlock;
              if (nextSurf.isJoint && phys.carveCooldown <= 0) {
                phys.carveCooldown = 0.055;
                emitPowderSpray(phys.x, phys.y, 1);
              }
              updateSteppedLetter("line1", phys.x);
              if (snowEngine && phys.carveCooldown <= 0 && Math.abs(phys.vx) > 20) {
                phys.carveCooldown = 0.042;
                snowEngine.carveAt(phys.x, phys.y + 4, phys.vx, 15 * spriteScale);
              }
            } else {
              phys.vy = -18;
            }
          } else {
            phys.contactBlock = null;
            phys.vy += G * dt;
            phys.x += phys.vx * dt;
            phys.y += phys.vy * dt;
            clearSteppedChar();
            const landedSurf = getVibeSurfaceAt(phys.x);
            if (landedSurf && phys.y >= landedSurf.y && phys.vy >= 0) {
              phys.y = landedSurf.y;
              phys.vy = 0;
              phys.contactBlock = landedSurf.blockKey;
            }
          }
          const firstR = wordBounds("first").right;
          if (phys.x > firstR - 8) {
            phys.x = firstR - 8;
            if (phys.vx > 0) phys.vx = -24;
          }
          phys.facing = phys.vx >= 10 ? 1 : -1;
          spriteName = "snowboard";
          frameIdx = 1;

          const vibeL = wordBounds("vibe").left;
          const distToVibeEdge = Math.max(0, phys.x - vibeL);
          if (distToVibeEdge < (isMob ? 24 : 36) && phys.vx < -20) {
            kneeTarget = 0.12 * (1 - distToVibeEdge / (isMob ? 24 : 36));
          }

          // Reached left edge of "V" -> Drop into the steep CODE halfpipe drop-in wall!
          if (phys.x <= vibeL + (isMob ? 4 : 8) && phys.vx < -25) {
            clearSteppedChar();
            phys.contactBlock = null;
            mobCodeActive = 1;
            const codeB = wordBounds("code");
            const landX = codeB.left + (codeB.right - codeB.left) * 0.42;
            const landSurf = getCodeSurfaceAt(landX);
            const T = isMob ? 0.34 : 0.38;
            phys.state = "vibe_to_code_drop";
            phys.stateAge = 0;
            phys.vx = (landX - phys.x) / T;
            phys.vy = landSurf
              ? (landSurf.y - phys.y - 0.5 * G * T * T) / T
              : 24;
            triggerKneeTakeoff(1.4);
            emitSnowBurst(phys.x, phys.y, 10, 42, 32);
            xmasAudio()?.playTakeoff(false);
          }
        } else if (phys.state === "vibe_to_code_drop") {
          // UNIFIED DROP-IN: Ballistic drop off "V" directly onto the steep upper face of shifted-left CODE!
          phys.contactBlock = null;
          phys.vy += G * dt;
          phys.x += phys.vx * dt;
          phys.y += phys.vy * dt;
          phys.facing = phys.stateAge > 0.16 ? 1 : -1;
          // Smoothly rotate board nose down into the steep +22..+26° drop-in slope!
          const dropPitch = Math.min(0.42, Math.max(-0.12, phys.stateAge * 1.4));
          phys.angle += (dropPitch - phys.angle) * Math.min(1, dt * 12);
          spriteName = "snowboard";
          frameIdx = 2;

          const cSurf = getCodeSurfaceAt(phys.x);
          if (cSurf && phys.y >= cSurf.y && phys.vy > 0) {
            const impactVy = phys.vy;
            phys.y = cSurf.y;
            phys.vy = 0;
            // Real quarter-pipe energy conservation: vertical drop speed converts into crisp forward halfpipe momentum!
            phys.vx = Math.max(isMob ? 115 : 175, impactVy * (isMob ? 0.42 : 0.48));
            phys.contactBlock = cSurf.blockKey || "code";
            phys.state = "bowl_slide";
            phys.stateAge = 0;
            impulseBlock("code", impactVy, phys.x, phys.y);
            triggerKneeLanding(impactVy);
            emitSnowBurst(phys.x, phys.y, 15, 64, 48);
            xmasAudio()?.playLand(Math.min(1.1, impactVy / 340), true);
          } else if (phys.y >= alpineGeo.floorY) {
            phys.y = getFloorSurfaceY(phys.x);
            phys.state = "wipeout_air";
            phys.stateAge = 0;
          }
        } else if (phys.state === "bowl_slide") {
          // UNIFIED STAGE 2 (Halfpipe Bowl): Rocket down steep CODE (+22..26°) -> snow-packed V-valley -> UP FOLLOWS (-14° / -8°) launch kicker!
          const codeL = wordBounds("code").left;
          const folR = wordBounds("follows").right;
          const cSurf = getCodeSurfaceAt(phys.x);
          if (cSurf) {
            phys.contactBlock = cSurf.blockKey || "code";
            const a = cSurf.angle;
            // Steep CODE (a > 0) accelerates rapidly; rising FOLLOWS (a < 0) gently decelerates under gravity while preserving launch speed!
            const gravityPush = a >= 0
              ? G * Math.sin(a) * 1.75
              : G * Math.sin(a) * 0.52;
            phys.vx += gravityPush * dt;
            const minUpSpeed = isMob ? 148 : 245;
            const maxBowlSpeed = isMob ? 265 : 430;
            phys.vx = Math.max(minUpSpeed, Math.min(maxBowlSpeed, phys.vx));
            phys.x = Math.max(codeL + 4, phys.x + phys.vx * dt);

            const nextSurf = getCodeSurfaceAt(phys.x);
            if (nextSurf) {
              phys.y = nextSurf.y;
              phys.vy = 0;
              phys.contactBlock = nextSurf.blockKey || phys.contactBlock;
              // Centripetal knee compression & powder spray when swooping through the snow-packed V-valley joint!
              if (nextSurf.isJoint) {
                kneeTarget = 0.16;
                if (phys.carveCooldown <= 0) {
                  phys.carveCooldown = 0.04;
                  emitPowderSpray(phys.x, phys.y, -1);
                }
              }
              // Pre-load knees & tilt nose gently up at the wind-packed snow kicker lip on W-S of FOLLOWS!
              const distToLip = Math.max(0, folR - phys.x);
              const lipCurve = distToLip < (isMob ? 28 : 44) ? -0.18 * (1 - distToLip / (isMob ? 28 : 44)) : 0;
              if (distToLip < (isMob ? 34 : 52)) {
                kneeTarget = 0.15 * (1 - distToLip / (isMob ? 34 : 52));
              }
              phys.angle += ((nextSurf.angle + lipCurve) - phys.angle) * Math.min(1, dt * 16);
              updateSteppedLetter("line2", phys.x - wordDyn[phys.contactBlock === "follows" ? "follows" : "code"].x);
              if (snowEngine && phys.carveCooldown <= 0) {
                phys.carveCooldown = 0.042;
                snowEngine.carveAt(phys.x, phys.y + 4, phys.vx, 15 * spriteScale);
              }
            }
          } else {
            phys.contactBlock = null;
            phys.vy += G * dt;
            phys.x += phys.vx * dt;
            phys.y += phys.vy * dt;
            const landed = getCodeSurfaceAt(phys.x);
            if (landed && phys.y >= landed.y && phys.vy >= 0) {
              phys.y = landed.y;
              phys.vy = 0;
              phys.contactBlock = landed.blockKey;
            }
          }
          phys.facing = 1;
          spriteName = "snowboard";
          frameIdx = 1;

          // Reached snow kicker lip at right tip of FOLLOWS -> Soar UP-RIGHT into a big HORIZONTAL 360° onto right-shifted explore projects!
          if (phys.x >= folR - (isMob ? 4 : 8)) {
            clearSteppedChar();
            phys.contactBlock = null;
            mobExploreActive = 1;
            const expB = liveExploreBounds();
            const targetX = expB.right - (isMob ? 26 : 34);
            const targetSurf = getExploreSurfaceAt(targetX);
            const targetY = targetSurf ? targetSurf.y : (alpineGeo.exploreY + wordDyn.explore.y - 12);
            const speedNorm = Math.max(0.85, Math.min(1.22, phys.vx / (isMob ? 195 : 310)));
            const T = (isMob ? 0.96 : 1.12) + (speedNorm - 1) * 0.12;
            phys.state = "air_360_to_explore";
            phys.stateAge = 0;
            phys.airAge = 0;
            phys.airDur = T;
            phys.yaw = 0;
            phys.vx = (targetX - phys.x) / T;
            phys.vy = (targetY - phys.y - 0.5 * G * T * T) / T;
            triggerKneeTakeoff(2.5);
            emitSnowBurst(phys.x, phys.y, 16, 62, 64);
            xmasAudio()?.playTakeoff(true);
            xmasAudio()?.playSpin360();
          }
        } else if (phys.state === "air_360_to_explore") {
          // UNIFIED STAGE 3: Soaring right-side ballistic parabola + HORIZONTAL 360° spin landing on right-shifted explore projects!
          phys.contactBlock = null;
          phys.airAge += dt;
          phys.vy += G * dt;
          phys.x += phys.vx * dt;
          phys.y += phys.vy * dt;

          const uAir = Math.min(1, phys.airAge / Math.max(0.1, phys.airDur));
          const spinU = Math.min(1, Math.max(0, (uAir - 0.06) / 0.86));
          phys.yaw = easeInOutCubic(spinU) * Math.PI * 2;
          const cosYaw = Math.cos(phys.yaw);
          extraScaleX = Math.max(0.20, Math.abs(cosYaw));
          if (cosYaw < 0) {
            spriteName = "snowboardBack";
            frameIdx = 0;
            phys.facing = 1;
          } else {
            spriteName = "snowboard";
            frameIdx = 2;
            phys.facing = uAir < 0.5 ? 1 : -1;
          }
          phys.angle = Math.sin(uAir * Math.PI) * 0.09 * (cosYaw >= 0 ? -1 : 1);
          spinRingYaw = phys.yaw;
          spinRingAlpha = uAir > 0.08 && uAir < 0.90 ? Math.min(1, (uAir - 0.08) / 0.14, (0.90 - uAir) / 0.14) : 0;

          hudText = I18N[currentLang].hero.hudSpin || "360°!";
          hudColor = "#f54e00";
          hudAlpha = spinRingAlpha;

          const eSurf = getExploreSurfaceAt(phys.x);
          if (eSurf && phys.y >= eSurf.y && phys.vy > 0 && phys.airAge > 0.25) {
            const impactVy = phys.vy;
            phys.y = eSurf.y;
            phys.vy = 0;
            // Weight impact converts into crisp downhill R -> L speed down explore projects!
            phys.vx = -(isMob ? 88 : 130);
            mobExploreActive = 1;
            phys.contactBlock = "explore";
            phys.state = "explore_slide";
            phys.stateAge = 0;
            impulseBlock("explore", impactVy, phys.x, phys.y);
            triggerKneeLanding(impactVy);
            emitSnowBurst(phys.x, phys.y, 14, 58, 48);
            xmasAudio()?.playLand(Math.min(1.1, impactVy / 340), true);
          } else if (phys.y >= alpineGeo.floorY) {
            phys.y = getFloorSurfaceY(phys.x);
            phys.state = "wipeout_air";
            phys.stateAge = 0;
          }
        } else if (phys.state === "explore_slide") {
          // UNIFIED STAGE 4: Slide R -> L down tilted explore projects (-20..-21°), feeding straight onto top-right of let's talk!
          phys.contactBlock = "explore";
          const expB = liveExploreBounds();
          const eSurf = getExploreSurfaceAt(phys.x);
          const effAngle = eSurf ? Math.min(-0.24, eSurf.angle) : -0.34;
          phys.vx += G * Math.sin(effAngle) * 1.55 * dt;
          phys.vx = Math.max(isMob ? -215 : -320, phys.vx);
          phys.x += phys.vx * dt;
          if (eSurf) {
            phys.y = eSurf.y;
            phys.angle += (eSurf.angle - phys.angle) * Math.min(1, dt * 16);
          }
          phys.facing = -1;
          spriteName = "snowboard";
          frameIdx = 1;
          if (snowEngine && phys.carveCooldown <= 0) {
            phys.carveCooldown = 0.042;
            snowEngine.carveAt(phys.x, phys.y + 4, phys.vx, 14 * spriteScale);
          }

          const exitX = expB.left + (isMob ? 8 : 6);
          const distToExit = Math.max(0, phys.x - exitX);
          if (distToExit < 26) {
            kneeTarget = 0.12 * (1 - distToExit / 26);
          }

          if (phys.x <= exitX) {
            phys.contactBlock = null;
            // Pure C¹-continuous tangent exit off explore projects:
            // preserve real leftward speed & ramp slope tangent so Edi arcs seamlessly onto the middle ("a") of parliamone! with zero kink or pullback!
            const rampSlope = Math.tan(Math.abs(eSurf ? eSurf.angle : 0.36));
            const boxW = alpineGeo.boxRightX - alpineGeo.boxLeftX;
            const targetY = alpineGeo.boxTopY + 2;
            const dy = Math.max(10, targetY - phys.y);

            let vxLaunch = Math.min(isMob ? -165 : -240, phys.vx);
            let vyLaunch = Math.abs(vxLaunch) * rampSlope;
            let tFall = (-vyLaunch + Math.sqrt(vyLaunch * vyLaunch + 2 * G * dy)) / G;
            const naturalLandX = phys.x + vxLaunch * tFall;

            const minLandX = alpineGeo.boxLeftX + boxW * (isMob ? 0.34 : 0.45);
            const maxLandX = Math.min(
              phys.x - (isMob ? 36 : 60),
              isMob ? alpineGeo.boxLeftX + boxW * 0.54 : alpineGeo.boxRightX - 10
            );
            if (naturalLandX < minLandX || naturalLandX > maxLandX) {
              const clampedX = Math.max(minLandX, Math.min(maxLandX, naturalLandX));
              vxLaunch = Math.min(-95, (clampedX - phys.x) / Math.max(0.18, tFall));
              // Keep tangential downward slope so the curve off the ramp has zero vertical snap
              vyLaunch = Math.max(20, (dy - 0.5 * G * tFall * tFall) / Math.max(0.18, tFall));
            }

            phys.state = "explore_to_rail_drop";
            phys.stateAge = 0;
            phys.vx = vxLaunch;
            phys.vy = vyLaunch;
            emitSnowBurst(phys.x, phys.y, 8, 36, 26);
            xmasAudio()?.playTakeoff(false);
          }
        } else if (phys.state === "explore_to_rail_drop") {
          // Pure tangent gravity flight from explore projects straight onto the top of parliamone! / let's talk!
          phys.contactBlock = null;
          phys.vy += G * dt;
          phys.x += phys.vx * dt;
          phys.y += phys.vy * dt;
          phys.facing = -1;
          // Smoothly level the board from the -21deg ramp angle toward horizontal right before landing on the rail
          const flightAng = Math.max(-0.34, Math.min(0.02, -0.22 * (1 - Math.min(1, phys.stateAge / 0.28))));
          phys.angle += (flightAng - phys.angle) * Math.min(1, dt * 14);
          spriteName = "snowboard";
          frameIdx = 2;

          if (phys.y >= alpineGeo.boxTopY + 1 && phys.vy > 0) {
            const impactVy = phys.vy;
            phys.x = Math.max(alpineGeo.boxLeftX + 16, Math.min(alpineGeo.boxRightX - 6, phys.x));
            phys.y = alpineGeo.boxTopY + 2;
            phys.vy = 0;
            // Preserve genuine incoming horizontal speed straight into the sparking rail grind!
            phys.vx = Math.min(isMob ? -145 : -195, phys.vx * 0.94);
            phys.state = "box_grind";
            phys.stateAge = 0;
            setBoxGrinding(true);
            triggerKneeLanding(impactVy * 0.65);
            emitRailSparks(phys.x, phys.y, 1);
            xmasAudio()?.playLand(0.48, false);
          }
        } else if (phys.state === "box_grind") {
          // UNIFIED STAGE 5: Reverse RIGHT -> LEFT sparking rail grind directly along the top border of let's talk!
          phys.vx = Math.min(isMob ? -105 : -140, phys.vx * (1 - 0.32 * dt));
          phys.x += phys.vx * dt;
          phys.y = alpineGeo.boxTopY + 2;
          phys.facing = -1;
          phys.angle = Math.sin(phys.stateAge * 16) * 0.045;
          spriteName = "snowboard";
          frameIdx = 3; // Grinning rail-grind balance!

          sparkAccum += dt;
          if (sparkAccum >= 0.042) {
            sparkAccum = 0;
            emitRailSparks(phys.x, phys.y + 1, 1); // Sparks trail backward to the RIGHT!
          }

          if (phys.x <= alpineGeo.boxLeftX) {
            // Leaves LEFT edge of let's talk! -> Gravity wipeout to the LEFT + detached snowboard planted on the left!
            setBoxGrinding(false);
            phys.state = "wipeout_air";
            phys.stateAge = 0;
            const targetX = alpineGeo.wipePos.x;
            const targetY = getFloorSurfaceY(targetX);
            const T = 0.44;
            phys.vx = (targetX - phys.x) / T;
            phys.vy = (targetY - phys.y - 0.5 * G * T * T) / T;

            const bT = 0.52;
            const bEndX = alpineGeo.boardStuckPos.x;
            const bEndY = alpineGeo.floorY - 14 * spriteScale;
            detachedBoard = {
              mode: "fly",
              x: phys.x,
              y: phys.y - 4,
              vx: (bEndX - phys.x) / bT,
              vy: (bEndY - (phys.y - 4) - 0.5 * (isMob ? 780 : 1020) * bT * bT) / bT,
              rot: 0,
              omega: -14.5,
              floorY: alpineGeo.floorY,
              alpha: 1,
            };
            emitSnowBurst(phys.x, phys.y, 12, 56, 48);
          }
        } else if (phys.state === "wipeout_air") {
          phys.vy += G * dt;
          phys.x += phys.vx * dt;
          phys.y += phys.vy * dt;
          phys.facing = -1;
          phys.angle -= 4.6 * dt;
          spriteName = "jump";
          frameIdx = 2;
          spritePivotY = 0.45;

          const floorYAtX = getFloorSurfaceY(phys.x);
          if (phys.y >= floorYAtX && phys.vy > 0) {
            const impactVy = phys.vy;
            phys.y = floorYAtX;
            alpineGeo.wipePos.x = phys.x;
            triggerKneeLanding(impactVy);
            if (snowEngine) snowEngine.compressAt(phys.x, phys.y + 3, 22 * spriteScale, 5.2);
            emitSnowBurst(phys.x, phys.y, 18, 82, 68);
            xmasAudio()?.setGlide(0, false);
            xmasAudio()?.playWipeout();
            enterSegment(segIdx + 1);
            seg = SEQUENCE[segIdx];
          }
        }

        x = phys.x;
        y = phys.y;
        facing = phys.facing;
        lastFacing = facing;
        spriteRot = phys.angle;
      } else if (seg.kind === "dizzy_stars") {
        const isMob = stageW < 640;
        slopeMorph = isMob ? 0 : 1;
        mobBoxDrop = isMob ? 1 : 0;
        mobSubCleared = isMob ? 1 : 0;
        snowFallRate = 0.65;
        snowOpacity = 1;
        applyAlpineDom(isMob ? 0 : 1, 1, dt, null);

        const pos = alpineGeo ? alpineGeo.wipePos : { x: stageW * 0.24, y: stageH * 0.86 };
        x = pos.x;
        y = getFloorSurfaceY(pos.x);
        facing = -1;
        spriteName = "fallen";
        frameIdx = 0;
        showDizzyStars = true;
        dizzyAge = segTime;
      } else if (seg.kind === "pop_up_dance") {
        const isMob = stageW < 640;
        slopeMorph = isMob ? 0 : 1;
        mobBoxDrop = isMob ? 1 : 0;
        mobSubCleared = isMob ? 1 : 0;
        snowFallRate = 0.35;
        snowOpacity = 1;
        applyAlpineDom(isMob ? 0 : 1, 1, dt, null);

        const pos = alpineGeo ? alpineGeo.wipePos : { x: stageW * 0.24, y: stageH * 0.86 };
        const baseY = getFloorSurfaceY(pos.x);
        x = pos.x;
        if (t < 0.14) {
          const ht = t / 0.14;
          y = baseY - Math.sin(ht * Math.PI) * 20 * spriteScale;
          spriteName = "jump";
          frameIdx = 1;
        } else {
          y = baseY;
          spriteName = "dance";
          frameIdx = Math.floor(segTime * 10) % 12;
        }
        facing = 1;
        lastFacing = 1;
        hudText = I18N[currentLang].hero[seg.hud] || "";
        hudColor = seg.hudColor;
        hudAlpha = t > 0.14 ? Math.min(1, (t - 0.14) / 0.18, (1 - t) / 0.22) : 0;
      } else if (seg.kind === "alpine_reset") {
        const isMob = stageW < 640;
        const m = 1 - easeInOutCubic(t);
        slopeMorph = isMob ? 0 : m;
        mobBoxDrop = isMob ? m : 0;
        mobVibeActive = 0;
        mobSubCleared = 0;
        mobCodeActive = 0;
        mobExploreActive = 0;
        snowFallRate = 0;
        snowOpacity = Math.max(0, 1 - easeInOutCubic(Math.max(0, (t - 0.2) / 0.8)));
        snowMeltFlag = true;
        if (badgeShattered && t >= 0.48) {
          badgeShattered = false;
          setBadgeVisualState("restore");
          if (snowEngine) snowEngine.setSurfaceEnabled("badge", true);
        }
        if (t >= 0.55) {
          resetSubChars();
        }
        applyAlpineDom(isMob ? 0 : m, snowOpacity * 0.7, dt, null);
        if (detachedBoard) {
          detachedBoard.alpha = Math.max(0, 1 - t * 1.8);
          if (detachedBoard.alpha <= 0.01) detachedBoard = null;
        }

        const p0 = alpineGeo ? alpineGeo.wipePos : getPlatPoint("floor", 0.64);
        const p1 = getPlatPoint("floor", 0.14);
        const wt = easeInOutCubic(t);
        x = p0.x + (p1.x - p0.x) * wt;
        y = p1.y;
        facing = p1.x >= p0.x ? 1 : -1;
        if (Math.abs(p1.x - p0.x) > 8 && t < 0.86) {
          spriteName = "walk";
          frameIdx = Math.floor(segTime * 10) % 8;
        } else {
          facing = 1;
          spriteName = "stand";
          frameIdx = 0;
        }
        lastFacing = facing;
        clearSteppedChar();
      } else if (seg.kind === "dance") {
        const p = resolveTarget(seg.target);
        x = p.x;
        y = p.y;
        facing = seg.facing || -1;
        spriteName = "dance";
        frameIdx = Math.floor(segTime * 9.5) % 12;
        clearSteppedChar();
      }

      // Update flying Bitcoin coins -> pure farming animation into Edi's laptop (no +BTC unit toast!)
      const curEffScale = getDepthScale(y);
      const laptopTargetX = x + facing * (18 * curEffScale);
      const laptopTargetY = y - 44 * curEffScale;
      for (let i = btcCoins.length - 1; i >= 0; i -= 1) {
        const c = btcCoins[i];
        c.age += dt;
        if (c.age >= c.dur) {
          btcCoins.splice(i, 1);
        }
      }
      pcToast = null;

      // Step rider knee-compression damped spring (smooth landing absorption & kicker pre-load)
      kneeVel += ((kneeTarget - kneeComp) * 145 - kneeVel * 17.5) * dt;
      kneeComp = Math.max(-0.14, Math.min(0.24, kneeComp + kneeVel * dt));
      kneeTarget = 0;

      // Step & render Three.js WebGL snow layer (surface-bound snow caps + GPU snowfall/powder/sparks)
      if (snowEngine) {
        snowEngine.setMode({
          rate: snowFallRate,
          wind: slopeMorph,
          opacity: snowOpacity,
          melt: snowMeltFlag,
        });
        snowEngine.stepAndRender(dt);
      }

      const xa = xmasAudio();
      if (xa) {
        xa.setAlpineMood(snowOpacity);
        if (seg.kind === "phys_run" && phys) {
          if (phys.state === "badge_slide" || phys.state === "vibe_carve" || phys.state === "bowl_slide" || phys.state === "explore_slide") {
            xa.setGlide(Math.abs(phys.vx) / 260, false);
          } else if (phys.state === "box_grind") {
            xa.setGlide(Math.abs(phys.vx) / 200, true);
          } else {
            xa.setGlide(0, false);
          }
        } else {
          xa.setGlide(0, false);
        }
      }

      // Render 2D character & HUD canvas
      ctx.clearRect(0, 0, stageW, stageH);

      if (badgeFreezeProgress > 0.05 && !badgeShattered) {
        drawBadgeFrostCracks(badgeFreezeProgress);
      }

      if (visible) {
        if (phys && (phys.state === "badge_slide" || phys.state === "vibe_carve" || phys.state === "bowl_slide" || phys.state === "explore_slide")) {
          const shScale = getDepthScale(y);
          ctx.save();
          ctx.fillStyle = "rgba(38, 37, 30, 0.20)";
          ctx.fillRect(Math.round(x - 16 * shScale), Math.round(y - 1), Math.round(32 * shScale), Math.max(3, Math.round(4 * shScale)));
          ctx.restore();
        } else if (phys && phys.state === "box_grind") {
          const shScale = getDepthScale(y);
          ctx.save();
          ctx.fillStyle = "rgba(38, 37, 30, 0.28)";
          ctx.fillRect(Math.round(x - 18 * shScale), Math.round(y - 1), Math.round(36 * shScale), Math.max(3, Math.round(4 * shScale)));
          ctx.restore();
        } else {
          drawContactShadow(x, y, shadowAlpha);
        }
      }

      // Draw detached snowboard planted in the snow mound (or flying ballistically)
      if (detachedBoard) {
        drawDetachedBoard(detachedBoard);
      }

      // Draw 2D dust, gold sparks & code motes
      for (let i = 0; i < particles.length; i += 1) {
        const pt = particles[i];
        const a = Math.max(0, 1 - pt.age / pt.life);
        ctx.fillStyle = pt.color;
        ctx.globalAlpha = pt.kind === "dust" ? a * 0.85 : a;
        const s = Math.max(2, Math.round(pt.size));
        ctx.fillRect(Math.round(pt.x - s / 2), Math.round(pt.y - s / 2), s, s);
      }
      ctx.globalAlpha = 1;

      if (activeConfetti && activeConfetti.age >= 0) {
        drawConfettiFx(activeConfetti);
      }

      if (visible) {
        let sx = extraScaleX;
        let sy = 1;
        if (Math.abs(kneeComp) > 0.004) {
          sx *= 1 + kneeComp * 0.62;
          sy *= 1 - kneeComp;
        }
        if (squashTimer > 0) {
          const ratio = squashTimer / (squashKind === "land" ? 0.14 : 0.12);
          if (squashKind === "land") {
            sx *= 1 + 0.11 * ratio;
            sy *= 1 - 0.11 * ratio;
          } else if (squashKind === "takeoff") {
            sx *= 1 - 0.07 * ratio;
            sy *= 1 + 0.08 * ratio;
          }
        }
        drawSpriteFrame(spriteName, frameIdx, x, y, facing, {
          scaleX: sx,
          scaleY: sy,
          rotation: spriteRot,
          pivotY: spritePivotY,
          hologram: holoProgress,
          holoAge,
        });
        if (spinRingYaw !== null && spinRingAlpha > 0.02) {
          drawHorizontalSpinRing(x, y, spinRingYaw, spinRingAlpha);
        }
      }

      if (showDizzyStars) {
        const dzScale = getDepthScale(y);
        drawDizzyStars(x, y - 66 * dzScale, dizzyAge, dzScale);
      }

      // Draw spinning pixel Bitcoin coins arcing from "B" into Edi's laptop
      for (let i = 0; i < btcCoins.length; i += 1) {
        const c = btcCoins[i];
        const ct = Math.min(1, c.age / c.dur);
        const inv = 1 - ct;
        // Quadratic Bezier from B -> high pop apex -> laptop screen
        const cx = inv * inv * c.startX + 2 * inv * ct * c.apexX + ct * ct * laptopTargetX;
        const cy = inv * inv * c.startY + 2 * inv * ct * c.apexY + ct * ct * laptopTargetY;
        const spin = Math.cos(c.age * 18 + c.coinNum);
        const radius = (7.5 - ct * 1.4) * Math.max(0.75, spriteScale);
        drawPixelBtcCoin(cx, cy, spin, radius);
      }

      if (pcToast) {
        drawPcNotification(pcToast);
      }

      if (activeRocket) {
        drawRocketFx(activeRocket);
      }

      if (visible && thoughtText && thoughtAlpha > 0.02) {
        drawThoughtBubble(thoughtText, x, y, thoughtAlpha);
      }

      if (visible && hudText && hudAlpha > 0.02) {
        drawHudPill(hudText, hudColor, x, y, hudAlpha);
      }

      rafId = window.requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (prefersReducedMotion) {
        renderStaticReducedMotion();
        return;
      }
      if (!rafId && isHeroVisible && !document.hidden) {
        lastTs = 0;
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const stopLoop = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    refreshHeroStage = () => {
      rebuildSubChars();
      measurePlatforms();
      if (prefersReducedMotion && loadedCount >= totalSprites) {
        renderStaticReducedMotion();
      }
    };

    const onAllSpritesLoaded = () => {
      measurePlatforms();
      enterSegment(0);
      startLoop();
      // Re-measure after CSS entrance pop-in / letter-pop animations settle (~1.15s) and lock them off so alpine resets never replay entrance pops
      window.setTimeout(() => {
        heroStageEl.classList.add("has-entered");
        if (typeof refreshHeroStage === "function") refreshHeroStage();
      }, 1350);
    };

    heroStageEl.addEventListener("animationend", (e) => {
      if (e.target && (e.target.classList.contains("hero-ctas") || e.target.classList.contains("hero-badge"))) {
        if (typeof refreshHeroStage === "function") refreshHeroStage();
      }
    });

    Object.entries(SPRITE_SPEC).forEach(([key, spec]) => {
      const img = new Image();
      img.decoding = "async";
      img.onload = () => {
        sprites[key] = { ...spec, img };
        loadedCount += 1;
        if (loadedCount === totalSprites) onAllSpritesLoaded();
      };
      img.onerror = () => {
        loadedCount += 1;
        if (loadedCount === totalSprites) onAllSpritesLoaded();
      };
      img.src = spec.src;
    });

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (typeof refreshHeroStage === "function") refreshHeroStage();
      });
    }

    if ("ResizeObserver" in window) {
      const ro = new ResizeObserver(() => {
        if (typeof refreshHeroStage === "function") refreshHeroStage();
      });
      ro.observe(heroStageEl);
    } else {
      window.addEventListener("resize", () => {
        if (typeof refreshHeroStage === "function") refreshHeroStage();
      }, { passive: true });
    }

    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          isHeroVisible = Boolean(entry && entry.isIntersecting);
          if (isHeroVisible && loadedCount >= totalSprites) startLoop();
          else stopLoop();
        },
        { threshold: 0.05 }
      );
      io.observe(heroStageEl);
    }

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) stopLoop();
      else if (isHeroVisible && loadedCount >= totalSprites) startLoop();
    });
  }

  /* ── 4. Word-lit Scroll Paragraph (#about) ───────────────────────────── */
  if (wordLitEl) {
    if (prefersReducedMotion) {
      wordLitEl.style.setProperty("--lit", "1");
    } else {
      let litRaf = 0;
      const updateLit = () => {
        litRaf = 0;
        const rect = wordLitEl.getBoundingClientRect();
        const vh = window.innerHeight || 800;
        const start = vh * 0.88;
        const end = vh * 0.25;
        const raw = (start - rect.top) / (start - end + rect.height * 0.55);
        const clamped = Math.min(1, Math.max(0, raw));
        wordLitEl.style.setProperty("--lit", clamped.toFixed(3));
      };
      const onLitScroll = () => {
        if (!litRaf) litRaf = window.requestAnimationFrame(updateLit);
      };
      updateLit();
      window.addEventListener("scroll", onLitScroll, { passive: true });
      window.addEventListener("resize", onLitScroll, { passive: true });
    }
  }

  /* ── 5. Count-up Stats (#about) ──────────────────────────────────────── */
  const statCounters = document.querySelectorAll("[data-count-to]");
  if (statCounters.length) {
    const runCounter = (el) => {
      const target = Number(el.dataset.countTo || 0);
      if (prefersReducedMotion || target <= 0) {
        el.textContent = String(target);
        return;
      }
      const duration = 1200;
      const startTime = performance.now();
      const step = (now) => {
        const progress = Math.min(1, (now - startTime) / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = String(Math.round(target * eased));
        if (progress < 1) window.requestAnimationFrame(step);
      };
      window.requestAnimationFrame(step);
    };

    if ("IntersectionObserver" in window) {
      const obs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            runCounter(entry.target);
            obs.unobserve(entry.target);
          });
        },
        { threshold: 0.5 }
      );
      statCounters.forEach((el) => obs.observe(el));
    } else {
      statCounters.forEach(runCounter);
    }
  }

  /* ── 6. Typewriter Heading (#who-we-are) ─────────────────────────────── */
  const twEl = document.querySelector("[data-typewriter]");
  if (twEl) {
    const typedSpan = twEl.querySelector("[data-tw-typed]");
    const restSpan = twEl.querySelector("[data-tw-rest]");

    const revealFull = () => {
      twHasStarted = true;
      const fullText = twEl.dataset.typewriter || "";
      if (typedSpan) typedSpan.textContent = fullText;
      if (restSpan) restSpan.textContent = "";
    };

    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      revealFull();
    } else {
      const twObs = new IntersectionObserver(
        (entries) => {
          if (!entries.some((e) => e.isIntersecting)) return;
          twObs.disconnect();
          twHasStarted = true;
          const chars = Array.from(twEl.dataset.typewriter || "");
          let i = 0;
          twTimer = window.setInterval(() => {
            i += 1;
            if (typedSpan) typedSpan.textContent = chars.slice(0, i).join("");
            if (restSpan) restSpan.textContent = chars.slice(i).join("");
            if (i >= chars.length) window.clearInterval(twTimer);
          }, 95);
        },
        { threshold: 0.4 }
      );
      twObs.observe(twEl);
    }
  }

  /* ── 7. Projects Accordion (#projects) ───────────────────────────────── */
  const accordionButtons = Array.from(document.querySelectorAll("[data-accordion-trigger]"));
  accordionButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      xmasAudio()?.playUiClick();
      const isOpen = btn.getAttribute("aria-expanded") === "true";
      const targetId = btn.getAttribute("aria-controls");

      accordionButtons.forEach((other) => {
        other.setAttribute("aria-expanded", "false");
        const pId = other.getAttribute("aria-controls");
        const panel = pId ? document.getElementById(pId) : null;
        if (panel) panel.classList.remove("is-open");
      });

      if (!isOpen) {
        btn.setAttribute("aria-expanded", "true");
        const panel = targetId ? document.getElementById(targetId) : null;
        if (panel) panel.classList.add("is-open");
      }
    });
  });

  /* ── 8. Scroll Reveal ([data-reveal]) ────────────────────────────────── */
  const reveals = Array.from(document.querySelectorAll("[data-reveal]"));
  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    reveals.forEach((el) => el.setAttribute("data-shown", "true"));
  } else {
    const revObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.setAttribute("data-shown", "true");
          revObs.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    reveals.forEach((el) => revObs.observe(el));
  }

  /* ── 10. Local Mock Contact Form (nuovo_progetto.exe) ────────────────── */
  const form = document.getElementById("project-form");
  const successBox = document.getElementById("form-success");
  const mailtoBtn = document.getElementById("form-mailto-link");
  const resetBtn = document.getElementById("form-reset-btn");

  if (form && successBox) {
    const emailRx = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    const setError = (fieldName, msg) => {
      const input = form.querySelector(`[name="${fieldName}"]`);
      const errEl = document.getElementById(`error-${fieldName}`);
      if (input) {
        input.classList.toggle("is-invalid", Boolean(msg));
        if (msg) input.setAttribute("aria-invalid", "true");
        else input.removeAttribute("aria-invalid");
      }
      if (errEl) {
        errEl.textContent = msg || "";
        errEl.hidden = !msg;
      }
    };

    ["name", "email", "message"].forEach((name) => {
      const input = form.querySelector(`[name="${name}"]`);
      if (input) {
        input.addEventListener("input", () => setError(name, ""));
      }
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const honeypot = (form.querySelector('[name="website"]')?.value || "").trim();
      if (honeypot) return;

      const nameVal = (form.querySelector('[name="name"]')?.value || "").trim();
      const emailVal = (form.querySelector('[name="email"]')?.value || "").trim();
      const companyVal = (form.querySelector('[name="company"]')?.value || "").trim();
      const msgVal = (form.querySelector('[name="message"]')?.value || "").trim();
      const selectedScopes = Array.from(form.querySelectorAll('input[name="scopes"]:checked')).map((el) => el.value);

      const dict = I18N[currentLang].contacts;
      const errors = {};
      if (nameVal.length < 2) errors.name = dict.errName;
      if (!emailRx.test(emailVal)) errors.email = dict.errEmail;
      if (msgVal.length < 10) errors.message = dict.errMsg;

      setError("name", errors.name || "");
      setError("email", errors.email || "");
      setError("message", errors.message || "");

      const firstInvalid = ["name", "email", "message"].find((k) => errors[k]);
      if (firstInvalid) {
        if (!prefersReducedMotion && form.animate) {
          form.animate(
            [
              { transform: "translateX(0)" },
              { transform: "translateX(-8px)" },
              { transform: "translateX(8px)" },
              { transform: "translateX(-4px)" },
              { transform: "translateX(0)" },
            ],
            { duration: 360, easing: "steps(4, end)" }
          );
        }
        form.querySelector(`[name="${firstInvalid}"]`)?.focus();
        return;
      }

      const subject = encodeURIComponent(`${dict.mailSubjectPrefix} ${nameVal}${companyVal ? ` (${companyVal})` : ""}`);
      const bodyLines = [
        `${dict.mailFieldName}: ${nameVal}`,
        `${dict.mailFieldEmail}: ${emailVal}`,
        companyVal ? `${dict.mailFieldCompany}: ${companyVal}` : null,
        selectedScopes.length ? `${dict.mailFieldScopes}: ${selectedScopes.join(", ")}` : null,
        "",
        msgVal,
      ]
        .filter(Boolean)
        .join("\n");

      if (mailtoBtn) {
        mailtoBtn.setAttribute("href", `mailto:admin@faktotum.it?subject=${subject}&body=${encodeURIComponent(bodyLines)}`);
      }

      form.hidden = true;
      successBox.hidden = false;
      successBox.focus();
    });

    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        form.reset();
        ["name", "email", "message"].forEach((k) => setError(k, ""));
        successBox.hidden = true;
        form.hidden = false;
        form.querySelector('[name="name"]')?.focus();
      });
    }
  }

  /* ── 11. Skill Clips Video Lifecycle (#skills) ───────────────────────── */
  const initSkillClips = () => {
    const videos = Array.from(document.querySelectorAll("[data-skill-clip]"));
    if (!videos.length) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    const isNearViewport = (el) => {
      const r = el.getBoundingClientRect();
      if (r.width === 0 && r.height === 0) return false;
      const vh = window.innerHeight || document.documentElement.clientHeight || 800;
      return r.bottom >= -120 && r.top <= vh + 120;
    };

    const clips = videos.map((video) => {
      const slug = video.dataset.skillClip || "";
      const win = video.closest(".skill-card__window");
      const toggleBtn = win ? win.querySelector(`[data-clip-toggle="${slug}"]`) : null;
      return {
        slug,
        video,
        toggleBtn,
        inView: "IntersectionObserver" in window ? isNearViewport(video) : true,
        wantsToPlay: !motionQuery.matches,
      };
    });

    const updateClipButtonUI = (clip, lang) => {
      if (!clip.toggleBtn) return;
      const dict = I18N[lang].skills;
      const name = (dict.clipNames && dict.clipNames[clip.slug]) || clip.slug;
      const isPaused = !clip.wantsToPlay;
      const tpl = isPaused ? dict.clipPlay : dict.clipPause;
      const label = tpl.replace("{name}", name);
      clip.toggleBtn.dataset.state = isPaused ? "paused" : "playing";
      clip.toggleBtn.setAttribute("aria-pressed", isPaused ? "true" : "false");
      clip.toggleBtn.setAttribute("aria-label", label);
      clip.toggleBtn.setAttribute("title", label);
    };

    updateSkillClipLabels = (lang) => {
      clips.forEach((clip) => updateClipButtonUI(clip, lang));
    };

    const syncClipPlayback = (clip) => {
      const shouldPlay = clip.wantsToPlay && clip.inView && !document.hidden;
      if (shouldPlay) {
        const playPromise = clip.video.play();
        if (playPromise && typeof playPromise.catch === "function") {
          playPromise.catch(() => {});
        }
      } else {
        clip.video.pause();
      }
    };

    const applyMotionPreference = (reduced) => {
      clips.forEach((clip) => {
        if (reduced) {
          clip.wantsToPlay = false;
          clip.video.removeAttribute("autoplay");
          clip.video.pause();
        } else {
          clip.wantsToPlay = true;
          clip.video.setAttribute("autoplay", "");
        }
        updateClipButtonUI(clip, currentLang);
        syncClipPlayback(clip);
      });
    };

    clips.forEach((clip) => {
      clip.video.addEventListener("play", () => {
        if (!clip.wantsToPlay || !clip.inView || document.hidden) {
          clip.video.pause();
        }
      });

      if (clip.toggleBtn) {
        clip.toggleBtn.addEventListener("click", () => {
          clip.wantsToPlay = !clip.wantsToPlay;
          if (clip.wantsToPlay && "IntersectionObserver" in window) {
            clip.inView = isNearViewport(clip.video);
          }
          updateClipButtonUI(clip, currentLang);
          syncClipPlayback(clip);
        });
      }
    });

    if (motionQuery.matches) {
      applyMotionPreference(true);
    } else {
      clips.forEach((clip) => {
        updateClipButtonUI(clip, currentLang);
        syncClipPlayback(clip);
      });
    }

    if ("IntersectionObserver" in window) {
      const clipObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            const clip = clips.find((c) => c.video === entry.target);
            if (!clip) return;
            clip.inView = entry.isIntersecting;
            syncClipPlayback(clip);
          });
        },
        { rootMargin: "120px 0px", threshold: 0.15 }
      );
      clips.forEach((clip) => clipObserver.observe(clip.video));
    }

    document.addEventListener("visibilitychange", () => {
      clips.forEach((clip) => syncClipPlayback(clip));
    });

    const onMotionChange = (e) => applyMotionPreference(e.matches);
    if (typeof motionQuery.addEventListener === "function") {
      motionQuery.addEventListener("change", onMotionChange);
    } else if (typeof motionQuery.addListener === "function") {
      motionQuery.addListener(onMotionChange);
    }
  };

  initSkillClips();
})();
