-- Update feedback table to new conversation-based schema
DROP TABLE IF EXISTS feedback CASCADE;

CREATE TABLE feedback (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  transcript TEXT NOT NULL,
  summary TEXT NOT NULL,
  generated_review TEXT NOT NULL,
  categories TEXT[] DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_feedback_order_id ON feedback(order_id);
CREATE INDEX IF NOT EXISTS idx_feedback_created_at ON feedback(created_at);
