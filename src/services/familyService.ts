import * as Location from 'expo-location';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

export type AccountRole = 'adult' | 'child';

export interface UserProfile {
  id: string;
  role: AccountRole;
  displayName: string;
  pairingCode: string;
  createdAt: string;
}

export interface LinkedMember {
  linkId: string;
  id: string;
  displayName: string;
  role: AccountRole;
  pairingCode: string;
}

export interface FamilyTrustedContact {
  id: string;
  parentId: string;
  name: string;
  phone: string;
  relationship: string;
  createdAt: string;
}

export interface SosAlertRecord {
  id: string;
  senderId: string;
  senderName: string;
  latitude: number | null;
  longitude: number | null;
  accuracyMeters: number | null;
  locationStatus: 'captured' | 'unavailable';
  message: string;
  acknowledged: boolean;
  createdAt: string;
}

export interface VideoApprovalRecord {
  id: string;
  childId: string;
  childName: string;
  videoTitle: string;
  videoSummary: string;
  riskReason: string;
  status: 'pending' | 'approved' | 'denied';
  createdAt: string;
}

export interface LocationSnapshot {
  status: 'captured' | 'unavailable';
  latitude: number | null;
  longitude: number | null;
  accuracyMeters: number | null;
  mapsUrl: string | null;
  reason?: string;
}

function generateLocalPairingCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = 'NX-';
  for (let i = 0; i < 6; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

export function buildGoogleMapsUrl(
  latitude: number | null,
  longitude: number | null
): string | null {
  if (latitude === null || longitude === null) return null;
  return `https://maps.google.com/?q=${latitude.toFixed(6)},${longitude.toFixed(6)}`;
}

export async function signUpFamilyAccount(params: {
  email: string;
  password: string;
  displayName: string;
  role: AccountRole;
}): Promise<{ needsEmailVerification: boolean; userId: string | null }> {
  if (!isSupabaseConfigured) {
    throw new Error('Supabase is not configured. Check your .env file.');
  }

  const { data, error } = await supabase.auth.signUp({
    email: params.email.trim(),
    password: params.password,
    options: {
      data: {
        role: params.role,
        display_name: params.displayName.trim(),
      },
    },
  });

  if (error) throw error;

  const userId = data.user?.id ?? null;
  const needsEmailVerification = Boolean(data.user && !data.session);

  if (data.session && userId) {
    await ensureProfileExists(userId, params.role, params.displayName.trim());
  }

  return { needsEmailVerification, userId };
}

export async function signInFamilyAccount(
  email: string,
  password: string
): Promise<string> {
  if (!isSupabaseConfigured) {
    throw new Error('Supabase is not configured. Check your .env file.');
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim(),
    password,
  });

  if (error) throw error;
  if (!data.user) {
    throw new Error('Unable to complete sign-in.');
  }

  return data.user.id;
}

export async function signOutFamilyAccount(): Promise<void> {
  await supabase.auth.signOut();
}

export async function ensureProfileExists(
  userId: string,
  fallbackRole: AccountRole = 'adult',
  fallbackName = 'NEXUS User'
): Promise<UserProfile> {
  const { data: existing, error: selectErr } = await supabase
    .from('profiles')
    .select('id, role, display_name, pairing_code, created_at')
    .eq('id', userId)
    .maybeSingle();

  if (selectErr) throw selectErr;

  if (existing) {
    return {
      id: existing.id,
      role: existing.role as AccountRole,
      displayName: existing.display_name,
      pairingCode: existing.pairing_code,
      createdAt: existing.created_at,
    };
  }

  const pairingCode = generateLocalPairingCode();
  const { data: created, error: insertErr } = await supabase
    .from('profiles')
    .insert({
      id: userId,
      role: fallbackRole,
      display_name: fallbackName || 'NEXUS User',
      pairing_code: pairingCode,
    })
    .select('id, role, display_name, pairing_code, created_at')
    .single();

  if (insertErr) throw insertErr;

  return {
    id: created.id,
    role: created.role as AccountRole,
    displayName: created.display_name,
    pairingCode: created.pairing_code,
    createdAt: created.created_at,
  };
}

