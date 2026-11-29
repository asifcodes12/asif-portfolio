// Demo-agent knowledge, ported verbatim from the Python backend
// (portfolio-backend/main.py DEMO_ANSWERS / DEMO_ANSWERS_EN).
// Hidden knowledge only: nothing in this file is shown on the page.
// The agent answers in the visitor's language (English list when the
// question is English, Roman Urdu list otherwise). No clients, prices,
// results or extra projects are invented anywhere here.

export interface KnowledgeEntry {
  keys: string[];
  answer: string;
}

export const KNOWLEDGE_RU: KnowledgeEntry[] = [
  { keys: ["jarvis", "voice assistant", "voice"], answer: "JARVIS is Asif's personal voice assistant, built in Python. It listens, shows the text on screen and speaks the reply at the same time, opens YouTube and plays the exact video named, and understands everyday Roman Urdu phrases by meaning. Stack: Python, Speech Recognition, Edge TTS, Selenium. Status: building." },
  { keys: ["website", "web app", "web", "site"], answer: "Asif builds custom, responsive websites and web apps — React on the front, Python doing the heavy lifting behind it. Use the contact form and tell him what you need; he replies from the inbox." },
  { keys: ["app"], answer: "Asif builds apps and AI agents as well as websites — React frontend, Python backend. Tell him about your app idea through the contact form." },
  { keys: ["ai agent", "agent", "chatbot", "automation"], answer: "Asif builds AI agents that do real work — voice assistants, chatbots and automation that control apps like a person would. His example is JARVIS, his own voice assistant." },
  { keys: ["skill", "stack", "tech", "python", "react"], answer: "Skills: AI Agents, Voice Assistants (STT + TTS), Automation & Web Control; Python, React, Websites & Web Apps; YouTube Channel Management, Video Production, Blogging & SEO." },
  { keys: ["project", "kaam", "portfolio"], answer: "There are 6 projects on the portfolio: JARVIS — Voice Assistant, Product Dashboard, Admin Dashboard, AI Chatbot Template, Expense Tracker and Todo App. The last five are from Asif's public GitHub (asifcodes12)." },
  { keys: ["hire", "contact", "email", "price", "cost", "rate", "available"], answer: "Asif is available for projects. Send a message through the contact form on this page and send your WhatsApp number too, so he can contact you on WhatsApp. He reads every message in his inbox. No prices are listed here; pricing depends on the job." },
  { keys: ["who", "about", "asif", "founder", "kaun"], answer: "Asif Ali Butt is an AI Agent Builder & Web Developer from Pakistan, Founder & AI Engineer. He builds AI agents, websites and web apps, and runs his own projects: JARVIS, two YouTube channels, and a blog about free AI tools for creators." },
  { keys: ["experience", "saal", "year", "tajurba", "experience"], answer: "Asif ko 1-2 saal ka experience hai websites, apps aur AI agents banane mein." },
  { keys: ["time", "kitna time", "how long", "deadline", "kab tak", "duration"], answer: "Time kaam par depend karta hai — chhota kaam jaldi, bara kaam zyada time leta hai. Apne kaam ki details contact form se bhejo, Asif time bata dega." },
  { keys: ["location", "kahan", "where", "country", "pakistan", "lahore", "city"], answer: "Asif Pakistan se hai. Wo clients ke liye online kaam karta hai — website, app ya AI agent kahin se bhi order kar sakte ho." },
  { keys: ["payment", "pay", "paisa", "fees", "advance", "charges"], answer: "Payment ka tareeqa kaam tay hone par decide hota hai. Safe tareeqa trusted platform se payment hai. Apni details contact form se bhejo." },
  { keys: ["demo", "dekh", "sample", "example", "dikhao"], answer: "Asif ke 6 projects portfolio par dekhe ja sakte hain: JARVIS — Voice Assistant, Product Dashboard, Admin Dashboard, AI Chatbot Template, Expense Tracker aur Todo App." },
  { keys: ["redesign", "purani", "old website", "update", "fix website"], answer: "Haan, Asif purani website ko redesign aur behtar bhi kar sakta hai. Apni website ka link aur kya badalna hai, contact form se bhej do." },
  { keys: ["mobile", "phone", "responsive"], answer: "Haan, Asif ki websites responsive hoti hain — mobile, tablet aur computer par theek chalti hain." },
  { keys: ["support", "after delivery", "delivery ke baad", "help after"], answer: "Delivery ke baad bhi rabta kar sakte ho. Support kaam ke hisaab se tay hogi." },
  { keys: ["seo"], answer: "Haan, Asif SEO bhi karta hai — Blogging & SEO uski skills mein hai." },
  { keys: ["github", "code", "source"], answer: "Haan, Asif ka GitHub hai: github.com/asifcodes12 — wahan uske public projects dekhe ja sakte hain." },
  { keys: ["technolog", "stack", "tools", "language"], answer: "Asif React aur Python use karta hai — React frontend, Python backend. AI agents ke liye Python, Speech Recognition, Edge TTS aur Selenium." },
  { keys: ["call", "meeting", "video call", "baat", "discuss"], answer: "Haan, pehle baat ho sakti hai. Contact form se message bhejo aur apna WhatsApp number likh do, Asif WhatsApp par rabta karega." },
  { keys: ["team", "alone", "akela", "company"], answer: "Asif akela bhi kaam karta hai aur team ke saath bhi — depends on your project." },
  { keys: ["start", "shuru", "need", "chahiye", "requirement"], answer: "Shuru karne ke liye apne kaam ki details aur apna WhatsApp number contact form se bhej do — kya banana hai, aur kaisa chahiye." },
  { keys: ["store", "ecommerce", "e-commerce", "shop", "online store"], answer: "Online store ke liye apni details contact form se bhej do, Asif dekh kar bata dega ke wo ye kaam kar sakta hai ya nahi." },
  { keys: ["small business", "startup", "chhota business", "big business", "bara business"], answer: "Haan, Asif chhote businesses ke liye bhi kaam karta hai, startups ke liye bhi aur baron ke liye bhi — size matter nahi karta, jaisa bhi kaam ho kar leta hai." },
  { keys: ["youtube", "video", "blog", "seo", "channel"], answer: "Asif also does YouTube channel management, video production, and blogging & SEO — he runs two YouTube channels and a blog about free AI tools for creators." },
];

