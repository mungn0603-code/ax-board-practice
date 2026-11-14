-- 다듬기 기록: 입력한 한 줄 + 결과 3개 + 답한 모델 + 좋아요 표시한 카드
CREATE TABLE polishes (
  id           bigserial PRIMARY KEY,
  intro        text NOT NULL,
  interview    text NOT NULL,
  sns          text NOT NULL,
  presentation text NOT NULL,
  model        text NOT NULL,
  liked        text[] NOT NULL DEFAULT '{}',
  created_at   timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX polishes_created_at_idx ON polishes (created_at DESC);
