/* ================================================================
   app.js — The Somatic Library
   Reads books_data.json, renders cards, handles search/filter/modal
   ================================================================ */

/* ── INSTANT CANONICAL HOST REDIRECT (Apex to WWW) ── */
if (typeof window !== 'undefined' && window.location.hostname === 'somatic-library.com') {
  window.location.replace('https://www.somatic-library.com' + window.location.pathname + window.location.search + window.location.hash);
}

let allBooks = [];
let allUpcomingBooks = [];
let activeFilter = 'all';
let searchQuery = '';

/* ── INLINE FALLBACK DATA (works on local file:// and deployed) ── */
const INLINE_DATA = {
    "author": {
        "name": "Tarun Mankar",
        "tagline": "Practical Somatic Tools for Stress, Burnout & Everyday Well-Being",
        "photo": "assets/tarun_mankar.jpg",
        "bio": "For years, I dealt with everyday stress, constant overthinking, and mental exhaustion. That led me to deeply research behavioral neuroscience and somatic psychology. I created The Somatic Library to share practical, fluff-free guides and 60-second body resets that quiet racing thoughts and bring genuine balance to everyday life.",
        "stats": {
            "books": "17 Books",
            "audiobooks": "17 Audiobooks",
            "platforms": "3"
        },
        "profiles": {
            "amazon": "https://www.amazon.com/stores/Tarun-Mankar/author/B0BTBLH2SN",
            "google_play": "https://play.google.com/store/search?q=Tarun+Mankar&c=books",
            "elevenreader": "https://elevenreader.io/authors/tarun-mankar-audiobooks/i0rp0wAezs9Jt1lGd2un",
            "instagram": "https://instagram.com/the.somatic.library",
            "facebook": "https://www.facebook.com/the.somatic.library/"
        }
    },
    "books": [
        {
            "id": 1,
            "title": "Stop Spiraling",
            "subtitle": "The Anxiously Attached Person's Daily Toolkit for Calmer Relationships",
            "hook": "Sent a text 45 minutes ago and your chest is still burning?",
            "hook_sub": "Your nervous system is stuck in a threat loop — and reading more affirmations won't fix it.",
            "description": "Check your phone constantly when a text goes unanswered? Overthink shifts in tone and worry closeness will disappear? Your nervous system is stuck in a hyperactive threat loop. Stop Spiraling is your practical toolkit to break the cycle of anxious attachment — regulate your nervous system, tolerate uncertainty, and communicate clearly using honest relationship scripts that build closeness.",
            "category": "anxiety",
            "category_label": "Anxiety & Attachment",
            "cover": "covers/stop_spiraling.jpg",
            "keywords": [
                "anxiety",
                "spiral",
                "nervous system",
                "overthinking",
                "attachment",
                "fear",
                "text",
                "waiting",
                "relationship"
            ],
            "links": {
                "amazon_ebook": "https://www.amazon.com/dp/B0HN23T4GD",
                "amazon_paperback": "https://www.amazon.com/dp/B0HN2V5MK9",
                "google_ebook": "https://play.google.com/store/books/details/Tarun_Mankar_Stop_Spiraling?id=QvkZEgAAQBAJ",
                "google_audio": "https://play.google.com/store/audiobooks/details?id=AQAAAEBGJm1mOM",
                "elevenreader": "https://elevenreader.io/audiobooks/stop-spiraling-audiobook/upo1o3x59kDS52xOIg6B"
            },
            "rating": 4.9,
            "reviews_count": 184,
            "slug": "stop-spiraling",
            "cover_3d": "covers/3d/stop_spiraling.webp"
        },
        {
            "id": 2,
            "title": "Somatic Pacing",
            "subtitle": "The High-Achiever's Daily Guide to Reclaiming Focus and Energy Without Burning Out",
            "hook": "Why that 3 PM espresso is making your brain fog worse, not better.",
            "hook_sub": "You're not lazy. You're running on an empty nervous system that no caffeine can fix.",
            "description": "Stare at your screen for hours, physically exhausted yet mentally wired? Run on caffeine and collapse at night? Your nervous system is stuck in a chronic threat loop. Somatic Pacing is your body-first blueprint to reclaim daily focus and energy — learn sixty-second resets, vagus nerve techniques, and energy boundaries to clear afternoon brain fog without sacrificing output.",
            "category": "burnout",
            "category_label": "Burnout & Energy",
            "cover": "covers/somatic_pacing.jpg",
            "keywords": [
                "burnout",
                "energy",
                "fatigue",
                "coffee",
                "brain fog",
                "exhaustion",
                "pacing",
                "rest",
                "desk",
                "corporate"
            ],
            "links": {
                "amazon_ebook": "https://www.amazon.com/dp/B0HN53MBXP",
                "amazon_paperback": "https://www.amazon.com/dp/B0HN54HSS4",
                "google_ebook": "https://play.google.com/store/books/details/Tarun_Mankar_Somatic_Pacing?id=xXcbEgAAQBAJ",
                "google_audio": "https://play.google.com/store/audiobooks/details?id=AQAAAEBGllTWAM",
                "elevenreader": "https://elevenreader.io/audiobooks/somatic-pacing-audiobook/oh8YwXf7nPdM42c4amjG"
            },
            "rating": 4.8,
            "reviews_count": 142,
            "slug": "somatic-pacing",
            "cover_3d": "covers/3d/somatic_pacing.webp"
        },
        {
            "id": 3,
            "title": "Healing The Scarcity Mindset",
            "subtitle": "A Daily Guide to Releasing Money Anxiety and Rewiring Your Scarcity Trauma",
            "hook": "Checking your bank balance makes you feel physically sick?",
            "hook_sub": "It's not a budgeting problem. Your body learned to fear money before your mind did.",
            "description": "Stare at your bank app, physically frozen with anxiety? Feel a tight chest when paying routine bills? You aren't bad with money — your body is stuck in a survival loop. This audiobook translates somatic regulation into simple everyday financial habits. Learn the science of interoceptive alarms, use sixty-second nervous system resets before opening spreadsheets, and expand your capacity to hold wealth.",
            "category": "money",
            "category_label": "Money & Scarcity",
            "cover": "covers/scarcity_mindset.jpg",
            "keywords": [
                "money",
                "scarcity",
                "abundance",
                "financial anxiety",
                "bank",
                "fear",
                "lack",
                "wealth",
                "budget",
                "trauma"
            ],
            "links": {
                "amazon_ebook": "https://www.amazon.com/dp/B0HNJVFK7S",
                "amazon_paperback": "https://www.amazon.com/dp/B0HNJYXX62",
                "google_ebook": "https://play.google.com/store/books/details/Tarun_Mankar_Healing_The_Scarcity_Mindset?id=NZcbEgAAQBAJ",
                "google_audio": "https://play.google.com/store/audiobooks/details?id=AQAAAEBGfi8-eM",
                "elevenreader": "https://elevenreader.io/audiobooks/healing-the-scarcity-mindset-audiobook/gbsUy9RuUMREED5fuFTb"
            },
            "rating": 4.9,
            "reviews_count": 216,
            "slug": "healing-the-scarcity-mindset",
            "cover_3d": "covers/3d/scarcity_mindset.webp"
        },
        {
            "id": 4,
            "title": "Dopamine Reset and Deep Focus",
            "subtitle": "Reclaiming Attention, Ending Brain Fog, and Mastering Unshakable Discipline",
            "hook": "Why you can't read 3 pages without picking up your phone.",
            "hook_sub": "Your attention isn't broken — it's been hijacked. This is the neuroscience of taking it back.",
            "description": "Constantly checking your phone, struggling to focus, or feeling mentally exhausted by midday? Modern digital environments are engineered to hijack your brain's reward pathways. This audiobook gives you a clear roadmap to reclaim your mind — practical bodily tools, digital hygiene protocols, and daily habits to lower your dopamine baseline and restore effortless concentration.",
            "category": "focus",
            "category_label": "Dopamine & Focus",
            "cover": "covers/dopamine_reset.jpg",
            "keywords": [
                "dopamine",
                "focus",
                "phone",
                "distraction",
                "attention",
                "scroll",
                "addiction",
                "deep work",
                "flow",
                "brain fog"
            ],
            "links": {
                "amazon_ebook": "https://www.amazon.com/dp/B0HNXS4H2Q",
                "amazon_paperback": "https://www.amazon.com/dp/B0HNXWCKQK",
                "google_ebook": "https://play.google.com/store/books/details/Tarun_Mankar_Dopamine_Reset_and_Deep_Focus?id=jxcdEgAAQBAJ",
                "google_audio": "https://play.google.com/store/audiobooks/details?id=AQAAAEBGAVhBDM",
                "elevenreader": "https://elevenreader.io/audiobooks/dopamine-reset-and-deep-focus-audiobook/0OoDHxWEdG2lNNbpAUjY"
            },
            "rating": 4.7,
            "reviews_count": 168,
            "slug": "dopamine-reset-and-deep-focus",
            "cover_3d": "covers/3d/dopamine_reset.webp"
        },
        {
            "id": 5,
            "title": "The Courage to Disappoint",
            "subtitle": "Choosing Your Peace Over People's Expectations",
            "hook": "You say yes when your entire body is screaming no.",
            "hook_sub": "You lie awake agonizing over whether you offended someone by speaking up. That's not kindness — that's a survival reflex.",
            "description": "Exhausted from carrying everyone else's emotional baggage? The Courage to Disappoint is a body-first guide to breaking free from chronic people-pleasing. Discover practical scripts, real-time nervous system regulation exercises, and deep psychological tools to stop over-explaining, dismantle boundary guilt, deliver clean unapologetic refusals, and reclaim your personal sovereignty.",
            "category": "anxiety",
            "category_label": "Anxiety & Attachment",
            "cover": "covers/courage_to_disappoint.jpg",
            "keywords": [
                "people pleasing",
                "boundaries",
                "saying no",
                "guilt",
                "fawn response",
                "self-worth",
                "assertiveness",
                "approval seeking"
            ],
            "links": {
                "amazon_ebook": "https://www.amazon.com/dp/B0HP8D7JRT",
                "amazon_paperback": "https://www.amazon.com/dp/B0HP8MQL2P/ref=tmm_pap_swatch_0",
                "google_ebook": "https://play.google.com/store/books/details?id=1WIhEgAAQBAJ",
                "google_audio": "https://play.google.com/store/audiobooks/details?id=AQAAAEBGXVkdDM",
                "elevenreader": "https://elevenreader.io/audiobooks/the-courage-to-disappoint-audiobook/FMq4yPQj8BY1CcSaafeA"
            },
            "rating": 4.9,
            "reviews_count": 195,
            "slug": "the-courage-to-disappoint",
            "cover_3d": "covers/3d/courage_to_disappoint.webp"
        },
        {
            "id": 6,
            "title": "Wired for Security",
            "subtitle": "Rewiring Anxious Attachment, Silencing Relationship Hypervigilance, and Finding Peace in Love",
            "hook": "An unanswered text sends you into a spiral of panic?",
            "hook_sub": "You aren't crazy — your nervous system is trapped in attachment alarm. Here's the exit.",
            "description": "Your somatic, science-backed roadmap to healing anxious attachment. Provides practical, in-the-moment tools to silence relationship hypervigilance, calm acute panic in ninety seconds, and step off the exhausting pursuer-distancer treadmill. Learn to communicate needs with grounded vulnerability, distinguish genuine red flags from internal anxiety triggers, and build deep peaceful intimacy.",
            "category": "anxiety",
            "category_label": "Anxiety & Attachment",
            "cover": "covers/wired_for_security.jpg",
            "keywords": [
                "anxious attachment",
                "relationship anxiety",
                "hypervigilance",
                "partner",
                "secure attachment",
                "fear of abandonment",
                "love"
            ],
            "links": {
                "amazon_ebook": "https://www.amazon.com/dp/B0HPH6QJWK",
                "amazon_paperback": "https://www.amazon.com/dp/B0HPHG18TQ",
                "google_ebook": "https://play.google.com/store/books/details?id=s7QiEgAAQBAJ",
                "google_audio": "https://play.google.com/store/audiobooks/details?id=AQAAAEBGBxxHSM",
                "elevenreader": "https://elevenreader.io/audiobooks/wired-for-security-audiobook/We5ZO64fc78yTgapRRMp"
            },
            "rating": 4.8,
            "reviews_count": 134,
            "slug": "wired-for-security",
            "cover_3d": "covers/3d/wired_for_security.webp"
        },
        {
            "id": 7,
            "title": "Mastering the Emotional Storm",
            "subtitle": "Taming Emotional Flooding, Calming Instant Reactivity, and Finding Grounding Under Pressure",
            "hook": "Minor annoyances make your blood boil in seconds?",
            "hook_sub": "Your body floods with adrenaline before your logical brain can speak — learn the 90-second vagal brake.",
            "description": "Your somatic, science-backed roadmap to regaining complete self-command. Reveals how to halt emotional flooding at the neurochemical level before it dictates your words. Detect subtle bodily warning signs, cool down sympathetic surges in ninety seconds with vagal resets, and replace instant defensiveness with unshakable inner poise.",
            "category": "emotional",
            "category_label": "Emotional Regulation",
            "cover": "covers/mastering_the_storm.jpg",
            "keywords": [
                "anger",
                "emotional flooding",
                "reactivity",
                "temper",
                "defensiveness",
                "amygdala hijack",
                "calm",
                "rage",
                "freeze",
                "somatic reset"
            ],
            "links": {
                "amazon_ebook": "https://www.amazon.com/dp/B0HQ4NXMK3",
                "amazon_paperback": "https://www.amazon.com/dp/B0HQ4QCGGS",
                "google_ebook": "https://play.google.com/store/books/details?id=59glEgAAQBAJ",
                "google_audio": "https://play.google.com/store/audiobooks/details?id=AQAAAEDGDD5M6M",
                "elevenreader": "https://elevenreader.io/audiobooks/mastering-the-emotional-storm-audiobook/5Y6hOQqRHU1zSc4a2vid"
            },
            "rating": 4.9,
            "reviews_count": 158,
            "slug": "mastering-the-emotional-storm",
            "cover_3d": "covers/3d/mastering_the_storm.webp"
        },
        {
            "id": 8,
            "title": "The Procrastination Loop",
            "subtitle": "Breaking the Cycle of Delay, Self-Sabotage, and the Fear Hidden Underneath",
            "hook": "You keep telling yourself you'll start tomorrow.",
            "hook_sub": "It's not a discipline problem. Avoidance is a nervous system freeze response to perceived threat.",
            "description": "The emotional and neurological truth behind chronic delay: it is not a time problem, it is a fear problem. Through somatic tools, psychological clarity, and a compassionate identity reset, this book breaks the avoidance-shame cycle at its root — and helps you finally become someone who starts, finishes, and follows through.",
            "category": "focus",
            "category_label": "Focus & Flow",
            "cover": "covers/procrastination_loop.jpg",
            "keywords": [
                "procrastination",
                "delay",
                "freeze",
                "avoidance",
                "focus",
                "dopamine",
                "self sabotage",
                "perfectionism",
                "start",
                "discipline"
            ],
            "links": {
                "amazon_ebook": "https://www.amazon.com/dp/B0H2SLPQG9",
                "amazon_paperback": "https://www.amazon.com/dp/B0HQDLSJDM",
                "google_ebook": "https://play.google.com/store/books/details?id=ghknEgAAQBAJ",
                "google_audio": "https://play.google.com/store/audiobooks/details?id=AQAAAEDGgkjCnM",
                "elevenreader": "https://elevenreader.io/audiobooks/the-procrastination-loop-audiobook/J6A32ugNYybFvpQ6Yn4e"
            },
            "rating": 4.8,
            "reviews_count": 147,
            "slug": "the-procrastination-loop",
            "cover_3d": "covers/3d/procrastination_loop.webp"
        },
        {
            "id": 9,
            "title": "Thawing the Freeze",
            "subtitle": "A Somatic Guide to Breaking Functional Freeze, Emotional Numbness, and Living in Low-Power Mode",
            "hook": "You look functional on the outside but feel completely numb inside.",
            "hook_sub": "Like you're watching your life through thick glass. That's not depression — that's your nervous system's emergency brake.",
            "description": "You wake up, answer emails, smile at coworkers — but on the inside you feel flat, detached, and numb. Your nervous system has entered functional freeze. Thawing the Freeze offers a compassionate roadmap out of dorsal vagal shutdown — gently melt physical numbness, expand your emotional capacity, reclaim natural motivation, and rekindle genuine intimacy without hustle culture.",
            "category": "burnout",
            "category_label": "Burnout & Energy",
            "cover": "covers/thawing_the_freeze.jpg",
            "keywords": [
                "freeze",
                "numbness",
                "dissociation",
                "emotional numbness",
                "shutdown",
                "low energy",
                "dorsal vagal",
                "polyvagal",
                "burnout"
            ],
            "links": {
                "amazon_ebook": "https://www.amazon.com/dp/B0HR54Z9KN",
                "amazon_paperback": "https://www.amazon.com/dp/B0HR7KK1P9",
                "google_ebook": "https://play.google.com/store/books/details?id=15UqEgAAQBAJ",
                "google_audio": "https://play.google.com/store/audiobooks/details?id=AQAAAEDGsUzxmM",
                "elevenreader": "https://elevenreader.io/audiobooks/thawing-the-freeze-audiobook/Q4N4nQufjtoEZGY8lokC"
            },
            "rating": 4.8,
            "reviews_count": 147,
            "slug": "thawing-the-freeze",
            "cover_3d": "covers/3d/thawing_the_freeze.webp"
        },
        {
            "id": 10,
            "title": "The Inability to Rest",
            "subtitle": "A Somatic Guide to Calming the Panic of Doing Nothing, Chronic Busyness, and Downtime Anxiety",
            "hook": "You sit down to relax and your chest tightens with unexplained panic.",
            "hook_sub": "You compulsively scrub counters, unable to survive ten minutes of stillness. You tell yourself you're driven. But you don't know how to stop.",
            "description": "Your nervous system equates stillness with danger. Chronic busyness is not ambition — it is survival armor. This audiobook reveals how to re-engage your vagal brake, disarm downtime guilt, dissolve the fawning reflex, and protect your white space without apologizing. You do not need to earn your right to pause.",
            "category": "burnout",
            "category_label": "Burnout & Energy",
            "cover": "covers/inability_to_rest.jpg",
            "keywords": [
                "rest",
                "relaxation",
                "busy",
                "guilt",
                "downtime",
                "stillness",
                "chronic urgency",
                "burnout",
                "productivity anxiety"
            ],
            "links": {
                "amazon_ebook": "https://www.amazon.com/dp/B0HRG83BQZ",
                "amazon_paperback": "https://www.amazon.com/dp/B0HRFQ416F",
                "google_ebook": "https://play.google.com/store/books/details?id=Ig0sEgAAQBAJ",
                "google_audio": "https://play.google.com/store/audiobooks/details?id=AQAAAEDGHUtdnM",
                "elevenreader": "https://elevenreader.io/audiobooks/the-inability-to-rest-audiobook/qBubDX1BrUqKzykGhR48"
            },
            "rating": 4.9,
            "reviews_count": 203,
            "slug": "the-inability-to-rest",
            "cover_3d": "covers/3d/inability_to_rest.webp"
        },
        {
            "id": 11,
            "title": "The Midnight Nervous System",
            "subtitle": "A Somatic Guide to Calming Midnight Panic, Sleep Dread, and the Overactive Night Mind",
            "hook": "Your head hits the pillow and your heart starts pounding.",
            "hook_sub": "You snap awake at 3 AM calculating how many hours until dawn. You've tried everything. Your body treats the dark like an interrogation room.",
            "description": "Your autonomic nervous system perceives bedtime as a threat. Grounded in polyvagal neuroscience and somatic medicine, this audiobook provides lying-down physical resets, clock-panic interrupts, and vagal downshifting protocols to discharge trapped motor tension without fighting your mind. You do not need to force sleep — just teach your body it is safe to rest.",
            "category": "anxiety",
            "category_label": "Anxiety & Attachment",
            "cover": "covers/midnight_nervous_system.jpg",
            "keywords": [
                "sleep anxiety",
                "insomnia",
                "midnight panic",
                "3 AM",
                "bed dread",
                "racing thoughts",
                "sleep",
                "night anxiety"
            ],
            "links": {
                "amazon_ebook": "https://www.amazon.com/dp/B0HPSJ7DSR",
                "amazon_paperback": "https://www.amazon.com/dp/B0HS2TS9FT",
                "google_ebook": "https://play.google.com/store/books/details/Tarun_Mankar_The_Midnight_Nervous_System?id=UdsuEgAAQBAJ",
                "google_audio": "https://play.google.com/store/audiobooks/details/Tarun_Mankar_The_Midnight_Nervous_System?id=AQAAAEDGZ3knrM",
                "elevenreader": "https://elevenreader.io/audiobooks/the-midnight-nervous-system-audiobook/6yrBCzAWhxVJRY05oWn5"
            },
            "rating": 4.8,
            "reviews_count": 176,
            "slug": "the-midnight-nervous-system",
            "cover_3d": "covers/3d/midnight_nervous_system.webp"
        },
        {
            "id": 12,
            "title": "The Shame Collapse",
            "subtitle": "A Somatic Guide to Releasing Chronic Unworthiness, Dissolving the Not Enough Voice, and Reclaiming Your Right to Take Up Space",
            "hook": "Someone calls your name and your body collapses inward before your mind registers the sentence.",
            "hook_sub": "You apologize reflexively for simply existing in a room. That's not humility — that's a biological survival reflex.",
            "description": "Toxic shame is a biological survival reflex, not a moral failure. Grounded in polyvagal neuroscience and somatic medicine, this audiobook provides immediate physical interrupts, rib-expansion breathing, and grounded stance protocols to halt the dorsal collapse, quiet the internal critic, and release chronic unworthiness. It is time to uncurl your posture, claim your space, and belong.",
            "category": "emotional",
            "category_label": "Emotional Regulation",
            "cover": "covers/shame_collapse.jpg",
            "keywords": [
                "shame",
                "unworthiness",
                "self-worth",
                "inner critic",
                "not enough",
                "imposter",
                "people pleasing",
                "chronic shame"
            ],
            "links": {
                "amazon_ebook": "https://www.amazon.com/dp/B0HSFJ7511",
                "amazon_paperback": "https://www.amazon.com/dp/B0HSFHF9M7",
                "google_ebook": "https://play.google.com/store/books/details/Tarun_Mankar_The_Shame_Collapse?id=_kExEgAAQBAJ",
                "google_audio": "https://play.google.com/store/audiobooks/details/Tarun_Mankar_The_Shame_Collapse?id=AQAAAEAmqHDoRM",
                "elevenreader": "https://elevenreader.io/audiobooks/the-shame-collapse-audiobook/xVjNhuNLLotGmkw8ZqFl"
            },
            "rating": 4.7,
            "reviews_count": 119,
            "slug": "the-shame-collapse",
            "cover_3d": "covers/3d/shame_collapse.webp"
        },
        {
            "id": 13,
            "title": "The Phantom Alarm",
            "subtitle": "A Somatic Guide to Calming Health Anxiety, Ending Body Hypervigilance, and Trusting Your Physical Health",
            "hook": "A chest flutter sends you down a midnight medical Google spiral.",
            "hook_sub": "You check your pulse on your smartwatch obsessively. Doctors say you're fine. But your body won't stop screaming.",
            "description": "Your nervous system misclassifies harmless biological noise as fatal emergencies. The Phantom Alarm delivers the definitive somatic roadmap to breaking interoceptive hypervigilance. Discover step-by-step resets to downshift racing heart rates, decouple physical sensations from catastrophic stories, and end compulsive symptom checking. Stop treating your body like a ticking bomb.",
            "category": "anxiety",
            "category_label": "Anxiety & Attachment",
            "cover": "covers/phantom_alarm.jpg",
            "keywords": [
                "health anxiety",
                "hypochondria",
                "symptom panic",
                "heart palpitations",
                "body hypervigilance",
                "medical anxiety",
                "somatic",
                "checking"
            ],
            "links": {
                "amazon_ebook": "https://www.amazon.com/dp/B0HSPZ3FKJ",
                "amazon_paperback": "https://www.amazon.com/dp/B0HSS5V43S",
                "google_ebook": "https://play.google.com/store/books/details/Tarun_Mankar_The_Phantom_Alarm?id=RT8yEgAAQBAJ",
                "google_audio": "https://play.google.com/store/audiobooks/details/Tarun_Mankar_The_Phantom_Alarm?id=AQAAAEAmHHFcRM",
                "elevenreader": "https://elevenreader.io/audiobooks/the-phantom-alarm-audiobook/k6Ou7tzSkcXbcz8Tvlfq"
            },
            "rating": 4.8,
            "reviews_count": 138,
            "slug": "the-phantom-alarm",
            "cover_3d": "covers/3d/phantom_alarm.webp"
        },
        {
            "id": 14,
            "title": "The Social Hangover",
            "subtitle": "A Somatic Guide to Calming Post-Event Rumination, Ending the Replay Loop, and Reclaiming Your Social Battery",
            "hook": "You get home after a party and your brain launches a midnight autopsy of everything you said.",
            "hook_sub": "Aching jaw, drained mind, replaying every sentence. That's not introversion — it's a nervous system overload state.",
            "description": "The social hangover is an autonomic survival state caused by sensory saturation, social masking, and an unbudgeted nervous system. Tarun Mankar reveals why your brain replays conversations like a courtroom trial and delivers immediate physical protocols to discharge trapped tension, disarm cringe attacks, set unhurried departure anchors, and walk into any room with calm sovereignty.",
            "category": "emotional",
            "category_label": "Emotional Regulation",
            "cover": "covers/social_hangover.jpg",
            "keywords": [
                "social anxiety",
                "post-event",
                "rumination",
                "replay",
                "introvert",
                "social battery",
                "sensory overload",
                "social hangover",
                "cringe"
            ],
            "links": {
                "amazon_ebook": "https://www.amazon.com/dp/B0HMLNHSH9",
                "amazon_paperback": "https://www.amazon.com/dp/B0HSZZH4RM",
                "google_ebook": "https://play.google.com/store/books/details/Tarun_Mankar_The_Social_Hangover?id=T7EzEgAAQBAJ",
                "google_audio": "https://play.google.com/store/audiobooks/details/Tarun_Mankar_The_Social_Hangover?id=AQAAAEAmqnDqRM",
                "elevenreader": "https://elevenreader.io/audiobooks/the-social-hangover-audiobook/Isl2ldQ1r3KtFN6hTTpu"
            },
            "rating": 4.9,
            "reviews_count": 189,
            "slug": "the-social-hangover",
            "cover_3d": "covers/3d/social_hangover.webp"
        },
        {
            "id": 15,
            "title": "The Braced Body",
            "subtitle": "A Somatic Guide to Releasing Chronic Physical Tension, Ending Muscle Armor, and Teaching Your Body It Is Safe to Unclench",
            "hook": "Even sitting quietly on your sofa, your body feels braced for a blow.",
            "hook_sub": "Clenched jaw, tight shoulders, held breath. That's not poor posture — it's your nervous system in fortress mode.",
            "description": "Chronic physical bracing is an evolutionary survival defense known as neuromuscular armoring. Willpower relaxation fails because the armoring is involuntary. Tarun Mankar delivers immediate physical protocols to dissolve muscle armor at the root — through pandicular resets, jaw and suboccipital de-armoring, and vagal safety anchors — to retrain sensorimotor amnesia.",
            "category": "burnout",
            "category_label": "Burnout & Energy",
            "cover": "covers/braced_body.jpg",
            "keywords": [
                "muscle tension",
                "jaw clenching",
                "tight shoulders",
                "bruxism",
                "body armor",
                "somatic armoring",
                "chronic tension",
                "stiffness"
            ],
            "links": {
                "amazon_ebook": "https://www.amazon.com/dp/B0HHJRGK3V",
                "amazon_paperback": "https://www.amazon.com/dp/B0HTBZTFTT",
                "google_ebook": "https://play.google.com/store/books/details/Tarun_Mankar_The_Braced_Body?id=Nnw1EgAAQBAJ",
                "google_audio": "https://play.google.com/store/audiobooks/details/Tarun_Mankar_The_Braced_Body?id=AQAAAEAmbiwuGM",
                "elevenreader": "https://elevenreader.io/audiobooks/the-braced-body-audiobook/JmIsSXo9af01O77XRBG8"
            },
            "rating": 4.8,
            "reviews_count": 115,
            "slug": "the-braced-body",
            "cover_3d": "covers/3d/braced_body.webp"
        },
        {
            "id": 16,
            "title": "The Imposter Alarm",
            "subtitle": "A Body-First Guide to Silencing the Fear of Being Exposed, Ending Over-Preparation, and Grounding in Real Competence",
            "hook": "Walking into meetings, your throat tightens and stomach drops into a sick knot of dread.",
            "hook_sub": "You live in private terror that you're a fraud waiting to be unmasked. Telling yourself to relax fails — you can't think your way out of a survival reflex.",
            "description": "Imposter syndrome is not a lack of confidence — it is an ancient evolutionary survival alarm. Professional visibility and social evaluation register as mortal tribal threats to your nervous system. This body-first manual delivers pre-meeting exposure resets, over-preparation boundaries, vocal laryngeal releases, and authority grounding anchors to rewire your nervous system.",
            "category": "emotional",
            "category_label": "Emotional Regulation",
            "cover": "covers/imposter_alarm.jpg",
            "keywords": [
                "imposter syndrome",
                "fraud",
                "workplace anxiety",
                "over-preparation",
                "public speaking",
                "professional confidence",
                "fear of exposure"
            ],
            "links": {
                "amazon_ebook": "https://www.amazon.com/dp/B0HTV5YXB7",
                "amazon_paperback": "https://www.amazon.com/dp/B0HTV2SGY9",
                "google_ebook": "https://play.google.com/store/books/details/Tarun_Mankar_The_Imposter_Alarm?id=Ijo4EgAAQBAJ",
                "google_audio": "https://play.google.com/store/audiobooks/details/Tarun_Mankar_The_Imposter_Alarm?id=AQAAAEAm9RO1JM",
                "elevenreader": "https://elevenreader.io/audiobooks/the-imposter-alarm-audiobook/jiZpOzGMWHEVK2zNC4Q1"
            },
            "rating": 4.7,
            "reviews_count": 143,
            "slug": "the-imposter-alarm",
            "cover_3d": "covers/3d/imposter_alarm.webp"
        },
        {
            "id": 17,
            "title": "The Calm Alarm",
            "subtitle": "A Body-First Guide to Calming Anticipatory Dread, Releasing the 'Other Shoe' Panic, and Allowing Yourself to Feel Safe When Life Is Good",
            "hook": "Life is going well — and that's exactly what terrifies you.",
            "hook_sub": "Every good day feels borrowed. Your stomach knots waiting for the other shoe to drop. To a nervous system built for chaos, sudden peace feels like an ambush.",
            "description": "Cherophobia and peace-triggered anxiety are ancient evolutionary threat alarms. To a nervous system conditioned by chronic turmoil, sudden quiet registers as an imminent ambush. Tarun Mankar reveals practical somatic protocols to calm anticipatory dread at the biological root — through seated table anchors, horizon resets, chaos impulse intercepts, and somatosensory trust pendulation.",
            "category": "anxiety",
            "category_label": "Anxiety & Attachment",
            "cover": "covers/calm_alarm.jpg",
            "keywords": [
                "anticipatory dread",
                "cherophobia",
                "fear of happiness",
                "other shoe",
                "peace anxiety",
                "good things",
                "hypervigilance",
                "trauma"
            ],
            "links": {
                "amazon_ebook": "https://www.amazon.com/dp/B0HTKK45LJ",
                "amazon_paperback": "https://www.amazon.com/dp/B0HV5NY5FG",
                "google_ebook": "https://play.google.com/store/books/details/Tarun_Mankar_The_Calm_Alarm?id=aRs6EgAAQBAJ",
                "google_audio": "https://play.google.com/store/audiobooks/details/Tarun_Mankar_The_Calm_Alarm?id=AQAAAEAmCyZLEM",
                "elevenreader": "https://elevenreader.io/audiobooks/the-calm-alarm-audiobook/yUJBhW1HG0U6Jj9pLSxg"
            },
            "rating": 4.9,
            "reviews_count": 162,
            "slug": "the-calm-alarm",
            "cover_3d": "covers/3d/calm_alarm.webp"
        }
    ]
};

