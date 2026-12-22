import { NextResponse } from "next/server";
import { getSupabaseClient } from "@/lib/supabase";
import { WHATSAPP_NUMBER, formatKsh } from "@/lib/properties";

export const dynamic = "force-dynamic";

function generateRefCode(): string {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `KBO-${num}`;
}

export async function GET(request: Request) {
  const supabase = getSupabaseClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Database configuration missing" },
      { status: 500 }
    );
  }

  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status");

  let query = supabase
    .from("realestate_viewings")
    .select("*")
    .order("created_at", { ascending: false });

  if (status && status !== "All") {
    query = query.eq("status", status);
  }

  const { data, error } = await query;
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ viewings: data ?? [] });
}

export async function POST(request: Request) {
  const supabase = getSupabaseClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Database configuration missing" },
      { status: 500 }
    );
  }

  try {
    const body = await request.json();
    const client_name = String(body.client_name || "").trim();
    const email = String(body.email || "").trim();
    const phone = String(body.phone || "").trim();
    const residence_tier = String(body.residence_tier || "Sky 3BR Residences").trim();
    const listing_name = String(body.listing_name || "Riverside Canopy 3BR Sky Suite").trim();
    const preferred_date = String(body.preferred_date || "").trim();
    const preferred_slot = String(body.preferred_slot || "11:00 AM EAT").trim();
    const budget_ksh = Number(body.budget_ksh || 42000000);
    const financing_type = String(body.financing_type || "Developer Off-Plan (0%)").trim();
    const notes = String(body.notes || "").trim();

    if (!client_name || !email || !phone || !preferred_date) {
      return NextResponse.json(
        { error: "Please complete your name, email, phone, and preferred viewing date." },
        { status: 400 }
      );
    }

    const ref_code = generateRefCode();

    const { data, error } = await supabase
      .from("realestate_viewings")
      .insert({
        ref_code,
        client_name,
        email,
        phone,
        residence_tier,
        listing_name,
        preferred_date,
        preferred_slot,
        budget_ksh: Number.isFinite(budget_ksh) ? Math.round(budget_ksh) : 42000000,
        financing_type,
        notes,
        status: "Pending",
      })
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const webhookUrl = process.env.N8N_REALESTATE_WEBHOOK_URL;
    if (webhookUrl) {
      fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      }).catch(() => {});
    }

    const waText = encodeURIComponent(
      `Hello Kibo Residences, I just booked Private Viewing ${ref_code} for ${listing_name} (${residence_tier}) on ${preferred_date} at ${preferred_slot}. Budget: ${formatKsh(budget_ksh)} (${financing_type}). Name: ${client_name}.`
    );

    return NextResponse.json(
      {
        viewing: data,
        ref_code,
        whatsappUrl: `https://wa.me/${WHATSAPP_NUMBER}?text=${waText}`,
      },
      { status: 201 }
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : "Invalid request payload";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function PATCH(request: Request) {
  const supabase = getSupabaseClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Database configuration missing" },
      { status: 500 }
    );
  }

  try {
    const body = await request.json();
    const id = String(body.id || "").trim();
    const status = String(body.status || "").trim();
    const allowed = ["Pending", "Confirmed", "Toured", "Offer Made", "Closed"];

    if (!id || !allowed.includes(status)) {
      return NextResponse.json(
        { error: "Valid viewing id and status are required." },
        { status: 400 }
      );
    }

    const { data, error } = await supabase
      .from("realestate_viewings")
      .update({ status })
      .eq("id", id)
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ viewing: data });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Invalid request payload";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function DELETE(request: Request) {
  const supabase = getSupabaseClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Database configuration missing" },
      { status: 500 }
    );
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  const ref = searchParams.get("ref_code");

  if (!id && !ref) {
    return NextResponse.json(
      { error: "Provide id or ref_code to delete." },
      { status: 400 }
    );
  }

  const query = supabase.from("realestate_viewings").delete();
  const { error } = id ? await query.eq("id", id) : await query.eq("ref_code", ref!);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ deleted: true });
}
