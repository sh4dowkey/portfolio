export type CaseStudySlug =
  | "threat-intel-platform"
  | "pwndbg-3160"
  | "crawlx"
  | "ad-attack-defense-lab"
  | "securesuite"
  | "cli-web-crawler";

export interface CaseStudy {
  slug: CaseStudySlug;
  index: string;
  title: string;
  subtitle: string;
  stack: string;
  summary: string;
  engineeringNarrative: string;
  decisionsAndChallenges: string[];
  implemented: string;
  planned?: string;
  architectureNodes: { label: string; detail: string }[];
  codeExcerptTitle: string;
  codeExcerpt: string;
  rawProofs: {
    src: string;
    alt: string;
    label: string;
  }[];
  repoUrl: string;
  liveUrl?: string;
}

export const CASE_STUDIES: CaseStudy[] = [
  {
    slug: "threat-intel-platform",
    index: "01",
    title: "Threat Intelligence Platform",
    subtitle: "ML flow triage · IOC enrichment · FastAPI",
    stack: "FastAPI · Async SQLAlchemy · Redis · XGBoost & SHAP · Groq LLM · React 19",
    summary:
      "Full-stack SOC triage system combining classical ML network-flow classification, external IOC enrichment, and cached LLM MITRE ATT&CK explanations.",
    engineeringNarrative:
      "POST /api/alerts/analyze accepts a network flow vector (FlowFeatures), runs Isolation Forest anomaly scoring alongside a multi-class XGBoost classifier trained on top-25 SHAP-selected CICIDS2017 features, enriches source or destination IPs against VirusTotal and AbuseIPDB behind a Redis sorted-set rate limiter, and generates structured analyst guidance via Groq LLM.",
    decisionsAndChallenges: [
      "Cached Groq LLM explanations in Redis (24h TTL) keyed by alert fingerprint so repeated alert signatures resolve instantaneously without exhausting API quota.",
      "Separated async PostgreSQL persistence (SQLAlchemy + asyncpg) from stateless ML scoring (/api/ml/score) so batch flow evaluation stays fast and inspectable.",
      "Used SHAP attribution during training (ml/train.py) to prune CICIDS2017 features down to 25 ordered inputs persisted in feature_columns.json.",
    ],
    implemented:
      "FastAPI REST API (/api/alerts, /api/ml, /api/ioc), trained Isolation Forest & XGBoost .pkl models, VirusTotal/AbuseIPDB/Groq services, React 19 UI, Docker & GitHub Actions CI.",
    planned:
      "Explicitly on the repository roadmap (not yet implemented): WebSocket live alert streaming, .pcap file upload & extraction, custom YAML rules, and JWT multi-tenant auth.",
    architectureNodes: [
      { label: "FastAPI Ingest", detail: "/api/alerts/analyze & FlowFeatures validation" },
      { label: "IF + XGBoost", detail: "Isolation Forest anomaly + 25 SHAP features" },
      { label: "VT / AbuseIPDB", detail: "Redis sorted-set rate-limited IOC lookups" },
      { label: "Groq + MITRE", detail: "ATT&CK analyst brief · 24h Redis cache" },
    ],
    codeExcerptTitle: "backend/app/api/alerts.py",
    codeExcerpt: `class AnalyzeRequest(BaseModel):
    features: dict[str, float]
    source_ip: Optional[str] = None
    destination_ip: Optional[str] = None
    destination_port: Optional[int] = None

# POST /api/alerts/analyze
# 1. Score flow via Isolation Forest + XGBoost (25 SHAP features)
# 2. Enrich IPs via VirusTotal / AbuseIPDB (Redis rate-limited)
# 3. Synthesize MITRE ATT&CK brief via Groq LLM (Redis 24h cache)`,
    rawProofs: [],
    repoUrl: "https://github.com/sh4dowkey/threat-intel-platform",
    liveUrl: "https://threat-intel-platform.vercel.app",
  },
  {
    slug: "pwndbg-3160",
    index: "02",
    title: "Pwndbg PR #3160",
    subtitle: "Upstream open-source contribution · cymbol subcommands",
    stack: "Python · GDB / LLDB · CLI Architecture · Upstream Docs",
    summary:
      "Co-authored upstream refactor in pwndbg/pwndbg converting the cymbol C-structure command from monolithic option flags into explicit subcommands, merged in July 2025.",
    engineeringNarrative:
      "Pwndbg is an open-source GDB and LLDB plug-in for binary exploit development and reverse engineering. Its cymbol command manages custom C structures in debugging sessions. Commit 7d92563 (addressing issue #3154) routed legacy flags through an explicit subcommand dispatcher and added --force and --name modifiers.",
    decisionsAndChallenges: [
      "Preserved complete functional parity across legacy flags (-a, -r, -e, -l, -s, -f, --show-all) while eliminating ambiguous mutually exclusive flag combinations.",
      "Added explicit --force overwrite protection on add/file subcommands and --name aliasing when importing structs from external headers.",
      "Updated generated command documentation (docs/commands/misc/cymbol.md) and command index alongside cymbol.py so upstream CI checks passed.",
    ],
    implemented:
      "Merged upstream in commit 7d92563 (July 2025): subcommands add, remove, load, info/show, edit, file, and show-all across cymbol.py and generated docs.",
    architectureNodes: [
      { label: "Legacy Flat Flags", detail: "-a · -r · -l · -s · -e · -f · --show-all" },
      { label: "CommandDispatcher", detail: "argparse subcommand router in cymbol.py" },
      { label: "Structured Actions", detail: "cymbol {add, remove, load, info, ...}" },
      { label: "Upstream Merge", detail: "Commit 7d92563 · PR #3160 (merged July 2025)" },
    ],
    codeExcerptTitle: "docs/commands/misc/cymbol.md (commit 7d92563)",
    codeExcerpt: `- cymbol [-a name] [-f filepath] [-r name] [-e name] [-l name] [-s name] [--show-all]
+ cymbol {add,remove,edit,load,show,file,show-all} ...

  add       <name> [--force]
  remove    <name> | load <name> | show <name>`,
    rawProofs: [
      {
        src: "/evidence/pwndbg-diff.webp",
        alt: "Documentation diff from pwndbg commit 7d92563 changing cymbol usage from flag options to subcommands",
        label: "Raw diff: docs/commands/misc/cymbol.md",
      },
      {
        src: "/evidence/pwndbg-commit.webp",
        alt: "Upstream pull request merge metadata for pwndbg #3160",
        label: "Upstream PR #3160 merge record",
      },
    ],
    repoUrl: "https://github.com/pwndbg/pwndbg/pull/3160",
  },
  {
    slug: "crawlx",
    index: "03",
    title: "CrawlX",
    subtitle: "Concurrent Go web crawler · 10-worker channel pool",
    stack: "Go 1.23+ · Goroutines · golang.org/x/net · golang.org/x/time · GitHub Actions",
    summary:
      "Cross-platform CLI web crawler built in Go for concurrent same-domain link discovery, bounded recursion depth, token-bucket rate-limited requests, and categorized failure reports.",
    engineeringNarrative:
      "CrawlX coordinates a 10-worker goroutine pool reading CrawlTask structs from buffered channels while enforcing pre-flight URL & IP checks, token-bucket pacing (golang.org/x/time), configurable recursion depth, 20-second HTTP timeouts, retry backoff, and categorized error tracking.",
    decisionsAndChallenges: [
      "Used buffered task/result channels with sync.RWMutex-guarded state maps and token-bucket rate limiting (100ms base cadence) to balance concurrency with polite crawling.",
      "Built pre-flight URL validation with explicit --allow-ip opt-in so malformed targets or unintended raw IP scans fail cleanly before spawning workers.",
      "Automated cross-platform binary packaging for Linux, macOS, and Windows via Makefile and GitHub Actions workflows.",
    ],
    implemented:
      "Pre-flight validator, buffered CrawlTask channels, 10-worker goroutine pool, rate limiter, categorized error reporter, and cross-platform CI release builds.",
    architectureNodes: [
      { label: "Seed URLs & CLI", detail: "Target URL, max depth & flag parsing" },
      { label: "URL & IP Validator", detail: "Scheme, same-host & --allow-ip gate" },
      { label: "Worker Pool + Limiter", detail: "10 goroutine lanes · 100ms token bucket" },
      { label: "Error Reporter", detail: "Discovered links + 4xx/5xx/network summaries" },
    ],
    codeExcerptTitle: "internal/crawl/crawler.go",
    codeExcerpt: `const (
    NumWorkers     = 10
    TaskBufferSize = 100
    MaxRetries     = 3
    RetryDelay     = time.Second
    RequestDelay   = 100 * time.Millisecond
)

type CrawlTask struct {
    URL   *url.URL
    Depth int
}`,
    rawProofs: [
      {
        src: "/evidence/crawlx-output.webp",
        alt: "Terminal execution of crawlx crawling toscrape.com with verbose link discovery",
        label: "Terminal run: crawlx -u https://toscrape.com -v -d 1",
      },
      {
        src: "/evidence/crawlx-help.webp",
        alt: "CLI help output for crawlx showing flags and examples",
        label: "CLI reference: crawlx -h",
      },
    ],
    repoUrl: "https://github.com/sh4dowkey/Crawlx",
  },
  {
    slug: "ad-attack-defense-lab",
    index: "04",
    title: "AD Attack-Defense Lab — Project Cerberus",
    subtitle: "6-VM Active Directory purple-team topology (cerberus.local)",
    stack: "Windows Server 2019 · Active Directory · AD CS · Elastic SIEM · Sysmon · Sigma",
    summary:
      "Six-VM Active Directory attack-and-detection lab architecture (`cerberus.local`, `192.168.56.0/24`) pairing offensive simulation paths with Sysmon/Elastic SIEM telemetry and AD CS honeypot traps.",
    engineeringNarrative:
      "Project Cerberus maps a complete six-node purple-team subnet (`192.168.56.0/24`) pairing DC01, CA01, SRV01, WS01, SIEM01, and KALI. Foundational AD DS/DNS provisioning (`DC01`) and domain-joined client verification (`WS01 / WIN10-1`) are built and verified in the public repository, while Enterprise CA (`CA01`), `SRV01` decoy shares, Elastic `SIEM01`, and `KALI` attacker automation remain planned / in-progress.",
    decisionsAndChallenges: [
      "Verified DC01 AD DS/DNS and domain-joined client foundation first so Kerberoasting traps (svc_mssql, svc_webapp), AD CS ESC1 honeypots (CERBERUS_WebServer_ESC1), and SACL decoys sit on a deterministic lab baseline.",
      "Explicitly distinguished built hosts (DC01, WS01) from planned/in-progress VMs (CA01, SRV01, SIEM01, KALI) and separated defensive Winlogbeat/Sigma telemetry from emulated attack chains.",
    ],
    implemented:
      "DC01 (AD DS + DNS) provisioned and verified; domain-joined Windows workstation verified; 6-VM cerberus.local architecture and setup guides published.",
    planned:
      "Planned / in-progress in public repo: CA01 (Certiception + TameMyCerts ESC1 honeypot), SRV01 (SACL decoy share), SIEM01 (Ubuntu Elastic Stack + Sigma rules), and KALI red-team runner.",
    architectureNodes: [
      { label: "DC01 · .10 [BUILT]", detail: "AD DS / DNS · SPNs & svc_admin_backup honey account" },
      { label: "WS01 · .101 [BUILT]", detail: "Domain-joined victim workstation" },
      { label: "CA01 & SRV01 [PLANNED]", detail: "ESC1 honeypot + Confidential_Salaries_2024.xlsx SACL" },
      { label: "SIEM01 & KALI [PLANNED]", detail: "Sysmon/Winlogbeat (4886,4769,4625,4663,4624) + Sigma" },
    ],
    codeExcerptTitle: "cerberus.local (192.168.56.0/24) Topology Scope",
    codeExcerpt: `Implemented / Verified:
  DC01   192.168.56.10   # AD DS + DNS core domain controller
  WS01   192.168.56.101  # Domain-joined client baseline

Planned / In-Progress Purple Team Stack:
  CA01   192.168.56.11   # Enterprise CA + CERBERUS_WebServer_ESC1 honeypot
  SRV01  192.168.56.20   # Member Server + SACL decoy share
  SIEM01 192.168.56.50   # Elastic Stack + Kibana + Sigma detection rules
  KALI   Attacker VM     # BloodHound -> Kerberoast -> PsExec -> ESC1`,
    rawProofs: [
      {
        src: "/evidence/ad-dc01.png",
        alt: "Verification screenshot showing DC01 Active Directory domain controller setup",
        label: "Verified host: DC01 AD DS & DNS",
      },
      {
        src: "/evidence/ad-win10.png",
        alt: "Verification screenshot showing WIN10-1 domain join confirmation",
        label: "Verified host: WS01 / WIN10-1 domain join",
      },
    ],
    repoUrl: "https://github.com/sh4dowkey/ad-attack-defense-lab",
  },
  {
    slug: "securesuite",
    index: "05",
    title: "SecureSuite",
    subtitle: "Python AES-256 cryptography & LSB steganography suite",
    stack: "Python · AES-256 · PBKDF2 · OpenCV · Tkinter · GitHub Actions",
    summary:
      "Unified Python desktop utility combining cipher/encoding operations with password-derived AES-256 encryption and Least Significant Bit (LSB) image steganography.",
    engineeringNarrative:
      "Consolidated from the archived STEGANOGRAPHY repository into a multi-module Python desktop suite (apps/cryptosuite and apps/steganography) applying PBKDF2 key derivation (100,000 iterations) and AES-256 encryption prior to RGB pixel LSB payload embedding.",
    decisionsAndChallenges: [
      "Encrypted payloads with AES-256 + PBKDF2 prior to LSB pixel embedding so hidden image data never relies on visual obscurity alone.",
      "Unified separate cipher, hex/encoding, and steganography workflows into a modular Tkinter application with automated cross-platform CI packaging.",
    ],
    implemented:
      "Plaintext -> PBKDF2 KDF -> AES-256 encryption -> RGB LSB embedding/extraction workflow, modular Tkinter GUI, and cross-platform CI build workflow.",
    architectureNodes: [
      { label: "Plaintext Input", detail: "UTF-8 payload validation & byte encoding" },
      { label: "PBKDF2 Key Derivation", detail: "Salted SHA-256 KDF (100,000 iterations)" },
      { label: "AES-256 Encryption", detail: "Authenticated symmetric ciphertext generation" },
      { label: "RGB LSB Steganography", detail: "OpenCV least-significant-bit channel insertion" },
    ],
    codeExcerptTitle: "Repository architecture",
    codeExcerpt: `apps/
  ├── cryptosuite/operations/   # ciphers, encoders, hex transforms
  └── steganography/app/core.py # PBKDF2 -> AES-256 -> RGB LSB embedding`,
    rawProofs: [],
    repoUrl: "https://github.com/sh4dowkey/SecureSuite",
  },
  {
    slug: "cli-web-crawler",
    index: "06",
    title: "CLI Web Crawler",
    subtitle: "robots.txt-compliant Python crawler & multi-format exporter",
    stack: "Python · urllib.robotparser · BeautifulSoup · CLI Export Pipelines",
    summary:
      "Respectful Python CLI web crawler featuring robots.txt rule enforcement, bounded depth and page budgets, keyword filtering, and structured multi-format export.",
    engineeringNarrative:
      "Built as a structured CLI reconnaissance and archival utility that parses robots.txt directives first, bounds crawl scope by recursion depth and maximum page count, evaluates keyword matches across discovered pages, and exports results to TXT, JSON, CSV, or XML Sitemap formats.",
    decisionsAndChallenges: [
      "Evaluated robots.txt crawl-delay and Disallow directives prior to queueing links so discovery adheres cleanly to target policy.",
      "Separated crawl bounds, keyword matching, and format serializers so identical link graphs export cleanly into TXT, JSON, CSV, or Sitemap XML.",
    ],
    implemented:
      "robots.txt compliance parser, depth and max-page budget controls, keyword matcher, and TXT / JSON / CSV / Sitemap exporter.",
    architectureNodes: [
      { label: "robots.txt Parser", detail: "Fetches & enforces Disallow / Crawl-delay policy" },
      { label: "Depth & Page Limiter", detail: "Caps recursion depth and total fetched URLs" },
      { label: "Keyword Matcher", detail: "Filters page content & titles by target terms" },
      { label: "Multi-Format Export", detail: "Writes TXT, JSON, CSV, or XML Sitemap output" },
    ],
    codeExcerptTitle: "CLI pipeline stages",
    codeExcerpt: `1. robots.txt Parser     -> check CanFetch(user_agent, url)
2. Depth & Page Limiter  -> enforce max_depth & max_pages budget
3. Keyword Matcher       -> filter extracted text against query terms
4. Structured Export     -> serialize to TXT / JSON / CSV / Sitemap`,
    rawProofs: [],
    repoUrl: "https://github.com/sh4dowkey/CLI-Web-Crawler",
  },
];