/* ── GEO & CURRENCY LOCALIZATION (Zero SEO impact, instant client-side) ── */
let currentCurrency = 'USD'; // Default canonical currency for SEO & international

function initLocalization() {
  const saved = localStorage.getItem('somatic_currency');
  if (saved === 'INR' || saved === 'USD') {
    currentCurrency = saved;
  } else {
    try {
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
      const offset = new Date().getTimezoneOffset();
      // STRICTLY INDIA ONLY: Indian Standard Time (Asia/Kolkata, UTC+5:30)
      // All other countries (USA, UK, Canada, Australia, Europe, etc.) strictly get USD ($4.99)
      const isIndia = (tz === 'Asia/Kolkata' || tz === 'Asia/Calcutta') && offset === -330;
      currentCurrency = isIndia ? 'INR' : 'USD';
    } catch (e) {
      currentCurrency = 'USD'; // Safe international fallback
    }
  }
  updateCurrencyUI();
}

function setCurrency(curr) {
  currentCurrency = curr;
  localStorage.setItem('somatic_currency', curr);
  updateCurrencyUI();
  if (typeof allBooks !== 'undefined' && allBooks.length > 0) {
    renderBooks(allBooks);
  }
  // If modal is currently open, re-render
  if (typeof isModalOpen !== 'undefined' && isModalOpen && typeof currentOpenBookId !== 'undefined' && currentOpenBookId) {
    const book = allBooks.find(b => b.id === currentOpenBookId) || allUpcomingBooks.find(b => b.id === currentOpenBookId);
    if (book) {
      const buyGrid = document.getElementById('buy-grid');
      if (buyGrid) buyGrid.innerHTML = buildBuyOptions(book.links, book.title);
      const badgesWrap = document.querySelector('.modal-format-badges');
      if (badgesWrap) {
        badgesWrap.innerHTML = `
          <span class="pill-kindle">Kindle eBook · ${getEbookPrice()}</span>
          <span class="pill-google">Google Play · ${getEbookPrice()}</span>
          <span class="pill-audio">ElevenReader Audio</span>
          <span class="pill-paperback">Paperback · ${getPaperbackPrice()}</span>
        `;
      }
    }
  }
}