export async function fetchLinkedFamily(
  userId: string,
  myRole: AccountRole
): Promise<LinkedMember[]> {
  const { data: links, error } = await supabase
    .from('family_links')
    .select('id, parent_id, child_id')
    .or(`parent_id.eq.${userId},child_id.eq.${userId}`);

  if (error) throw error;
  if (!links || links.length === 0) return [];

  const targetIds = links.map((l) =>
    myRole === 'adult' ? l.child_id : l.parent_id
  );

  const { data: profiles, error: profErr } = await supabase
    .from('profiles')
    .select('id, role, display_name, pairing_code')
    .in('id', targetIds);

  if (profErr) throw profErr;

  const profileMap = new Map(
    (profiles ?? []).map((p) => [p.id, p])
  );

  return links
    .map((l) => {
      const otherId = myRole === 'adult' ? l.child_id : l.parent_id;
      const p = profileMap.get(otherId);
      if (!p) return null;
      return {
        linkId: l.id,
        id: p.id,
        displayName: p.display_name,
        role: p.role as AccountRole,
        pairingCode: p.pairing_code,
      };
    })
    .filter((item): item is LinkedMember => item !== null);
}

export async function linkFamilyByCode(code: string): Promise<{
  linkedId: string;
  linkedName: string;
  linkedRole: AccountRole;
}> {
  const clean = code.trim().toUpperCase();
  if (!clean) {
    throw new Error('Enter a unique pairing ID first.');
  }

  const { data, error } = await supabase.rpc('link_family_by_code', {
    target_code: clean,
  });

  if (error) throw error;

  const payload = (data ?? {}) as Record<string, unknown>;
  return {
    linkedId: String(payload.linked_id ?? ''),
    linkedName: String(payload.linked_name ?? 'Family Member'),
    linkedRole: (payload.linked_role === 'child' ? 'child' : 'adult') as AccountRole,
  };
}

export async function unlinkFamily(linkId: string): Promise<void> {
  const { error } = await supabase
    .from('family_links')
    .delete()
    .eq('id', linkId);
  if (error) throw error;
}

export async function fetchFamilyTrustedContacts(): Promise<FamilyTrustedContact[]> {
  const { data, error } = await supabase
    .from('trusted_contacts')
    .select('id, parent_id, name, phone, relationship, created_at')
    .order('created_at', { ascending: true });

  if (error) throw error;

  return (data ?? []).map((row) => ({
    id: row.id,
    parentId: row.parent_id,
    name: row.name,
    phone: row.phone,
    relationship: row.relationship,
    createdAt: row.created_at,
  }));
}

export async function addFamilyTrustedContact(params: {
  parentId: string;
  name: string;
  phone: string;
  relationship?: string;
}): Promise<FamilyTrustedContact> {
  const { data, error } = await supabase
    .from('trusted_contacts')
    .insert({
      parent_id: params.parentId,
      name: params.name.trim(),
      phone: params.phone.trim(),
      relationship: params.relationship?.trim() || 'Trusted Adult',
    })
    .select('id, parent_id, name, phone, relationship, created_at')
    .single();

  if (error) throw error;

  return {
    id: data.id,
    parentId: data.parent_id,
    name: data.name,
    phone: data.phone,
    relationship: data.relationship,
    createdAt: data.created_at,
  };
}

export async function deleteFamilyTrustedContact(contactId: string): Promise<void> {
  const { error } = await supabase
    .from('trusted_contacts')
    .delete()
    .eq('id', contactId);
  if (error) throw error;
}

export async function captureCurrentLocation(): Promise<LocationSnapshot> {
  try {
    const perm = await Location.requestForegroundPermissionsAsync();
    if (perm.status !== 'granted') {
      return {
        status: 'unavailable',
        latitude: null,
        longitude: null,
        accuracyMeters: null,
        mapsUrl: null,
        reason: 'Location permission was denied on this device.',
      };
    }

    const position = await Promise.race([
      Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }),
      new Promise<null>((resolve) => setTimeout(() => resolve(null), 6500)),
    ]);

    const resolved = position ?? (await Location.getLastKnownPositionAsync());
    if (!resolved) {
      return {
        status: 'unavailable',
        latitude: null,
        longitude: null,
        accuracyMeters: null,
        mapsUrl: null,
        reason: 'GPS coordinates could not be acquired right now.',
      };
    }

    const { latitude, longitude, accuracy } = resolved.coords;
    return {
      status: 'captured',
      latitude,
      longitude,
      accuracyMeters: accuracy ?? null,
      mapsUrl: buildGoogleMapsUrl(latitude, longitude),
    };
  } catch (err) {
    return {
      status: 'unavailable',
      latitude: null,
      longitude: null,
      accuracyMeters: null,
      mapsUrl: null,
      reason:
        err instanceof Error ? err.message : 'Unable to access device location.',
    };
  }
}

