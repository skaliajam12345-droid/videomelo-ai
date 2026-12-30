export type GuideSection = { heading: string; paragraphs: string[]; bullets?: string[] };
export type Guide = {
  slug: string;
  author: string;
  published: string;
  updated: string;
  title: string;
  description: string;
  intro: string;
  sections: GuideSection[];
  related: { label: string; href: string }[];
};

export const GUIDES: Guide[] = [
  {
    slug: "how-ai-video-generator-works",
    author: "VideoMelo Team",
    published: "2026-12-30",
    updated: "2026-12-30",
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
    author: "VideoMelo Team",
    published: "2026-12-30",
    updated: "2026-12-30",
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
    author: "VideoMelo Team",
    published: "2026-12-30",
    updated: "2026-12-30",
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
    author: "VideoMelo Team",
    published: "2026-12-30",
    updated: "2026-12-30",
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
  {
    slug: "shorts-hook-first-two-seconds",
    author: "VideoMelo Team",
    published: "2026-12-30",
    updated: "2026-12-30",
    title: "The First Two Seconds: Hooking Shorts Viewers",
    description: "Why viewers swipe away in the first two seconds of a Short, and how to design a hook frame, opening caption and first scene that earns the next ten seconds.",
    intro: "Most Shorts are not lost in the middle; they are lost at the start. Viewers decide almost instantly whether to keep watching or swipe, usually before your story, song or joke has even begun. That means the first frame and the first two seconds are not decoration \u2014 they are the most valuable part of the whole video, and they deserve to be planned before anything else.",
    sections: [
      {
        heading: "What a hook actually is",
        paragraphs: [
          "A hook is a reason to stay, visible immediately. It can be a surprising action already happening, a question the viewer wants answered, a before-and-after promise, or a character in the middle of a problem. What it cannot be is a logo, a slow fade-in, an empty landscape, or a title card that explains what is about to happen. By the time a title card finishes, the swipe decision has already been made.",
          "Design your opening frame as if it were a thumbnail: one clear subject, large in the frame, an expressive moment, and a few big readable words if text helps. If someone saw only that frame with the sound off, they should already be curious.",
        ],
        bullets: [
          "Start mid-action, not before the action.",
          "One subject, large and clear, in frame one.",
          "Keep opening text to a few big words.",
          "No logos, fades or slow intros.",
        ],
      },
      {
        heading: "Building the hook scene first",
        paragraphs: [
          "When you plan a video scene by scene, write the hook scene first and generate or film it first. For an AI clip, prompt the moment of highest action or emotion rather than the setup: the cat already mid-jump, the character already reacting, the transformation already starting. Setup can be compressed into a caption or skipped entirely; viewers are good at filling in context once they are interested.",
          "Length matters too. For most Shorts, a tight 15 to 22 seconds with no dead air holds attention better than a longer cut with pauses. Trim any moment where nothing changes, and end on a frame that loops naturally back to the opening when you can \u2014 a clean loop quietly earns replays.",
        ],
      },
      {
        heading: "Checking your own hook honestly",
        paragraphs: [
          "Watch your finished video the way a stranger would: phone in hand, sound off, thumb ready. If the first two seconds do not make you curious, they will not make anyone else curious either. Change the opening frame, move the strongest moment earlier, or shorten the setup, then test again. Small changes at the start usually move results more than any change in the middle.",
        ],
      },
    ],
    related: [
      { label: "Read the prompt guide", href: "/guides/ai-video-prompt-guide" },
      { label: "Make a free slideshow video", href: "/free-generator" },
      { label: "Open AI Studio", href: "/studio" },
    ],
  },
  {
    slug: "kids-learning-video-guide",
    author: "VideoMelo Team",
    published: "2026-12-30",
    updated: "2026-12-30",
    title: "Making Kids' Learning Videos That Hold Attention",
    description: "How to make colours, numbers and alphabet videos for young children: consistent characters, one idea per scene, big clear text, real singing and safe, original content.",
    intro: "Young children learn from repetition, music and characters they recognise. A good learning video is not a slideshow of flashcards; it is a small, cheerful performance where the same friendly characters sing, move and point at exactly the thing being taught, one idea at a time. This guide explains the structure that works and the mistakes that make children (and parents) click away.",
    sections: [
      {
        heading: "One topic, consistent characters",
        paragraphs: [
          "Pick one topic per video \u2014 colours, counting to ten, or the alphabet \u2014 and teach only that. Use the same main characters in every video so children recognise them instantly; changing the cast each time throws away the familiarity you have built. When you generate scenes with AI, repeat the exact same character description in every prompt, or start each scene from the same reference image with image-to-video, so the characters stay identical from scene to scene.",
          "Change the background to match the topic \u2014 a garden for colours, a classroom for numbers \u2014 but keep the characters, their colours and their clothes the same. Consistency is what turns single videos into a channel children ask for again.",
        ],
      },
      {
        heading: "Sing it, show it, write it big",
        paragraphs: [
          "Children remember what they sing. A simple, truly sung song with a repeating pattern beats spoken lists: name the colour, show the colour filling the screen, and put the word on screen in very large, clear letters at the same moment. Whatever the lyric mentions should be visible on screen at that moment \u2014 if the song says red apple, a red apple should be there, big and unmistakable.",
          "Keep characters moving and dancing through the whole video rather than standing still next to text. Full-screen, colourful, moving scenes hold young attention far better than small characters in a corner. A friendly spoken or sung introduction that names the topic also helps parents understand instantly what the video teaches.",
        ],
        bullets: [
          "One topic per video.",
          "Same characters every time.",
          "Big clear word on screen as it is sung.",
          "Characters moving throughout, full screen.",
        ],
      },
      {
        heading: "Safety and originality",
        paragraphs: [
          "Make your own songs, characters and scenes. Copying another channel's video, music or characters risks copyright strikes and channel removal, and platforms apply stricter rules to content made for children, including limits on comments and personalised ads. Check the platform's current made-for-kids rules before publishing, mark the audience correctly, and keep everything in the video appropriate, gentle and free of anything you would not want your own child to copy.",
        ],
      },
    ],
    related: [
      { label: "Image-to-video for consistent characters", href: "/guides/image-to-video-guide" },
      { label: "How an AI video generator works", href: "/guides/how-ai-video-generator-works" },
      { label: "Try the free slideshow generator", href: "/free-generator" },
    ],
  },
  {
    slug: "ai-video-credits-and-free-limits",
    author: "VideoMelo Team",
    published: "2026-12-30",
    updated: "2026-12-30",
    title: "AI Video Credits and Free Limits, Explained Honestly",
    description: "Why AI video generation costs credits, what free tiers really include across the industry, and exactly what is free on VideoMelo AI \u2014 no unlimited-free promises.",
    intro: "Every AI video tool faces the same physics: rendering moving images with a large model costs real computing power for every second of video. That is why no honest service offers unlimited free generation. Free tiers exist so you can test quality and learn the workflow, and understanding how they work helps you plan a channel without wasting your allowance.",
    sections: [
      {
        heading: "How free tiers usually work",
        paragraphs: [
          "Across the industry, free plans typically give a small number of credits \u2014 sometimes once at signup, sometimes a small daily amount that expires if unused. Free output often carries a visible watermark, is limited to lower resolution, or is licensed for personal, non-commercial use only, which means it cannot safely be used in monetised videos. Allowances also change frequently, so a number in an old blog post or video may no longer be true; always check inside your own account before planning around it.",
          "The practical lesson is to spend free credits on tests: check whether a model keeps your character consistent, whether the motion looks right, and whether the style fits your channel, before committing to a series. Save finished, publishable work for output whose licence and watermark status you have verified.",
        ],
        bullets: [
          "Free credits are for testing, not unlimited production.",
          "Check watermark and commercial-use terms before publishing.",
          "Daily credits often expire \u2014 use them or lose them.",
          "Verify current limits in your account; they change.",
        ],
      },
      {
        heading: "What is free on VideoMelo AI",
        paragraphs: [
          "VideoMelo is built to be transparent about this. The AI Editor and the free slideshow generator run in your browser and cost no credits at all, with no watermark on Editor exports and no signup needed. Studio generation, which renders real AI motion video on a provider's computers, uses credits: every account starts with 50 free credits and receives a 10-credit daily reward. Studio always shows the exact credit cost before you confirm, charges only after you approve, and refunds credits automatically if a generation fails.",
          "That split is deliberate. Editing, captions and slideshow videos cost us almost nothing to offer, so they are free. Generation costs real money per clip, so it is priced in credits with the cost shown up front. If a site promises unlimited free AI motion video, ask what is hidden: usually a watermark, a long queue, a non-commercial licence, or a paywall after the first clip.",
        ],
      },
    ],
    related: [
      { label: "Pricing and credits", href: "/pricing" },
      { label: "Make a free slideshow video", href: "/free-generator" },
      { label: "Frequently asked questions", href: "/guides/faq" },
    ],
  },
  {
    slug: "image-to-video-guide",
    author: "VideoMelo Team",
    published: "2026-12-30",
    updated: "2026-12-30",
    title: "Image to Video: Animating a Still Picture",
    description: "How image-to-video works, why it keeps characters consistent, what makes a good starting image, and how to describe motion so the result looks natural.",
    intro: "Image-to-video starts where text-to-video cannot: with an exact picture. You supply the first frame \u2014 your character, your product, your scene \u2014 and describe how it should move. Because the starting image is fixed, colours, faces and style stay far more consistent than generating from text alone, which is why series creators rely on it.",
    sections: [
      {
        heading: "Choosing a good starting image",
        paragraphs: [
          "Use a clear, high-resolution image with one main subject and room around it for movement. A character already at the edge of the frame has nowhere to walk; a cluttered background gives the model too much to keep track of and can produce warping. Match the image shape to your target format \u2014 a vertical image for a 9:16 Short \u2014 so nothing important is cropped away.",
          "If the image contains text, expect it to distort as it moves. It is almost always better to generate clean pictures and add titles and captions afterwards in an editor, where the words stay sharp and readable.",
        ],
      },
      {
        heading: "Describing motion, not the picture",
        paragraphs: [
          "Your prompt should describe what changes, not repeat what is already visible. Say how the subject moves, how the camera moves, and what the mood is: for example, the character waves and smiles, the camera slowly pushes in, leaves drift in a gentle breeze. One main action and one camera move per clip gives the cleanest result; asking for running, jumping, spinning and a camera orbit in five seconds usually produces mush.",
          "Keep clips short and chain them. A story built from several short, clean scenes joined in an editor looks far better than one long clip where the character slowly melts. Reuse the same reference image for each scene of a series so the character stays identical throughout.",
        ],
        bullets: [
          "Describe motion and camera, not the static scene.",
          "One action, one camera move per clip.",
          "Reuse the same reference image across a series.",
          "Add text later in the editor, not in the image.",
        ],
      },
      {
        heading: "Honest limits",
        paragraphs: [
          "Image-to-video cannot invent what the picture does not contain: the back of a character, a room behind a wall, or perfect hands in fast motion may still come out wrong. Check every clip before building on it, and treat a failed or ugly result as information \u2014 simplify the motion, shorten the clip, or choose a cleaner starting image. On VideoMelo, failed Studio generations refund their credits, so a technical failure never costs you.",
        ],
      },
    ],
    related: [
      { label: "Open AI Studio", href: "/studio" },
      { label: "Read the prompt guide", href: "/guides/ai-video-prompt-guide" },
      { label: "Kids' learning video guide", href: "/guides/kids-learning-video-guide" },
    ],
  },
  {
    slug: "captions-and-on-screen-text",
    author: "VideoMelo Team",
    published: "2026-12-30",
    updated: "2026-12-30",
    title: "Captions and On-Screen Text That People Actually Read",
    description: "Why most short video is watched on mute, how to write captions that carry the story, and the size, timing and placement rules that keep text readable on a phone.",
    intro: "A large share of short-form video is watched with the sound off \u2014 on a bus, at work, next to a sleeping child. If your story only works with audio, a silent viewer sees moving pictures with no meaning and swipes away. Captions and well-placed on-screen text are how a video survives mute, and they also help viewers who are deaf or hard of hearing follow along.",
    sections: [
      {
        heading: "Write captions for the eye, not the ear",
        paragraphs: [
          "On-screen text should be shorter than speech. A few big words per line, appearing exactly when the moment happens, beats a paragraph of small subtitles. Put the hook words in the first frame, label each new scene or step as it starts, and end with one clear question or line that invites a comment. If a viewer reads only your captions, they should still understand the whole video.",
          "Keep text away from the edges of the frame, where platform buttons, titles and progress bars sit. The safe area is roughly the middle of the screen; text placed at the very bottom is often covered by the caption and username overlay.",
        ],
        bullets: [
          "Few words, very large, high contrast.",
          "Text appears when the moment happens.",
          "Keep text in the middle safe area.",
          "Hook words in frame one; question at the end.",
        ],
      },
      {
        heading: "Timing and style",
        paragraphs: [
          "Match text timing to the action or lyric it belongs to \u2014 text that arrives early spoils the moment, and text that arrives late confuses. One consistent style across a series (same font feel, same colours, same position) makes your videos recognisable in a feed before the viewer reads a word. Avoid covering the main subject's face or the action itself; if the text and the subject fight for the same space, move the text or shrink the scene, never hide the point of the video.",
          "In VideoMelo's free Editor you can add bold text and captions, adjust timing, and export with no watermark, all in your browser. Adding text in the editor rather than asking an AI model to draw it keeps every letter sharp and spelled correctly.",
        ],
      },
    ],
    related: [
      { label: "Open the free Editor", href: "/editor" },
      { label: "The first two seconds", href: "/guides/shorts-hook-first-two-seconds" },
      { label: "Slideshow video guide", href: "/guides/slideshow-video-guide" },
    ],
  },
  {
    slug: "publish-checklist-copyright-ai-disclosure",
    author: "VideoMelo Team",
    published: "2026-12-30",
    updated: "2026-12-30",
    title: "Before You Publish: Copyright, AI Disclosure and Quality Checks",
    description: "A practical pre-publish checklist for AI video creators: original content, music and clip licences, platform AI-disclosure rules, and a final quality pass.",
    intro: "Publishing is where good videos get into trouble. A clip with the wrong licence, music you do not have rights to, or missing AI disclosure can mean a claim, a strike, or a removed video \u2014 sometimes weeks later, after it has started to grow. A five-minute check before you press publish protects the whole channel.",
    sections: [
      {
        heading: "Originality and licences",
        paragraphs: [
          "Publish content you made or have a clear licence to use. Re-uploading, dubbing, or lightly editing someone else's video \u2014 changing colours, speed or sound to dodge detection \u2014 is still copying, and platforms treat it that way. The same applies to music: use tracks from the platform's own audio library or music you have licensed, and check whether a free AI tool's output is actually licensed for commercial, monetised use before putting it in a video you earn from. Watermarked or non-commercial free output is for testing, not publishing.",
          "Keep a simple record of where each clip, image and track came from and what its licence allows. If you cannot point to the permission, do not publish it.",
        ],
        bullets: [
          "Your own content or a clear licence \u2014 nothing else.",
          "Music from the platform library or licensed tracks.",
          "Check free-tier output licence before monetised use.",
          "Keep a source and licence note per video.",
        ],
      },
      {
        heading: "AI disclosure and platform rules",
        paragraphs: [
          "Platforms increasingly require creators to disclose realistic AI-generated or AI-altered content, and rules differ by platform and content type, with stricter requirements for content made for children. Read the current disclosure rules where you publish and follow them exactly; honest labelling protects your channel and your viewers. Also check the ordinary things: correct audience setting, an accurate title that matches the video, and no misleading thumbnail promises the video does not keep.",
        ],
      },
      {
        heading: "The final quality pass",
        paragraphs: [
          "Watch the finished video once, start to finish, on your phone, with sound off and then with sound on. Check the first frame hooks, captions are readable and correctly timed, characters stay consistent, nothing important is covered by text or platform buttons, and the ending loops or lands cleanly. Fixing one visible flaw before publishing is worth more than any optimisation after.",
        ],
      },
    ],
    related: [
      { label: "Credits and free limits explained", href: "/guides/ai-video-credits-and-free-limits" },
      { label: "Terms of service", href: "/terms" },
      { label: "Frequently asked questions", href: "/guides/faq" },
    ],
  },
];

export function getGuide(slug: string): Guide | undefined {
  return GUIDES.find((g) => g.slug === slug);
}
