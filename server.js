const crypto = require("crypto");
const path = require("path");
const express = require("express");
const multer = require("multer");
const { PDFParse } = require("pdf-parse");

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = "0.0.0.0";

const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString("hex");
const DEFAULT_PROMO_SALT = "4ab9b3e7a74055f2682822899bfef35f";
const DEFAULT_PROMO_HASH_HEX =
  "001cd94e842af491250bdcc33730e0aa9f9bf5d0146b5dda9617110f2fd08c83082baa0dd2c5459300fd687f8504e94fab99dd5b2d1c5ac6fcc302b2e5d69a1f";
const TOKEN_TTL_MS = 8 * 60 * 60 * 1000;

const verifyAttemptsByIp = new Map();

function isRateLimited(ip) {
  const now = Date.now();
  const windowMs = 15 * 60 * 1000;
  const maxAttempts = 25;
  const entry = verifyAttemptsByIp.get(ip);
  if (!entry || now > entry.resetAt) {
    verifyAttemptsByIp.set(ip, { count: 1, resetAt: now + windowMs });
    return false;
  }
  entry.count += 1;
  return entry.count > maxAttempts;
}

function normalizePromoCode(raw) {
  return String(raw || "")
    .trim()
    .replace(/\s+/g, " ")
    .toUpperCase();
}

function verifyPromoCode(inputCode) {
  const normalized = normalizePromoCode(inputCode);
  if (!normalized || normalized.length > 64) return false;

  const envCode = process.env.ACCESS_PROMOCODE ? normalizePromoCode(process.env.ACCESS_PROMOCODE) : "";
  if (envCode) {
    const a = crypto.createHash("sha256").update(normalized).digest();
    const b = crypto.createHash("sha256").update(envCode).digest();
    return crypto.timingSafeEqual(a, b);
  }

  const derived = crypto.scryptSync(normalized, DEFAULT_PROMO_SALT, 64);
  const expected = Buffer.from(DEFAULT_PROMO_HASH_HEX, "hex");
  return derived.length === expected.length && crypto.timingSafeEqual(derived, expected);
}

function isValidDateOfBirth(rawDob) {
  const s = String(rawDob || "").trim();
  const match = s.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return false;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (year < 1930 || month < 1 || month > 12 || day < 1 || day > 31) return false;

  const parsed = new Date(Date.UTC(year, month - 1, day));
  if (
    parsed.getUTCFullYear() !== year ||
    parsed.getUTCMonth() !== month - 1 ||
    parsed.getUTCDate() !== day
  ) {
    return false;
  }

  const now = new Date();
  const todayUtc = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  return parsed.getTime() <= todayUtc;
}

function signAccessToken(dob) {
  const payload = Buffer.from(
    JSON.stringify({ dob, iat: Date.now(), exp: Date.now() + TOKEN_TTL_MS }),
    "utf8"
  ).toString("base64url");
  const sig = crypto.createHmac("sha256", SESSION_SECRET).update(payload).digest("base64url");
  return `${payload}.${sig}`;
}

function verifyAccessToken(token) {
  if (!token || typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  const expectedSig = crypto.createHmac("sha256", SESSION_SECRET).update(payload).digest("base64url");
  const sigBuf = Buffer.from(sig, "utf8");
  const expBuf = Buffer.from(expectedSig, "utf8");
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const decoded = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    if (!decoded || typeof decoded.exp !== "number" || Date.now() > decoded.exp) {
      return null;
    }
    return decoded;
  } catch (_) {
    return null;
  }
}

function requireAccessToken(req, res, next) {
  const auth = req.headers.authorization || "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7).trim() : "";
  const session = verifyAccessToken(token);
  if (!session) {
    return res.status(401).json({ error: "Access verification required." });
  }
  req.accessSession = session;
  return next();
}

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 30 * 1024 * 1024 }
});