export const KNOWLEDGE_EN: KnowledgeEntry[] = [
  { keys: ["jarvis", "voice assistant", "voice"], answer: "JARVIS is Asif's personal voice assistant, built in Python. It listens, shows the text on screen and speaks the reply at the same time, opens YouTube and plays the exact video named, and understands everyday Roman Urdu phrases by meaning. Stack: Python, Speech Recognition, Edge TTS, Selenium. Status: building." },
  { keys: ["website", "web app", "web", "site"], answer: "Asif builds custom, responsive websites and web apps — React on the front, Python doing the heavy lifting behind it. Send your details through the contact form and your WhatsApp number, and he will reply." },
  { keys: ["app"], answer: "Asif builds apps and AI agents as well as websites — React frontend, Python backend. Tell him about your app idea through the contact form." },
  { keys: ["ai agent", "agent", "chatbot", "automation"], answer: "Asif builds AI agents that do real work — voice assistants, chatbots and automation that control apps like a person would. His example is JARVIS, his own voice assistant." },
  { keys: ["skill", "stack", "tech", "python", "react"], answer: "Skills: AI Agents, Voice Assistants (STT + TTS), Automation & Web Control; Python, React, Websites & Web Apps; YouTube Channel Management, Video Production, Blogging & SEO." },
  { keys: ["project", "portfolio"], answer: "There are 6 projects on the portfolio: JARVIS — Voice Assistant, Product Dashboard, Admin Dashboard, AI Chatbot Template, Expense Tracker and Todo App. The last five are from Asif's public GitHub (asifcodes12)." },
  { keys: ["hire", "contact", "email", "price", "cost", "rate", "available"], answer: "Asif is available for projects. Send a message through the contact form on this page and send your WhatsApp number too, so he can contact you on WhatsApp. He reads every message in his inbox. No prices are listed here; pricing depends on the job." },
  { keys: ["who", "about", "asif", "founder"], answer: "I am Asif Ali Butt, an AI Agent Builder & Web Developer from Pakistan, Founder & AI Engineer. I build AI agents, websites and web apps, and run my own projects: JARVIS, two YouTube channels, and a blog about free AI tools for creators." },
  { keys: ["youtube", "video", "blog", "seo", "channel"], answer: "Asif also does YouTube channel management, video production, and blogging & SEO — he runs two YouTube channels and a blog about free AI tools for creators." },
  { keys: ["experience", "year", "years"], answer: "I have 1-2 years of experience building websites, apps and AI agents." },
  { keys: ["time", "how long", "deadline", "duration"], answer: "It depends on the work — a small job is fast, a bigger one takes longer. Send your details through the contact form and I will tell you the time." },
  { keys: ["location", "where", "country", "pakistan", "lahore", "city"], answer: "I am from Pakistan and I work online, so you can order from anywhere." },
  { keys: ["payment", "pay", "fees", "advance", "charges"], answer: "Payment is decided once the work is agreed, through a trusted platform for safe payment. Send your details through the contact form." },
  { keys: ["demo", "sample", "example"], answer: "You can see all 6 of my projects on this portfolio: JARVIS — Voice Assistant, Product Dashboard, Admin Dashboard, AI Chatbot Template, Expense Tracker and Todo App." },
  { keys: ["redesign", "old website", "update", "fix website"], answer: "Yes, I can redesign and improve your existing website. Send your website link and what you want changed through the contact form." },
  { keys: ["mobile", "phone", "responsive"], answer: "Yes, my websites are responsive — they work on mobile, tablet and computer." },
  { keys: ["support", "after delivery"], answer: "Yes, you can contact me after delivery too. Support depends on the work." },
  { keys: ["github", "code", "source"], answer: "Yes, my GitHub is github.com/asifcodes12 — you can see my public projects there." },
  { keys: ["technolog", "tools", "language"], answer: "I use React and Python — React on the front, Python on the back. For AI agents I use Python, Speech Recognition, Edge TTS and Selenium." },
  { keys: ["call", "meeting", "video call", "discuss"], answer: "Yes, we can talk first. Send a message through the contact form and your WhatsApp number, and I will contact you on WhatsApp." },
  { keys: ["team", "alone", "company"], answer: "I work alone and also with a team. Depends on your project." },
  { keys: ["start", "need", "requirement"], answer: "To start, send your project details and your WhatsApp number through the contact form — what you want built and how you want it." },
  { keys: ["store", "ecommerce", "e-commerce", "shop", "online store"], answer: "For an online store, send your details through the contact form and I will tell you after looking at it." },
  { keys: ["small business", "startup", "big business"], answer: "Yes, I work for small businesses, startups and big businesses too — size does not matter, I take on whatever work comes." },
];

