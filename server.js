const path = require("path");
const express = require("express");
const multer = require("multer");
const { GoogleGenAI } = require("@google/genai");

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = "0.0.0.0";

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

app.use(express.json({ limit: "256kb" }));

// Map flattened /data and /pdfs paths to root files so existing frontend references work seamlessly
app.use("/data", express.static(__dirname));
app.use("/pdfs", express.static(__dirname));
app.use(express.static(__dirname));

const CS_TUTOR_SYSTEM_INSTRUCTION = `You are the NASH CS Executive AI Study Assistant for ICSI CS Executive Programme (Group 1) students preparing for:
- Paper 521: Jurisprudence, Interpretation & General Laws (JIGL)
- Paper 522: Company Law & Practice (Companies Act, 2013, Secretarial Standards SS-1 & SS-2, SEBI LODR Regulations)
- Paper 523: Setting Up of Business, Industrial & Labour Laws (SBILL)
- Paper 524: Corporate Accounting & Financial Management (CAFM)

Guidelines:
1. Give accurate, structured, exam-oriented answers tailored to ICSI CS Executive standards.
2. When explaining legal or case-study questions, follow the ICSI structure: Applicable Statutory Provision / Section / Rule -> Analysis / Case Law -> Conclusion.
3. For CAFM questions, clearly show formulas, journal entries, or step-by-step calculations.
4. Keep responses concise, scannable with bullet points, and directly focused on the student's question. If a user asks about a non-academic or general question, still answer helpfully and politely.`;

function getGeminiClient() {
  const apiKey = (process.env.GEMINI_API_KEY || process.env.API_KEY || "").trim();
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { "User-Agent": "aistudio-build" } }
  });
}

function formatGeminiError(err) {
  const rawMsg = (err && err.message ? String(err.message) : "Unable to reach Gemini API").trim();
  const status = (err && (err.status || err.code)) || 500;
  if (/API_KEY_INVALID|PERMISSION_DENIED|403|401/i.test(rawMsg) || status === 403 || status === 401) {
    return {
      status: 403,
      message: "Gemini API key was rejected or lacks permission. Please verify GEMINI_API_KEY in Settings > Secrets (use a Gemini API key starting with AIza from Google AI Studio)."
    };
  }
  if (/RESOURCE_EXHAUSTED|429/i.test(rawMsg) || status === 429) {
    return {
      status: 429,
      message: "Gemini rate limit or quota reached. Please wait a moment or check your key quota in Settings > Secrets."
    };
  }
  return {
    status: typeof status === "number" && status >= 400 && status < 600 ? status : 500,
    message: rawMsg
  };
}

app.post("/api/chat", async (req, res) => {
  const ai = getGeminiClient();
  if (!ai) {
    return res.status(500).json({
      error: "GEMINI_API_KEY is not configured. Open Settings > Secrets in AI Studio and add GEMINI_API_KEY with your Gemini API key."
    });
  }

  const body = req.body || {};
  const message = typeof body.message === "string" ? body.message.trim() : "";
  if (!message) {
    return res.status(400).json({ error: "Please enter a message." });
  }
  if (message.length > 8000) {
    return res.status(400).json({ error: "Message is too long (max 8,000 characters)." });
  }

  const rawHistory = Array.isArray(body.history) ? body.history.slice(-12) : [];
  const cleanHistory = rawHistory
    .filter((item) => item && (item.role === "user" || item.role === "assistant") && typeof item.text === "string" && item.text.trim())
    .map((item) => ({
      role: item.role,
      text: item.text.trim().slice(0, 4000)
    }));

  const contextStr = typeof body.context === "string" && body.context.trim()
    ? body.context.trim().slice(0, 2000)
    : "";

  const parts = [];
  if (contextStr) {
    parts.push(`Current Study Context on Screen:\n${contextStr}`);
  }
  if (cleanHistory.length > 0) {
    const transcript = cleanHistory
      .map((turn) => `${turn.role === "user" ? "Student" : "Assistant"}: ${turn.text}`)
      .join("\n\n");
    parts.push(`Previous Conversation:\n${transcript}`);
  }
  parts.push(`Student's Current Question:\n${message}`);
  const promptInput = parts.join("\n\n---\n\n");

  let headersSent = false;
  try {
    const stream = await ai.interactions.create({
      model: "gemini-4-hydrogen",
      input: promptInput,
      system_instruction: CS_TUTOR_SYSTEM_INSTRUCTION,
      stream: true,
      store: false
    });

    res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
    res.setHeader("Cache-Control", "no-cache, no-transform");
    res.setHeader("Connection", "keep-alive");
    if (typeof res.flushHeaders === "function") res.flushHeaders();
    headersSent = true;

    let emittedAnyDelta = false;
    for await (const event of stream) {
      if (event && event.event_type === "step.delta" && event.delta && event.delta.type === "text" && event.delta.text) {
        emittedAnyDelta = true;
        res.write(`data: ${JSON.stringify({ type: "delta", text: event.delta.text })}\n\n`);
      } else if (!emittedAnyDelta && event && event.event_type === "interaction.completed" && event.interaction && event.interaction.output_text) {
        emittedAnyDelta = true;
        res.write(`data: ${JSON.stringify({ type: "delta", text: event.interaction.output_text })}\n\n`);
      } else if (event && event.event_type === "error") {
        const streamErrMsg = (event.error && event.error.message) || "Gemini stream returned an error.";
        throw new Error(streamErrMsg);
      }
    }

    res.write(`data: ${JSON.stringify({ type: "done" })}\n\n`);
    return res.end();
  } catch (err) {
    console.error("Gemini chat error:", err);
    const formatted = formatGeminiError(err);
    if (!headersSent) {
      return res.status(formatted.status).json({ error: formatted.message });
    }
    res.write(`data: ${JSON.stringify({ type: "error", error: formatted.message })}\n\n`);
    return res.end();
  }
});

app.post("/api/upload-pdf", upload.single("file"), async (req, res) => {
  const attemptName = (req.body && req.body.attemptName ? String(req.body.attemptName).trim() : "") || "Custom Attempt";
  const subjectCode = (req.body && req.body.subjectCode ? String(req.body.subjectCode).trim() : "") || "auto";

  if (!req.file || !req.file.buffer) {
    return res.status(400).send("Missing PDF file");
  }

  let pdfDoc;
  try {
    const { extractText, getDocumentProxy } = await import("unpdf");
    pdfDoc = await getDocumentProxy(new Uint8Array(req.file.buffer));
    const result = await extractText(pdfDoc, { mergePages: true });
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
    if (pdfDoc && typeof pdfDoc.destroy === "function") {
      try {
        await pdfDoc.destroy();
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
