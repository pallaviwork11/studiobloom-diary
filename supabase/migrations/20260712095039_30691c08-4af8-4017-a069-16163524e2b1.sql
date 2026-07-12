
CREATE TABLE public.affirmations (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  text text NOT NULL,
  emoji text NOT NULL,
  category text NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

GRANT SELECT ON public.affirmations TO anon, authenticated;
GRANT ALL ON public.affirmations TO service_role;

ALTER TABLE public.affirmations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view affirmations" ON public.affirmations FOR SELECT USING (true);

INSERT INTO public.affirmations (emoji, category, text) VALUES
('💍','love','Now that you''ve begun loving yourself, the universe is sending you love from every direction — open your arms and receive it.'),
('👰','marriage','Your joyful marriage is on its way — it''s being arranged for you.'),
('👶','family','Sweet, healthy children are being sent to you. What a gift.'),
('🏡','home','Your big dream home is coming — it already has your name on it.'),
('💰','money','Wealth is flowing to you now. Open your arms and receive it.'),
('🤑','money','You''re becoming a millionaire — it''s already in motion for you.'),
('🌟','self','Your talent is about to be seen. Recognition is on its way.'),
('💼','career','Your dream role is being prepared for you, right on time.'),
('✈️','travel','Magical journeys are being arranged just for you.'),
('🌸','joy','Beautiful things are blooming around you today.'),
('💖','love','You are so deeply loved. Love keeps finding you.'),
('🕊️','peace','Peace is being sent to your heart right now.'),
('🌻','abundance','Abundance is growing everywhere you go. It''s all for you.'),
('🏆','success','What you set your heart on is making its way to you.'),
('💫','luck','Luck is aligning in your favor today.'),
('🌈','hope','Brightness is coming your way. The hard part is softening.'),
('🦋','self','You''re becoming your highest self — the universe has you.'),
('👑','luxury','A big, luxurious life is being prepared for you.'),
('💎','money','Wealth is flowing in for you. Receive it — you deserve it.'),
('🥰','love','Warm, loving people are being drawn toward you.'),
('🌷','health','Your health is being restored and made radiant. You''re cared for.'),
('🎨','career','Your creativity is about to open doors — and pay you well.'),
('🚀','career','Your career is rising. The universe is lifting you up.'),
('🏠','home','A home full of light and love is coming to you.'),
('💐','joy','Joy and ease are following you everywhere today.'),
('🌙','rest','Restful nights and hopeful mornings are yours now.'),
('⭐','self','You are shining, and the world is about to notice.'),
('💵','money','Money is arriving for you in delightful, surprising ways.'),
('🐶','love','You are surrounded by unconditional love right now.'),
('🌞','joy','Today is aligning beautifully for you. Trust it.'),
('🍀','luck','Good fortune is finding you easily today.'),
('💞','love','Your soulmate is being gently guided toward you now.'),
('🎉','joy','The universe is planning a celebration just for you.'),
('🌍','impact','You''re about to make an impact the world remembers.'),
('🛍️','abundance','The abundant life you dream of is becoming yours.'),
('🧚','magic','A little magic is always working on your behalf.'),
('🌺','self','You are blossoming right on time. Right on time.'),
('💗','love','Love is flowing to you and through you with ease.'),
('🏖️','rest','Rest and luxury are being gifted to you now.'),
('🪄','career','Your ideas are turning to gold, right on schedule.'),
('👩‍💻','career','You''re building something remarkable — and it''s working.'),
('🌟','opportunity','Opportunities are being sent straight to you.'),
('🧲','abundance','You are a magnet for money, love, and joy today.'),
('👨‍👩‍👧','family','A warm family home full of laughter is coming to you.'),
('💐','marriage','A beautiful proposal is being written into your story.'),
('🌸','self','Softness, ease, and delight are being sent your way.'),
('🎓','career','Your skills are opening every door for you now.'),
('🕯️','peace','You are safe, held, and gently guided. Always.'),
('🐕','love','Loyalty and love surround you, today and always.'),
('🎁','magic','The universe is saying yes to you, again and again — every dream you hold is already rushing home to you.');