export async function triggerEmergencySos(params: {
  senderId?: string | null;
  senderName?: string;
  message: string;
  isOnline: boolean;
}): Promise<{
  location: LocationSnapshot;
  savedToSupabase: boolean;
  alertRecord?: SosAlertRecord;
  errorNote?: string;
}> {
  const location = await captureCurrentLocation();
  const cleanMessage =
    params.message.trim() || 'Emergency SOS — Please check on me immediately.';

  if (!params.senderId) {
    return {
      location,
      savedToSupabase: false,
      errorNote:
        'Not signed in — sign in to send SOS alerts to your linked parent in Supabase. You can still text or copy your GPS location below.',
    };
  }

  if (!params.isOnline) {
    return {
      location,
      savedToSupabase: false,
      errorNote:
        'You are offline — SOS could not be uploaded to Supabase. Use SMS or Dialer below to send your location directly.',
    };
  }

  try {
    const { data, error } = await supabase
      .from('sos_alerts')
      .insert({
        sender_id: params.senderId,
        sender_name: params.senderName || 'NEXUS User',
        latitude: location.latitude,
        longitude: location.longitude,
        accuracy_meters: location.accuracyMeters,
        location_status: location.status,
        message: cleanMessage,
      })
      .select(
        'id, sender_id, sender_name, latitude, longitude, accuracy_meters, location_status, message, acknowledged, created_at'
      )
      .single();

    if (error) throw error;

    return {
      location,
      savedToSupabase: true,
      alertRecord: {
        id: data.id,
        senderId: data.sender_id,
        senderName: data.sender_name,
        latitude: data.latitude,
        longitude: data.longitude,
        accuracyMeters: data.accuracy_meters,
        locationStatus: data.location_status,
        message: data.message,
        acknowledged: data.acknowledged,
        createdAt: data.created_at,
      },
    };
  } catch (err) {
    return {
      location,
      savedToSupabase: false,
      errorNote:
        err instanceof Error
          ? `Could not save SOS to Supabase (${err.message}). Use SMS or Dialer below.`
          : 'Could not save SOS to Supabase. Use SMS or Dialer below.',
    };
  }
}

export async function fetchSosAlerts(): Promise<SosAlertRecord[]> {
  const { data, error } = await supabase
    .from('sos_alerts')
    .select(
      'id, sender_id, sender_name, latitude, longitude, accuracy_meters, location_status, message, acknowledged, created_at'
    )
    .order('created_at', { ascending: false })
    .limit(25);

  if (error) throw error;

  return (data ?? []).map((row) => ({
    id: row.id,
    senderId: row.sender_id,
    senderName: row.sender_name,
    latitude: row.latitude,
    longitude: row.longitude,
    accuracyMeters: row.accuracy_meters,
    locationStatus: row.location_status,
    message: row.message,
    acknowledged: row.acknowledged,
    createdAt: row.created_at,
  }));
}

export async function acknowledgeSosAlert(alertId: string): Promise<void> {
  const { error } = await supabase
    .from('sos_alerts')
    .update({ acknowledged: true })
    .eq('id', alertId);
  if (error) throw error;
}

export async function requestVideoApproval(params: {
  childId: string;
  childName: string;
  videoTitle: string;
  videoSummary: string;
  riskReason: string;
}): Promise<void> {
  const { error } = await supabase.from('video_approvals').insert({
    child_id: params.childId,
    child_name: params.childName,
    video_title: params.videoTitle.trim(),
    video_summary: params.videoSummary.trim(),
    risk_reason: params.riskReason.trim(),
  });
  if (error) throw error;
}

export async function fetchVideoApprovals(): Promise<VideoApprovalRecord[]> {
  const { data, error } = await supabase
    .from('video_approvals')
    .select('id, child_id, child_name, video_title, video_summary, risk_reason, status, created_at')
    .order('created_at', { ascending: false })
    .limit(20);

  if (error) throw error;

  return (data ?? []).map((row) => ({
    id: row.id,
    childId: row.child_id,
    childName: row.child_name,
    videoTitle: row.video_title,
    videoSummary: row.video_summary,
    riskReason: row.risk_reason,
    status: row.status,
    createdAt: row.created_at,
  }));
}

export async function resolveVideoApproval(
  approvalId: string,
  status: 'approved' | 'denied'
): Promise<void> {
  const { error } = await supabase
    .from('video_approvals')
    .update({ status })
    .eq('id', approvalId);
  if (error) throw error;
}