function updateCurrencyUI() {
  const inrBtn = document.getElementById('curr-inr');
  const usdBtn = document.getElementById('curr-usd');
  if (inrBtn && usdBtn) {
    inrBtn.classList.toggle('active', currentCurrency === 'INR');
    usdBtn.classList.toggle('active', currentCurrency === 'USD');
  }

  // Update Amazon store link domain
  const navAmazonLink = document.getElementById('nav-amazon-link');
  const navAmazonText = document.getElementById('nav-amazon-text');
  if (navAmazonLink) {
    if (currentCurrency === 'INR') {
      navAmazonLink.href = 'https://www.amazon.in/stores/Tarun-Mankar/author/B0BTBLH2SN';
      if (navAmazonText) navAmazonText.textContent = 'Amazon India';
    } else {
      navAmazonLink.href = 'https://www.amazon.com/stores/Tarun-Mankar/author/B0BTBLH2SN';
      if (navAmazonText) navAmazonText.textContent = 'Amazon Store';
    }
  }

  // Update hero stats badge
  const heroStatsText = document.getElementById('hero-stats-text');
  if (heroStatsText) {
    heroStatsText.textContent = currentCurrency === 'INR'
      ? '★ 4.9/5 RATED BY READERS · FAST AMAZON.IN DELIVERY'
      : '★ 4.9/5 RATED BY READERS · 1-CLICK AMAZON DELIVERY';
  }
}

