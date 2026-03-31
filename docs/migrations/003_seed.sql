-- =============================================
-- 003: 시드 데이터
-- =============================================
-- 선행: 001_schema.sql, 002_rls.sql
--
-- Clerk: Supabase Auth 가 아니라 profiles 에 행이 있어야 합니다.
-- admin@example.com 프로필이 없으면, 먼저 해당 이메일로 profiles 행을 넣거나
-- 아래 DO 블록 시작 부분에 관리자 Clerk user id(text)를 직접 넣으세요.
-- =============================================

do $$
declare
  v_admin_id text;
begin
  select id into v_admin_id from public.profiles where email = 'admin@example.com' limit 1;

  if v_admin_id is null then
    raise notice '⚠️  admin@example.com 이 profiles 에 없습니다. Clerk 연동 후 프로필을 넣거나 v_admin_id 를 수동 지정하세요.';
    return;
  end if;

  update public.profiles set is_admin = true where id = v_admin_id;

  insert into public.prompts (title, description, price, prompt_text, image_urls, tags, category, author_id, rating, review_count, download_count, view_count, file_url, is_published, created_at) values

  ('AI 이미지 생성 마스터 프롬프트',
   'Midjourney, DALL-E, Stable Diffusion 등 AI 이미지 생성 도구를 위한 전문 프롬프트 모음집입니다.',
   15000,
   'Create a [style] image of [subject] with [lighting] lighting, [composition] composition, shot on [camera], [additional details]. Use --ar 16:9 --v 5.2 --q 2',
   array['https://images.unsplash.com/photo-1547954575-855750c57bd3?w=600&h=400&fit=crop'],
   array['Midjourney','DALL-E','이미지 생성','AI Art'],
   'AI Art', v_admin_id, 4.8, 1234, 3500, 15000, null, true, '2025-01-15T09:00:00Z'),

  ('ChatGPT 마케팅 카피 생성기',
   '광고 카피부터 SNS 콘텐츠까지 ChatGPT를 활용한 마케팅 자료 생성 프롬프트입니다.',
   25000,
   'Act as a senior copywriter. Write a [type] copy for [product/service] targeting [audience]. The tone should be [tone]. Include: headline, subheadline, body copy, and CTA.',
   array['https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=600&h=400&fit=crop'],
   array['ChatGPT','마케팅','카피라이팅','SNS'],
   'Marketing', v_admin_id, 4.9, 2158, 5200, 22000, null, true, '2025-02-10T09:00:00Z'),

  ('한국 소설 아이디어 생성기',
   '독창적인 소설 아이디어와 캐릭터를 생성하는 창작 전용 프롬프트입니다.',
   12000,
   'Generate a [genre] novel concept set in [setting]. Create: 1) A compelling premise, 2) Three main characters, 3) A three-act plot outline.',
   array['https://images.unsplash.com/photo-1455390582262-044cdead277a?w=600&h=400&fit=crop'],
   array['소설','창작','캐릭터','플롯'],
   'Writing', v_admin_id, 4.7, 987, 2100, 8500, null, true, '2025-01-20T09:00:00Z'),

  ('풀스택 코드 리뷰 어시스턴트',
   '코드 리뷰를 자동화하고 버그, 보안 취약점, 성능 이슈를 식별하는 개발자 전용 프롬프트입니다.',
   30000,
   'Review the following [language] code for: 1) Bugs, 2) Security (OWASP), 3) Performance, 4) Best practices. Provide severity levels and fix suggestions.',
   array['https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=600&h=400&fit=crop'],
   array['코드리뷰','개발','보안','성능'],
   'Development', v_admin_id, 4.9, 1876, 4300, 19000, null, true, '2025-03-01T09:00:00Z'),

  ('사업계획서 자동 생성 프롬프트',
   '투자자를 설득하는 전문 사업계획서를 단계별로 생성합니다.',
   35000,
   'Create a comprehensive business plan for [business idea]. Include: Executive Summary, Market Analysis (TAM/SAM/SOM), Revenue Model, Financial Projections (3-year).',
   array['https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=600&h=400&fit=crop'],
   array['사업계획서','투자','재무','스타트업'],
   'Business', v_admin_id, 4.6, 654, 1800, 7200, null, true, '2025-02-20T09:00:00Z'),

  ('Stable Diffusion 포토리얼리즘 프롬프트팩',
   '사진처럼 사실적인 AI 이미지를 생성하기 위한 포토리얼리즘 전문 프롬프트 팩입니다.',
   20000,
   'Photorealistic [subject], [environment], natural lighting, shot on Canon EOS R5, 85mm f/1.4, 8K resolution, hyperdetailed, cinematic color grading',
   array['https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=600&h=400&fit=crop'],
   array['Stable Diffusion','포토리얼리즘','AI Art','사진'],
   'AI Art', v_admin_id, 4.5, 1102, 2800, 12000, null, true, '2025-03-05T09:00:00Z'),

  ('SEO 블로그 글 작성 프롬프트',
   '검색엔진 최적화(SEO)에 최적화된 블로그 글을 작성하는 프롬프트입니다.',
   18000,
   'Write a 2000-word SEO-optimized blog post about [topic]. Target keyword: [keyword]. Include: title, meta description, H2/H3 subheadings, FAQ section, and CTA.',
   array['https://images.unsplash.com/photo-1499750310107-5fef28a66643?w=600&h=400&fit=crop'],
   array['SEO','블로그','콘텐츠 마케팅','키워드'],
   'Marketing', v_admin_id, 4.7, 1543, 3900, 16500, null, true, '2025-01-25T09:00:00Z'),

  ('영문 이메일 비즈니스 템플릿',
   '상황별 영문 비즈니스 이메일을 자동 생성하는 프롬프트입니다.',
   0,
   'Write a professional business email for [scenario]. Tone: [formal/semi-formal]. Include: subject line, greeting, body, action items, and closing.',
   array['https://images.unsplash.com/photo-1596526131083-e8c633c948d2?w=600&h=400&fit=crop'],
   array['이메일','비즈니스','영문','템플릿'],
   'Business', v_admin_id, 4.4, 876, 5600, 20000, null, true, '2025-02-05T09:00:00Z'),

  ('React 컴포넌트 생성기',
   'TypeScript 기반 React 컴포넌트를 자동으로 생성하는 개발자 프롬프트입니다.',
   22000,
   'Generate a production-ready React component: Name: [ComponentName], Props: [list props], Features: [list features]. Include TypeScript types, accessibility (ARIA), unit tests.',
   array['https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=600&h=400&fit=crop'],
   array['React','TypeScript','컴포넌트','프론트엔드'],
   'Development', v_admin_id, 4.8, 1321, 3200, 14000, null, true, '2025-03-10T09:00:00Z'),

  ('유튜브 스크립트 작성 프롬프트',
   '조회수를 높이는 유튜브 영상 스크립트를 작성하는 프롬프트입니다.',
   16000,
   'Write a YouTube video script about [topic] for [duration] minutes. Include: Hook (30s), Chapter timestamps, Transitions, B-roll suggestions, End screen CTA.',
   array['https://images.unsplash.com/photo-1611162616475-46b635cb6868?w=600&h=400&fit=crop'],
   array['유튜브','스크립트','콘텐츠','영상'],
   'Writing', v_admin_id, 4.6, 1098, 2600, 11000, null, true, '2025-02-15T09:00:00Z'),

  ('AI 캐릭터 디자인 프롬프트',
   '게임, 웹툰, 일러스트레이션용 캐릭터를 디자인하는 전문 프롬프트입니다.',
   28000,
   'Design a [style] character: [description]. Include character sheet with front/side/back views, 5 expressions, 3 action poses. Art style: [anime/western/realistic].',
   array['https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=600&h=400&fit=crop'],
   array['캐릭터디자인','게임','일러스트','AI Art'],
   'AI Art', v_admin_id, 4.9, 876, 2100, 9500, null, true, '2025-03-15T09:00:00Z'),

  ('데이터 분석 리포트 생성기',
   '비즈니스 데이터를 분석하고 인사이트가 포함된 전문 리포트를 생성하는 프롬프트입니다.',
   32000,
   'Analyze the following [type] data and generate a report. Include: Executive Summary, Key Metrics, Trend Analysis, Anomaly Detection, Actionable Recommendations.',
   array['https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=600&h=400&fit=crop'],
   array['데이터분석','리포트','비즈니스','인사이트'],
   'Business', v_admin_id, 4.5, 543, 1200, 6000, null, true, '2025-03-08T09:00:00Z'),

  ('API 설계 문서 자동화 프롬프트',
   'RESTful API 설계 문서를 자동으로 생성하는 개발자 프롬프트입니다.',
   0,
   'Design a RESTful API for [service]. For each endpoint: HTTP method, URL, request/response schema, status codes, authentication, rate limiting. Output as OpenAPI 3.0 YAML.',
   array['https://images.unsplash.com/photo-1555949963-aa79dcee981c?w=600&h=400&fit=crop'],
   array['API','REST','OpenAPI','백엔드'],
   'Development', v_admin_id, 4.7, 765, 1900, 8800, null, true, '2025-02-28T09:00:00Z'),

  ('인스타그램 콘텐츠 캘린더 프롬프트',
   '한 달치 인스타그램 콘텐츠 캘린더를 자동으로 생성하는 마케팅 프롬프트입니다.',
   19000,
   'Create a 30-day Instagram content calendar for [brand]. For each post: Content type, Caption, 30 hashtags, Image description, Best posting time (KST).',
   array['https://images.unsplash.com/photo-1611262588024-d12430b98920?w=600&h=400&fit=crop'],
   array['인스타그램','SNS','콘텐츠캘린더','해시태그'],
   'Marketing', v_admin_id, 4.8, 1654, 4100, 18000, null, true, '2025-01-30T09:00:00Z'),

  ('단편 소설 완성 프롬프트',
   '시작 문장만 입력하면 완결성 있는 단편 소설을 작성해주는 창작 프롬프트입니다.',
   14000,
   'Continue this opening and write a complete short story (3000 words) in Korean: [opening sentence]. Requirements: Three-act structure, vivid descriptions, meaningful dialogue.',
   array['https://images.unsplash.com/photo-1519682577862-22b62b24e493?w=600&h=400&fit=crop'],
   array['단편소설','한국문학','창작','문예'],
   'Writing', v_admin_id, 4.6, 432, 980, 5200, null, true, '2025-03-12T09:00:00Z');

  raise notice '✅ 시드 데이터 삽입 완료 (15개 프롬프트)';
end;
$$;
