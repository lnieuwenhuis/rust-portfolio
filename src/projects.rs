pub struct Project {
    pub slug: &'static str,
    pub name: &'static str,
    pub summary: &'static str,
    pub headline: &'static str,
    pub introduction: &'static str,
    pub story: &'static [&'static str],
    pub stack: &'static str,
    pub links: &'static [(&'static str, &'static str)],
}

pub const PROJECTS: &[Project] = &[
    Project {
        slug: "macro-tracker",
        name: "Macro Tracker",
        summary: "Food and recipe logging",
        headline: "Logging a single slice",
        introduction: "I wanted to log one slice of a homemade pizza without entering every ingredient again. Now I save the whole recipe and split it into portions.",
        story: &[
            "Every food tracker I tried put something I needed behind a paywall. I built a web app I could pin to my phone’s home screen and use in the kitchen.",
            "For a home-cooked meal, I add the ingredients once. When I log a portion, the app saves the numbers for that serving. Changing the recipe next week won’t rewrite yesterday’s dinner.",
            "I can also scan a barcode, reuse a whole day’s meals or start from a photo. The photo estimate stays editable until I decide what to log.",
        ],
        stack: "React, TypeScript, PostgreSQL",
        links: &[
            ("Live project", "https://macro.safasfly.dev/"),
            (
                "Source code",
                "https://github.com/lnieuwenhuis/macro-tracker",
            ),
        ],
    },
    Project {
        slug: "motortheorie-a",
        name: "MotorTheorie A",
        summary: "Motorcycle theory practice",
        headline: "Practising for the real thing",
        introduction: "I built a study tool for my Dutch motorcycle exam. Some questions gave away the answer in the sign’s name, so I took those clues out.",
        story: &[
            "While practising, I caught a problem with the questions themselves. An identifier in a question could tell me which sign I was looking at before I’d even looked at the picture.",
            "I removed the identifiers from the questions and rewrote the answers around the meaning of each sign. After a practice exam I can review what I missed and come back to it later.",
        ],
        stack: "TypeScript, React, Go",
        links: &[],
    },
    Project {
        slug: "echoes-of-aether",
        name: "Echoes of Aether",
        summary: "Fantasy role-playing game",
        headline: "A valley after dark",
        introduction: "I’m building a fantasy RPG in Unreal Engine. This concept study explores how the same village feels at sunrise, sunset and midnight.",
        story: &[
            "I want learning a trade to feel as rewarding as exploring the world. One design question I keep coming back to is how the skills you practise should shape the paths open to you later.",
            "The game is still in development. The illustration here uses the same skyline at three times of day. At dusk, the river leads my eye straight to the horizon. At night, the brightest thing in the valley is the village itself.",
        ],
        stack: "Unreal Engine, C++",
        links: &[],
    },
    Project {
        slug: "t3-code",
        name: "T3 Code",
        summary: "Open-source contributions",
        headline: "Why a mention crashed the app",
        introduction: "I use T3 Code on Windows and macOS. My fork groups work from different coding tools under one task. I also fixed a crash in the mobile thread picker.",
        story: &[
            "In my fork I can expand a task to see the OpenCode sessions it started. The example above lets you pick one of those threads to mention in a message.",
            "On mobile, picking a thread started by an agent could close the whole app. Its identifier contained characters like colons that the message composer couldn’t accept.",
            "The web app already handled those identifiers. I moved its logic into shared code so both clients use the same rule, and added a test that reproduces the original failure.",
        ],
        stack: "Developer tools, Windows and macOS",
        links: &[
            (
                "Merged fix #15841",
                "https://github.com/pingdotgg/t3code/pull/15841",
            ),
            (
                "My merged changes",
                "https://github.com/pingdotgg/t3code/pulls?q=is%3Apr+is%3Amerged+author%3Alnieuwenhuis",
            ),
        ],
    },
    Project {
        slug: "rust-portfolio",
        name: "Rust Portfolio",
        summary: "The site you’re looking at",
        headline: "Keeping a small site small",
        introduction: "I built this portfolio in Rust. It used to run a database and an admin dashboard to publish a handful of projects. Now I edit the project stories alongside the code.",
        story: &[
            "My old staging app averaged 15.69 MB of memory over an hour. Its database used another 61 MB. All that to serve a few pages that only changed when I published a project.",
            "Now the server renders the pages once at startup. Each time of day has a wide painting and a portrait one. The browser picks the right framing for your screen and only loads another sky when you ask for it.",
            "I compared the same hour on consecutive days. With the new app running on its own, average staging memory fell by 96.8%.",
        ],
        stack: "Rust, Axum, Askama, Railway",
        links: &[
            ("Homepage", "/"),
            (
                "Source code",
                "https://github.com/lnieuwenhuis/rust-portfolio",
            ),
        ],
    },
];
