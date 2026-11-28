import type { ContentStage } from "@/lib/content-types";

/**
 * Shared stage builders used by the per-profile content files.
 * Narrative text: second person. Lines starting with "Illustration cue:" are
 * art direction for illustrators and are stripped before display.
 */
export function scene(label: string) {
  return [
    {
      provider: "PLACEHOLDER" as const,
      url: "",
      altText: label,
      caption: label,
    },
  ];
}

export type FarmExtras = Partial<{
  conception: string;
  birth: string;
  infancy: string;
  growth: string;
  adulthood: string;
  reproductionTitle: string;
  reproduction: string;
  transport: string;
  endTitle: string;
  end: string;
}>;

/** Multi-paragraph farmed-life stages — override any stage with extras. */
export function stagesForFarmed(animal: string, industryPhrase: string, extras: FarmExtras = {}) {
  return [
    {
      slug: "conception",
      title: "Conception",
      sortOrder: 0,
      description:
        extras.conception ??
        `Your life does not begin with two free animals choosing each other on open ground. In a commercial ${industryPhrase} system, reproduction is scheduled.

Staff select parents for traits the market wants — growth rate, milk yield, litter size, docility. Females may be brought into heat on a calendar. Males may never meet those females; semen is often collected and stored, then used for artificial insemination.

You exist first as a plan on a spreadsheet or breeding chart. The barn is fluorescent and concrete. Metal gates channel bodies into chutes. The air smells of feed dust and disinfectant. Nothing about this moment is accidental, and nothing about it is yours to choose.

Illustration cue: breeding chute, coveralls, clipboard, waiting animals under cool white light.`,
      textOnlyVersion: `In commercial ${industryPhrase}, humans control which animals breed, when, and how — often by artificial insemination rather than natural mating.`,
      media: scene(`Conception and breeding control for a ${animal}`),
      sources: [],
    },
    {
      slug: "birth",
      title: "Birth or hatching",
      sortOrder: 1,
      description:
        extras.birth ??
        `You arrive in a space built for throughput, not privacy. There may be straw, plastic crates, stacked trays, or a pen with cameras and heat lamps. Staff check clocks and target rates. Other births happen nearby in the same shift.

Your first sounds are machinery, boots on concrete, fans, and the voices of people who will decide what happens in the next hours. Warmth may come from a lamp rather than a free nest under open sky. Identification — tags, bands, notches, or chips — often follows quickly so you can be tracked as inventory.

Illustration cue: newborn ${animal} under a heat lamp in a production pen; soft light, industrial edges.`,
      textOnlyVersion: `Birth or hatching happens in facilities designed for volume. Identification and handling begin almost immediately.`,
      media: scene(`Birth or hatching of a ${animal} in a production facility`),
      sources: [],
    },
    {
      slug: "infancy",
      title: "Early life",
      sortOrder: 2,
      description:
        extras.infancy ??
        `The first days and weeks set the pattern of your whole life. In many systems you are separated from your mother early so her milk, eggs, or body can stay in the production plan. You may be moved to a hutch, nursery pen, brooder, or crate with others of your age.

Food arrives on a schedule designed by nutritionists. Space is limited. Natural play, rooting, suckling length, or flock bonding is shortened or removed. You learn the geometry of walls and the timing of human visits. Fear and curiosity both have nowhere much to go.

Illustration cue: a small ${animal} alone or crowded in early housing, searching for contact.`,
      textOnlyVersion: `Early life often means separation from the mother, limited space, and a highly controlled environment.`,
      isIntense: true,
      media: scene(`Early life of a young ${animal} in commercial housing`),
      sources: [],
    },
    {
      slug: "growth",
      title: "Growth and daily conditions",
      sortOrder: 3,
      description:
        extras.growth ??
        `Days become repetitive. Light may be artificial and timed to keep you eating or laying. Feed and water systems run automatically. Stocking density means you rarely move more than a few body-lengths without touching another animal.

There is little or no outdoor range in intensive setups. Air can be dusty or heavy with ammonia. You grow toward a target weight or production curve. Inspectors, cameras, or staff walk the aisles; your individual story is averaged into flock or herd metrics.

Illustration cue: long interior of housing packed with ${animal} bodies; vanishing-point rows of feeders.`,
      textOnlyVersion: `Daily life is structured around feed, density, and growth or yield targets rather than natural range.`,
      media: scene(`Intensive housing interior for growing ${animal}`),
      sources: [],
    },
    {
      slug: "adulthood",
      title: "Adulthood",
      sortOrder: 4,
      description:
        extras.adulthood ??
        `As an adult in this system, your body shows what breeding and confinement have done. You may be heavy-breasted, lame, over-uddered, or simply exhausted by routine. Movement is still limited. Handling events — weighing, vaccination, regrouping — break the monotony with stress.

You do not choose territory, mates, or rest. The building’s schedule is the only season you know. Outside the walls, weather changes; inside, the plan continues until you are no longer profitable.

Illustration cue: full-grown ${animal} standing in a freestall, pen, or shed — still, waiting.`,
      textOnlyVersion: `Adulthood continues under confinement and production goals that shape body and behaviour.`,
      media: scene(`Adult ${animal} in commercial housing`),
      sources: [],
    },
    {
      slug: "reproduction",
      title: extras.reproductionTitle ?? "Reproduction",
      sortOrder: 5,
      description:
        extras.reproduction ??
        `If the system uses you for breeding, milk, or eggs, cycles repeat. Pregnancy, lactation, laying, or semen collection returns on a calendar. Each cycle is another set of handling chutes, milking parlours, nest boxes, or breeding stalls.

Your offspring may be removed as yours were. The point of the cycle is yield, not family. When fertility or output drops, the system marks you for replacement.

Illustration cue: repeated production architecture — parlour, nest belt, or breeding stall — with a ${animal} body inside the routine.`,
      textOnlyVersion: `Breeding or production cycles repeat under human management for yield.`,
      isIntense: true,
      media: scene(`Production or breeding cycle for a ${animal}`),
      sources: [],
    },
    {
      slug: "transport",
      title: "Transport",
      sortOrder: 6,
      description:
        extras.transport ??
        `Loading begins with prods, boards, or herding into races. You climb or are lifted into a truck or crate stack. The floor moves. Other bodies press against you. Wind, exhaust, and highway noise replace the shed’s constant hum.

Journeys can last hours. Stops are for the driver’s schedule, not yours. You cannot step off. Arrival is another ramp, another set of unknown smells — often the holding area of the next facility.

Illustration cue: livestock truck on a night road; interior vignette of a ${animal} braced among others.`,
      textOnlyVersion: `Transport is crowded, noisy, and outside your control.`,
      isIntense: true,
      media: scene(`Transport of a ${animal} by livestock truck`),
      sources: [],
    },
    {
      slug: "end-of-life",
      title: extras.endTitle ?? "End of life",
      sortOrder: 7,
      description:
        extras.end ??
        `The last architecture is the slaughter facility: holding pens, single-file races, the sound of machinery. You have reached the weight, age, or low productivity that ends your economic usefulness.

What happens next is industrial and final. Methods and regulation differ by country; the outcome for you is the same. This stage is described without graphic detail — the point is that your life was scheduled to end here, not that you finished a natural lifespan.

Illustration cue: exterior of a plant and holding pens at dusk; restrained, non-graphic composition.`,
      textOnlyVersion: `Life ends at a slaughter facility when production goals say it should — not when a free life would have ended.`,
      isIntense: true,
      media: scene(`End of production path for a ${animal}, holding pens`),
      sources: [],
    },
  ];
}

