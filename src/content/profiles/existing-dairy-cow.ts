import type { ContentLifeProfile } from "@/lib/content-types";
import { stagesForFarmed, withInteractions } from "./_stages";
import { dairyCowInteractions } from "../interactions/dairy-cow";

export const existingDairyCow: ContentLifeProfile = {
  slug: "existing-dairy-cow",
  speciesSlug: "cattle",
  earthType: "EXISTING",
  active: false,
  title: "Dairy cow in a commercial production system",
  summary:
    "You are a female cow kept for milk. Your years are organised around pregnancy, separation from calves, the milking parlour, and eventual slaughter when yield falls.",
  sex: "female",
  industryOrUse: "dairy",
  geographicHint: "common industrial and commercial systems in many countries",
  weight: 80,
  relevanceTags: ["diet.dairy"],
  products: ["dairy", "beef"],
  contentVersion: 2,
  stages: withInteractions(stagesForFarmed("dairy cow", "dairy", {
    conception: `Your mother is a dairy cow brought back into pregnancy so she will lactate again. Staff may use hormones and timed artificial insemination. A technician passes a long instrument through her cervix and deposits semen from a bull she will never meet — often a bull kept only for collection at a breeding centre.

You are not conceived because a herd chose its own structure. You are conceived because the milk market needs another lactation cycle. The barn is cool, metal, and routine. Other cows wait in a holding pen, chewing, already knowing the pattern of gates.

Illustration cue: AI breeding chute, gloved hands, stainless and concrete, calm but industrial mood.`,
    birth: `After about nine months you are born in a calving pen or freestall area. Straw or mats, a heat lamp, maybe a camera. Your mother licks you; for a short window you may nurse colostrum — the first milk that protects you — or you may be given colostrum by bottle if the farm separates immediately.

Workers check that you can stand. Within hours to a couple of days, the system’s logic asserts itself: your mother’s milk is for the bulk tank, not for you. The emotional charge of this stage is simple and physical — warmth, then distance.

Illustration cue: wet newborn calf under a lamp; mother close; gate and tag tools nearby.`,
    infancy: `You are moved to a calf hutch or nursery pen — plastic igloos in rows, or indoor individual pens. Milk replacer arrives in a bottle or bucket twice a day. You can see other calves but often cannot lie with your mother or suckle at will.

The yard is mud, gravel, or concrete. Wind cuts between hutches in winter; summer heat builds under plastic. Staff mean different things — care, speed, indifference — but none of them are your mother. You call; sometimes she answers from the freestall barn across the yard.

Illustration cue: rows of calf hutches in morning mist; one calf’s nose at a fence gap.`,
    growth: `As a heifer you graduate into group pens. You eat total mixed ration from a feed alley — silage, grain, additives balanced for growth. You will not be bred for beef primary; you are being built into a future milker.

There is little grazing in intensive systems. Your world is freestalls, scrapers cleaning alleys, the sound of the parlour at the other end of the barn. Adolescence is measured in weight and age at first breeding, not in seasons of a wild range.

Illustration cue: young dairy heifers in a freestall barn, feed alley stretching away.`,
    adulthood: `You are a mature cow with a large udder, an ear tag, and a place in the milking string. Two or three times a day you walk to the parlour or rotary. Cups attach; milk leaves your body for pasteurisation and packaging far away.

Between milkings you stand or lie on mattresses, eat, and wait. Lameness and mastitis are common industry problems; some cows suffer them, some less so. Your value is litres per day. The calendar already holds your next drying-off and rebreeding dates.

Illustration cue: overhead of a dairy parlour at dawn — steam, steel, patient cows.`,
    reproductionTitle: "Lactation cycles",
    reproduction: `To keep milk flowing, you are impregnated again while still milking or after a dry period. Each calf is a tool for lactation. Male calves and many dairy-breed females not kept as replacements enter the meat trade young. Daughters kept back repeat your path.

Year after year the cycle is: calve, separate, milk, breed, dry off, calve. Your body ages faster than a cow’s natural potential. The parlour does not care that you remember each calf.

Illustration cue: same cow in the same stall across seasons — only the calf pen occupancy changes.`,
    end: `When your milk yield drops or health costs rise, you are culled. A truck takes you with other “spent” dairy cows — often thinner, limping, still gentle. The destination is slaughter, not retirement pasture.

Your meat enters low-value products; your hide may become leather. The farm replaces you with a younger heifer already waiting in the pens you once occupied.

Illustration cue: dairy cull cows in a holding pen at dusk outside a plant; non-graphic, solemn.`,
  }), dairyCowInteractions),
};
