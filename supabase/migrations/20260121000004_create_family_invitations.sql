-- Create family_invitations table for managing pending invitations
CREATE TABLE IF NOT EXISTS family_invitations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  family_id UUID NOT NULL REFERENCES families(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('member')), -- Only members can be invited, owner is set on creation
  token TEXT NOT NULL UNIQUE,
  invited_by TEXT NOT NULL, -- Clerk user ID
  expires_at TIMESTAMPTZ NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'declined', 'expired')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create index for faster lookups
CREATE INDEX idx_family_invitations_family_id ON family_invitations(family_id);
CREATE INDEX idx_family_invitations_token ON family_invitations(token);
CREATE INDEX idx_family_invitations_email ON family_invitations(email);
CREATE INDEX idx_family_invitations_status ON family_invitations(status);

-- Enable RLS
ALTER TABLE family_invitations ENABLE ROW LEVEL SECURITY;

-- RLS Policies for family_invitations

-- Family members can view invitations for their family
CREATE POLICY "Family members can view their family invitations"
  ON family_invitations
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM family_members
      WHERE family_members.family_id = family_invitations.family_id
      AND family_members.clerk_id = auth.jwt()->>'sub'
    )
  );

-- Only family owners can create invitations
CREATE POLICY "Only family owners can create invitations"
  ON family_invitations
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM family_members
      WHERE family_members.family_id = family_invitations.family_id
      AND family_members.clerk_id = auth.jwt()->>'sub'
      AND family_members.role = 'owner'
    )
  );

-- Only family owners can update invitations
CREATE POLICY "Only family owners can update invitations"
  ON family_invitations
  FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM family_members
      WHERE family_members.family_id = family_invitations.family_id
      AND family_members.clerk_id = auth.jwt()->>'sub'
      AND family_members.role = 'owner'
    )
  );

-- Only family owners can delete invitations
CREATE POLICY "Only family owners can delete invitations"
  ON family_invitations
  FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM family_members
      WHERE family_members.family_id = family_invitations.family_id
      AND family_members.clerk_id = auth.jwt()->>'sub'
      AND family_members.role = 'owner'
    )
  );

-- Function to automatically update updated_at timestamp
CREATE OR REPLACE FUNCTION update_family_invitations_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_family_invitations_updated_at_trigger
  BEFORE UPDATE ON family_invitations
  FOR EACH ROW
  EXECUTE FUNCTION update_family_invitations_updated_at();

-- Function to automatically expire old invitations
CREATE OR REPLACE FUNCTION expire_old_invitations()
RETURNS void AS $$
BEGIN
  UPDATE family_invitations
  SET status = 'expired'
  WHERE status = 'pending'
  AND expires_at < NOW();
END;
$$ LANGUAGE plpgsql;

-- Note: You can set up a cron job or scheduled function to call expire_old_invitations() periodically
