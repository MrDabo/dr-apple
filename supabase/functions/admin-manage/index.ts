import { createClient } from 'npm:@supabase/supabase-js@2';

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

const adminClient = createClient(supabaseUrl, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

function emailFromUsername(username: string): string {
  const clean = username.trim().toLowerCase().replace(/[^a-z0-9._-]/g, "");
  return `${clean}@drapple.internal`;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return jsonResponse(401, { error: "Unauthorized" });
    }

    const token = authHeader.replace("Bearer ", "");
    const { data: userData, error: authError } = await adminClient.auth.getUser(token);
    if (authError || !userData.user) {
      return jsonResponse(401, { error: "Unauthorized" });
    }

    const callerId = userData.user.id;

    // Check caller's role
    const { data: callerProfile, error: profileError } = await adminClient
      .from("profiles")
      .select("role")
      .eq("id", callerId)
      .maybeSingle();

    if (profileError || !callerProfile) {
      return jsonResponse(403, { error: "Forbidden" });
    }

    const url = new URL(req.url);
    const action = url.searchParams.get("action");

    // POST /admin-manage?action=create — owner only
    if (req.method === "POST" && action === "create") {
      if (callerProfile.role !== "owner") {
        return jsonResponse(403, { error: "Only the owner can create admin accounts" });
      }

      const body = await req.json();
      const username: string = (body.username || "").trim();
      const password: string = body.password || "";
      const role: string = body.role || "admin";

      if (!username || !password) {
        return jsonResponse(400, { error: "Username and password are required" });
      }
      if (password.length < 6) {
        return jsonResponse(400, { error: "Password must be at least 6 characters" });
      }
      if (role !== "admin" && role !== "owner") {
        return jsonResponse(400, { error: "Invalid role" });
      }
      if (username.toLowerCase() === "owner") {
        return jsonResponse(400, { error: "Cannot create an account named 'owner'" });
      }

      const email = emailFromUsername(username);

      // Check if user already exists
      const { data: existing } = await adminClient
        .from("profiles")
        .select("id")
        .eq("username", username.toLowerCase())
        .maybeSingle();

      if (existing) {
        return jsonResponse(409, { error: "Username already exists" });
      }

      // Create auth user
      const { data: newUser, error: createError } = await adminClient.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: { role },
      });

      if (createError) {
        return jsonResponse(400, { error: createError.message });
      }

      // Create profile
      const { error: profileInsertError } = await adminClient
        .from("profiles")
        .insert({
          id: newUser.user.id,
          username: username.toLowerCase(),
          role,
        });

      if (profileInsertError) {
        // Clean up orphan auth user
        await adminClient.auth.admin.deleteUser(newUser.user.id);
        return jsonResponse(500, { error: "Failed to create profile" });
      }

      return jsonResponse(201, {
        id: newUser.user.id,
        username: username.toLowerCase(),
        role,
      });
    }

    // DELETE /admin-manage?action=delete&id=... — owner only
    if (req.method === "DELETE" && action === "delete") {
      if (callerProfile.role !== "owner") {
        return jsonResponse(403, { error: "Only the owner can remove admin accounts" });
      }

      const targetId = url.searchParams.get("id");
      if (!targetId) {
        return jsonResponse(400, { error: "Missing target id" });
      }
      if (targetId === callerId) {
        return jsonResponse(400, { error: "Cannot remove yourself" });
      }

      // Check target's role — can't remove another owner
      const { data: targetProfile } = await adminClient
        .from("profiles")
        .select("role, username")
        .eq("id", targetId)
        .maybeSingle();

      if (!targetProfile) {
        return jsonResponse(404, { error: "Admin not found" });
      }
      if (targetProfile.role === "owner") {
        return jsonResponse(403, { error: "Cannot remove an owner" });
      }

      // Delete profile then auth user
      await adminClient.from("profiles").delete().eq("id", targetId);
      const { error: deleteError } = await adminClient.auth.admin.deleteUser(targetId);

      if (deleteError) {
        return jsonResponse(500, { error: "Failed to delete admin" });
      }

      return jsonResponse(200, { success: true });
    }

    // GET /admin-manage?action=list — owner only
    if (req.method === "GET" && action === "list") {
      if (callerProfile.role !== "owner") {
        return jsonResponse(403, { error: "Only the owner can list admin accounts" });
      }

      const { data: profiles, error } = await adminClient
        .from("profiles")
        .select("id, username, role, created_at")
        .order("created_at", { ascending: true });

      if (error) {
        return jsonResponse(500, { error: "Failed to list admins" });
      }

      return jsonResponse(200, { admins: profiles });
    }

    return jsonResponse(404, { error: "Not found" });
  } catch (err) {
    return jsonResponse(500, { error: "Internal server error" });
  }

  function jsonResponse(status: number, body: Record<string, unknown>): Response {
    return new Response(JSON.stringify(body), {
      status,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
