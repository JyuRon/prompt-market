import type { Prompt, Profile } from "@/types";

export const MOCK_AUTHORS: Author[] = [
  { id: "author-1", nickname: "프롬프트마스터", avatar_url: null },
  { id: "author-2", nickname: "AI마케터", avatar_url: null },
  { id: "author-3", nickname: "작가김씨", avatar_url: null },
  { id: "author-4", nickname: "개발자박씨", avatar_url: null },
  { id: "author-5", nickname: "비즈니스전문가", avatar_url: null },
];

interface Author {
  id: string;
  nickname: string;
  avatar_url: string | null;
}

export const MOCK_PROMPTS: Prompt[] = [
  {
    id: "prompt-1",
    title: "AI 이미지 생성 마스터 프롬프트",
    description:
      "Midjourney, DALL-E, Stable Diffusion 등 AI 이미지 생성 도구를 위한 전문 프롬프트 모음집입니다. 다양한 스타일과 장르의 이미지를 생성할 수 있습니다.",
    price: 15000,
    prompt_text:
      "Create a [style] image of [subject] with [lighting] lighting, [composition] composition, shot on [camera], [additional details]. Use --ar 16:9 --v 5.2 --q 2",
    image_urls: [
      "https://images.unsplash.com/photo-1547954575-855750c57bd3?w=600&h=400&fit=crop",
    ],
    tags: ["Midjourney", "DALL-E", "이미지 생성", "AI Art"],
    rating: 4.8,
    review_count: 1234,
    download_count: 3500,
    view_count: 15000,
    file_url: null,
    is_published: true,
    category: "AI Art",
    author: MOCK_AUTHORS[0],
    created_at: "2025-01-15T09:00:00Z",
  },
  {
    id: "prompt-2",
    title: "ChatGPT 마케팅 카피 생성기",
    description:
      "광고 카피부터 SNS 콘텐츠까지 ChatGPT를 활용한 마케팅 자료 생성 프롬프트입니다. 매출 전환율을 높이는 설득력 있는 카피를 작성해보세요.",
    price: 25000,
    prompt_text:
      "Act as a senior copywriter. Write a [type] copy for [product/service] targeting [audience]. The tone should be [tone]. Include: headline, subheadline, body copy, and CTA. Focus on [benefit].",
    image_urls: [
      "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=600&h=400&fit=crop",
    ],
    tags: ["ChatGPT", "마케팅", "카피라이팅", "SNS"],
    rating: 4.9,
    review_count: 2158,
    download_count: 5200,
    view_count: 22000,
    file_url: null,
    is_published: true,
    category: "Marketing",
    author: MOCK_AUTHORS[1],
    created_at: "2025-02-10T09:00:00Z",
  },
  {
    id: "prompt-3",
    title: "한국 소설 아이디어 생성기",
    description:
      "독창적인 소설 아이디어와 캐릭터를 생성하는 창작 전용 프롬프트입니다. 장르별 플롯 구조와 캐릭터 아크를 자동으로 설계합니다.",
    price: 12000,
    prompt_text:
      "Generate a [genre] novel concept set in [setting]. Create: 1) A compelling premise in 2 sentences, 2) Three main characters with motivations and flaws, 3) A three-act plot outline, 4) Key conflict and resolution.",
    image_urls: [
      "https://images.unsplash.com/photo-1455390582262-044cdead277a?w=600&h=400&fit=crop",
    ],
    tags: ["소설", "창작", "캐릭터", "플롯"],
    rating: 4.7,
    review_count: 987,
    download_count: 2100,
    view_count: 8500,
    file_url: null,
    is_published: true,
    category: "Writing",
    author: MOCK_AUTHORS[2],
    created_at: "2025-01-20T09:00:00Z",
  },
  {
    id: "prompt-4",
    title: "풀스택 코드 리뷰 어시스턴트",
    description:
      "코드 리뷰를 자동화하고 버그, 보안 취약점, 성능 이슈를 식별하는 개발자 전용 프롬프트입니다.",
    price: 30000,
    prompt_text:
      "Review the following [language] code for: 1) Bugs and logical errors, 2) Security vulnerabilities (OWASP Top 10), 3) Performance bottlenecks, 4) Code style and best practices. Provide severity levels and specific fix suggestions.\n\n```\n[code]\n```",
    image_urls: [
      "https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=600&h=400&fit=crop",
    ],
    tags: ["코드리뷰", "개발", "보안", "성능"],
    rating: 4.9,
    review_count: 1876,
    download_count: 4300,
    view_count: 19000,
    file_url: null,
    is_published: true,
    category: "Development",
    author: MOCK_AUTHORS[3],
    created_at: "2025-03-01T09:00:00Z",
  },
  {
    id: "prompt-5",
    title: "사업계획서 자동 생성 프롬프트",
    description:
      "투자자를 설득하는 전문 사업계획서를 단계별로 생성합니다. 시장 분석, 재무 계획, 경쟁 분석까지 포함됩니다.",
    price: 35000,
    prompt_text:
      "Create a comprehensive business plan for [business idea] in the [industry] industry. Include: Executive Summary, Market Analysis (TAM/SAM/SOM), Competitive Landscape, Revenue Model, Financial Projections (3-year), and Go-to-Market Strategy.",
    image_urls: [
      "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=600&h=400&fit=crop",
    ],
    tags: ["사업계획서", "투자", "재무", "스타트업"],
    rating: 4.6,
    review_count: 654,
    download_count: 1800,
    view_count: 7200,
    file_url: null,
    is_published: true,
    category: "Business",
    author: MOCK_AUTHORS[4],
    created_at: "2025-02-20T09:00:00Z",
  },
  {
    id: "prompt-6",
    title: "Stable Diffusion 포토리얼리즘 프롬프트팩",
    description:
      "사진처럼 사실적인 AI 이미지를 생성하기 위한 포토리얼리즘 전문 프롬프트 팩입니다. 인물, 풍경, 제품 사진 등 다양한 용도로 활용 가능합니다.",
    price: 20000,
    prompt_text:
      "Photorealistic [subject], [environment], natural lighting, shot on Canon EOS R5, 85mm f/1.4, shallow depth of field, golden hour, 8K resolution, hyperdetailed, cinematic color grading",
    image_urls: [
      "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=600&h=400&fit=crop",
    ],
    tags: ["Stable Diffusion", "포토리얼리즘", "AI Art", "사진"],
    rating: 4.5,
    review_count: 1102,
    download_count: 2800,
    view_count: 12000,
    file_url: null,
    is_published: true,
    category: "AI Art",
    author: MOCK_AUTHORS[0],
    created_at: "2025-03-05T09:00:00Z",
  },
  {
    id: "prompt-7",
    title: "SEO 블로그 글 작성 프롬프트",
    description:
      "검색엔진 최적화(SEO)에 최적화된 블로그 글을 작성하는 프롬프트입니다. 키워드 배치, 메타 설명, 구조화된 헤딩 등을 자동으로 구성합니다.",
    price: 18000,
    prompt_text:
      "Write a 2000-word SEO-optimized blog post about [topic]. Target keyword: [keyword]. Include: engaging title with keyword, meta description (155 chars), H2/H3 subheadings, internal linking suggestions, FAQ section with schema markup, and a compelling CTA.",
    image_urls: [
      "https://images.unsplash.com/photo-1499750310107-5fef28a66643?w=600&h=400&fit=crop",
    ],
    tags: ["SEO", "블로그", "콘텐츠 마케팅", "키워드"],
    rating: 4.7,
    review_count: 1543,
    download_count: 3900,
    view_count: 16500,
    file_url: null,
    is_published: true,
    category: "Marketing",
    author: MOCK_AUTHORS[1],
    created_at: "2025-01-25T09:00:00Z",
  },
  {
    id: "prompt-8",
    title: "영문 이메일 비즈니스 템플릿",
    description:
      "상황별 영문 비즈니스 이메일을 자동 생성하는 프롬프트입니다. 제안서, 팔로업, 감사 메일, 협상 등 다양한 비즈니스 시나리오를 지원합니다.",
    price: 0,
    prompt_text:
      "Write a professional business email for [scenario]. Context: [details]. Tone: [formal/semi-formal]. Include: subject line, greeting, body with clear purpose, action items, and professional closing.",
    image_urls: [
      "https://images.unsplash.com/photo-1596526131083-e8c633c948d2?w=600&h=400&fit=crop",
    ],
    tags: ["이메일", "비즈니스", "영문", "템플릿"],
    rating: 4.4,
    review_count: 876,
    download_count: 5600,
    view_count: 20000,
    file_url: null,
    is_published: true,
    category: "Business",
    author: MOCK_AUTHORS[4],
    created_at: "2025-02-05T09:00:00Z",
  },
  {
    id: "prompt-9",
    title: "React 컴포넌트 생성기",
    description:
      "TypeScript 기반 React 컴포넌트를 자동으로 생성하는 개발자 프롬프트입니다. 접근성, 테스트 코드, Storybook 설정까지 포함됩니다.",
    price: 22000,
    prompt_text:
      "Generate a production-ready React component:\n- Name: [ComponentName]\n- Props: [list props with types]\n- Features: [list features]\n\nInclude: TypeScript types, accessibility (ARIA), unit tests (Jest/RTL), Storybook stories, and JSDoc comments.",
    image_urls: [
      "https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=600&h=400&fit=crop",
    ],
    tags: ["React", "TypeScript", "컴포넌트", "프론트엔드"],
    rating: 4.8,
    review_count: 1321,
    download_count: 3200,
    view_count: 14000,
    file_url: null,
    is_published: true,
    category: "Development",
    author: MOCK_AUTHORS[3],
    created_at: "2025-03-10T09:00:00Z",
  },
  {
    id: "prompt-10",
    title: "유튜브 스크립트 작성 프롬프트",
    description:
      "조회수를 높이는 유튜브 영상 스크립트를 작성하는 프롬프트입니다. 후킹 인트로, 챕터 구분, CTA까지 포함된 완성형 스크립트를 제공합니다.",
    price: 16000,
    prompt_text:
      "Write a YouTube video script about [topic] for [duration] minutes. Include: Hook (first 30 seconds), Chapter timestamps, Engaging transitions, B-roll suggestions, End screen CTA. Target audience: [audience]. Tone: [tone].",
    image_urls: [
      "https://images.unsplash.com/photo-1611162616475-46b635cb6868?w=600&h=400&fit=crop",
    ],
    tags: ["유튜브", "스크립트", "콘텐츠", "영상"],
    rating: 4.6,
    review_count: 1098,
    download_count: 2600,
    view_count: 11000,
    file_url: null,
    is_published: true,
    category: "Writing",
    author: MOCK_AUTHORS[2],
    created_at: "2025-02-15T09:00:00Z",
  },
  {
    id: "prompt-11",
    title: "AI 캐릭터 디자인 프롬프트",
    description:
      "게임, 웹툰, 일러스트레이션용 캐릭터를 디자인하는 전문 프롬프트입니다. 캐릭터 시트, 표정, 포즈 변형까지 생성 가능합니다.",
    price: 28000,
    prompt_text:
      "Design a [style] character: [description]. Include character sheet with front/side/back views, 5 expression variations, 3 action poses. Art style: [anime/western/realistic]. Color palette: [colors]. Background: simple gradient.",
    image_urls: [
      "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=600&h=400&fit=crop",
    ],
    tags: ["캐릭터디자인", "게임", "일러스트", "AI Art"],
    rating: 4.9,
    review_count: 876,
    download_count: 2100,
    view_count: 9500,
    file_url: null,
    is_published: true,
    category: "AI Art",
    author: MOCK_AUTHORS[0],
    created_at: "2025-03-15T09:00:00Z",
  },
  {
    id: "prompt-12",
    title: "데이터 분석 리포트 생성기",
    description:
      "비즈니스 데이터를 분석하고 인사이트가 포함된 전문 리포트를 생성하는 프롬프트입니다.",
    price: 32000,
    prompt_text:
      "Analyze the following [type] data and generate a professional report:\n\nData: [paste data]\n\nInclude: Executive Summary, Key Metrics, Trend Analysis, Anomaly Detection, Actionable Recommendations, and Visualization Suggestions.",
    image_urls: [
      "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=600&h=400&fit=crop",
    ],
    tags: ["데이터분석", "리포트", "비즈니스", "인사이트"],
    rating: 4.5,
    review_count: 543,
    download_count: 1200,
    view_count: 6000,
    file_url: null,
    is_published: true,
    category: "Business",
    author: MOCK_AUTHORS[4],
    created_at: "2025-03-08T09:00:00Z",
  },
  {
    id: "prompt-13",
    title: "API 설계 문서 자동화 프롬프트",
    description:
      "RESTful API 설계 문서를 자동으로 생성하는 개발자 프롬프트입니다. OpenAPI 스펙, 에러 핸들링, 인증 방식까지 포함됩니다.",
    price: 0,
    prompt_text:
      "Design a RESTful API for [service]. Resources: [list resources]. For each endpoint provide: HTTP method, URL, request/response schema (JSON), status codes, authentication, rate limiting, and pagination. Output as OpenAPI 3.0 YAML.",
    image_urls: [
      "https://images.unsplash.com/photo-1555949963-aa79dcee981c?w=600&h=400&fit=crop",
    ],
    tags: ["API", "REST", "OpenAPI", "백엔드"],
    rating: 4.7,
    review_count: 765,
    download_count: 1900,
    view_count: 8800,
    file_url: null,
    is_published: true,
    category: "Development",
    author: MOCK_AUTHORS[3],
    created_at: "2025-02-28T09:00:00Z",
  },
  {
    id: "prompt-14",
    title: "인스타그램 콘텐츠 캘린더 프롬프트",
    description:
      "한 달치 인스타그램 콘텐츠 캘린더를 자동으로 생성하는 마케팅 프롬프트입니다. 캡션, 해시태그, 이미지 설명까지 포함됩니다.",
    price: 19000,
    prompt_text:
      "Create a 30-day Instagram content calendar for [brand/niche]. For each post include: Content type (Reel/Carousel/Story/Single), Caption with emojis, 30 relevant hashtags (mix of high/mid/low volume), Image/video description, Best posting time (KST), Engagement hook.",
    image_urls: [
      "https://images.unsplash.com/photo-1611262588024-d12430b98920?w=600&h=400&fit=crop",
    ],
    tags: ["인스타그램", "SNS", "콘텐츠캘린더", "해시태그"],
    rating: 4.8,
    review_count: 1654,
    download_count: 4100,
    view_count: 18000,
    file_url: null,
    is_published: true,
    category: "Marketing",
    author: MOCK_AUTHORS[1],
    created_at: "2025-01-30T09:00:00Z",
  },
  {
    id: "prompt-15",
    title: "단편 소설 완성 프롬프트",
    description:
      "시작 문장만 입력하면 완결성 있는 단편 소설을 작성해주는 창작 프롬프트입니다. 한국어 문체와 감성에 최적화되어 있습니다.",
    price: 14000,
    prompt_text:
      "Continue this opening and write a complete short story (3000 words) in Korean literary style:\n\n[opening sentence]\n\nRequirements: Three-act structure, vivid sensory descriptions, meaningful dialogue, thematic depth, satisfying resolution. Genre: [genre]. Mood: [mood].",
    image_urls: [
      "https://images.unsplash.com/photo-1519682577862-22b62b24e493?w=600&h=400&fit=crop",
    ],
    tags: ["단편소설", "한국문학", "창작", "문예"],
    rating: 4.6,
    review_count: 432,
    download_count: 980,
    view_count: 5200,
    file_url: null,
    is_published: true,
    category: "Writing",
    author: MOCK_AUTHORS[2],
    created_at: "2025-03-12T09:00:00Z",
  },
];

export const MOCK_PROFILES: Profile[] = [
  {
    id: "user-1",
    email: "user@example.com",
    nickname: "일반사용자",
    avatar_url: null,
    is_admin: false,
  },
  {
    id: "admin-1",
    email: "admin@example.com",
    nickname: "관리자",
    avatar_url: null,
    is_admin: true,
  },
];