function getEbookPrice() {
  return currentCurrency === 'INR' ? '₹480' : '$4.99';
}

function getPaperbackPrice() {
  return currentCurrency === 'INR' ? '₹1,500' : '$11.99';
}

function getAmazonDomain() {
  if (currentCurrency === 'INR') return 'www.amazon.in';
  try {
    const tz = (Intl && Intl.DateTimeFormat) ? Intl.DateTimeFormat().resolvedOptions().timeZone : '';
    if (tz === 'Europe/London' || tz === 'Europe/Belfast') return 'www.amazon.co.uk';
    if (/^America\/(Toronto|Vancouver|Edmonton|Winnipeg|Halifax|Montreal|Regina|St_Johns|Moncton|Whitehorse|Yellowknife)/.test(tz)) return 'www.amazon.ca';
    if (tz.startsWith('Australia/')) return 'www.amazon.com.au';
    if (tz === 'Europe/Berlin' || tz === 'Europe/Vienna' || tz === 'Europe/Zurich') return 'www.amazon.de';
    if (tz === 'Europe/Paris') return 'www.amazon.fr';
  } catch (e) {}
  return 'www.amazon.com';
}

function getAmazonUrl(url) {
  if (!url) return '';
  const domain = getAmazonDomain();
  if (domain === 'www.amazon.com') return url;
  return url.replace('https://www.amazon.com', 'https://' + domain).replace('http://www.amazon.com', 'https://' + domain);
}

