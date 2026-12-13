pub struct Project {
    pub slug: &'static str,
    pub name: &'static str,
    pub summary: &'static str,
    pub headline: &'static str,
    pub introduction: &'static str,
    pub story: &'static [&'static str],
    pub stack: &'static str,
    pub links: &'static [(&'static str, &'static str)],
    pub cover: Option<&'static str>,
}

pub const PROJECTS: &[Project] = &[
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
        cover: Some("motor"),
    },
    Project {
        slug: "macro-tracker",
        name: "Macro Tracker",
        summary: "Food and recipe logging",
        headline: "Logging a single slice",
        introduction: "I wanted to log my share of a homemade pizza without entering every ingredient again. Now I save the recipe once and split it into portions.",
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
        cover: Some("macro"),
    },
    Project {
        slug: "echoes-of-aether",
        name: "Echoes of Aether",
        summary: "Fantasy role-playing game",
        headline: "A valley after dark",
        introduction: "I’m building a fantasy RPG in Unreal Engine. How much can the mood of one place change with the light? This illustration is a small study of that idea.",
        story: &[
            "I want learning a trade to feel as rewarding as exploring the world. One design question I keep coming back to is how the skills you practise should shape the paths open to you later.",
            "The game is still in development. The illustration here uses the same skyline at three times of day. I’ve kept the silhouette fixed so you can see what the sky and a handful of lit windows do to the scene.",
        ],
        stack: "Unreal Engine, C++",
        links: &[],
        cover: Some("aether"),
    },
    Project {
        slug: "t3-code",
        name: "T3 Code",
        summary: "My fork and open-source contributions",
        headline: "Following a task across tools",
        introduction: "I use my fork of T3 Code on Windows and macOS. I brought tasks started in other coding tools into the same sidebar so I can follow the work in one place.",
        story: &[
            "A task can start in one coding tool and hand some of its work to another. If the second tool opens a separate session, I have to search through terminals to piece the work back together.",
            "In my fork, OpenCode sessions appear under the task that started them. I can expand the parent to see the smaller jobs, then fold them away when I’m done.",
            "I also contribute upstream. On mobile, mentioning a thread started by an agent could crash the app. I traced it to how the phone built the mention’s identifier and moved the web app’s working logic into shared code.",
        ],
        stack: "Developer tools, Windows and macOS",
        links: &[
            (
                "Mobile fix",
                "https://github.com/pingdotgg/t3code/pull/15841",
            ),
            (
                "My merged changes",
                "https://github.com/pingdotgg/t3code/pulls?q=is%3Apr+is%3Amerged+author%3Alnieuwenhuis",
            ),
        ],
        cover: None,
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
        cover: None,
    },
];
