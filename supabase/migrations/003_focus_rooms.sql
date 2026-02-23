-- ============================================================================
-- Focus Rooms — Social body-doubling focus sessions
-- ============================================================================

-- Room types: public (anyone), private (invite code), matched (auto-match)
CREATE TYPE room_type AS ENUM ('public', 'private', 'matched');
CREATE TYPE room_status AS ENUM ('waiting', 'active', 'completed', 'cancelled');

-- Main rooms table
CREATE TABLE focus_rooms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  host_id UUID NOT NULL REFERENCES profiles(user_id),
  name TEXT NOT NULL,
  type room_type NOT NULL DEFAULT 'public',
  status room_status NOT NULL DEFAULT 'waiting',
  focus_mode TEXT NOT NULL DEFAULT 'pomodoro',
  duration_minutes INT NOT NULL DEFAULT 25,
  max_participants INT NOT NULL DEFAULT 8,
  invite_code TEXT UNIQUE,
  started_at TIMESTAMPTZ,
  ended_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Participants in a room
CREATE TABLE room_participants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  room_id UUID NOT NULL REFERENCES focus_rooms(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profiles(user_id),
  joined_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  left_at TIMESTAMPTZ,
  is_active BOOLEAN NOT NULL DEFAULT true,
  focus_minutes INT NOT NULL DEFAULT 0,
  UNIQUE (room_id, user_id)
);

-- Invite links
CREATE TABLE room_invites (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  room_id UUID NOT NULL REFERENCES focus_rooms(id) ON DELETE CASCADE,
  inviter_id UUID NOT NULL REFERENCES profiles(user_id),
  invitee_id UUID REFERENCES profiles(user_id),
  invite_code TEXT NOT NULL,
  accepted BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Indexes
CREATE INDEX idx_focus_rooms_status ON focus_rooms(status);
CREATE INDEX idx_focus_rooms_type ON focus_rooms(type) WHERE status = 'waiting';
CREATE INDEX idx_room_participants_room ON room_participants(room_id) WHERE is_active = true;
CREATE INDEX idx_room_participants_user ON room_participants(user_id) WHERE is_active = true;

-- Enable RLS
ALTER TABLE focus_rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE room_participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE room_invites ENABLE ROW LEVEL SECURITY;

-- RLS policies
CREATE POLICY "Public rooms visible to all" ON focus_rooms
  FOR SELECT USING (type = 'public' OR host_id = auth.uid());

CREATE POLICY "Room host can update" ON focus_rooms
  FOR UPDATE USING (host_id = auth.uid());

CREATE POLICY "Participants can view their rooms" ON room_participants
  FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "Users can join rooms" ON room_participants
  FOR INSERT WITH CHECK (user_id = auth.uid());

-- Enable realtime
ALTER PUBLICATION supabase_realtime ADD TABLE focus_rooms;
ALTER PUBLICATION supabase_realtime ADD TABLE room_participants;