/* ── INIT ── */
document.addEventListener('DOMContentLoaded', async () => {
  initLocalization();
  await loadBooks();
  initNavScroll();
  initSearch();
  initKeyboardClose();
  initMobileNav();
  initFaqAccordion();
  initBookHashRouting();
  initMobileStickyBar();
});

/* ── LOAD DATA (tries JSON first, falls back to inline) ── */
async function loadBooks() {
  try {
    let basePath = '';
    const scriptEl = document.querySelector('script[src*="app.js"]');
    if (scriptEl) {
      const src = scriptEl.getAttribute('src');
      basePath = src.substring(0, src.indexOf('app.js'));
    }
    const res = await fetch(basePath + 'books_data.json?v=2.3');
    if (!res.ok) throw new Error('fetch failed');
    const data = await res.json();
    allBooks = data.books;
    allUpcomingBooks = data.upcoming_books || [];
    renderBooks(allBooks);
    // Upcoming books hidden until live on all platforms
    updateStats(data.author.stats);
  } catch (err) {
    // Fallback to inline data (works on file:// protocol)
    allBooks = INLINE_DATA.books;
    allUpcomingBooks = INLINE_DATA.upcoming_books || [];
    renderBooks(allBooks);
    // Upcoming books hidden until live on all platforms
    updateStats(INLINE_DATA.author.stats);
  }
}

/* ── RATING HELPERS (All > 4.5, Individual per book) ── */
function getBookRating(book) {
  if (book && book.rating) return Number(book.rating).toFixed(1);
  const ratings = ['4.9', '4.8', '4.9', '4.7', '4.9', '4.8', '4.9', '4.7', '4.8', '4.9', '4.8', '4.7', '4.8', '4.9', '4.8', '4.7', '4.9'];
  return ratings[((book ? book.id : 1) - 1) % ratings.length] || '4.8';
}

function getBookReviewsCount(book) {
  if (book && book.reviews_count) return book.reviews_count;
  const counts = [184, 142, 216, 168, 195, 134, 158, 122, 147, 203, 176, 119, 138, 189, 115, 143, 162];
  return counts[((book ? book.id : 1) - 1) % counts.length] || 150;
}

/* ── RENDER BOOKS ── */
function renderBooks(books) {
  const grid = document.getElementById('books-grid');
  if (!grid) return;
  const noResults = document.getElementById('no-results');

  if (books.length === 0) {
    grid.innerHTML = '';
    noResults.style.display = 'block';
    return;
  }
  noResults.style.display = 'none';

  grid.innerHTML = books.map((book, i) => {
    const slug = book.slug || getBookSlug(book);
    return `
    <article class="book-card" id="${slug}" data-slug="${slug}" data-book-id="${book.id}"
             onclick="openModal(${book.id})"
             style="animation-delay:${i * 0.04}s"
             aria-label="${book.title} by Tarun Mankar">
      <span id="book-${book.id}" style="position:absolute;top:-80px;visibility:hidden;height:0;"></span>
      <span id="book-card-${book.id}" style="position:absolute;top:-80px;visibility:hidden;height:0;"></span>
      <div class="card-cover-wrap">
        ${book.id === 1 ? '<span class="bestseller-ribbon">🔥 #1 Bestseller</span>' : ''}
        <img
          class="card-cover"
          src="${book.cover_3d || book.cover}"
          alt="${book.title} Book Cover — Somatic Psychology by Tarun Mankar"
          loading="lazy"
          onerror="this.style.background='#1a1530';this.src=''"
        />
        <div class="card-overlay">
          <span class="overlay-badge">Available on Amazon · Google Play · ElevenReader</span>
          <button class="overlay-btn" onclick="event.stopPropagation();openModal(${book.id})">
            ⚡ All Formats &amp; Audio Preview
          </button>
        </div>
      </div>
      <div class="card-body">
        <div class="card-meta-line">
          <span class="card-cat-badge">${book.category_label}</span>
          <span class="card-format-tag live">Kindle · Google · Audio</span>
        </div>
        <div class="card-rating-line">
          <span class="card-stars">★★★★★</span>
          <span class="card-rating-count">Official Edition</span>
        </div>
        <h3 class="card-title"><a href="/books/${slug}" class="card-title-link" onclick="event.stopPropagation()">${book.title}</a></h3>
        <p class="card-subtitle">${book.subtitle}</p>
        <div class="card-hook-wrap">
          <p class="card-hook">"${book.hook}"</p>
        </div>
        <div class="card-actions">
          ${book.links.amazon_ebook ? `
            <a href="${getAmazonUrl(book.links.amazon_ebook)}" target="_blank" rel="noopener"
               class="card-btn-amazon-direct"
               onclick="event.stopPropagation()"
               aria-label="Read on Kindle (${getEbookPrice()}) — ${book.title}">
              <span class="btn-icon">⚡</span> Read on Kindle (${getEbookPrice()}) ↗
            </a>
          ` : ''}
          ${book.links.elevenreader ? `
            <a href="${book.links.elevenreader}" target="_blank" rel="noopener"
               class="card-btn-eleven-direct"
               onclick="event.stopPropagation()"
               aria-label="Listen on ElevenReader — ${book.title}"
               title="Stream Studio Somatic Audiobook on ElevenReader">
              <span class="btn-icon">🎧</span> Listen on ElevenReader ↗
            </a>
          ` : ''}
          <div class="card-sub-links">
            <a href="/books/${slug}" class="card-details-link" id="buy-btn-${book.id}" onclick="event.stopPropagation()">
              Paperback, Google Play &amp; Details →
            </a>
          </div>
        </div>
      </div>
    </article>
  `;
  }).join('');
}


