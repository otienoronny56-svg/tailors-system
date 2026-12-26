import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const authHeader = req.headers.get('Authorization')
    if (!authHeader) {
      throw new Error('No authorization header')
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL') || "https://ouuhirckiavcvgqlpriw.supabase.co"
    const serviceRoleKey = Deno.env.get('SB_SECRET_KEY') || Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
    
    if (!serviceRoleKey) {
      throw new Error('Supabase service role key is not configured')
    }

    // 1. Verify the caller using their auth token
    const anonKey = Deno.env.get('SB_PUBLISHABLE_KEY') || Deno.env.get('SUPABASE_ANON_KEY') || ''
    const anonClient = createClient(supabaseUrl, anonKey)
    const { data: { user }, error: authErr } = await anonClient.auth.getUser(authHeader.replace('Bearer ', ''))
    
    if (authErr || !user) {
      throw new Error('Unauthorized request: Invalid token')
    }

    // 2. Initialize the admin client to do the actual work
    const adminClient = createClient(supabaseUrl, serviceRoleKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      }
    })

    // 3. Verify caller role and organization scope in DB using adminClient.
    const { data: callerProfile, error: profileErr } = await adminClient
      .from('user_profiles')
      .select('role, organization_id, shop_id')
      .eq('id', user.id)
      .single();

    if (profileErr || !callerProfile) {
      throw new Error('Could not verify user role');
    }

    const isSuperadmin = callerProfile.role === 'superadmin';
    const isGlobalAdmin = isSuperadmin || callerProfile.role === 'admin';
    const isOwner = callerProfile.role === 'owner';

    if (!isGlobalAdmin && !isOwner) {
      throw new Error(`Unauthorized: Role '${callerProfile.role}' cannot perform admin actions`);
    }

    // Helper: enforce that an owner can only inspect/modify staff inside their own organization
    async function assertTargetInCallerOrg(targetId: string) {
      const { data: targetProfile, error: tErr } = await adminClient
        .from('user_profiles')
        .select('id, role, organization_id')
        .eq('id', targetId)
        .maybeSingle();

      if (tErr || !targetProfile) {
        throw new Error('Target user profile not found');
      }
      if (targetProfile.role === 'superadmin' && !isSuperadmin) {
        throw new Error('Unauthorized: cannot modify a superadmin account');
      }
      if (!isGlobalAdmin) {
        if (!callerProfile.organization_id || targetProfile.organization_id !== callerProfile.organization_id) {
          throw new Error('Unauthorized: user does not belong to your organization');
        }
        if (targetProfile.role === 'admin' || targetProfile.role === 'superadmin') {
          throw new Error('Unauthorized: owners cannot manage platform admin accounts');
        }
      }
      return targetProfile;
    }

    // 4. Parse request and execute
    const body = await req.json()
    const { action, payload } = body

    if (!action) {
      throw new Error('Missing action parameter')
    }

    let resultData = null;

    if (action === 'assignManager') {
      const { email, password, full_name, shop_id, organization_id } = payload || {};
      if (!email || !shop_id) {
        throw new Error('Missing email or shop_id for assignManager');
      }

      const { data: shopRow, error: shopErr } = await adminClient
        .from('shops')
        .select('id, organization_id')
        .eq('id', shop_id)
        .maybeSingle();
      if (shopErr || !shopRow) {
        throw new Error('Target shop not found');
      }

      const targetOrgId = isGlobalAdmin ? (organization_id || shopRow.organization_id) : callerProfile.organization_id;
      if (!isGlobalAdmin && (!callerProfile.organization_id || shopRow.organization_id !== callerProfile.organization_id)) {
        throw new Error('Unauthorized: shop does not belong to your organization');
      }

      let userId: string | null = null;
      let userObj: any = null;

      // Search existing users in Auth
      const { data: searchData, error: searchError } = await adminClient.auth.admin.listUsers();
      if (searchError) throw new Error(searchError.message);

      const existingUser = (searchData?.users || []).find(
        (u: any) => u.email?.toLowerCase() === email.toLowerCase()
      );

      if (existingUser) {
        // Prevent hijacking a superadmin/admin or another organization's owner/manager
        const { data: existingProfile } = await adminClient
          .from('user_profiles')
          .select('id, role, organization_id')
          .eq('id', existingUser.id)
          .maybeSingle();
        if (existingProfile) {
          if (existingProfile.role === 'superadmin' && !isSuperadmin) {
            throw new Error('Unauthorized: cannot reassign a superadmin account');
          }
          if (!isGlobalAdmin) {
            if (existingProfile.role === 'admin' || existingProfile.role === 'superadmin') {
              throw new Error('Unauthorized: cannot reassign platform admin accounts');
            }
            if (existingProfile.organization_id && existingProfile.organization_id !== callerProfile.organization_id) {
              throw new Error('Unauthorized: that email already belongs to another organization');
            }
          }
        }
        userId = existingUser.id;
        userObj = existingUser;
        if (password) {
          await adminClient.auth.admin.updateUserById(userId, { password });
        }
      } else {
        if (!password) {
          throw new Error('Password is required when creating a new manager user');
        }
        const { data: newUserData, error: createError } = await adminClient.auth.admin.createUser({
          email,
          password,
          email_confirm: true,
          user_metadata: { full_name: full_name || email.split('@')[0] }
        });
        if (createError) throw new Error(createError.message);
        userId = newUserData.user.id;
        userObj = newUserData.user;
      }

      // Upsert user profile using admin service-role client (bypasses RLS)
      const profileData: any = {
        id: userId,
        full_name: full_name || existingUser?.user_metadata?.full_name || email.split('@')[0],
        role: 'manager',
        shop_id: shop_id
      };
      if (targetOrgId) {
        profileData.organization_id = targetOrgId;
      }

      const { error: profileError } = await adminClient
        .from('user_profiles')
        .upsert(profileData, { onConflict: 'id' });

      if (profileError) throw new Error(`Failed to update user profile: ${profileError.message}`);

      resultData = { user: userObj, shop_id };
    } else if (action === 'createUser') {
      const safePayload = isGlobalAdmin
        ? payload
        : {
            email: payload?.email,
            password: payload?.password,
            email_confirm: true,
            user_metadata: payload?.user_metadata || {}
          };
      const { data, error } = await adminClient.auth.admin.createUser(safePayload);
      if (error) throw new Error(error.message);
      resultData = data;
    } else if (action === 'deleteUser') {
      if (!isGlobalAdmin) {
        throw new Error('Unauthorized: only platform admins can delete Auth users');
      }
      const { id } = payload || {};
      if (!id) throw new Error('Missing user id for deletion');
      await assertTargetInCallerOrg(id);
      const { data, error } = await adminClient.auth.admin.deleteUser(id);
      if (error) throw new Error(error.message);
      resultData = data;
    } else if (action === 'updateUserById') {
      const { id, ...rawUpdates } = payload || {};
      if (!id) throw new Error('Missing id for updateUserById');
      await assertTargetInCallerOrg(id);

      // Owners may only reset passwords for their own org's staff — never ban or alter app_metadata
      const updates = isGlobalAdmin
        ? rawUpdates
        : (rawUpdates.password ? { password: rawUpdates.password } : null);
      if (!updates || Object.keys(updates).length === 0) {
        throw new Error('Unauthorized: owners may only update password for users in their organization');
      }
      const { data, error } = await adminClient.auth.admin.updateUserById(id, updates);
      if (error) throw new Error(error.message);
      resultData = data;
    } else if (action === 'listUsers') {
      if (!isGlobalAdmin) {
        throw new Error('Unauthorized: only platform admins can list all users');
      }
      const { data, error } = await adminClient.auth.admin.listUsers();
      if (error) throw new Error(error.message);
      resultData = data;
    } else if (action === 'getUserById') {
      const { id } = payload || {};
      if (!id) throw new Error('Missing id for getUserById');
      await assertTargetInCallerOrg(id);
      const { data, error } = await adminClient.auth.admin.getUserById(id);
      if (error) throw new Error(error.message);
      resultData = data;
    } else {
      throw new Error(`Unknown action: ${action}`);
    }

    return new Response(
      JSON.stringify({ data: resultData }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 200 }
    )

  } catch (error) {
    console.error("Admin Proxy Error:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 400 }
    )
  }
})
