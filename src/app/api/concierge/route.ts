import { NextResponse } from "next/server";
import {
  PROPERTY_LISTINGS,
  RESIDENCE_TIERS,
  formatKsh,
  formatUsd,
  type ResidenceTierId,
} from "@/lib/properties";

export const dynamic = "force-dynamic";

interface ConciergeReply {
  reply: string;
  suggestedTier?: ResidenceTierId;
  suggestedListing?: string;
  suggestedBudgetKsh?: number;
  suggestedFinancing?: string;
}

function buildFallbackResponse(prompt: string): ConciergeReply {
  const q = prompt.toLowerCase();

  if (q.includes("penthouse") || q.includes("duplex") || q.includes("crown") || q.includes("88")) {
    return {
      reply:
        "The Kibo Crown Duplex (Levels 15–16, Riverside Drive, Westlands) spans 540 sq m with a 6.4m double-volume travertine gallery, biometric direct-to-foyer elevator, and a private heated rooftop plunge pool. Priced at KSh 88,500,000 ($682,000), only 2 crown residences remain, eligible for a 20% deposit and 0% 24-month developer milestone schedule.",
      suggestedTier: "Duplex Penthouse",
      suggestedListing: "The Kibo Crown Duplex",
      suggestedBudgetKsh: 88500000,
      suggestedFinancing: "Cash / Milestone Split",
    };
  }

  if (q.includes("karen") || q.includes("villa") || q.includes("townhouse") || q.includes("garden")) {
    return {
      reply:
        "Our Mbagathi Ridge 4BR Villa in Karen sits on a private 0.5-acre acacia-canopied title compound (445 sq m built-up) with a 12m dark-stone lap pool, cantilevered limestone terrace, full solar hybrid + borehole filtration, and 2-room DSQ. Priced at KSh 68,000,000 ($525,000), it is ready for occupation and achieves ~6.8% net annual rental yield.",
      suggestedTier: "Garden Townhouses",
      suggestedListing: "Mbagathi Ridge 4BR Villa",
      suggestedBudgetKsh: 68000000,
      suggestedFinancing: "Kenyan Mortgage (13.8%)",
    };
  }

  if (q.includes("yield") || q.includes("invest") || q.includes("westlands") || q.includes("kilimani") || q.includes("rent")) {
    return {
      reply:
        "Across our Nairobi portfolio, executive 2BR suites deliver the highest net yields: Kilimani Atelier 2BR Loft (KSh 18.5M / $143K) averages 9.4% net p.a. with optional serviced-apartment management, while Westlands Limestone 2BR Suite (KSh 24.5M / $189K) yields 9.1% net p.a. (KSh 210K–245K/mo furnished diplomatic demand). Karen 4BR villas focus on long-term capital appreciation alongside ~6.8% net yield.",
      suggestedTier: "Mid-Rise 2BR Suites",
      suggestedListing: "Westlands Limestone 2BR Suite",
      suggestedBudgetKsh: 24500000,
      suggestedFinancing: "Developer Off-Plan (0%)",
    };
  }

  if (q.includes("stamp") || q.includes("legal") || q.includes("tax") || q.includes("title") || q.includes("convey")) {
    return {
      reply:
        "In Nairobi (urban municipality), Kenyan Stamp Duty is 4% of the government valuation (2% for rural/agricultural parcels outside municipal boundaries). Plan an additional ~1.5%–2% for advocate conveyancing fees, Land Registry search, and sectional title registration. For example, on our KSh 42M Riverside Canopy 3BR Sky Suite, estimated stamp duty is KSh 1,680,000. All Kibo Residences carry clean individual sectional titles or freehold Karen titles.",
      suggestedTier: "Sky 3BR Residences",
      suggestedListing: "Riverside Canopy 3BR Sky Suite",
      suggestedBudgetKsh: 42000000,
      suggestedFinancing: "Developer Off-Plan (0%)",
    };
  }

  if (q.includes("off-plan") || q.includes("payment") || q.includes("mortgage") || q.includes("deposit") || q.includes("plan")) {
    return {
      reply:
        "Kibo Residences offers two primary acquisition tracks: (1) 0% Interest Developer Off-Plan — 20% deposit upon letter of offer, with the remaining 80% spread in equal monthly or quarterly installments over 24 months until handover; or (2) Kenyan Bank Mortgage (Stanbic, NCBA, Absa, I&M) at 13.5%–15.5% p.a. over 10–20 years with 20%–30% deposit. You can model exact KSh installments in our Payment Calculator below.",
      suggestedTier: "Sky 3BR Residences",
      suggestedListing: "Riverside Canopy 3BR Sky Suite",
      suggestedBudgetKsh: 42000000,
      suggestedFinancing: "Developer Off-Plan (0%)",
    };
  }

  if (q.includes("3br") || q.includes("three") || q.includes("lavington") || q.includes("sky") || q.includes("family")) {
    return {
      reply:
        "For 3-bedroom living, we have two standout residences: Riverside Canopy 3BR Sky Suite in Westlands (268 sq m, KSh 42M / $324K, Q2 2027, 0% 24-month off-plan) and Lavington Cedar 3BR Residence (252 sq m, KSh 36.5M / $281K, ready for occupation, only 2 units per floor). Would you like me to pre-fill a private viewing for Riverside Canopy?",
      suggestedTier: "Sky 3BR Residences",
      suggestedListing: "Riverside Canopy 3BR Sky Suite",
      suggestedBudgetKsh: 42000000,
      suggestedFinancing: "Developer Off-Plan (0%)",
    };
  }

  return {
    reply:
      "Welcome to Kibo Residences Nairobi. Our architectural collection spans from Kilimani Atelier 2BR Lofts (KSh 18.5M) and Westlands Limestone 2BR Suites (KSh 24.5M) to Riverside Canopy 3BR Sky Suites (KSh 42M), Karen Mbagathi Ridge 4BR Villas (KSh 68M), and The Kibo Crown Duplex Penthouse (KSh 88.5M). Ask me about rental yields, 0% 24-month off-plan plans, Kenyan stamp duty, or private viewings.",
    suggestedTier: "Sky 3BR Residences",
    suggestedListing: "Riverside Canopy 3BR Sky Suite",
    suggestedBudgetKsh: 42000000,
    suggestedFinancing: "Developer Off-Plan (0%)",
  };
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const message = String(body.message || "").trim();
    if (!message) {
      return NextResponse.json({ error: "Message is required" }, { status: 400 });
    }

    const fallback = buildFallbackResponse(message);
    const geminiKey = process.env.GEMINI_API_KEY;

    if (!geminiKey) {
      return NextResponse.json(fallback);
    }

    const catalogSummary = PROPERTY_LISTINGS.map(
      (p) =>
        `- ${p.name} (${p.location}, ${p.tier}): ${p.bedrooms}BR, ${p.areaSqm} sqm, ${formatKsh(p.priceKsh)} / ${formatUsd(p.priceUsd)}, ${p.status}, ${p.paymentBadge}, Net Yield ${p.yieldPct}`
    ).join("\n");

    const tierSummary = RESIDENCE_TIERS.map(
      (t) => `- ${t.id} (${t.floors}): ${t.areaSqm}, from ${formatKsh(t.priceKsh)}, ${t.availableUnits} available`
    ).join("\n");

    const systemPrompt = `You are the Senior Private Client Property Concierge for Kibo Residences Nairobi (Riverside Drive, Westlands). Speak with understated architectural luxury, concise clarity, and accurate Kenyan real-estate expertise (KSh & USD pricing, 4% urban stamp duty, 0% 24-month off-plan schedules, Kenyan mortgage rates 13.5%-15.5%). Keep replies under 95 words.\n\nTiers:\n${tierSummary}\n\nListings:\n${catalogSummary}`;

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${geminiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [
            { role: "user", parts: [{ text: `${systemPrompt}\n\nClient question: ${message}` }] },
          ],
        }),
      }
    );

    if (!res.ok) {
      return NextResponse.json(fallback);
    }

    const json = await res.json();
    const aiText =
      json?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || fallback.reply;

    return NextResponse.json({
      ...fallback,
      reply: aiText,
    });
  } catch {
    return NextResponse.json(buildFallbackResponse("overview"));
  }
}