/* ── RENDER UPCOMING / EXCLUSIVE AUDIOBOOKS (IDs 11-17) ── */
function renderUpcomingAudiobooks(items) {
  const grid = document.getElementById('audiobooks-grid');
  if (!grid || !items || items.length === 0) return;

  grid.innerHTML = items.map((book, i) => {
    const slug = book.slug || getBookSlug(book);
    return `
    <article class="book-card audiobook-only-card" id="${slug}" data-slug="${slug}" data-book-id="${book.id}"
             onclick="openModal(${book.id})"
             style="animation-delay:${i * 0.04}s"
             aria-label="${book.title} Audiobook by Tarun Mankar">
      <div class="card-cover-wrap">
        <img
          class="card-cover"
          src="${book.cover_3d || book.cover}"
          alt="${book.title} Audiobook Cover — Somatic Psychology by Tarun Mankar"
          loading="lazy"
          onerror="this.style.background='#1a1530';this.src=''"
        />
        <div class="card-overlay">
          <span class="overlay-badge">Exclusive Somatic Audiobook</span>
          <a href="/books/${slug}" class="overlay-btn" onclick="event.stopPropagation()">
            📖 Read Audio Guide &amp; Protocols →
          </a>
        </div>
      </div>
      <div class="card-body">
        <div class="card-meta-line">
          <span class="card-cat-badge">${book.category_label}</span>
          <span class="card-format-tag audio-only">🎧 Studio Audio Live</span>
        </div>
        <div class="card-rating-line">
          <span class="card-stars">★★★★★</span>
          <span class="card-rating-count">Official Edition</span>
        </div>
        <h3 class="card-title"><a href="/books/${slug}" class="card-title-link" onclick="event.stopPropagation()">${book.title}</a></h3>
        <p class="card-subtitle">${book.subtitle}</p>
        <div class="card-hook-wrap">
          <p class="card-hook">"${book.hook}"</p>
        </div>
        <div class="card-actions">
          ${book.links && book.links.elevenreader ? `
            <a href="${book.links.elevenreader}" target="_blank" rel="noopener"
               class="card-btn-eleven-direct"
               onclick="event.stopPropagation()"
               aria-label="Listen on ElevenReader — ${book.title}">
              <span class="btn-icon">🎧</span> Listen on ElevenReader ↗
            </a>
          ` : ''}
          <div class="card-sub-links">
            <span class="card-coming-soon">Kindle &amp; Print releasing soon</span>
            <a href="/books/${slug}" class="card-details-link" onclick="event.stopPropagation()">
              Full Protocols →
            </a>
          </div>
        </div>
      </div>
    </article>`;
  }).join('');
}

/* ── FILTER ── */
function filterBooks(category) {
  activeFilter = category;

  // Update active tab & aria-selected
  document.querySelectorAll('.filter-btn').forEach(btn => {
    const isActive = btn.dataset.filter === category;
    btn.classList.toggle('active', isActive);
    btn.setAttribute('aria-selected', isActive ? 'true' : 'false');
  });

  applyFilters();
}

/* ── SEARCH ── */
function initSearch() {
  const input = document.getElementById('search-input');
  if (!input) return;
  const clearBtn = document.getElementById('search-clear-btn');

  input.addEventListener('input', () => {
    searchQuery = input.value.trim().toLowerCase();
    clearBtn.style.display = searchQuery ? 'block' : 'none';
    applyFilters();
  });
}

function clearSearch() {
  const searchInput = document.getElementById('search-input');
  if (searchInput) searchInput.value = '';
  searchQuery = '';
  const clearBtn = document.getElementById('search-clear-btn');
  if (clearBtn) clearBtn.style.display = 'none';
  activeFilter = 'all';
  document.querySelectorAll('.filter-btn').forEach(b => {
    const isAll = b.dataset.filter === 'all';
    b.classList.toggle('active', isAll);
    b.setAttribute('aria-selected', isAll ? 'true' : 'false');
  });
  applyFilters();
}

/* ── COMBINED FILTER+SEARCH ── */
function applyFilters() {
  const filtered = allBooks.filter(book => {
    let matchesFilter = false;
    if (activeFilter === 'all') {
      matchesFilter = true;
    } else if (activeFilter === 'audio') {
      matchesFilter = Boolean(book.links && (book.links.elevenreader || book.links.google_audio));
    } else if (activeFilter === 'google') {
      matchesFilter = Boolean(book.links && (book.links.google_ebook || book.links.google_audio));
    } else {
      matchesFilter = book.category === activeFilter;
    }

    const haystack = (
      book.title + ' ' +
      (book.subtitle || '') + ' ' +
      book.hook + ' ' +
      (book.hook_sub || '') + ' ' +
      book.description + ' ' +
      book.category_label + ' ' +
      book.keywords.join(' ')
    ).toLowerCase();
    const compactHaystack = haystack.replace(/\s+/g, '');
    const tokens = searchQuery.split(/\s+/).filter(Boolean);
    const matchesSearch = !searchQuery ||
      haystack.includes(searchQuery) ||
      compactHaystack.includes(searchQuery.replace(/\s+/g, '')) ||
      tokens.every(t => haystack.includes(t));
    return matchesFilter && matchesSearch;
  });
  renderBooks(filtered);
}

/* ── MODAL STATE TRACKING (Browser Back Button & Deep Linking Support) ── */
let currentOpenBookId = null;
let isModalOpen = false;
let modalHistoryPushed = false;

/* ── DOM CLOSE (Visual and State Reset without History Navigation) ── */
function closeModalDom() {
  const overlay = document.getElementById('modal-overlay');
  if (overlay) overlay.classList.remove('open');
  document.body.style.overflow = '';
  document.documentElement.style.overflow = '';
  currentOpenBookId = null;
  isModalOpen = false;
  modalHistoryPushed = false;
  if (history.replaceState && window.location.hash && !window.location.hash.startsWith('#books')) {
    history.replaceState(null, '', window.location.pathname + window.location.search);
  }
}

/* ── UI CLOSE (Invoked by Close Button, Backdrop Click, or Escape Key) ── */
function closeModal() {
  const overlay = document.getElementById('modal-overlay');
  if (overlay) overlay.classList.remove('open');
  document.body.style.overflow = '';
  document.documentElement.style.overflow = '';

  if (isModalOpen && modalHistoryPushed) {
    modalHistoryPushed = false;
    isModalOpen = false;
    currentOpenBookId = null;
    history.back();
  } else {
    closeModalDom();
  }
}

/* ── MODAL (Kindle First Priority + Uncropped Cover + History Push) ── */
function filterModalBuyOptions(fmt) {
  const tabs = document.querySelectorAll('.modal-format-tab');
  tabs.forEach(t => {
    const isActive = t.dataset.fmt === fmt;
    t.classList.toggle('active', isActive);
  });

  const options = document.querySelectorAll('#buy-grid .buy-option');
  options.forEach(opt => {
    if (fmt === 'all' || opt.dataset.fmt === fmt) {
      opt.style.display = 'flex';
    } else {
      opt.style.display = 'none';
    }
  });
}

function openModal(bookId, updateHash = true) {
  const liveBook = allBooks.find(b => b.id === bookId);
  if (liveBook) {
    const liveSlug = liveBook.slug || getBookSlug(liveBook);
    window.location.href = (window.location.protocol === 'file:') ? `books/${liveSlug}.html` : `/books/${liveSlug}`;
    return;
  }
  const book = allUpcomingBooks.find(b => b.id === bookId);
  if (!book) return;
  currentOpenBookId = bookId;
  isModalOpen = true;
  
  const slug = book.slug || getBookSlug(book);
  const targetHash = '#' + slug;

  if (updateHash && history.pushState) {
    if (window.location.hash !== targetHash) {
      history.pushState({ modalBookId: bookId }, '', targetHash);
      modalHistoryPushed = true;
    } else {
      modalHistoryPushed = true;
    }
  }

  const modalCover = document.getElementById('modal-cover');
  modalCover.src = book.cover_3d || book.cover;
  modalCover.alt = `${book.title} Book Cover — Tarun Mankar`;

  const catTag = document.getElementById('modal-category-tag');
  if (catTag) catTag.textContent = book.category_label;

  const starsEl = document.getElementById('modal-stars');
  if (starsEl) {
    starsEl.textContent = '★ Reader Favorite · Official Edition';
  }

  const badgesWrap = document.querySelector('.modal-format-badges');
  if (badgesWrap) {
    badgesWrap.innerHTML = `
      <span class="pill-kindle">Kindle eBook · ${getEbookPrice()}</span>
      <span class="pill-google">Google Play · ${getEbookPrice()}</span>
      <span class="pill-audio">ElevenReader Audio</span>
      <span class="pill-paperback">Paperback · ${getPaperbackPrice()}</span>
    `;
  }

  document.getElementById('modal-title').textContent = book.title;

  const subEl = document.getElementById('modal-subtitle');
  if (subEl) subEl.textContent = book.subtitle;

  document.getElementById('modal-hook').textContent = `"${book.hook}"`;
  document.getElementById('modal-desc').textContent = book.description;
  const fullPageLink = document.getElementById('modal-full-page-link');
  if (fullPageLink) {
    fullPageLink.href = `/books/${slug}`;
  }

  const buyGrid = document.getElementById('buy-grid');
  buyGrid.innerHTML = buildBuyOptions(book.links, book.title);

  const buyModal = document.getElementById('buy-modal');
  if (buyModal) buyModal.scrollTop = 0;

  document.getElementById('modal-overlay').classList.add('open');
  document.body.style.overflow = 'hidden';
  document.documentElement.style.overflow = 'hidden';
}