export function stagesForWorker(
  role: string,
  scenes: { entry: string; daily: string; social: string; agency: string }
) {
  return [
    {
      slug: "entry",
      title: "Entering the industry",
      sortOrder: 0,
      description: scenes.entry,
      textOnlyVersion: `You become a ${role} through local labour markets, need, or limited alternatives.`,
      media: scene(`Entering work as a ${role}`),
      sources: [],
    },
    {
      slug: "daily-work",
      title: "Daily work conditions",
      sortOrder: 1,
      description: scenes.daily,
      textOnlyVersion: `Long shifts, physical strain, and the industry’s pace define the day.`,
      isIntense: true,
      media: scene(`Daily work as a ${role}`),
      sources: [],
    },
    {
      slug: "social-cost",
      title: "Social and health costs",
      sortOrder: 2,
      description: scenes.social,
      textOnlyVersion: `Injury risk, fatigue, and stigma can follow this work home.`,
      media: scene(`After-work cost of being a ${role}`),
      sources: [],
    },
    {
      slug: "agency",
      title: "Limited agency",
      sortOrder: 3,
      description: scenes.agency,
      textOnlyVersion: `Leaving is legally possible, but money, status, and scarce jobs can keep you in place.`,
      media: scene(`${role} at the workplace gate at dusk`),
      sources: [],
    },
  ];
}

export function wildStages(
  animal: string,
  scenes: { birth: string; foraging: string; threats: string; death: string }
) {
  return [
    {
      slug: "birth",
      title: "Birth into the wild",
      sortOrder: 0,
      description: scenes.birth,
      textOnlyVersion: `You are born free as a ${animal}, without a production schedule.`,
      media: scene(`Wild birth of a ${animal}`),
      sources: [],
    },
    {
      slug: "foraging",
      title: "Finding food and shelter",
      sortOrder: 1,
      description: scenes.foraging,
      textOnlyVersion: `Daily life is searching for food, water, and safety.`,
      media: scene(`${animal} foraging`),
      sources: [],
    },
    {
      slug: "threats",
      title: "Ecological threats",
      sortOrder: 2,
      description: scenes.threats,
      textOnlyVersion: `Weather, predators, disease, and human-changed land shape your odds.`,
      media: scene(`${animal} under ecological pressure`),
      sources: [],
    },
    {
      slug: "death",
      title: "Natural death",
      sortOrder: 3,
      description: scenes.death,
      textOnlyVersion: `Death comes without a slaughter schedule — and without a guarantee of ease.`,
      media: scene(`Natural ending for a ${animal}`),
      sources: [],
    },
  ];
}

/** Attach escape moments / encounters to stages by slug. */
export function withInteractions<T extends { slug: string }>(
  stages: T[],
  interactions: Record<string, Pick<ContentStage, "escape" | "encounter">>
): (T & Pick<ContentStage, "escape" | "encounter">)[] {
  return stages.map((s) => ({ ...s, ...(interactions[s.slug] ?? {}) }));
}
