pub struct Project {
    pub slug: &'static str,
    pub name: &'static str,
    pub summary: &'static str,
    pub introduction: &'static str,
    pub lead: &'static str,
    pub action: &'static str,
    pub headline: &'static str,
    pub story: &'static str,
    pub stack: &'static str,
    pub links: &'static [(&'static str, &'static str)],
}

impl Project {
    pub fn title_parts(&self) -> (&str, &str) {
        self.name.split_once(' ').unwrap_or((self.name, ""))
    }
}

pub const PROJECTS: &[Project] = &[
    Project {
        slug: "macro-tracker",
        name: "Macro Tracker",
        summary: "Food and recipe logging",
        introduction: "I built a food tracker for the way I cook. I save the whole recipe once and log however much ends up on my plate.",
        lead: "I wanted to know what was in one slice of my homemade pizza. So I built a food tracker.",
        action: "Slice the pizza",
        headline: "One recipe, any portion",
        story: "I can scan a barcode or save a whole recipe and split it into servings. If I change it next time, yesterday’s dinner stays the same.",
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
        introduction: "While studying for my Dutch motorcycle theory exam, I made a practice app that let me revisit the questions I got wrong.",
        lead: "I made this to practise for my Dutch motorcycle theory exam, one road sign at a time.",
        action: "Try a question",
        headline: "What does that sign mean?",
        story: "I like being able to practise for a minute or two and come back to the signs that caught me out.",
        stack: "TypeScript, React, Go",
        links: &[],
    },
    Project {
        slug: "echoes-of-aether",
        name: "Echoes of Aether",
        summary: "Fantasy RPG in development",
        introduction: "In the fantasy RPG I’m building, I want learning a trade to feel as rewarding as exploring the Vale.",
        lead: "The waystones sing all night. At dawn, you wake beside the Watch Road, just outside Bramblebrook.",
        action: "The Open Vale",
        headline: "The Open Vale",
        story: "I’m building a fantasy RPG in Unreal Engine. I want the trades you learn in the village to shape where you can go and what you can do.",
        stack: "Unreal Engine, C++",
        links: &[],
    },
    Project {
        slug: "t3-code",
        name: "T3 Code",
        summary: "Open-source contributions",
        introduction: "I use T3 Code to work with coding agents on Windows and macOS. I build features in my own fork and contribute back upstream.",
        lead: "T3 Code is the open-source app I use to work with coding agents. I’ve contributed to the mobile app, too.",
        action: "Try a mention",
        headline: "A thread for every task",
        story: "In my fork, I can expand a task to see the OpenCode sessions it started. Try picking a thread to mention in a message.",
        stack: "Developer tools, Windows and macOS",
        links: &[
            (
                "My contributions",
                "https://github.com/pingdotgg/t3code/pulls?q=is%3Apr+is%3Amerged+author%3Alnieuwenhuis",
            ),
            ("T3 Code on GitHub", "https://github.com/pingdotgg/t3code"),
        ],
    },
];