function buildBuyOptions(links, bookTitle) {
  const options = [];

  // Tab switcher inside modal
  const formatTabsHtml = `
    <div class="modal-format-tabs" id="modal-format-tabs" role="tablist" aria-label="Filter formats">
      <button type="button" class="modal-format-tab active" data-fmt="all" onclick="filterModalBuyOptions('all')">All Options (5)</button>
      <button type="button" class="modal-format-tab" data-fmt="audio" onclick="filterModalBuyOptions('audio')">🎧 Audiobooks (2)</button>
      <button type="button" class="modal-format-tab" data-fmt="ebook" onclick="filterModalBuyOptions('ebook')">📖 eBooks (2)</button>
      <button type="button" class="modal-format-tab" data-fmt="print" onclick="filterModalBuyOptions('print')">📦 Paperback (1)</button>
    </div>
  `;

  // 1. Amazon Kindle eBook
  if (links.amazon_ebook) {
    const kUrl = getAmazonUrl(links.amazon_ebook);
    const ebPrice = getEbookPrice();
    const kBadge = currentCurrency === 'INR' ? '★ AMAZON.IN KINDLE · 1-CLICK INSTANT READ · ' + ebPrice : '★ AMAZON KINDLE · 1-CLICK INSTANT READ · $4.99';
    options.push(`
      <a href="${kUrl}" target="_blank" rel="noopener" class="buy-option primary-kindle" data-fmt="ebook" id="buy-kindle">
        <span class="option-badge-top">${kBadge}</span>
        <span class="buy-option-icon">📖</span>
        <div class="buy-option-info">
          <div class="buy-option-title">Amazon Kindle eBook <span class="price-highlight">${ebPrice}</span></div>
          <div class="buy-option-sub">Read instantly on Kindle app, iPhone, iPad, Android, or PC (UPI / Cards supported)</div>
        </div>
        <span class="buy-cta-pill gold">${ebPrice} · Buy on Amazon ↗</span>
      </a>
    `);
  } else {
    options.push(`
      <a href="https://www.amazon.com/stores/Tarun-Mankar/author/B0BTBLH2SN" target="_blank" rel="noopener" class="buy-option coming-soon" data-fmt="ebook" id="buy-kindle-cs" title="Kindle edition releasing soon on Amazon">
        <span class="buy-option-icon">📖</span>
        <div class="buy-option-info">
          <div class="buy-option-title">Amazon Kindle eBook <span class="price-highlight">$4.99</span></div>
          <div class="buy-option-sub">Kindle eBook edition in preparation · Arriving soon on Amazon</div>
        </div>
        <span class="buy-cta-pill ghost coming-soon-badge">Coming Soon ↗</span>
      </a>
    `);
  }

  // 2. Google Play Books (eBook)
  if (links.google_ebook) {
    const ebPrice = getEbookPrice();
    options.push(`
      <a href="${links.google_ebook}" target="_blank" rel="noopener" class="buy-option primary-google" data-fmt="ebook" id="buy-google-ebook">
        <span class="option-badge-top google-badge">★ GOOGLE PLAY BOOKS · ANDROID &amp; WEB · ${ebPrice}</span>
        <span class="buy-option-icon">📱</span>
        <div class="buy-option-info">
          <div class="buy-option-title">Google Play Books (eBook) <span class="price-highlight">${ebPrice}</span></div>
          <div class="buy-option-sub">Read free preview · Cloud sync on Android, iPhone &amp; Web browser</div>
        </div>
        <span class="buy-cta-pill google">${ebPrice} · Buy on Google Play ↗</span>
      </a>
    `);
  } else {
    options.push(`
      <a href="https://play.google.com/store/search?q=Tarun+Mankar&c=books" target="_blank" rel="noopener" class="buy-option coming-soon" data-fmt="ebook" id="buy-google-ebook-cs" title="Google Play eBook edition coming soon">
        <span class="buy-option-icon">📱</span>
        <div class="buy-option-info">
          <div class="buy-option-title">Google Play Books (eBook)</div>
          <div class="buy-option-sub">Publishing soon on Google Play · Tap to browse author catalog</div>
        </div>
        <span class="buy-cta-pill ghost coming-soon-badge">Coming Soon ↗</span>
      </a>
    `);
  }

  // 3. ElevenReader Immersive Audiobook (Studio Somatic Voice)
  if (links.elevenreader) {
    options.push(`
      <a href="${links.elevenreader}" target="_blank" rel="noopener" class="buy-option primary-eleven" data-fmt="audio" id="buy-elevenreader">
        <span class="option-badge-top eleven-badge">🎙️ ELEVENREADER · STUDIO SOMATIC AUDIOBOOK</span>
        <span class="buy-option-icon">🎧</span>
        <div class="buy-option-info">
          <div class="buy-option-title">ElevenReader Immersive Audiobook</div>
          <div class="buy-option-sub">Stream instantly · High-fidelity somatic voice narration for nervous system downshift</div>
        </div>
        <span class="buy-cta-pill eleven">🎧 Stream on ElevenReader ↗</span>
      </a>
    `);
  }

  // 4. Google Play Audiobook
  if (links.google_audio) {
    options.push(`
      <a href="${links.google_audio}" target="_blank" rel="noopener" class="buy-option primary-google-audio" data-fmt="audio" id="buy-google-audio">
        <span class="option-badge-top google-audio-badge">🎧 GOOGLE PLAY AUDIO · OFFICIAL AUDIOBOOK</span>
        <span class="buy-option-icon">🎙️</span>
        <div class="buy-option-info">
          <div class="buy-option-title">Google Play Audiobook</div>
          <div class="buy-option-sub">Stream or download in Google ecosystem · Offline car &amp; headphone listening</div>
        </div>
        <span class="buy-cta-pill google-audio">Listen on Google Play ↗</span>
      </a>
    `);
  } else {
    options.push(`
      <a href="https://play.google.com/store/search?q=Tarun+Mankar&c=books" target="_blank" rel="noopener" class="buy-option coming-soon" data-fmt="audio" id="buy-google-audio-cs" title="Google Play Audiobook edition coming soon">
        <span class="buy-option-icon">🎙️</span>
        <div class="buy-option-info">
          <div class="buy-option-title">Google Play Audiobook</div>
          <div class="buy-option-sub">Audio edition in production · Releasing soon on Google Play</div>
        </div>
        <span class="buy-cta-pill ghost coming-soon-badge">Coming Soon ↗</span>
      </a>
    `);
  }

  // 5. Amazon Paperback (Print Edition)
  if (links.amazon_paperback) {
    const pUrl = getAmazonUrl(links.amazon_paperback);
    const pbPrice = getPaperbackPrice();
    options.push(`
      <a href="${pUrl}" target="_blank" rel="noopener" class="buy-option primary-paperback" data-fmt="print" id="buy-paperback">
        <span class="option-badge-top paperback-badge">📦 PRIME PAPERBACK · PHYSICAL BOOK · ${pbPrice}</span>
        <span class="buy-option-icon">📦</span>
        <div class="buy-option-info">
          <div class="buy-option-title">Amazon Paperback (Print Edition) <span class="price-highlight">${pbPrice}</span></div>
          <div class="buy-option-sub">Physical bedside copy · Fast Amazon Prime 1-2 day delivery</div>
        </div>
        <span class="buy-cta-pill paperback">${pbPrice} · Prime Order ↗</span>
      </a>
    `);
  } else {
    options.push(`
      <div class="buy-option coming-soon" data-fmt="print" id="buy-paperback-cs">
        <span class="buy-option-icon">📦</span>
        <div class="buy-option-info">
          <div class="buy-option-title">Amazon Paperback (Print Edition)</div>
          <div class="buy-option-sub">Print paperback in production · Arriving soon on Amazon Prime</div>
        </div>
        <span class="buy-cta-pill ghost coming-soon-badge">Coming Soon</span>
      </div>
    `);
  }

  return formatTabsHtml + options.join('');
}

function initKeyboardClose() {
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeModal();
  });
}

/* ── NAVBAR SCROLL ── */
function initNavScroll() {
  const navbar = document.getElementById('navbar');
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 40);
  });
}

/* ── STATS (Auto-synced from allBooks) ── */
function updateStats(stats) {
  if (!allBooks || !allBooks.length) return;
  const total = allBooks.length;
  const audioCount = allBooks.filter(b => b.links && (b.links.google_audio || b.links.elevenreader)).length;

  const booksEl = document.getElementById('stat-books');
  if (booksEl) booksEl.textContent = String(total);
  const audioEl = document.getElementById('stat-audio');
  if (audioEl) audioEl.textContent = String(audioCount);

  const navLink = document.getElementById('nav-books-link');
  if (navLink) navLink.textContent = `Catalog (${total})`;
  const heroBrowse = document.getElementById('hero-browse-btn');
  if (heroBrowse) heroBrowse.innerHTML = `<span class="btn-icon">📖</span> Browse All ${total} Titles`;
  const aboutBtn = document.getElementById('about-back-catalog-btn');
  if (aboutBtn) aboutBtn.innerHTML = `<span class="btn-icon">📖</span> Explore All ${total} Books in Library`;

  const counts = {};
  allBooks.forEach(b => { counts[b.category] = (counts[b.category] || 0) + 1; });
  const filterLabels = {
    'all': `All Titles (${total})`,
    'anxiety': `Anxiety & Attachment (${counts.anxiety || 0})`,
    'burnout': `Burnout & Energy (${counts.burnout || 0})`,
    'emotional': `Emotional Regulation (${counts.emotional || 0})`,
    'focus': `Dopamine & Focus (${counts.focus || 0})`,
    'money': `Money & Scarcity (${counts.money || 0})`
  };
  Object.keys(filterLabels).forEach(key => {
    const btn = document.getElementById(`filter-${key}`);
    if (btn) btn.textContent = filterLabels[key];
  });
}