export const EXPERIENCE_RECORDS = [
  {
    role: "Technical Operations & Systems Administration",
    organization: "Poornam Info Vision (Bobcares)",
    period: "2026 – Present",
    detail:
      "Linux and Windows server monitoring, root-cause log troubleshooting, Apache and LiteSpeed web server administration, service health & alert triage, cPanel/Plesk environments, WordPress stack diagnostics, DNS, and mail infrastructure operations.",
  },
  {
    role: "Cyber Security Intern",
    organization: "Teachnook",
    period: "Feb 2025 – Apr 2025",
    detail:
      "SOC-style triage workflows, threat detection, vulnerability assessments, intrusion analysis, MITRE ATT&CK mapping, and automated Python CLI reconnaissance tooling.",
  },
  {
    role: "Cyber Security Intern",
    organization: "AICTE-Edunet Foundation / IBM",
    period: "Jan 2025 – Feb 2025",
    detail:
      "Security alert investigation, log analysis, intrusion detection, and OSINT automation in Python.",
  },
];

export const CERTIFICATIONS = [
  {
    title: "B.Tech in Computer Science (Cybersecurity Specialization)",
    issuer: "Graduated 2026",
  },
  {
    title: "C|CT (Certified Cybersecurity Technician)",
    issuer: "EC-Council · Feb 2026",
  },
  { title: "Google Cybersecurity Professional", issuer: "Google" },
  { title: "OWASP API Security Top 10", issuer: "APISec University" },
];

export const WRITING_NOTES = [
  {
    title: "Decoding the OWASP Top 10",
    venue: "Medium · Feb 2025",
    url: "https://medium.com/@pandeyanant733/decoding-the-owasp-top-10-3f2af22570dc",
  },
  {
    title: "Hacking 101 — Crack the Code (Legally!)",
    venue: "Medium · Feb 2025",
    url: "https://medium.com/@pandeyanant733/hacking-101-crack-the-code-legally-8c357651414f",
  },
  {
    title: "cURL for Beginners: Essential Tips and Tricks",
    venue: "Medium · May 2025",
    url: "https://medium.com/@pandeyanant733/curl-for-beginners-essential-tips-and-tricks-eb5098f026da",
  },
];

export const CONTACT_LINKS = [
  { label: "GitHub", text: "@sh4dowkey", href: "https://github.com/sh4dowkey" },
  {
    label: "LinkedIn",
    text: "Profile",
    href: "https://www.linkedin.com/in/anant-ku-pandey",
  },
  {
    label: "Medium",
    text: "Technical Articles",
    href: "https://medium.com/@pandeyanant733",
  },
  {
    label: "Email",
    text: "Direct Correspondence",
    href: "mailto:anant.pandey017@gmail.com",
  },
];