// The 8 extra pairs added to the agent 2026-11-30 (project types,
// languages, tech stack, chatbot, automation, JARVIS, databases).
// Same facts as the portfolio, in both languages. Hidden knowledge only.
export const EXTRA_RU: KnowledgeEntry[] = [
  { keys: ["kis tarah", "kin projects", "kaun se projects", "project types", "kya bana", "bana lete"], answer: "Main websites, web apps, AI agents, voice assistants, chatbots, dashboards aur automation banata hoon. Mere projects mein JARVIS (voice assistant), Product Dashboard, Admin Dashboard, AI Chatbot Template, Expense Tracker aur Todo App hain." },
  { keys: ["programming language", "kaun si language", "languages aati", "coding language"], answer: "Python, JavaScript aur TypeScript aati hain. Frontend React mein aur backend Python mein banata hoon." },
  { keys: ["kin languages mein baat", "english", "roman urdu", "kis zubaan", "kis zuban"], answer: "English aur Roman Urdu mein baat kar sakta hoon. Jis language mein poochho ge, usi mein jawab dunga." },
  { keys: ["tech stack", "technologies", "kaun si technology", "tools use"], answer: "React, Python, FastAPI, SQLite, Selenium, Speech Recognition, Edge TTS, aur Groq aur Gemini jaisi AI APIs use karta hoon." },
  { keys: ["chatbot", "business chatbot"], answer: "Haan, main tumhare business ke liye chatbot bana sakta hoon — customer support, FAQs aur orders ke liye. Contact form se bata do ke usay kya jawab dena hai." },
  { keys: ["automate", "automation", "kaam automate"], answer: "Haan, main automation banata hoon jo tumhara baar baar wala kaam khud kar deta hai — chatbots, voice assistants aur workflows jo apps ko insaan ki tarah control karte hain. JARVIS iski meri apni misaal hai." },
  { keys: ["jarvis kya", "jarvis hai"], answer: "JARVIS mera personal voice assistant hai, Python mein bana hua. Ye sunta hai, text screen par dikhata hai aur jawab bol kar bhi deta hai, YouTube khol kar wahi video chalata hai jo main naam lun, aur rozana ki Roman Urdu baatein matlab se samajhta hai." },
  { keys: ["database", "databases", "data store"], answer: "Main is portfolio ke backend ke liye SQLite use karta hoon. Doosre projects ke liye database project ki zaroorat ke hisaab se chuna jata hai." },
];

export const EXTRA_EN: KnowledgeEntry[] = [
  { keys: ["kind of projects", "project types", "what can you build", "what do you build"], answer: "I build websites, web apps, AI agents, voice assistants, chatbots, dashboards and automation. My projects include JARVIS (voice assistant), Product Dashboard, Admin Dashboard, AI Chatbot Template, Expense Tracker and Todo App." },
  { keys: ["programming languages", "languages do you know", "coding languages"], answer: "Python, JavaScript and TypeScript. I build the frontend in React and the backend in Python." },
  { keys: ["languages can you", "communicate in", "speak english", "speak urdu"], answer: "English and Roman Urdu. Ask in either language and I will answer in the same one." },
  { keys: ["tech stack", "technologies", "what technologies"], answer: "React, Python, FastAPI, SQLite, Selenium, Speech Recognition, Edge TTS, and AI APIs like Groq and Gemini." },
  { keys: ["chatbot for", "build a chatbot"], answer: "Yes, I can build a chatbot for your business — for customer support, FAQs and taking orders. Tell me what it should answer through the contact form." },
  { keys: ["automate", "automation"], answer: "Yes, I build automation that does repetitive work for you — chatbots, voice assistants and workflows that control apps like a person would. JARVIS is my own example of this." },
  { keys: ["what is jarvis", "jarvis"], answer: "JARVIS is my personal voice assistant, built in Python. It listens, shows the text on screen and speaks the reply at the same time, opens YouTube and plays the exact video I name, and understands everyday Roman Urdu phrases by meaning." },
  { keys: ["database", "databases"], answer: "I use SQLite for this portfolio's backend. For other projects, the database is picked according to what the project needs." },
];
