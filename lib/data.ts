export const img=(seed:string,w=800,h=600)=>`https://picsum.photos/seed/${seed}/${w}/${h}`;
export const phone=process.env.NEXT_PUBLIC_WHATSAPP ?? "919080312437";
export const services:[string,string][]=[
["Weddings","Rituals, décor, food and guest flow, planned to the muhurtham minute."],
["Birthdays","Themes, cakes and games for first birthdays to sixtieth."],
["Piercing Ceremonies","A calm, comfortable setting for your little one's first earrings."],
["Puberty Ceremonies","Coming-of-age functions that honour tradition with grace."],
["Baby Showers","Valaikappu and modern showers, warm and unhurried."],
["Holy Communions","Elegant décor and dining for a sacred milestone."],
["College & School Events","Stages, sound and schedules that run on time."],
["DJ Services","Music that reads the room, with full sound and lighting."],
["Stall Setups","Food, game and brand stalls, built and staffed."],
["Custom Albums","Your best frames, chosen by you and bound to last."],
["Invitations","Printed and digital invites that set the tone."]];
export const reviews=[
{type:"Wedding",icon:"💍",names:"Priya & Arun",date:"February 2026",quote:"Every ritual happened on time and we simply enjoyed our day.",seed:"wed"},
{type:"Birthday",icon:"🎂",names:"The Kumar family",date:"June 2026",quote:"The theme was beautiful and the children did not want to leave.",seed:"bday"},
{type:"Corporate",icon:"🎤",names:"Annual Day team",date:"September 2026",quote:"Sound, stage and stalls were handled without a single chase call.",seed:"corp"}];
export const album=Array.from({length:12},(_,i)=>({id:`SA-${i+101}`,src:img(`album${i}`,600,600)}));