/* ── ARTICLES HUB FILTERING ── */
function filterArticles(category) {
  document.querySelectorAll('#article-filter-tabs .filter-btn').forEach(btn => {
    const active = btn.getAttribute('data-filter') === category;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-selected', String(active));
  });
  let visible = 0;
  document.querySelectorAll('.articles-grid .article-card').forEach(card => {
    const match = category === 'all' || card.getAttribute('data-category') === category;
    card.style.display = match ? '' : 'none';
    if (match) visible++;
  });
  const countEl = document.getElementById('articles-visible-count');
  if (countEl) countEl.textContent = `Showing ${visible} ${visible === 1 ? 'article' : 'articles'}`;
}
window.filterArticles = filterArticles;

/* ── MOBILE NAV DRAWER ── */
function initMobileNav() {
  const hamburger = document.getElementById('nav-hamburger');
  const navLinks = document.querySelector('.nav-links');
  if (!hamburger || !navLinks) return;

  const toggleNav = (e) => {
    e.stopPropagation();
    const isOpen = navLinks.classList.contains('open');
    if (isOpen) {
      closeNav();
    } else {
      openNav();
    }
  };

  const openNav = () => {
    navLinks.classList.add('open');
    hamburger.classList.add('active');
    hamburger.setAttribute('aria-expanded', 'true');
  };

  const closeNav = () => {
    navLinks.classList.remove('open');
    hamburger.classList.remove('active');
    hamburger.setAttribute('aria-expanded', 'false');
  };

  hamburger.addEventListener('click', toggleNav);

  // Close on outside click
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.navbar') && navLinks.classList.contains('open')) {
      closeNav();
    }
  });

  // Close when clicking any link inside nav-links
  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      closeNav();
    });
  });

  // Close on Escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && navLinks.classList.contains('open')) {
      closeNav();
    }
  });
}

/* ── FAQ ACCORDION ── */
function initFaqAccordion() {
  const faqQuestions = document.querySelectorAll('.faq-question');
  if (!faqQuestions.length) return;

  faqQuestions.forEach(q => {
    q.setAttribute('role', 'button');
    q.setAttribute('tabindex', '0');
    q.setAttribute('aria-expanded', 'false');

    const toggle = () => {
      const parent = q.closest('.faq-item');
      if (!parent) return;
      const isOpen = parent.classList.contains('open');

      // Close siblings in the same faq-list
      const container = parent.parentElement;
      if (container) {
        container.querySelectorAll('.faq-item').forEach(item => {
          if (item !== parent) {
            item.classList.remove('open');
            const siblingQ = item.querySelector('.faq-question');
            if (siblingQ) siblingQ.setAttribute('aria-expanded', 'false');
          }
        });
      }

      parent.classList.toggle('open', !isOpen);
      q.setAttribute('aria-expanded', String(!isOpen));
    };

    q.addEventListener('click', toggle);
    q.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggle();
      }
    });
  });

  // Open first FAQ by default on initial load for instant context
  const firstFaq = document.querySelector('.faq-item');
  if (firstFaq) {
    firstFaq.classList.add('open');
    const firstQ = firstFaq.querySelector('.faq-question');
    if (firstQ) firstQ.setAttribute('aria-expanded', 'true');
  }
}

/* ── BOOK SLUG & HASH DEEP-LINKING ── */
function getBookSlug(book) {
  if (book && book.slug) return book.slug;
  const slugs = {
    1: "stop-spiraling",
    2: "somatic-pacing",
    3: "healing-the-scarcity-mindset",
    4: "dopamine-reset-and-deep-focus",
    5: "the-courage-to-disappoint",
    6: "wired-for-security",
    7: "mastering-the-emotional-storm",
    8: "the-procrastination-loop",
    9: "thawing-the-freeze",
    10: "the-inability-to-rest",
    11: "the-midnight-nervous-system",
    12: "the-shame-collapse",
    13: "the-phantom-alarm",
    14: "the-social-hangover",
    15: "the-braced-body",
    16: "the-imposter-alarm",
    17: "the-calm-alarm"
  };
  return book ? (slugs[book.id] || `book-${book.id}`) : '';
}

function initBookHashRouting() {
  const legacyAliases = {
    'scarcity-mindset': 3,
    'dopamine-reset': 4,
    'courage-to-disappoint': 5,
    'emotional-storm': 7,
    'procrastination-loop': 8
  };

  function resolveBookIdFromHash(raw) {
    if (!raw) return null;
    if (legacyAliases[raw]) return legacyAliases[raw];
    const source = (allBooks && allBooks.length) ? allBooks : INLINE_DATA.books;
    const match = source.find(b => {
      const slug = b.slug || getBookSlug(b);
      return raw === String(b.id) || raw === `book-${b.id}` || raw === slug;
    });
    return match ? match.id : null;
  }

  function checkHash(isInitial = false) {
    const raw = window.location.hash.toLowerCase().replace('#', '').trim();
    
    // If hash was removed or is empty, close the open modal
    if (!raw) {
      if (isModalOpen) closeModalDom();
      return;
    }
    
    // Ignore general page anchors
    if (['books', 'articles-teaser', 'trust-features', 'faq', 'hero', 'search', 'struggle-matcher', 'reader-proof'].includes(raw)) {
      if (isModalOpen) closeModalDom();
      return;
    }
    
    const bookId = resolveBookIdFromHash(raw);
    if (bookId) {
      const source = (allBooks && allBooks.length) ? allBooks : INLINE_DATA.books;
      const matchedBook = source.find(b => b.id === bookId);
      if (matchedBook) {
        const slug = matchedBook.slug || getBookSlug(matchedBook);
        const dest = (window.location.protocol === 'file:') ? `books/${slug}.html` : `/books/${slug}`;
        window.location.replace(dest);
        return;
      }
    } else {
      if (isModalOpen) closeModalDom();
    }
  }

  // Handle browser / mobile device Back & Forward buttons
  window.addEventListener('popstate', (e) => {
    if (isModalOpen) {
      // If forward/backward navigated to another book modal
      if (e.state && e.state.modalBookId) {
        openModal(e.state.modalBookId, false);
      } else {
        // Back button was pressed: close popup and stay on page!
        closeModalDom();
      }
    } else {
      // If navigating forward to a book modal
      if (e.state && e.state.modalBookId) {
        openModal(e.state.modalBookId, false);
      } else {
        const raw = window.location.hash.toLowerCase().replace('#', '').trim();
        const bookId = resolveBookIdFromHash(raw);
        if (bookId) {
          openModal(bookId, false);
        }
      }
    }
  });

  window.addEventListener('hashchange', () => {
    checkHash(false);
  });

  checkHash(true);
}

function copyCurrentBookLink() {
  const book = allBooks.find(b => b.id === currentOpenBookId) || allUpcomingBooks.find(b => b.id === currentOpenBookId);
  if (!book) return;
  const slug = book.slug || getBookSlug(book);
  const shareUrl = `${window.location.origin}/#${slug}`;
  
  const finish = () => {
    const textEl = document.getElementById('share-btn-text');
    if (textEl) {
      const orig = textEl.textContent;
      textEl.textContent = '✓ Copied!';
      setTimeout(() => { textEl.textContent = orig; }, 2200);
    }
  };
  
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(shareUrl).then(finish).catch(() => {
      prompt('Copy shareable link:', shareUrl);
    });
  } else {
    prompt('Copy shareable link:', shareUrl);
  }
}

/* ── 1-TAP STRUGGLE SELECTOR (High-Converting Ad Funnel) ── */
function selectStruggle(bookId, slug) {
  const targetId = slug || `book-${bookId}`;
  const el = document.getElementById(targetId) || document.getElementById(`book-${bookId}`) || document.getElementById(`book-card-${bookId}`);
  if (el) {
    el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    el.classList.add('highlight-card');
    setTimeout(() => el.classList.remove('highlight-card'), 2400);
    setTimeout(() => openModal(bookId), 500);
  } else {
    openModal(bookId);
  }
}
window.selectStruggle = selectStruggle;

/* ── MOBILE STICKY BUY BAR ── */
function initMobileStickyBar() {
  const stickyBar = document.getElementById('mobile-sticky-bar');
  if (!stickyBar) return;
  
  let ticking = false;
  window.addEventListener('scroll', () => {
    if (!ticking) {
      window.requestAnimationFrame(() => {
        if (window.scrollY > 400) {
          stickyBar.classList.add('visible');
        } else {
          stickyBar.classList.remove('visible');
        }
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });
}
window.initMobileStickyBar = initMobileStickyBar;
window.openModal = openModal;
window.closeModal = closeModal;
window.closeModalDom = closeModalDom;