const SUBJECT_META = {
  1: {
    code: "521",
    slug: "jigl",
    displayOrder: 4,
    name: "Jurisprudence, Interpretation & General Laws",
    shortName: "JIGL",
    description: "Paper 1 · Constitution, Administrative Law, Civil & Criminal Procedure"
  },
  2: {
    code: "522",
    slug: "company-law",
    displayOrder: 1,
    name: "Company Law & Practice",
    shortName: "Company Law",
    description: "Paper 2 · Companies Act 2013, Secretarial Practice & Governance"
  },
  3: {
    code: "523",
    slug: "setting-up-of-business",
    displayOrder: 2,
    name: "Setting Up of Business, Industrial & Labour Laws",
    shortName: "Setting Up of Business",
    description: "Paper 3 · Business Entities, Registrations, Labour & Industrial Compliance"
  },
  4: {
    code: "524",
    slug: "cafm",
    displayOrder: 3,
    name: "Corporate Accounting & Financial Management (CAFM / CIFM)",
    shortName: "CAFM (CIFM)",
    description: "Paper 4 · Corporate Accounting, Valuation & Financial Management"
  }
};

function parsePaperLines(lines) {
  const questions = [];
  let currentQ = null;
  let currentAns = null;
  let currentPart = "";

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();
    if (!trimmed) {
      if (currentAns) {
        currentAns.text += "\n";
      } else if (currentQ) {
        currentQ.questionText += "\n";
      }
      continue;
    }

    const partMatch = trimmed.match(/^PART\s+(I{1,3}|IV|V|[12])\b/i);
    if (partMatch) {
      const token = partMatch[1].toUpperCase();
      currentPart = token === "1" ? "Part I" : token === "2" ? "Part II" : `Part ${token}`;
      continue;
    }

    const qMatch = trimmed.match(/^(?:Question\s*(?:No\.?\s*)?(\d+\s*A?)|Q\.?\s*(\d+\s*A?))\s*[:.\-]?\s*(.*)$/i);
    const aMatch = trimmed.match(/^(Answer\s*(?:to\s*Question\s*No\.?\s*|No\.?\s*)?\d+\s*A?(?:\s*\([a-z0-9]+\))*)\s*[:.\-]?\s*(.*)$/i);

    if (qMatch && /^(?:Question|Q\.?\s*\d)/i.test(trimmed)) {
      const qNum = (qMatch[1] || qMatch[2]).replace(/\s+/g, "").toUpperCase();
      const isAlt = qNum.endsWith("A");
      currentQ = {
        id: `Q${qNum}`,
        number: qNum,
        title: `Question ${qNum}`,
        isAlternate: isAlt,
        alternateOf: isAlt ? `Q${qNum.slice(0, -1)}` : null,
        part: currentPart,
        questionText: (qMatch[3] || "").trim(),
        answers: []
      };
      questions.push(currentQ);
      currentAns = null;
    } else if (aMatch && currentQ) {
      currentAns = {
        label: aMatch[1].trim(),
        text: (aMatch[2] || "").trim()
      };
      currentQ.answers.push(currentAns);
    } else if (currentAns) {
      currentAns.text += (currentAns.text ? "\n" : "") + trimmed;
    } else if (currentQ) {
      currentQ.questionText += (currentQ.questionText ? "\n" : "") + trimmed;
    }
  }

  for (const q of questions) {
    q.questionText = q.questionText.trim();
    for (const a of q.answers) {
      a.text = a.text.trim();
    }
  }

  return questions;
}

