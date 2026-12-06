import { isConfigured, supabase } from './supabase';
import type {
  ActivityLog,
  EmergencyContact,
  IdentificationRecord,
  NotificationRecord,
  Patient,
  StaffMember,
} from './types';

function assertConfigured() {
  if (!isConfigured) {
    throw new Error(
      'The LifeLink database is not connected in this session. The database itself exists — the connection file (.env with VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY) needs to be restored, then this preview will work with all data.'
    );
  }
}

function logActivity(actor: string, actorType: string, action: string, detail: string) {
  assertConfigured();
  return supabase
    .from('activity_logs')
    .insert({ actor, actor_type: actorType, action, detail })
    .then(({ error }) => {
      if (error) throw error;
    });
}

export const api = {
  // ---- patients ----
  async listPatients(): Promise<Patient[]> {
    assertConfigured();
    const { data, error } = await supabase
      .from('patients')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data ?? [];
  },

  async findPatientByNationalId(nationalId: string): Promise<Patient | null> {
    assertConfigured();
    const { data, error } = await supabase
      .from('patients')
      .select('*')
      .eq('national_id', nationalId.trim())
      .maybeSingle();
    if (error) throw error;
    return data;
  },

  async createPatient(
    values: Omit<Patient, 'id' | 'created_at' | 'updated_at'>
  ): Promise<Patient> {
    assertConfigured();
    const { data, error } = await supabase
      .from('patients')
      .insert(values)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async updatePatient(id: string, values: Partial<Patient>): Promise<Patient> {
    assertConfigured();
    const { data, error } = await supabase
      .from('patients')
      .update({ ...values, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  // ---- emergency contacts ----
  async listContacts(patientId: string): Promise<EmergencyContact[]> {
    assertConfigured();
    const { data, error } = await supabase
      .from('emergency_contacts')
      .select('*')
      .eq('patient_id', patientId)
      .order('is_primary', { ascending: false });
    if (error) throw error;
    return data ?? [];
  },

  async addContact(
    values: Omit<EmergencyContact, 'id' | 'created_at'>
  ): Promise<EmergencyContact> {
    assertConfigured();
    const { data, error } = await supabase
      .from('emergency_contacts')
      .insert(values)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async deleteContact(id: string): Promise<void> {
    assertConfigured();
    const { error } = await supabase
      .from('emergency_contacts')
      .delete()
      .eq('id', id);
    if (error) throw error;
  },

  // ---- staff ----
  async listStaff(): Promise<StaffMember[]> {
    assertConfigured();
    const { data, error } = await supabase
      .from('hospital_staff')
      .select('*');
    if (error) throw error;
    return data ?? [];
  },

  // ---- identification ----
  async recordIdentification(
    method: IdentificationRecord['method'],
    searchedValue: string,
    matchedPatientId: string | null,
    result: IdentificationRecord['result'],
    staff: StaffMember | null
  ): Promise<IdentificationRecord> {
    assertConfigured();
    const { data, error } = await supabase
      .from('identification_records')
      .insert({
        method,
        searched_value: searchedValue,
        matched_patient_id: matchedPatientId,
        result,
        staff_id: staff?.id ?? null,
        staff_name: staff ? `${staff.full_name} (${staff.staff_code})` : 'unauthorized attempt',
      })
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async listIdentifications(limit = 50): Promise<IdentificationRecord[]> {
    assertConfigured();
    const { data, error } = await supabase
      .from('identification_records')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(limit);
    if (error) throw error;
    return data ?? [];
  },

  // ---- notifications ----
  async sendNotification(
    patientId: string,
    contactId: string,
    message: string,
    staff: StaffMember | null
  ): Promise<NotificationRecord> {
    assertConfigured();
    const { data, error } = await supabase
      .from('notifications')
      .insert({
        patient_id: patientId,
        contact_id: contactId,
        staff_id: staff?.id ?? null,
        staff_name: staff ? `${staff.full_name} (${staff.staff_code})` : null,
        method: 'simulated_sms',
        message,
        status: 'simulated',
      })
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async listNotifications(limit = 50): Promise<NotificationRecord[]> {
    assertConfigured();
    const { data, error } = await supabase
      .from('notifications')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(limit);
    if (error) throw error;
    return data ?? [];
  },

  // ---- activity ----
  async listActivity(limit = 100): Promise<ActivityLog[]> {
    assertConfigured();
    const { data, error } = await supabase
      .from('activity_logs')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(limit);
    if (error) throw error;
    return data ?? [];
  },

  logActivity,
};
