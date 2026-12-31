export const github = "https://github.com/hellosifat-dev";
export const email = "hello@sifat.email";
export const site =
  process.env.NEXT_PUBLIC_SITE_URL || "https://sifat-studio.sifat.codes";
export const description =
  "I’m Sifat Ahmed, an independent software developer in Bangladesh. Explore my work in intelligent systems, communication tools and open-source infrastructure.";
export const projects = [
  {
    name: "Sifat Cloud",
    field: "Infrastructure",
    cover: "sifat-cloud",
    url: "https://about.sifat.cloud/en/",
    intro:
      "A self-hosted platform that takes a project from a Git push to a running service.",
    need: "Every new app meant another set of deployment steps to remember. I wanted one place to see the build, the database, the backup and the running version.",
    design:
      "I built on OpenShip and separated the dashboard from the API so I can release them independently. A Git webhook starts a build in Docker. PostgreSQL holds the deployment record and Redis coordinates the work waiting to run.",
    decision:
      "A successful build can still leave a service unable to answer requests. A readiness check gates the traffic switch. The reverse proxy can keep serving the previous version until the new one answers.",
    stack: ["Docker", "Debian Linux", "OpenResty", "PostgreSQL", "Redis"],
    link: "Explore Sifat Cloud",
  },
  {
    name: "Syncora",
    field: "Mobile & web",
    cover: "syncaura-today",
    url: "https://syncaura.site/",
    intro:
      "A shared workspace for decisions made in a conversation. Released as SyncAura.",
    need: "A deadline is easy to miss once it scrolls out of a group chat. I wanted people to return to what they agreed on without digging through every message.",
    design:
      "The React Native client puts conversations, tasks and a calendar side by side. A daily view brings due items and focus sessions together. I used Node.js and Socket.IO for live messaging and WebRTC for calls.",
    decision:
      "Calls and message delivery have different lifecycles. Keeping them separate lets a conversation continue after a call ends. The workspace gives the decision a place to live.",
    stack: ["React Native", "Expo", "Node.js", "Socket.IO", "WebRTC"],
    link: "Visit SyncAura",
  },
  {
    name: "CogNova",
    field: "Language research",
    cover: "cognova",
    url: "https://cognova.sifat.codes/",
    intro:
      "A series of experiments in training and running language models for Bangla.",
    need: "I wanted to know what a small model could learn in Bangla on hardware I could run myself, and where it would break when a prompt mixed Bangla with code.",
    design:
      "For CogNova 3.0 I built a byte-level tokenizer, a transformer and a training loop. Following a single sample from raw text to a checkpoint made the cost of representing each word visible.",
    decision:
      "I kept a fixed set of prompts for later experiments with open weights. Looking at answers side by side makes regressions visible, even when the training loss improves.",
    stack: ["Python", "PyTorch", "Transformers", "Local inference"],
    link: "Read the research",
  },
  {
    name: "SI Agent",
    field: "Developer tools",
    cover: "si-agent",
    url: "https://agent.sifat.cloud/",
    intro:
      "A local-first assistant that can work across a codebase in Bangla and English.",
    need: "A useful answer to a project question often depends on several files. I wanted the model to read the relevant parts of a workspace without uploading the whole project.",
    design:
      "The agent pairs local inference with tools for reading a project, making edits and running tests. A developer chooses a model and permissions for the task. The results go back into the next planning step.",
    decision:
      "Reading and changing files are separate permissions. A question can stay read-only. When edits are enabled, the history gives the developer a way to review or undo changes.",
    stack: ["Python", "React", "MCP", "CogNova"],
    link: "Explore SI Agent",
  },
];
export const articles = [
  {
    title: "The gap between a build and a deployment",
    category: "Engineering",
    lead: "A container can be running long before it is ready to serve a request.",
    body: [
      [
        "Two different questions",
        "A build answers whether the source and dependencies can become an image. Starting that image answers another narrow question. The process exists. Neither step tells me whether the application can return a useful response.",
      ],
      [
        "Make readiness observable",
        "Consider a web service that opens a port before it finishes loading configuration. Sending traffic as soon as the port opens gives the first few visitors a broken page. I like a small readiness endpoint that checks what the first request actually needs.",
      ],
      [
        "Keep the old route",
        "In Sifat Cloud the proxy is the last step. I can leave it pointing at the healthy release while a candidate starts. If the check times out, the failed candidate and its logs are useful evidence. The previous release is still serving visitors.",
      ],
    ],
    resource: "Docker documentation",
    url: "https://docs.docker.com/",
  },
  {
    title: "What a Bangla prompt costs",
    category: "Research note",
    lead: "Two short sentences with the same meaning can use very different amounts of context.",
    body: [
      [
        "Start with a pair",
        "Take the English sentence “I write code” and the Bangla sentence “আমি কোড লিখি”. Save both exactly as written. Pass them through the same tokenizer and record the token IDs and length. Repeat with a line of code embedded in each sentence.",
      ],
      [
        "Read the pieces",
        "A byte-level representation can cover both scripts. How efficiently it represents them depends on which recurring sequences the tokenizer learned to merge. A word can occupy several slots even when it looks like one small unit on screen.",
      ],
      [
        "Compare like with like",
        "For a CogNova experiment I keep the text fixed when comparing tokenizers. I track prompt length alongside the model’s answer. A shorter sequence leaves more room for the conversation, but the answer still needs a human reader.",
      ],
    ],
    resource: "Hugging Face Tokenizers",
    url: "https://huggingface.co/docs/tokenizers/",
  },
  {
    title: "A first contribution to an open-source project",
    category: "Field guide",
    lead: "Start with a problem you can reproduce and give the maintainer a small change to review.",
    body: [
      [
        "Find the entry point",
        "I start with the README, the contribution guide and a recent merged change. Together they show how to run the project and what reviewers expect. An unclear setup step is a useful first issue.",
      ],
      [
        "Keep a clean baseline",
        "Run the relevant example or test before changing anything. Write down the input, what you expected and the actual output. If it already fails on a clean checkout, you have a small reproduction to share.",
      ],
      [
        "Show the difference",
        "Change one thing. Run the same test again and include both outcomes in the pull request. For a documentation change, ask whether a new reader can follow the instructions in an empty directory.",
      ],
    ],
    resource: "Open Source Guides",
    url: "https://opensource.guide/how-to-contribute/",
  },
];
export const objects = [
  {
    id: "about",
    label: "About me",
    item: "Laptop",
    x: 379,
    y: 554,
    depth: 1.62,
    w: 267,
    h: 210,
  },
  {
    id: "projects",
    label: "Projects",
    item: "Monitor",
    x: 951,
    y: 434,
    depth: 1.73,
    w: 604,
    h: 295,
  },
  {
    id: "syncora",
    label: "Syncora",
    item: "Phone",
    x: 988,
    y: 597,
    depth: 1.59,
    w: 77,
    h: 149,
  },
  {
    id: "server",
    label: "Home lab",
    item: "Mini server",
    x: 1116,
    y: 531,
    depth: 1.71,
    w: 146,
    h: 183,
  },
  {
    id: "notes",
    label: "Notes",
    item: "Notebook",
    x: 1178,
    y: 716,
    depth: 1.43,
    w: 195,
    h: 120,
  },
  {
    id: "terminal",
    label: "Terminal",
    item: "Keyboard",
    x: 734,
    y: 693,
    depth: 1.42,
    w: 319,
    h: 103,
  },
  {
    id: "coffee",
    label: "Coffee break",
    item: "Coffee mug",
    x: 474,
    y: 710,
    depth: 1.31,
    w: 133,
    h: 132,
  },
  {
    id: "roadmap",
    label: "Roadmap",
    item: "Wall board",
    x: 1148,
    y: 230,
    depth: 2.02,
    w: 281,
    h: 223,
  },
] as const;
export type Place = (typeof objects)[number]["id"];
export type Section = Place | "contact" | "menu";
