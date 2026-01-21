// Family-related types

export type FamilyRole = 'owner' | 'member';

export interface Family {
  id: string;
  name: string;
  owner_clerk_id: string;
  created_at: string;
  updated_at: string;
}

export interface FamilyMember {
  id: string;
  family_id: string;
  clerk_id: string;
  role: FamilyRole;
  joined_at: string;
  invited_by: string | null;
}

export interface FamilyWithMembers extends Family {
  family_members: FamilyMember[];
}

export interface CreateFamilyInput {
  name: string;
  owner_clerk_id: string;
}

export interface InviteMemberInput {
  family_id: string;
  clerk_id: string;
  role: FamilyRole;
  invited_by: string;
}

export type InvitationStatus = 'pending' | 'accepted' | 'declined' | 'expired';

export interface FamilyInvitation {
  id: string;
  family_id: string;
  email: string;
  role: FamilyRole;
  token: string;
  invited_by: string;
  expires_at: string;
  status: InvitationStatus;
  created_at: string;
  updated_at: string;
}

export interface CreateInvitationInput {
  family_id: string;
  email: string;
  role: FamilyRole;
  invited_by: string;
}
