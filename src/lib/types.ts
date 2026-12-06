export type InfoStatus = 'confirmed' | 'unconfirmed' | 'unknown';

export type VerificationStatus = 'verified' | 'unverified';

export interface Patient {
  id: string;
  full_name: string;
  national_id: string;
  date_of_birth: string | null;
  gender: string | null;
  phone: string | null;
  address: string | null;
  blood_type: string | null;
  blood_type_status: InfoStatus;
  drug_allergies: string | null;
  allergies_status: InfoStatus;
  chronic_diseases: string | null;
  chronic_status: InfoStatus;
  medical_notes: string | null;
  verification_status: VerificationStatus;
  face_enrolled: boolean;
  fingerprint_enrolled: boolean;
  created_at: string;
  updated_at: string;
}

export interface EmergencyContact {
  id: string;
  patient_id: string;
  full_name: string;
  relationship: string | null;
  phone: string;
  is_primary: boolean;
  created_at: string;
}

export interface StaffMember {
  id: string;
  staff_code: string;
  full_name: string;
  role: string;
  authorized: boolean;
  access_level: string;
}

export interface IdentificationRecord {
  id: string;
  method: 'national_id' | 'face' | 'fingerprint';
  searched_value: string | null;
  matched_patient_id: string | null;
  result: 'match' | 'no_match';
  staff_id: string | null;
  staff_name: string | null;
  created_at: string;
}

export interface NotificationRecord {
  id: string;
  patient_id: string;
  contact_id: string | null;
  staff_id: string | null;
  staff_name: string | null;
  method: string;
  message: string;
  status: string;
  created_at: string;
}

export interface ActivityLog {
  id: string;
  actor: string | null;
  actor_type: string;
  action: string;
  detail: string | null;
  created_at: string;
}
