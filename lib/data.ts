export const img = (seed: string, w = 800, h = 600) =>
    `https://picsum.photos/seed/${seed}/${w}/${h}`;
export const phone = process.env.NEXT_PUBLIC_WHATSAPP ?? "910000000000";

export const services: [string, string][] = [
    // Media & Coverage
    ["Photography", "Every moment captured with professional clarity and focus."],
    ["Videography", "Cinematic video coverage of your special days."],

    // Printing & Branding
    ["Digital Flex Printing", "High-quality flex banners and digital branding for all events."],
    ["Invitations", "Custom printed and digital invitations tailored to your theme."],

    // Event Production & Entertainment
    ["DJ Services", "Music and lighting setups that set the right mood."],
    ["Stall Setups", "Food, game, and brand stalls built and managed on site."],
    ["Custom Albums", "Handcrafted photobooks preserving your cherished memories."],

    // Specific Events Heading
    ["Specific Events", "header"],

    // Specific Events
    ["Weddings", "Rituals, décor, food and guest flow, planned to the muhurtham minute."],
    ["Birthdays", "Themes, cakes and games for first birthdays to sixtieth."],
    ["Piercing Ceremonies", "A calm, comfortable setting for your little one's first earrings."],
    ["Puberty Ceremonies", "Coming-of-age functions that honour tradition with grace."],
    ["Baby Showers", "Valaikappu and modern showers, warm and unhurried."],
    ["Holy Communions", "Elegant décor and dining for a sacred milestone."],
    ["College & School Events", "Stages, sound and schedules that run on time."]
];

export const reviews = [
    {
        type: "Wedding",
        icon: "💍",
        names: "Priya & Arun",
        date: "February 2026",
        quote: "Every ritual happened on time and we simply enjoyed our day.",
        seed: "wed",
    },
    {
        type: "Birthday",
        icon: "🎂",
        names: "The Kumar family",
        date: "June 2026",
        quote: "The theme was beautiful and the children did not want to leave.",
        seed: "bday",
    },
    {
        type: "Corporate",
        icon: "🎤",
        names: "Annual Day team",
        date: "September 2026",
        quote: "Sound, stage and stalls were handled without a single chase call.",
        seed: "corp",
    },
];

export const album = Array.from({ length: 12 }, (_, i) => ({
    id: `SA-${i + 101}`,
    src: img(`album${i}`, 600, 600),
}));