function parseUploadedPdfText(text, attemptName, subjectCode) {
  const rawLines = text.split(/\r?\n/);
  const paperIndices = [];

  rawLines.forEach((line, idx) => {
    const m = line.trim().match(/^GROUP 1 PAPER ([1-4])$/i);
    if (m) {
      paperIndices.push({ paperNum: Number(m[1]), startLine: idx });
    }
  });

  const subjects = [];
  if (paperIndices.length > 0) {
    paperIndices.forEach((entry, pIdx) => {
      const endLine = pIdx + 1 < paperIndices.length ? paperIndices[pIdx + 1].startLine : rawLines.length;
      const meta = SUBJECT_META[entry.paperNum];
      const parsedQs = parsePaperLines(rawLines.slice(entry.startLine, endLine));
      subjects.push({
        code: meta.code,
        slug: meta.slug,
        paperNumber: entry.paperNum,
        displayOrder: meta.displayOrder,
        name: meta.name,
        shortName: meta.shortName,
        description: meta.description,
        questions: parsedQs
      });
    });
  } else {
    const codeToPaper = { "521": 1, "522": 2, "523": 3, "524": 4 };
    const paperNum = codeToPaper[subjectCode] || 2;
    const meta = SUBJECT_META[paperNum];
    let parsedQs = parsePaperLines(rawLines);

    if (!parsedQs.length) {
      parsedQs = [
        {
          id: "Q1",
          number: "1",
          title: `${attemptName} · ${meta.shortName}`,
          isAlternate: false,
          alternateOf: null,
          part: "",
          questionText: text.trim(),
          answers: [
            {
              label: "Reference Note",
              text: "Uploaded document text loaded. Add a Guideline Answer document to view official answers."
            }
          ]
        }
      ];
    }

    subjects.push({
      code: meta.code,
      slug: meta.slug,
      paperNumber: paperNum,
      displayOrder: meta.displayOrder,
      name: meta.name,
      shortName: meta.shortName,
      description: `Uploaded Attempt · ${attemptName}`,
      questions: parsedQs
    });
  }

  subjects.sort((a, b) => a.displayOrder - b.displayOrder);
  const slugId = attemptName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  return {
    id: `custom-${slugId || "attempt"}-${Date.now()}`,
    name: attemptName,
    shortName: attemptName,
    sessionOrder: 99,
    subjects
  };
}

app.use(express.json({ limit: "16kb" }));

// Map flattened /data and /pdfs paths to root files so existing frontend references work seamlessly
app.use("/data", express.static(__dirname));
app.use("/pdfs", express.static(__dirname));
app.use(express.static(__dirname));

app.post("/api/verify-access", (req, res) => {
  const clientIp = req.ip || req.socket.remoteAddress || "unknown";
  if (isRateLimited(clientIp)) {
    return res.status(429).json({ error: "Too many attempts. Please wait a few minutes and try again." });
  }

  const promoCode = req.body && typeof req.body.promoCode === "string" ? req.body.promoCode : "";
  const dateOfBirth = req.body && typeof req.body.dateOfBirth === "string" ? req.body.dateOfBirth.trim() : "";

  if (!isValidDateOfBirth(dateOfBirth)) {
    return res.status(400).json({ error: "Please enter a valid Date of Birth." });
  }

  if (!verifyPromoCode(promoCode)) {
    return res.status(401).json({ error: "Invalid promo code. Please check your code and try again." });
  }

  const token = signAccessToken(dateOfBirth);
  return res.json({ ok: true, token, dob: dateOfBirth });
});

app.post("/api/upload-pdf", requireAccessToken, upload.single("file"), async (req, res) => {
  const attemptName = (req.body && req.body.attemptName ? String(req.body.attemptName).trim() : "") || "Custom Attempt";
  const subjectCode = (req.body && req.body.subjectCode ? String(req.body.subjectCode).trim() : "") || "auto";

  if (!req.file || !req.file.buffer) {
    return res.status(400).send("Missing PDF file");
  }

  let parser;
  try {
    parser = new PDFParse({ data: req.file.buffer });
    const result = await parser.getText();
    const extractedText = result && result.text ? result.text : "";
    if (!extractedText.trim()) {
      return res.status(422).send("No selectable text found in PDF");
    }
    const attemptObj = parseUploadedPdfText(extractedText, attemptName, subjectCode);
    return res.json(attemptObj);
  } catch (err) {
    console.error("PDF parse error:", err);
    return res.status(500).send(err && err.message ? err.message : "Failed to parse PDF");
  } finally {
    if (parser && typeof parser.destroy === "function") {
      try {
        await parser.destroy();
      } catch (_) {
        // Ignore cleanup errors
      }
    }
  }
});

app.get("/", (_req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

app.listen(PORT, HOST, () => {
  console.log(`NASH CS Executive server running at http://${HOST}:${PORT}`);
});
