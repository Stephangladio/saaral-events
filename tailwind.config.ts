import type { Config } from "tailwindcss";
export default { content:["./app/**/*.tsx","./components/**/*.tsx"],
theme:{extend:{colors:{ink:"#111827",body:"#374151",muted:"#6B7280",line:"#E5E7EB",soft:"#F9FAFB",accent:"#9D174D"},
fontFamily:{serif:["var(--serif)","serif"],sans:["var(--sans)","sans-serif"]}}}} satisfies Config;
