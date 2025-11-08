const personaData = {
  spaza: {
    title: "Spaza & Side Hustle Owners",
    copy:
      "Sipho runs a tuckshop in Alexandra. By snapping weekly cashbook pages and SMS airtime receipts, SteadyScore proves his income diversity, simulates a rainy-day fund, and gives lenders a verified profile—without a single payslip.",
    insights: [
      "Invisible Income Mapper auto-tags cash entries, airtime swaps, and stokvel payouts.",
      "Resilience Alerts nudge when income dips or stock purchases spike.",
      "Digital Safety Shield keeps fake supplier invoices out of the till."
    ]
  },
  grants: {
    title: "SASSA Grant Managers",
    copy:
      "Busi manages SRD and Child Support grants for a household of five. SteadyScore tracks every SMS deposit, highlights school essentials, and protects her against phishing texts targeting grant recipients.",
    insights: [
      "Auto-import grant SMS screenshots with one tap.",
      "Budget guardrails show essentials vs. extras in simple categories.",
      "Scam Shield translates warning messages into isiZulu and isiXhosa."
    ]
  },
  gig: {
    title: "Gig & Ride-Share Drivers",
    copy:
      "Kgosi drives weekends for a ride-hailing app while working part-time at a warehouse. SteadyScore blends payouts, tips, and eWallet transfers to prove steady cashflow and recommend fuel-saving tactics.",
    insights: [
      "Connect weekly CSV payouts or forward earnings emails.",
      "Mileage tracker estimates fuel spend and highlights peak earning slots.",
      "Debt tracker keeps balloon payments under 30% of monthly income."
    ]
  },
  overdebt: {
    title: "Over-Indebted Recoverers",
    copy:
      "Zanele is restructuring debt after a tough year. SteadyScore flags risky repayment ratios, builds a manageable payback plan, and celebrates progress with achievable milestones.",
    insights: [
      "Debt Exposure dial shows repayments vs. household income at a glance.",
      "AI coach sends weekly nudges and mini-celebrations when targets are hit.",
      "Lender partners see verified progress without intrusive paperwork."
    ]
  }
};

const scoreTips = {
  income: {
    low: "Add a second income stream worth R400/month to push stability above 70.",
    mid: "Consistency is growing. Scheduling stokvel deposits can add 6 points.",
    high: "Income mix is strong. Consider forwarding SMS receipts for auto-verification."
  },
  debt: {
    high: "Bring debt exposure under 35% to unlock better loan offers.",
    mid: "Debt exposure is manageable. Keep repayments automated to avoid late fees.",
    low: "Healthy debt levels. You can safely explore asset-building credit."
  },
  buffer: {
    low: "Saving R10/day for 60 days creates a two-week emergency cushion.",
    mid: "Buffer improving. Lock savings into a stokvel or digital vault to avoid spending.",
    high: "Emergency days covered. Extend cover by insuring critical assets."
  },
  spend: {
    low: "Track essentials vs. extras with photo receipts to spot leaks quickly.",
    mid: "Smart spending habits forming. Share dashboards with your support network.",
    high: "Excellent balance between essentials and growth spend. Time to set stretch goals."
  }
};

const scamPatterns = [
  {
    pattern: /(admin fee|upfront fee|processing fee|clearance fee)/i,
    weight: 3,
    tip: "Legitimate lenders never charge an upfront fee. Walk away immediately."
  },
  {
    pattern: /(e[-\s]?wallet|cash send|airtime|voucher)/i,
    weight: 2,
    tip: "Scammers love instant transfers like eWallet or airtime. Only pay inside official apps."
  },
  {
    pattern: /(urgent|right now|minutes left|act now)/i,
    weight: 1,
    tip: "High-pressure wording is a red flag. Real providers give you time to decide."
  },
  {
    pattern: /(loan approved|congratulations|winner)/i,
    weight: 2,
    tip: "Approval before submitting an application is a strong scam signal."
  },
  {
    pattern: /(id number|PIN|OTP|password)/i,
    weight: 3,
    tip: "Never share personal codes. Banks and SASSA will never ask over SMS or WhatsApp."
  },
  {
    pattern: /\b(071|072|061|060)\d{6}\b/i,
    weight: 1,
    tip: "Mobile numbers change often in scams. Verify through official call centres first."
  }
];

document.addEventListener("DOMContentLoaded", () => {
  setupNavigation();
  setupPersonaSwitcher();
  setupScoreLab();
  setupScamScanner();
});

function setupNavigation() {
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.querySelector(".site-nav");
  if (!toggle || !nav) return;

  toggle.addEventListener("click", () => {
    nav.classList.toggle("open");
    toggle.classList.toggle("active");
  });

  nav.querySelectorAll("a").forEach((link) =>
    link.addEventListener("click", () => {
      nav.classList.remove("open");
      toggle.classList.remove("active");
    })
  );
}

