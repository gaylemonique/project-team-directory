import { createClient } from "@supabase/supabase-js";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

function loadEnvLocal() {
  const envPath = resolve(process.cwd(), ".env.local");
  const contents = readFileSync(envPath, "utf8");

  for (const line of contents.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const separator = trimmed.indexOf("=");
    if (separator === -1) continue;
    const key = trimmed.slice(0, separator);
    const value = trimmed.slice(separator + 1);
    process.env[key] = value;
  }
}

async function main() {
  loadEnvLocal();

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    console.error("FAIL: Missing Supabase env vars in .env.local");
    process.exit(1);
  }

  const supabase = createClient(url, anonKey);

  const categories = await supabase
    .from("project_categories")
    .select("id, name")
    .order("name");

  if (categories.error) {
    console.error(`FAIL: Categories query — ${categories.error.message}`);
    process.exit(1);
  }

  console.log(`OK: Loaded ${categories.data?.length ?? 0} categories`);

  const members = await supabase.from("team_members").select("id").limit(1);

  if (members.error) {
    console.error(`FAIL: Members query — ${members.error.message}`);
    process.exit(1);
  }

  console.log(`OK: team_members table accessible (${members.data?.length ?? 0} sample rows)`);

  const settings = await fetch(`${url}/auth/v1/settings`, {
    headers: { apikey: anonKey },
  }).then((response) => response.json());

  if (settings.disable_signup !== true) {
    console.error(
      "FAIL: Public sign-ups are enabled, so anyone could create an account and edit. Turn off new user sign-ups in the Supabase Auth settings.",
    );
    process.exit(1);
  }

  console.log("OK: Public sign-ups are disabled");

  const anonymous = await supabase
    .from("team_members")
    .insert({ name: "Verify anonymous write", role: "Verification" })
    .select("id")
    .maybeSingle();

  if (!anonymous.error) {
    if (anonymous.data) {
      await supabase.from("team_members").delete().eq("id", anonymous.data.id);
    }
    console.error(
      "FAIL: A signed-out visitor can add members. Apply every file in supabase/migrations/.",
    );
    process.exit(1);
  }

  if (anonymous.error.code !== "42501") {
    console.error(`FAIL: Signed-out write check — ${anonymous.error.message}`);
    process.exit(1);
  }

  console.log("OK: Signed-out visitors cannot add members");

  const email = process.env.VERIFY_EMAIL;
  const password = process.env.VERIFY_PASSWORD;

  if (!email || !password) {
    console.log(
      "SKIPPED: Editing and photo checks. Set VERIFY_EMAIL and VERIFY_PASSWORD in .env.local to run them.",
    );
    return;
  }

  const signedIn = await supabase.auth.signInWithPassword({ email, password });

  if (signedIn.error) {
    console.error(`FAIL: Sign in — ${signedIn.error.message}`);
    process.exit(1);
  }

  console.log("OK: Signed in");

  const testName = `Verify User ${Date.now()}`;
  const categoryId = categories.data?.[0]?.id;

  if (!categoryId) {
    console.error("FAIL: No categories available for create test");
    process.exit(1);
  }

  const created = await supabase
    .from("team_members")
    .insert({
      name: testName,
      role: "Verification Engineer",
      project_category_id: categoryId,
      updated_at: new Date().toISOString(),
    })
    .select("id")
    .single();

  if (created.error || !created.data) {
    console.error(`FAIL: Create — ${created.error?.message ?? "No data returned"}`);
    process.exit(1);
  }

  console.log("OK: Created test member");

  const updated = await supabase
    .from("team_members")
    .update({
      role: "Senior Verification Engineer",
      updated_at: new Date().toISOString(),
    })
    .eq("id", created.data.id);

  if (updated.error) {
    console.error(`FAIL: Update — ${updated.error.message}`);
    process.exit(1);
  }

  console.log("OK: Updated test member");

  const deleted = await supabase
    .from("team_members")
    .delete()
    .eq("id", created.data.id);

  if (deleted.error) {
    console.error(`FAIL: Delete — ${deleted.error.message}`);
    process.exit(1);
  }

  console.log("OK: Deleted test member");

  const testPhotoPath = `verify/${Date.now()}.png`;
  const testPhoto = Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
    "base64",
  );

  const uploaded = await supabase.storage
    .from("team-member-photos")
    .upload(testPhotoPath, testPhoto, {
      contentType: "image/png",
      upsert: false,
    });

  if (uploaded.error) {
    console.error(
      `FAIL: Storage upload — ${uploaded.error.message}. Run supabase/migrations/20260629100000_team_member_photos_storage.sql and later migrations in your project.`,
    );
    process.exit(1);
  }

  const { data: publicUrlData } = supabase.storage
    .from("team-member-photos")
    .getPublicUrl(testPhotoPath);

  if (!publicUrlData.publicUrl) {
    console.error("FAIL: Storage public URL — no URL returned");
    process.exit(1);
  }

  console.log("OK: Uploaded test photo to team-member-photos bucket");

  const removed = await supabase.storage
    .from("team-member-photos")
    .remove([testPhotoPath]);

  if (removed.error) {
    console.error(`FAIL: Storage delete — ${removed.error.message}`);
    process.exit(1);
  }

  console.log("OK: Deleted test photo from team-member-photos bucket");
  console.log("ALL CHECKS PASSED");
}

void main();
