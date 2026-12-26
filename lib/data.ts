export const img = (seed: string, w = 800, h = 600) =>
    `https://picsum.photos/seed/${seed}/${w}/${h}`;
export const phone = process.env.NEXT_PUBLIC_WHATSAPP ?? "919080312437";

export const services: string[] = ["Photography","Videography","Digital Flex Printing","Invitations","DJ Services","Stall Setups","Custom Albums","Specific Events","Weddings","Birthdays","Piercing Ceremonies","Puberty Ceremonies","Baby Showers","Holy Communions","College & School Events"];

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
        type: "Events",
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