function setupPersonaSwitcher() {
  const cards = document.querySelectorAll(".persona-card");
  const title = document.querySelector(".persona-title");
  const copy = document.querySelector(".persona-copy");
  const insightsList = document.querySelector(".persona-insights");

  if (!cards.length || !title || !copy || !insightsList) return;

  cards.forEach((card) => {
    card.addEventListener("click", () => {
      cards.forEach((btn) => btn.classList.remove("active"));
      card.classList.add("active");
      const persona = card.dataset.persona;
      const data = personaData[persona];
      if (!data) return;

      title.textContent = data.title;
      copy.textContent = data.copy;

      insightsList.innerHTML = "";
      data.insights.forEach((tip) => {
        const li = document.createElement("li");
        li.innerHTML = `<strong>${tip.split(" ")[0]} ${tip.split(" ")[1] ?? ""}</strong> ${tip
          .split(" ")
          .slice(2)
          .join(" ")}`.trim();
        insightsList.appendChild(li);
      });
    });
  });
}

function setupScoreLab() {
  const controls = document.querySelectorAll(".score-controls input[type='range']");
  const scoreValueEl = document.querySelector(".score-meter-value .score-value");
  const circle = document.querySelector(".circle");
  const primaryTip = document.querySelector(".primary-tip");
  const secondaryTip = document.querySelector(".secondary-tip");

  if (!controls.length || !scoreValueEl || !circle || !primaryTip || !secondaryTip) return;

  const updateScore = () => {
    let weightedSum = 0;
    let weightTotal = 0;
    let status = {};

    controls.forEach((input) => {
      const value = Number(input.value);
      const weight = Number(input.dataset.weight || 1);
      const label = input.name;

      input.nextElementSibling.textContent = value;
      weightedSum += value * weight;
      weightTotal += weight;

      status[label] = value;
    });

    const score = Math.round(weightedSum / (weightTotal || 1));
    scoreValueEl.textContent = score;

    const dash = Math.max(5, Math.min(100, (score / 100) * 100));
    circle.style.strokeDasharray = `${dash} 100`;
    circle.style.stroke =
      score >= 75 ? "#25c2a0" : score >= 55 ? "#f7b733" : "#ff6384";

    primaryTip.textContent = derivePrimaryTip(status);
    secondaryTip.textContent = deriveSecondaryTip(status);
  };

  controls.forEach((input) => input.addEventListener("input", updateScore));
  updateScore();
}

function derivePrimaryTip(status) {
  if (!status) return scoreTips.income.mid;

  if (status.income < 50) return scoreTips.income.low;
  if (status.income < 75) return scoreTips.income.mid;
  return scoreTips.income.high;
}

function deriveSecondaryTip(status) {
  if (!status) return scoreTips.debt.mid;

  if (status.debt > 60) return scoreTips.debt.high;
  if (status.buffer < 40) return scoreTips.buffer.low;
  if (status.debt > 35) return scoreTips.debt.mid;
  if (status.buffer > 70) return scoreTips.buffer.high;
  if (status.spend > 70) return scoreTips.spend.high;
  return scoreTips.spend.mid;
}

function setupScamScanner() {
  const button = document.getElementById("scan-btn");
  const input = document.getElementById("scam-input");
  const resultBox = document.querySelector(".scan-result");
  const riskLevelEl = resultBox?.querySelector(".risk-level");
  const confidenceEl = resultBox?.querySelector(".confidence");
  const bodyEl = resultBox?.querySelector(".result-body");
  const tipsList = resultBox?.querySelector(".result-tips");

  if (!button || !input || !resultBox || !riskLevelEl || !confidenceEl || !bodyEl || !tipsList) {
    return;
  }

  button.addEventListener("click", () => {
    const message = input.value.trim();
    if (!message) {
      updateScanResult(resultBox, {
        level: "neutral",
        label: "Awaiting scan…",
        confidence: "Confidence —",
        body: "Paste a message above to check if it’s safe.",
        tips: []
      });
      return;
    }

    let riskScore = 0;
    const triggeredTips = [];

    scamPatterns.forEach(({ pattern, weight, tip }) => {
      if (pattern.test(message)) {
        riskScore += weight;
        triggeredTips.push(tip);
      }
    });

    let level = "safe";
    let label = "Looks Safe";
    let confidence = "Confidence 45%";
    let body = "Nothing alarming spotted. Always double-check sender IDs.";

    if (riskScore >= 6) {
      level = "danger";
      label = "High Scam Risk";
      confidence = "Confidence 92%";
      body = "Multiple scam signals detected. Do not send money or share personal information.";
    } else if (riskScore >= 3) {
      level = "warning";
      label = "Suspicious Message";
      confidence = "Confidence 68%";
      body = "Some red flags picked up. Verify through official bank or SASSA channels first.";
    }

    if (!triggeredTips.length && level === "safe") {
      triggeredTips.push("Report suspicious numbers to your network to keep everyone safe.");
    }

    updateScanResult(resultBox, {
      level,
      label,
      confidence,
      body,
      tips: triggeredTips
    });
  });
}

function updateScanResult(container, { level, label, confidence, body, tips }) {
  container.classList.remove("neutral", "safe", "warning", "danger");
  container.classList.add(level);

  container.querySelector(".risk-level").textContent = label;
  container.querySelector(".confidence").textContent = confidence;
  container.querySelector(".result-body").textContent = body;

  const list = container.querySelector(".result-tips");
  list.innerHTML = "";
  tips.forEach((tip) => {
    const li = document.createElement("li");
    li.textContent = tip;
    list.appendChild(li);
  });
}
