export type GuideSection = { heading: string; paragraphs: string[]; bullets?: string[] };
export type Guide = {
  slug: string;
  title: string;
  description: string;
  intro: string;
  sections: GuideSection[];
  related: { label: string; href: string }[];
};

export const GUIDES: Guide[] = [
  {
    slug: "how-ai-video-generator-works",
    title: "How an AI Video Generator Works",
    description:
      "A plain-language guide to text-to-video and image-to-video: what the model does, why clips are short, how credits work on VideoMelo AI, and how to plan a longer video scene by scene.",
    intro:
      "An AI video generator turns a written description — or a still image plus a description of motion — into a short moving clip. It does not search the internet for footage and it does not record anything with a camera. A model trained on large amounts of video predicts, frame by frame, what the scene you described would plausibly look like in motion. Understanding that one idea explains almost everything about how to use these tools well: why clear prompts matter, why clips are short, and why the same prompt can give a slightly different result each time.",
    sections: [
      {
        heading: "Text to video, step by step",
        paragraphs: [
          "In VideoMelo Studio you write a prompt describing one scene: who or what is in it, where it happens, what moves, and what the camera does. You choose a format — vertical 9:16 for Shorts and Reels, wide 16:9 for YouTube, or square 1:1 — and a duration. Before anything is generated, Studio shows the exact credit cost and waits for you to confirm. Nothing is charged until you approve that quote, and if a generation fails, the credits are refunded.",
          "Behind the scenes, the generation model (PixVerse V6, reached through our provider) reads your prompt, builds an internal plan of the scene, and renders the clip frame by frame so that movement stays continuous. That rendering is the expensive part, which is why AI video is priced per generation rather than being unlimited, and why honest tools show the cost before you commit.",
        ],
      },
      {
        heading: "Image to video and character consistency",
        paragraphs: [
          "Image-to-video starts from a picture you supply and animates it according to your motion description. Because the first frame is fixed, the character, colours and style stay much more consistent than with text alone. Creators making a series — the same cartoon animals in every kids' song, or the same hero across a story — usually generate one good reference image first, then animate variations of it scene by scene.",
          "Consistency is still not perfect. AI models can drift on small details such as hands, text on signs, or patterns on clothing. Planning shorter scenes, keeping one main action per clip, and checking each clip before building the next one saves credits and editing time.",
        ],
      },
      {
        heading: "Why clips are short, and how longer videos are made",
        paragraphs: [
          "Most AI video models generate a few seconds at a time. Longer videos are assembled: generate scene one, scene two, scene three, then join them in an editor with captions, music and transitions. VideoMelo's free AI Editor runs in your browser for exactly this finishing step — trim, change speed, add bold text and captions, and export with no watermark. Your file is not uploaded for editing.",
          "A practical workflow for a 30-second Short is four to six short scenes, each with one clear action and a strong first frame. For a kids' learning song, one scene per verse or per number keeps the picture matched to the words. For a story, write the scenes in order first, like a shot list, so the finished video flows instead of jumping.",
        ],
        bullets: [
          "One scene, one main action, one camera move per clip.",
          "Keep the same character description word-for-word across scenes.",
          "Generate the hook scene first — the first two seconds decide whether people keep watching.",
          "Finish in the Editor: captions, text, speed and export are free.",
        ],
      },
      {
        heading: "Credits, free tools and honest limits",
        paragraphs: [
          "VideoMelo gives 50 free credits when you sign up and 10 more as a daily reward. Studio generation spends credits because each render costs real computing power; the Editor and the slideshow generator are free and need no credits because they run in your browser. There is no unlimited free generation here, and any site promising that is usually hiding a watermark, a queue, or a paywall after the first clip.",
          "AI video also has creative limits worth knowing before you spend: fast complex motion can blur, crowds can merge, and readable text inside the generated picture is unreliable. Add titles and captions afterwards in the Editor instead of asking the model to draw words. When you publish, check your platform's rules on disclosing AI-generated content and follow them.",
        ],
      },
    ],
    related: [
      { label: "Open AI Studio", href: "/studio" },
      { label: "Read the prompt guide", href: "/guides/ai-video-prompt-guide" },
      { label: "Try the free slideshow generator", href: "/free-generator" },
    ],
  },
  {
    slug: "ai-video-prompt-guide",
    title: "AI Video Prompt Guide: Write Prompts That Work",
    description:
      "How to write text-to-video and image-to-video prompts that produce usable clips: subject, action, setting, camera, style, worked examples for Shorts, kids' songs and product promos, and common mistakes.",
    intro:
      "The prompt is the cheapest part of AI video and the part that decides whether a clip is usable. A vague prompt forces the model to guess, and it will guess differently every time. A structured prompt — subject, action, setting, camera, style — gives the model a shot to render instead of a riddle to solve. This guide shows the structure we recommend in VideoMelo Studio, with examples you can copy and adapt.",
    sections: [
      {
        heading: "The five-part prompt structure",
        paragraphs: [
          "Write your prompt in this order: (1) subject — exactly who or what is on screen, including colours and clothing; (2) action — one clear movement; (3) setting — place, time of day and background detail; (4) camera — static, slow push-in, tracking shot, or close-up; (5) style and mood — bright 3D cartoon, cinematic, cosy, funny. One or two sentences is enough. Long prompts with five actions usually produce a clip where none of the actions finish.",
        ],
        bullets: [
          "Weak: \"a cat playing, funny, viral video\" — no setting, no camera, no single action.",
          "Strong: \"A small orange kitten pounces on a red toy mouse on a sunny living-room rug, slow push-in, bright and funny, vertical video.\"",
          "Weak: \"kids song colours\" — the model must invent everything.",
          "Strong: \"Four cute 3D cartoon animals — brown bear, white rabbit, blue elephant, yellow star — dance in a rainbow garden while big colour balloons float up, cheerful kids' song style.\"",
        ],
      },
      {
        heading: "Hook-first prompts for Shorts and Reels",
        paragraphs: [
          "On short-form platforms most viewers decide within the first two seconds. Prompt for the moment, not the build-up: the kitten already mid-pounce, the ball already bouncing, the character already reacting. Avoid prompts that begin with walking, standing or looking around — those seconds are where viewers swipe away. Keep the subject large in the frame, ask for a close or medium shot, and finish the action inside the clip so it can loop back to the start.",
          "Ranking and comparison Shorts work well when each clip is one clear entry. Generate entries separately with the same style wording, then add the ranking numbers and captions in the free Editor, where text stays sharp and readable instead of being drawn by the model.",
        ],
      },
      {
        heading: "Keeping characters consistent",
        paragraphs: [
          "Repeat the character description exactly in every prompt: same species, same colours, same clothes, same accessories. Changing \"brown bear with a blue bow tie\" to \"cute bear\" in scene three is how characters quietly change identity. For even stronger consistency, start from a reference image with image-to-video and describe only the motion: \"the bear waves both arms and bounces in place, camera static.\"",
          "Backgrounds should change when the topic changes — a counting song in a garden, a colours song under a rainbow — but keep the lighting and style words the same so the series still looks like one channel.",
        ],
      },
      {
        heading: "Common prompt mistakes",
        paragraphs: [
          "Asking for readable text inside the scene (signs, books, phone screens) usually produces garbled letters; add real text in the Editor. Asking for many characters doing different things splits the model's attention; keep crowds simple or in the background. Negative wishes such as \"no blur, no watermark, not ugly\" rarely help — describe what you want instead. And if a clip fails, change one thing at a time: action, camera, or setting, so you learn what fixed it instead of spending credits on random retries.",
        ],
        bullets: [
          "One main action per clip; split longer ideas into scenes.",
          "Describe the first frame you want — it is your thumbnail moment.",
          "Put titles, numbers and captions on afterwards in the Editor.",
          "Save prompts that worked and reuse their structure for the next video.",
        ],
      },
    ],
    related: [
      { label: "Generate in Studio", href: "/studio" },
      { label: "How AI video generation works", href: "/guides/how-ai-video-generator-works" },
      { label: "Edit free, no watermark", href: "/editor" },
    ],
  },
  {
    slug: "slideshow-video-guide",
    title: "Slideshow Video Guide: Make Videos Without Generation Credits",
    description:
      "How to make a captioned, animated slideshow video for free in your browser: choosing a topic, writing scenes, captions that hold attention, formats for Shorts and YouTube, and when to use Studio instead.",
    intro:
      "Not every video needs AI generation. A slideshow video — a sequence of designed scenes with big readable captions and smooth motion — is fast to make, free, and often clearer than generated footage for learning content, lists, stories and announcements. VideoMelo's free slideshow generator renders in your browser, needs no credits, and adds no watermark. This guide explains how to get a result people actually finish watching.",
    sections: [
      {
        heading: "Start with one topic and a scene list",
        paragraphs: [
          "Pick a single promise for the video: five colours for toddlers, three money mistakes, one short moral story. Then write the scenes before you open the generator — one idea per scene, in the order a viewer needs them. A 20–30 second vertical video usually holds five to eight scenes. If a scene needs two sentences to explain, it is probably two scenes.",
          "Write captions the way people speak, not the way essays read. Short lines, big words, one thought at a time. For kids' learning videos, name the thing on screen in the caption exactly when it appears, and repeat the pattern — colour name, example, cheer — so children can predict and join in.",
        ],
      },
      {
        heading: "Make the first scene a hook",
        paragraphs: [
          "The first scene is your thumbnail and your opening line at the same time. State the promise or the surprise immediately: \"Can you name all 5 colours?\" works harder than a title card that only says the channel name. Keep the subject large, the caption short, and move to scene two before attention fades. Slideshow pacing should feel slightly faster than comfortable reading speed; viewers can replay, but they rarely wait.",
        ],
        bullets: [
          "Scene 1: hook or question, biggest visual, shortest caption.",
          "Middle scenes: one point each, same layout so eyes know where to look.",
          "Last scene: payoff, answer, or a question that invites a comment.",
          "Loop-friendly endings replay well on Shorts and Reels.",
        ],
      },
      {
        heading: "Formats and finishing touches",
        paragraphs: [
          "Choose vertical 9:16 for Shorts, Reels and TikTok, wide 16:9 for regular YouTube, and square 1:1 for feeds. After generating, open the result in the free AI Editor to trim pauses, adjust speed, add bold text or captions, and export with no watermark. Editing happens in your browser, so your file stays on your device.",
          "Music matters for slideshow videos because there is no natural sound. Use music you have the rights to — for example your platform's own audio library at upload time — and match the mood to the content: playful for kids, calm for stories, energetic for lists. Never re-upload someone else's video or song and hope a filter change makes it yours; platforms detect that, and it puts the channel at risk.",
        ],
      },
      {
        heading: "Slideshow or Studio generation?",
        paragraphs: [
          "Use the slideshow generator when clarity matters more than motion: counting, colours, vocabulary, step-by-step tips, story narration. Use Studio text-to-video or image-to-video when the movement itself is the attraction: a dancing character, a funny animal moment, a cinematic scene. Many creators combine both — generated clips for the hook and characters, slideshow scenes for teaching points — then join everything in the Editor. Starting free with slideshows is also the safest way to test a topic before spending generation credits on it.",
        ],
      },
    ],
    related: [
      { label: "Make a free slideshow", href: "/free-generator" },
      { label: "Prompt guide for Studio", href: "/guides/ai-video-prompt-guide" },
      { label: "Frequently asked questions", href: "/guides/faq" },
    ],
  },
  {
    slug: "faq",
    title: "VideoMelo AI — Frequently Asked Questions",
    description:
      "Answers about VideoMelo AI: free credits, how Studio generation and refunds work, the free editor and slideshow generator, formats, publishing AI videos, accounts, privacy and support.",
    intro:
      "Straight answers about how VideoMelo AI works, what is free, what costs credits, and what to do when something goes wrong. If your question is not here, the contact page explains how to reach us.",
    sections: [
      {
        heading: "Credits and generation",
        paragraphs: [
          "You receive 50 free credits when you sign up and can collect a 10-credit daily reward. Studio generation shows the exact credit cost before you confirm, and credits are charged only after you approve. If a generation fails, the credits are refunded — you are never charged for a video that did not generate. Memberships and credit packs are listed on the pricing page, and paid plans activate only after verified payment.",
          "Generation is real AI video (PixVerse V6 through our provider), not a demo or a stock clip with your words on it. Because each render uses real computing power, generation is credit-based rather than unlimited. The AI Editor and the slideshow generator are free with no credits because they run in your browser.",
        ],
      },
      {
        heading: "Tools and formats",
        paragraphs: [
          "Studio offers text-to-video and image-to-video. The free AI Editor trims, changes speed, adds bold text and AI captions, and exports with no watermark; editing runs in your browser and your file is not uploaded. The free slideshow generator turns a topic into a captioned, animated slideshow video, also rendered in your browser. You can make vertical 9:16 for Shorts and Reels, wide 16:9 for YouTube, and square 1:1 for social feeds, and the site is designed to work on a phone.",
        ],
      },
      {
        heading: "Publishing and rights",
        paragraphs: [
          "Creators use VideoMelo for Shorts, kids' songs, stories and product promos. You are responsible for what you publish: follow your platform's rules on disclosing AI-generated content, use music and images you have the rights to, and do not upload other people's videos as your own. Generated results can occasionally contain visual errors, so watch each clip fully before posting it, especially on channels for children.",
        ],
      },
      {
        heading: "Account, privacy and support",
        paragraphs: [
          "Your account stores your email, credit balance, transactions and saved projects so the service can work; we do not sell personal data. The privacy policy explains what is collected, where it is stored, and how to request deletion. For account help, billing questions or data requests, use the contact page. If a paid generation fails and credits were charged, those credits are refunded, and billing errors should be reported within 14 days as described in the refund policy.",
        ],
        bullets: [
          "Free: editor, slideshow generator, 50 signup credits, 10 daily credits.",
          "Credit-based: Studio AI generation, quoted before you confirm.",
          "Failed generation: credits refunded automatically.",
          "No watermark on Editor exports.",
        ],
      },
    ],
    related: [
      { label: "Pricing and credits", href: "/pricing" },
      { label: "Contact us", href: "/contact" },
      { label: "Privacy policy", href: "/privacy" },
    ],
  },
];

export function getGuide(slug: string): Guide | undefined {
  return GUIDES.find((g) => g.slug === slug);
}
