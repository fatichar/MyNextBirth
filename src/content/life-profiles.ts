/**
 * SOURCE OF TRUTH for life narratives (titles, summaries, stage text, illustration cues).
 *
 * Edit here and refresh the app — the API overlays this onto DB rows by profile/stage slug.
 * The database still stores profile rows (ids, weights, enabled flags) and analytics FKs.
 * Run `npm run db:seed` only when you add/remove profiles or change weights/tags structure.
 */
import type { ContentLifeProfile, ContentSpecies } from "@/lib/content-types";

export const species: ContentSpecies[] = [
  { slug: "human", name: "Human", description: "Homo sapiens — including workers in animal-use industries.", category: "human" },
  { slug: "cattle", name: "Cattle", description: "Domesticated bovines used for dairy, beef, labour, breeding, hide.", category: "farmed" },
  { slug: "chicken", name: "Chicken", description: "Domesticated fowl used for meat and eggs.", category: "farmed" },
  { slug: "pig", name: "Pig", description: "Domesticated swine raised primarily for meat.", category: "farmed" },
  { slug: "fish-farmed", name: "Farmed fish", description: "Aquatic animals raised in aquaculture systems.", category: "farmed" },
  { slug: "fish-aquarium", name: "Aquarium fish", description: "Fish kept in home or public aquaria for display.", category: "entertainment" },
  { slug: "goat", name: "Goat", description: "Domesticated goats used for milk, meat, or fibre.", category: "farmed" },
  { slug: "sheep", name: "Sheep", description: "Domesticated sheep used for meat, wool, or milk.", category: "farmed" },
  { slug: "lab-animal", name: "Laboratory animal", description: "Animals used in research and product testing.", category: "laboratory" },
  { slug: "fur-animal", name: "Animal raised for fur", description: "Animals bred or trapped for fur production.", category: "farmed" },
  { slug: "silkworm", name: "Silkworm", description: "Bombyx mori used in commercial silk production.", category: "farmed" },
  { slug: "horse", name: "Horse", description: "Horses used for racing, sport, or transport.", category: "entertainment" },
  { slug: "zoo-animal", name: "Zoo animal", description: "Animals kept in zoos or wildlife parks for public display.", category: "entertainment" },
  { slug: "companion-animal", name: "Companion animal", description: "Animals living with humans as companions.", category: "companion" },
  { slug: "wild-terrestrial", name: "Wild terrestrial animal", description: "Free-living land animals outside human use systems.", category: "wild" },
  { slug: "wild-bird", name: "Wild bird", description: "Free-living avian species.", category: "wild" },
  { slug: "wild-aquatic", name: "Wild aquatic animal", description: "Free-living aquatic animals.", category: "wild" },
  { slug: "sanctuary-animal", name: "Sanctuary or rescued animal", description: "Animals living in sanctuaries after rescue.", category: "sanctuary" },
];

function scene(label: string) {
  return [
    {
      provider: "PLACEHOLDER" as const,
      url: "",
      altText: label,
      caption: label,
    },
  ];
}

type FarmExtras = Partial<{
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
function stagesForFarmed(animal: string, industryPhrase: string, extras: FarmExtras = {}) {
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

function stagesForWorker(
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

function wildStages(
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

export const lifeProfiles: ContentLifeProfile[] = [
  {
    slug: "existing-dairy-cow",
    speciesSlug: "cattle",
    earthType: "EXISTING",
    title: "Dairy cow in a commercial production system",
    summary:
      "You are a female cow kept for milk. Your years are organised around pregnancy, separation from calves, the milking parlour, and eventual slaughter when yield falls.",
    sex: "female",
    industryOrUse: "dairy",
    geographicHint: "common industrial and commercial systems in many countries",
    weight: 80,
    relevanceTags: ["diet.dairy"],
    stages: stagesForFarmed("dairy cow", "dairy", {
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
    }),
  },
  {
    slug: "existing-ox",
    speciesSlug: "cattle",
    earthType: "EXISTING",
    title: "Ox used for draught or labour",
    summary:
      "You are cattle trained to pull ploughs, carts, or loads — a living engine where animal power still shapes the land.",
    sex: "male",
    industryOrUse: "draught-labour",
    geographicHint: "regions still using cattle for draught work",
    weight: 25,
    relevanceTags: ["diet.meat", "diet.dairy", "material.leather"],
    stages: stagesForFarmed("ox", "draught cattle", {
      conception: `Breeders choose cattle for bone, stamina, and temperament. You may be born into a village herd or a small farm where work animals are still capital. Mating can be natural or assisted; the goal is a strong calf who will later take the yoke.

Illustration cue: rural breeding yard, dust, wooden fences, distant fields.`,
      infancy: `As a calf you stay longer with your mother than a dairy calf might, but training talk begins early. People watch your gait and size. Castration is common for oxen so you grow manageable and focused on work rather than breeding fights.

Illustration cue: young calf in a village compound; yoke pieces leaning on a wall.`,
      growth: `Training starts with a light yoke or head collar, short pulls, voice commands. You learn to walk in pairs, stop at a shout, tolerate the beam across your neck. Mistakes meet the stick or the rein. Success means longer days in mud and sun.

Illustration cue: adolescent ox learning the yoke on a dusty path.`,
      adulthood: `You pull ploughs through hard soil, haul timber, or drag carts of harvest. Sweat darkens your coat; flies cluster; rest is whatever the driver allows. Your shoulders thicken under the same wood year after year.

Illustration cue: ox team mid-pull across a worked field under harsh noon light.`,
      end: `When joints fail or younger animals replace you, you may be sold to slaughter. There is rarely a pension for draught animals. The harness hangs empty on a post.

Illustration cue: old ox resting by a gate at dusk; empty harness on a fence.`,
    }),
  },
  {
    slug: "existing-breeding-bull",
    speciesSlug: "cattle",
    earthType: "EXISTING",
    title: "Breeding bull used for semen collection",
    summary:
      "You are a bull kept so humans can collect and sell your semen — genetics without a herd life.",
    sex: "male",
    industryOrUse: "breeding-ai",
    geographicHint: "commercial breeding centres",
    weight: 35,
    relevanceTags: ["diet.dairy", "diet.meat"],
    stages: [
      {
        slug: "rearing",
        title: "Selected and reared",
        sortOrder: 0,
        description: `You are chosen as a calf for pedigree, milk-proof daughters, or meat traits in your bloodline. Instead of a life among cows on pasture, you grow in a breeding centre pen: high fences, concrete, measured feed, little social complexity.

Staff handle you carefully because you will be large and valuable — and dangerous. Your future is not fatherhood as animals know it; it is inventory of straws in liquid nitrogen tanks.

Illustration cue: young bull in a clean barren pen, ear tags, breeding centre architecture.`,
        textOnlyVersion: `You are reared for genetic value in a specialised facility, not for natural herd life.`,
        media: scene("Young breeding bull in commercial pen"),
        sources: [],
      },
      {
        slug: "collection",
        title: "Semen collection",
        sortOrder: 1,
        description: `On collection days you are led to a barn with a phantom mount or restrained teaser animal. Handlers guide you; semen is collected with an artificial vagina or electroejaculation depending on protocol. The sample is checked under microscopes, diluted, frozen in labelled straws.

You may do this many times a week in peak years. There is no courtship, no herd, no seasons — only the schedule. Your body is a factory for genetics that will impregnate cows on farms you will never see.

Illustration cue: clinical collection barn, restrained composition, liquid nitrogen tanks in background.`,
        textOnlyVersion: `Semen is collected repeatedly under human control for artificial insemination programs.`,
        isIntense: true,
        media: scene("Breeding bull semen collection barn"),
        sources: [],
      },
      {
        slug: "later-life",
        title: "Later life",
        sortOrder: 2,
        description: `When fertility declines or newer genetics outcompete yours, your commercial value collapses. Some bulls are kept as backups; many are slaughtered. The straws already frozen may outlive you in tanks labelled with your code.

Illustration cue: aging bull alone in a pen; empty collection hall beyond.`,
        textOnlyVersion: `Breeding bulls are often culled when no longer profitable.`,
        isIntense: true,
        media: scene("Aging breeding bull alone at dusk"),
        sources: [],
      },
    ],
  },
  {
    slug: "existing-broiler-chicken",
    speciesSlug: "chicken",
    earthType: "EXISTING",
    title: "Chicken raised for meat",
    summary:
      "You are a broiler — bred to reach slaughter weight in a few weeks inside a crowded shed.",
    sex: "mixed",
    industryOrUse: "meat",
    geographicHint: "intensive broiler production (widespread)",
    weight: 200,
    relevanceTags: ["diet.meat"],
    stages: stagesForFarmed("broiler chicken", "meat chicken", {
      conception: `Parent birds live in separate breeding flocks. Eggs are collected daily, disinfected, and trucked to hatcheries. You are not an egg on a nest under a hen; you are one of tens of thousands of eggs in climate-controlled setters, turned automatically for about three weeks.

Illustration cue: endless incubator trays of eggs under warm orange light.`,
      birth: `On hatch day, trays move into hatchers. You break the shell among a roaring sea of chicks. Workers empty trays onto belts; chicks drop, peep, and are counted. There is no mother. Vaccines may be sprayed in mass. You are boxed for transport to a grow-out farm the same day or soon after.

Illustration cue: wet chicks on a hatchery belt under harsh industrial light.`,
      infancy: `The broiler house is a vast enclosed rectangle. Soft litter covers the floor. Heat lamps or whole-house heat keep you warm. Feed pans and water lines are everywhere. At first there is room; within days the flock fills the space like a moving yellow carpet.

Illustration cue: sea of chicks on shavings receding to a vanishing point.`,
      growth: `Selective breeding makes you gain weight at an extreme rate. Legs and hearts struggle to keep up. By mid-growth you rest more than you walk. Litter may cake with waste; ammonia burns eyes and lungs in poorly managed houses. Light schedules keep you eating. In roughly five to seven weeks you reach “market weight” while still a juvenile bird by natural standards.

Illustration cue: dim shed packed with heavy white birds, little empty floor.`,
      endTitle: "Slaughter at a young age",
      end: `Catching crews enter at night under blue or red light to reduce panic. You are grabbed by the legs, crammed into crates, stacked on trucks. At the plant you are hung, stunned, and killed on a high-speed line. Your whole life may have been shorter than a school term.

Illustration cue: stacked chick crates on a truck at dawn; plant silhouette; non-graphic.`,
    }),
  },
  {
    slug: "existing-laying-hen",
    speciesSlug: "chicken",
    earthType: "EXISTING",
    title: "Egg-laying hen",
    summary:
      "You are a hen bred to lay far more eggs than a wild bird — in cages, barns, or aviaries built around the egg belt.",
    sex: "female",
    industryOrUse: "eggs",
    geographicHint: "commercial egg production",
    weight: 120,
    relevanceTags: ["diet.eggs"],
    stages: stagesForFarmed("laying hen", "egg", {
      birth: `You hatch in the same industrial hatchery world as broilers. Then sexing happens: trained workers or machines separate females from males. Male chicks of laying breeds grow too slowly for meat lines; in many countries they are killed on day one. As a female you continue.

Illustration cue: hatchery sexing table; soft focus on the sorting decision.`,
      infancy: `Pullets are reared in cages or floor systems until point-of-lay. Beak treatment may be applied to reduce pecking in crowded flocks. You learn wire floors or perches. Feed is rationed for skeleton and future lay, not for pleasure.

Illustration cue: young pullets in multi-tier rearing housing.`,
      growth: `At about sixteen to twenty weeks you move into the layer house. Battery cages, enriched cages, barn, or free-range systems differ — but all exist to capture eggs efficiently. Fans roar; manure belts run; light is timed to stimulate laying.

Illustration cue: long perspective of layer cages or aviary tiers with white hens.`,
      reproductionTitle: "Egg laying",
      reproduction: `You may lay nearly an egg a day at peak. Calcium is pulled from your bones for shells. Eggs roll onto conveyor belts moments after they leave your body. You never sit a clutch; broodiness has been bred down. After a year or so, yield falls and the flock is often “depopulated” — sent to slaughter as spent hens.

Illustration cue: hen in profile; egg on a belt receding into machinery.`,
      end: `Spent hens are thin, feathers worn, bones fragile. They are caught, crated, and trucked to processing for low-value meat. Empty cages wait for the next flock already growing in a rearing house somewhere else.

Illustration cue: empty layer cages in evening light after depopulation.`,
    }),
  },
  {
    slug: "existing-lamb",
    speciesSlug: "sheep",
    earthType: "EXISTING",
    title: "Lamb raised for meat",
    summary:
      "You are a lamb raised primarily for meat — from lambing paddock or shed to slaughter at a young age.",
    sex: "mixed",
    industryOrUse: "meat",
    geographicHint: "commercial sheep meat systems",
    weight: 55,
    relevanceTags: ["diet.meat"],
    stages: stagesForFarmed("lamb", "sheep meat", {
      birth: `You are born on pasture or in a lambing shed in cold seasons. Your mother licks you dry; you stand and suckle. Farmers mark, tag, and sometimes dock tails or castrate males according to local practice. Twin and triplet births are common; weaker lambs may not survive the first nights.

Illustration cue: wet newborn lamb and ewe in straw or frost-rimed grass.`,
      infancy: `You follow the ewe, learn the flock, and grow on milk then grass. Mustering, dogs, and yards become familiar stress. The landscape can look pastoral in photographs; the destination of most lambs is still the meatworks.

Illustration cue: lambs pressed to a ewe; fence line always visible.`,
      growth: `Weaning separates you from the ewe. You fatten on pasture or finishing rations until carcass specifications are met. Trucks and saleyards appear in the life of many flocks as ordinary infrastructure.

Illustration cue: dense flock moving through a race under wide sky.`,
      endTitle: "Slaughter as a young animal",
      end: `At a fraction of a sheep’s natural lifespan you are drafted for slaughter. The truck ride, the yards, the plant — the same industrial ending as other meat animals, only smaller and younger.

Illustration cue: lambs’ faces through stock-crate slats at first light.`,
    }),
  },
  {
    slug: "existing-wool-sheep",
    speciesSlug: "sheep",
    earthType: "EXISTING",
    title: "Sheep kept for wool",
    summary:
      "You grow a fleece for human clothing; shearing is annual labour, and meat remains the usual end.",
    sex: "mixed",
    industryOrUse: "wool",
    geographicHint: "commercial wool regions",
    weight: 40,
    relevanceTags: ["material.wool", "diet.meat"],
    stages: stagesForFarmed("wool sheep", "wool", {
      growth: `You graze through seasons while wool grows heavy. In some regions mulesing or other procedures address flystrike risk — painful interventions debated worldwide. Mustering for crutching and shearing breaks the quiet of the paddock.

Illustration cue: full-fleeced sheep on dry ground under hard light.`,
      reproductionTitle: "Breeding and shearing cycles",
      reproduction: `Once a year (or more in some systems) you are drafted into the woolshed. On the board, a shearer pins you and runs clippers over every part of your body in minutes. Wool falls in warm piles; you stand up lighter, sometimes cut, then return to the paddock. The fleece becomes tops, yarn, garments far away.

Illustration cue: shearing board mid-blow; wool heap; bright doorway to the paddock.`,
      end: `When teeth wear out or wool quality falls, you join the meat supply chain. Wool was a product of your life; slaughter is still the common exit.

Illustration cue: older sheep in a saleyard pen after years of fleeces.`,
    }),
  },
  {
    slug: "existing-pig-meat",
    speciesSlug: "pig",
    earthType: "EXISTING",
    title: "Pig raised for meat",
    summary:
      "You are a pig in industrial or commercial meat production — smart, social, often on concrete and slats.",
    sex: "mixed",
    industryOrUse: "meat",
    geographicHint: "commercial pig production",
    weight: 100,
    relevanceTags: ["diet.meat"],
    stages: stagesForFarmed("pig", "pig meat", {
      birth: `Your mother may farrow in a crate so narrow she cannot turn, built to stop her crushing piglets — and to stop her building a nest or walking. You are born onto cold flooring under a heat lamp, one of a large litter. Teeth clipping, tail docking, and castration of males often happen in the first days without individual pain relief in many systems.

Illustration cue: farrowing crate, sow’s outline, piglets under a lamp — restrained composition.`,
      infancy: `After a short nursing period you are weaned early into nursery pens with strangers. You want to root and play; the environment offers little. Crowding and mixing cause fights. Feed is optimised for growth curves.

Illustration cue: weaned piglets in a barren pen, snouts at empty corners.`,
      growth: `Finisher barns hold you until slaughter weight. Slatted floors let waste fall through. Enrichment, if present, may be a single chain or wood piece for dozens of pigs. Boredom and density shape behaviour. You grow fast toward the truck date.

Illustration cue: long aisle of finisher pens, automatic feeders, low light.`,
      end: `Loading boards and noise push you onto trucks. At the plant the line is fast. Your intelligence does not change the schedule.

Illustration cue: pigs on a loading ramp in blue pre-dawn light; non-graphic.`,
    }),
  },
  {
    slug: "existing-farmed-fish",
    speciesSlug: "fish-farmed",
    earthType: "EXISTING",
    title: "Farmed fish",
    summary:
      "You are raised in aquaculture — tanks, ponds, or sea cages — until harvest removes you from the water.",
    sex: "mixed",
    industryOrUse: "aquaculture",
    geographicHint: "common aquaculture systems",
    weight: 150,
    relevanceTags: ["diet.fish"],
    stages: [
      {
        slug: "hatching",
        title: "Hatching or stocking",
        sortOrder: 0,
        description: `Broodstock are stripped of eggs and milt, or spawn in tanks. Eggs incubate in trays with flowing water. You hatch as a fry barely visible, then grow into fingerlings in hatchery troughs. Counts, grades, and vaccines (for some species) happen en masse before transport to grow-out sites.

Illustration cue: circular hatchery tanks, aerators, clouds of fry under cool light.`,
        textOnlyVersion: `Life starts in hatcheries under human control before grow-out.`,
        media: scene("Fish hatchery with fry"),
        sources: [],
      },
      {
        slug: "grow-out",
        title: "Grow-out conditions",
        sortOrder: 1,
        description: `You live at high density in sea cages, raceways, or ponds. Pellets rain from automatic feeders; the surface boils with mouths. Water quality, oxygen, parasites, and disease are constant management problems. There is no migration, no true territory — only the net or wall and the feeding clock.

Underwater, bodies flash in tight circles. Injuries from crowding and handling are common in some systems. You grow until the harvest weight spreadsheet says stop.

Illustration cue: underwater crowded cage; pellets raining from above.`,
        textOnlyVersion: `Grow-out is dense; water quality and parasites require constant management.`,
        media: scene("Crowded aquaculture cage underwater"),
        sources: [],
      },
      {
        slug: "slaughter",
        title: "Harvest and slaughter",
        sortOrder: 2,
        description: `Nets crowd you into a smaller volume. Crowding stress rises; oxygen falls. You may be pumped or brailed into ice slurry, electrical stunners, or other kill methods depending on species and region. Standards vary widely. Air is not your element; the harvest is chaos then stillness.

Illustration cue: harvest nets and ice bins on a grey morning deck; non-graphic.`,
        textOnlyVersion: `Harvest ends life; stunning and killing methods vary by place.`,
        isIntense: true,
        media: scene("Aquaculture harvest on a boat deck"),
        sources: [],
      },
    ],
  },
  {
    slug: "existing-aquarium-fish",
    speciesSlug: "fish-aquarium",
    earthType: "EXISTING",
    title: "Fish in an aquarium",
    summary:
      "You live behind glass for human viewing — in a home tank or public display.",
    sex: "mixed",
    industryOrUse: "aquarium-display",
    geographicHint: "pet trade and public aquaria",
    weight: 30,
    relevanceTags: ["entertainment.aquarium"],
    stages: [
      {
        slug: "origin",
        title: "Capture or captive breeding",
        sortOrder: 0,
        description: `You may be captive-bred in a farm of shallow tanks, or caught from reefs and rivers and shipped in plastic bags stacked in polystyrene boxes. Oxygen, temperature, and time decide who survives the trade route. Wholesalers hold you under fluorescent tubes until a shop or online order moves you again.

Illustration cue: bagged ornamental fish in a dim wholesale room.`,
        textOnlyVersion: `Origins include hatcheries and wild collection into the ornamental trade.`,
        media: scene("Ornamental fish in transport bags"),
        sources: [],
      },
      {
        slug: "tank-life",
        title: "Life in a tank",
        sortOrder: 1,
        description: `Your world becomes a rectangle of glass. Filter hum, heater glow, artificial plants or real ones depending on the keeper’s skill. You can swim only as far as the silicone seams allow. Faces appear and vanish. Water changes are upheavals. Compatible tank-mates are a human guess; wrong guesses mean injury or death.

Some keepers provide excellent care; many do not. You cannot leave either way.

Illustration cue: side view of a small fish; huge distorted human eye beyond the glass.`,
        textOnlyVersion: `Daily life is limited to tank volume and whatever company humans choose.`,
        media: scene("Home aquarium life behind glass"),
        sources: [],
      },
      {
        slug: "end",
        title: "End of life",
        sortOrder: 2,
        description: `Disease, poor water, old age, or sudden “rehoming” into a toilet or garden pond in winter — endings vary. There is no slaughter line, but there is also no wild current waiting. Your body is small; the decisions about you are casual in a way farm slaughter is not, and still absolute.

Illustration cue: night-time home tank, single fish, dark living room beyond.`,
        textOnlyVersion: `End of life depends on owner knowledge, disease, or disposal.`,
        media: scene("Lone aquarium fish at night"),
        sources: [],
      },
    ],
  },
  {
    slug: "existing-goat",
    speciesSlug: "goat",
    earthType: "EXISTING",
    title: "Goat in a production system",
    summary:
      "You are a goat kept for milk, meat, or fibre in commercial or smallholder systems.",
    sex: "mixed",
    industryOrUse: "mixed-production",
    weight: 25,
    relevanceTags: ["diet.dairy", "diet.meat"],
    stages: stagesForFarmed("goat", "goat production", {
      growth: `You may browse yards and scrub or live in dairy goat barns with milking stands and ear tags. Curiosity and climbing meet fences and tethers. Kids are often removed early in dairy herds, echoing cattle dairy logic at smaller scale.

Illustration cue: dairy goats at a milking stand; warm earth tones; fencing always present.`,
    }),
  },
  {
    slug: "existing-lab-animal",
    speciesSlug: "lab-animal",
    earthType: "EXISTING",
    title: "Animal used for testing or research",
    summary:
      "You are bred or purchased for laboratories — numbered, caged, and entered into protocols.",
    sex: "mixed",
    industryOrUse: "laboratory",
    weight: 20,
    relevanceTags: ["use.animal_testing"],
    stages: [
      {
        slug: "housing",
        title: "Laboratory housing",
        sortOrder: 0,
        description: `You arrive from a breeding facility in filtered crates. Your home becomes a cage on a rack among dozens of identical cages. Food pellets, a water bottle, bedding, maybe a cardboard tube. Light cycles are controlled. Staff in scrubs and masks appear on a schedule. Your name is a code on a card.

Illustration cue: white room, rack of cages, small animal as one unit in a grid.`,
        textOnlyVersion: `Housing is controlled and restricted for protocols, not for freedom.`,
        media: scene("Laboratory cage rack room"),
        sources: [],
      },
      {
        slug: "procedures",
        title: "Procedures",
        sortOrder: 1,
        description: `Depending on the study, you may be injected, dosed, surgically altered, behaviour-tested, or observed until an endpoint. Anaesthesia and analgesia rules exist in regulated labs; they do not mean you experience no harm. You cannot refuse. Between procedures you return to the same cage.

Illustration cue: clinical bench, gloved hands, restrained silhouette — no gore, high tension.`,
        textOnlyVersion: `Procedures range from observation to invasive interventions under research rules.`,
        isIntense: true,
        media: scene("Research procedure bench"),
        sources: [],
      },
      {
        slug: "endpoint",
        title: "Study endpoint",
        sortOrder: 2,
        description: `When the protocol ends, most laboratory animals are killed — for tissue collection or because keeping them has no budget. A few are rehomed where programs exist. Your cage card is closed out. The rack fills with the next cohort.

Illustration cue: empty cage with pressed nesting shape; clipboard checked.`,
        textOnlyVersion: `Many laboratory animals are killed when the study ends.`,
        isIntense: true,
        media: scene("Empty laboratory cage at study end"),
        sources: [],
      },
    ],
  },
  {
    slug: "existing-fur-animal",
    speciesSlug: "fur-animal",
    earthType: "EXISTING",
    title: "Animal raised for fur",
    summary:
      "You are bred for your coat — often in wire cages — until pelting season.",
    sex: "mixed",
    industryOrUse: "fur",
    geographicHint: "fur farming regions (varies by ban status)",
    weight: 15,
    relevanceTags: ["material.fur"],
    stages: stagesForFarmed("fur animal", "fur", {
      growth: `Wire-bottom cages elevated over waste; outdoor sheds in rows. You pace, weave, or sit. Enrichment is minimal. The only metric that matters is pelt quality at kill time. Breeding stock remain; most of each year’s young exist for one winter coat.

Illustration cue: rows of fur cages under a long roof; one alert face at the wire.`,
      endTitle: "Killed for fur",
      end: `At peak winter fur you are killed by methods that vary by farm and law — gas, injection, or other. Skinning follows. The empty cage row is the honest picture of the industry’s purpose.

Illustration cue: silent cage rows after pelting; absence as subject.`,
    }),
  },
  {
    slug: "existing-leather-cattle",
    speciesSlug: "cattle",
    earthType: "EXISTING",
    title: "Animal whose skin is used for leather",
    summary:
      "You live a meat or dairy production life; your skin becomes leather in the same chain.",
    sex: "mixed",
    industryOrUse: "leather",
    geographicHint: "linked to meat/dairy and hide markets",
    weight: 45,
    relevanceTags: ["material.leather", "diet.meat", "diet.dairy"],
    stages: stagesForFarmed("cattle", "hide and leather", {
      end: `After slaughter, your hide is salted or chilled and sent to tanneries. Flesh and hair are removed with chemicals and machines; the remaining collagen is tanned into leather for shoes, sofas, car seats. Your life may have been a beef or dairy path; the skin is another line on the carcass invoice.

Illustration cue: tannery drying racks of hides; distant cattle silhouette; industrial, not graphic.`,
    }),
  },
  {
    slug: "existing-silkworm",
    speciesSlug: "silkworm",
    earthType: "EXISTING",
    title: "Silkworm used for silk",
    summary:
      "You eat mulberry, spin a cocoon, and in conventional silk you die inside it so the thread stays whole.",
    sex: "mixed",
    industryOrUse: "silk",
    geographicHint: "commercial sericulture",
    weight: 20,
    relevanceTags: ["material.silk"],
    stages: [
      {
        slug: "rearing",
        title: "Rearing on mulberry",
        sortOrder: 0,
        description: `Eggs are incubated in warm rooms. You hatch as a tiny caterpillar and are fed chopped mulberry leaves on stacked trays. Density is high; labour is constant cleaning and feeding. You grow through moults, pale and soft, entirely dependent on the sericulture schedule.

Illustration cue: stacked trays dense with silkworms on green leaves.`,
        textOnlyVersion: `Commercial silkworms are reared in dense indoor batches on mulberry.`,
        media: scene("Silkworm rearing trays"),
        sources: [],
      },
      {
        slug: "cocoon",
        title: "Cocoon stage",
        sortOrder: 1,
        description: `You spin a continuous silk filament into a cocoon over days. In conventional reeling, cocoons are heated or steamed to kill the pupa before it can break the shell and cut the thread. Only then can a single long filament be unwound. “Peace silk” methods exist that allow the moth to emerge; they are not the default industrial path.

Illustration cue: golden cocoons on frames in a dim reeling room; fine threads catching light.`,
        textOnlyVersion: `Conventional silk usually requires killing the pupa so the cocoon can be reeled unbroken.`,
        isIntense: true,
        media: scene("Silk cocoons ready for reeling"),
        sources: [],
      },
    ],
  },
  {
    slug: "existing-race-horse",
    speciesSlug: "horse",
    earthType: "EXISTING",
    title: "Racehorse",
    summary:
      "You are bred and trained for racing — early miles, gates, crowds, and uncertain retirement.",
    sex: "mixed",
    industryOrUse: "racing",
    geographicHint: "commercial horse racing industries",
    weight: 18,
    relevanceTags: ["entertainment.racing"],
    stages: [
      {
        slug: "breeding-training",
        title: "Breeding and training",
        sortOrder: 0,
        description: `You are bred for speed and pedigree. As a foal you may live on a stud farm with white fences and careful handling. Yearling sales can decide your future with a hammer price. Training starts young: lunging, tack, the first rider, longer gallops. Bones are still growing while money already rides on your body.

Illustration cue: young horse in a sand ring at dawn; breath in cold air.`,
        textOnlyVersion: `Racehorses are bred for speed and enter hard training young.`,
        media: scene("Racehorse training at dawn"),
        sources: [],
      },
      {
        slug: "racing-career",
        title: "Racing career",
        sortOrder: 1,
        description: `Race days mean transport, stalls, warm-up, starting gate. The gate slams; dirt or turf explodes under hooves; the rail is a blur; the crowd is noise without meaning. Injuries — especially to legs — end careers suddenly. Drugs, legal and illegal, appear in scandals across jurisdictions. Between races: training, ice boots, the same oval.

Illustration cue: horses breaking from the gate; motion, dust, colours of silks.`,
        textOnlyVersion: `Racing brings intense training, travel, and injury risk.`,
        isIntense: true,
        media: scene("Racehorses leaving the starting gate"),
        sources: [],
      },
      {
        slug: "aftercare",
        title: "After racing",
        sortOrder: 2,
        description: `Some horses retrain for sport or pleasure; some breed; some fall through sales into neglect or slaughter pipelines. Fame does not guarantee a soft ending. An empty stall and a wrapped leg can be the last “glamour” of the industry.

Illustration cue: quiet barn; one horse alone; trophies elsewhere.`,
        textOnlyVersion: `Aftercare is uneven across the industry.`,
        media: scene("Retired racehorse in a quiet stall"),
        sources: [],
      },
    ],
  },
  {
    slug: "existing-transport-horse",
    speciesSlug: "horse",
    earthType: "EXISTING",
    title: "Horse used for transport or carriage work",
    summary:
      "You pull carriages or carts for tourism, ceremony, or rural haulage.",
    sex: "mixed",
    industryOrUse: "transport-labour",
    geographicHint: "urban carriage and rural draught use",
    weight: 15,
    relevanceTags: ["entertainment.zoo", "entertainment.racing"],
    stages: stagesForFarmed("working horse", "working horse", {
      growth: `Harness, blinders, bit, and shoes become your daily equipment. On city streets you stand in heat beside traffic, then pull loads of tourists who photograph you between rides. Water and shade depend on the driver’s care. In rural settings the loads are goods and the roads are rougher, but the logic is the same: your body is transport.

Illustration cue: carriage horse’s eye beside a wheel in a busy square.`,
      end: `When you go lame or slow, you may be sold on, sent to auction, or slaughtered. Carriage polish does not include a guaranteed retirement.

Illustration cue: unhitched horse in a sparse yard; harness on a nail.`,
    }),
  },
  {
    slug: "existing-zoo-animal",
    speciesSlug: "zoo-animal",
    earthType: "EXISTING",
    title: "Zoo animal",
    summary:
      "You live on public display — enclosure design, visitor hours, and institutional decisions shape every year.",
    sex: "mixed",
    industryOrUse: "zoo-display",
    geographicHint: "zoos and wildlife parks",
    weight: 22,
    relevanceTags: ["entertainment.zoo"],
    stages: [
      {
        slug: "origin",
        title: "Born or transferred into captivity",
        sortOrder: 0,
        description: `You may be born in a zoo nursery or shipped between facilities in a crate at night. Studbooks and “conservation” labels may apply to your species; they do not expand your horizon beyond walls, moats, or glass. Wild capture is less common for many mammals than it once was, but captivity is still the whole map.

Illustration cue: transfer crate and enclosure wall under security lighting.`,
        textOnlyVersion: `Most zoo animals live their entire lives under institutional management.`,
        media: scene("Zoo transfer and enclosure at night"),
        sources: [],
      },
      {
        slug: "display",
        title: "Life on display",
        sortOrder: 1,
        description: `Gates open; crowds arrive with food smells and flash photography. You may pace a worn path — a stereotypic loop that says the space is wrong even when keepers try. Feeding time is entertainment. Enrichment toys help; they do not become a forest. Closing time returns silence and the same boundaries.

Illustration cue: animal pacing by glass; blurred colourful visitors beyond.`,
        textOnlyVersion: `Daily life is shaped by enclosures and public viewing.`,
        media: scene("Zoo animal on display"),
        sources: [],
      },
      {
        slug: "later-life",
        title: "Later life",
        sortOrder: 2,
        description: `Breeding recommendations, transfers, aging exhibits, and end-of-life decisions belong to committees and budgets. You do not retire to the wild. Evening empties the paths; you remain.

Illustration cue: aging animal in an empty enclosure at blue hour.`,
        textOnlyVersion: `Institutions decide breeding, movement, and death.`,
        media: scene("Zoo enclosure after closing"),
        sources: [],
      },
    ],
  },
  {
    slug: "existing-companion",
    speciesSlug: "companion-animal",
    earthType: "EXISTING",
    title: "Companion animal",
    summary:
      "You live with humans as a companion — outcomes range from deep care to neglect and shelters.",
    sex: "mixed",
    industryOrUse: "companion",
    weight: 35,
    relevanceTags: ["companion.pet"],
    stages: [
      {
        slug: "origin",
        title: "Origin",
        sortOrder: 0,
        description: `You might be born on a kitchen floor, in a shelter corridor, or in a commercial breeding facility with stacked cages and little socialisation. Puppies and kittens become products in shop windows or online listings. Early weeks wire your fear and trust for life.

Illustration cue: split mood — warm home whelping box versus shelter fluorescent hall.`,
        textOnlyVersion: `Origins range from homes and shelters to commercial breeders.`,
        media: scene("Companion animal origin"),
        sources: [],
      },
      {
        slug: "life-with-humans",
        title: "Life with humans",
        sortOrder: 1,
        description: `In the best homes you receive food, veterinary care, play, and rest. In others you are chained outside, locked in a bathroom, or left alone for most of your waking life. Same species, opposite rooms. You cannot switch households by choice. Training methods range from patience to punishment.

Illustration cue: split panel — soft sofa bed versus chain in a bare yard.`,
        textOnlyVersion: `Quality of life depends entirely on human caretakers.`,
        media: scene("Companion animal life with humans"),
        sources: [],
      },
      {
        slug: "end-of-life",
        title: "End of life",
        sortOrder: 2,
        description: `Illness, age, cost, or “behaviour” can end in a veterinary clinic with kind hands — or in abandonment. Euthanasia can be a mercy or a convenience. You rarely write the last chapter.

Illustration cue: quiet clinic room; soft light; respectful stillness.`,
        textOnlyVersion: `End of life is usually decided by humans.`,
        media: scene("Companion animal end of life atmosphere"),
        sources: [],
      },
    ],
  },
  {
    slug: "existing-human-slaughterhouse",
    speciesSlug: "human",
    earthType: "EXISTING",
    title: "Slaughterhouse worker",
    summary:
      "You are a human on the kill and cut floor — the hidden labour that turns living animals into products.",
    sex: "not_applicable",
    industryOrUse: "slaughter-labour",
    weight: 40,
    relevanceTags: ["labor.slaughter", "diet.meat", "diet.fish"],
    stages: stagesForWorker("slaughterhouse worker", {
      entry: `You take the job because the plant is hiring, the pay is better than retail, or a recruiter promised steady hours. Orientation covers knives, PPE, line speed, and not talking to press. At 4 a.m. the parking lot fills. Breath smokes in the cold under sodium lights. Inside, the smell hits first — then the noise.

Illustration cue: plant gate before dawn; hard hat; industrial sky.`,
      daily: `Your station is a few feet of stainless steel and motion that never stops. Animals or carcasses pass at a rate set by managers far from the floor. Repetitive force injures wrists, shoulders, backs. Blood and water sheet the floor; you learn not to slip. Psychological load is real even when nobody names it. Breaks are short. The line does not care if you slept.

Illustration cue: white coats, rails, hands and tools — architecture of the line, not gore close-ups.`,
      social: `You change out of soaked clothes in a locker room that never fully dries. Laundry at home carries the plant with it. Friends outside make jokes or change the subject. Some workers numb with alcohol or silence. Injury reports can feel like a risk to your job. You still need the wage.

Illustration cue: locker room benches; tired posture; evening kitchen with little conversation.`,
      agency: `In theory you can quit. In practice rent, migration status, debt, or lack of other local industry keep you cycling back through the same gate. Automation may erase jobs without erasing the need for someone to do the worst remaining tasks. Dawn returns.

Illustration cue: same gate at dusk; person calculating whether to return tomorrow.`,
    }),
  },
  {
    slug: "existing-human-butcher",
    speciesSlug: "human",
    earthType: "EXISTING",
    title: "Butcher",
    summary:
      "You cut, bone, and sell animal bodies — skilled work standing on cold floors for hours.",
    sex: "not_applicable",
    industryOrUse: "butcher-labour",
    weight: 25,
    relevanceTags: ["labor.butcher", "diet.meat"],
    stages: stagesForWorker("butcher", {
      entry: `Apprenticeship starts with sweeping, then knives, then confidence on the block. A teacher corrects your grip. The shop’s shutters open on a street that wants steaks, not stories about the abattoir upstream.

Illustration cue: tiled shop half-open at morning; hooks and steel.`,
      daily: `You stand for hours. Saw, knife, cleaver; cold room exits and returns. Customers chat about weekend plans while you portion what was a life. Skill is real; so is the ache in your feet and the careful numbness that lets you finish the day.

Illustration cue: butcher block under bright display lighting; precise hands.`,
      social: `Closing means scrubbing pink water from tiles. Your back spasms in the car. Family sees the early nights and the quiet. The craft can be a point of pride and still sit heavy.

Illustration cue: mop and shutter at night; closed market street.`,
      agency: `Supermarkets and centralised packing undercut small shops. You may become a supermarket employee doing the same cuts under fluorescent lights with less autonomy. The animals still arrive already dead; your options narrow with the industry’s structure.

Illustration cue: key turning in a metal shutter.`,
    }),
  },
  {
    slug: "existing-human-leather-worker",
    speciesSlug: "human",
    earthType: "EXISTING",
    title: "Leather industry worker",
    summary:
      "You work in tanning or finishing — chemicals, wet floors, hides becoming fashion and upholstery.",
    sex: "not_applicable",
    industryOrUse: "leather-labour",
    weight: 20,
    relevanceTags: ["labor.leather", "material.leather"],
    stages: stagesForWorker("leather industry worker", {
      entry: `Tannery districts announce themselves by smell. You hire on for wet-blue processing, dyeing, or finishing. Boots, gloves, and a tolerance for chemical air are part of the uniform.

Illustration cue: drying racks of hides; drums; workers in rubber boots.`,
      daily: `Hides move through fleshing machines, lime pits or drums, tanning baths, dyes, and presses. Floors are wet; loads are heavy; shifts are long. In poorly regulated plants, protective gear is thin. The leather that leaves will be beautiful in a shop; the process is not.

Illustration cue: steam, colour vats, industrial wet room.`,
      social: `Health worries about skin and lungs live in the background. The neighbourhood may depend on the plant. Children learn the smell as normal.

Illustration cue: worker walking home past tannery roofs at sunset.`,
      agency: `Global brands set prices; you set your alarm. When plants close, the pollution may remain longer than the jobs.

Illustration cue: factory gate and a distant logo on a truck.`,
    }),
  },
  {
    slug: "existing-human-dairy-worker",
    speciesSlug: "human",
    earthType: "EXISTING",
    title: "Dairy farm worker",
    summary:
      "You milk cows, scrape alleys, and live by the parlour clock — often as underpaid essential labour.",
    sex: "not_applicable",
    industryOrUse: "dairy-labour",
    weight: 22,
    relevanceTags: ["labor.dairy", "diet.dairy"],
    stages: stagesForWorker("dairy farm worker", {
      entry: `Housing may be a trailer near the barn. Boots by the door. You were recruited for willingness to work nights and winters, sometimes far from home and papers that make complaint hard.

Illustration cue: bunkhouse light before sunrise; freestall barn silhouette.`,
      daily: `Cows do not pause holidays. You prep udders, attach units, treat mastitis, push up feed, scrape manure, calve-watch at 2 a.m. Knees and back wear out. The parlour’s rhythm becomes your heartbeat.

Illustration cue: parlour pit view; cows filing past; blue pre-dawn outside.`,
      social: `Remittances go home on a phone app. Sleep is short. English or the local language may be a barrier to healthcare and rights. The milk in city fridges does not show your face.

Illustration cue: phone call from a field edge at dusk.`,
      agency: `Quitting one farm often means the same job at the next. Industry consolidation sets wages. The herd still needs milking tomorrow.

Illustration cue: same barn lane in winter dark; headlamp beam.`,
    }),
  },
  {
    slug: "existing-human-poultry-worker",
    speciesSlug: "human",
    earthType: "EXISTING",
    title: "Poultry plant or farm worker",
    summary:
      "You catch birds, hang lines, or cut at speed — dust, cold, and repetition.",
    sex: "not_applicable",
    industryOrUse: "poultry-labour",
    weight: 28,
    relevanceTags: ["labor.poultry", "diet.meat", "diet.eggs"],
    stages: stagesForWorker("poultry worker", {
      entry: `A processing plant or contract farm offers shifts when other work does not. Hairnet, earplugs, locker number. Training is brief; speed is the real teacher.

Illustration cue: plant parking lot before dawn; safety posters.`,
      daily: `On the farm at catch time: dark house, red light, dust, grabbing birds by the legs into crates. In the plant: hang, cut, tray — thousands of identical motions. Wrist braces appear by month three for many. Line speed is a number managers raise when they can.

Illustration cue: processing line hands and birds as blurred motion; or catch crew in a dim shed.`,
      social: `Shared buses, shared pain, short breaks. Speaking up about speed can mark you. Home is recovery if you are lucky.

Illustration cue: workers on a bus in silence after shift.`,
      agency: `The line will not slow for your tendonitis. Another applicant is waiting. You weigh medical bills against a final paycheck.

Illustration cue: plant seen from the road; person standing beside a car deciding.`,
    }),
  },
  {
    slug: "existing-human-fisher",
    speciesSlug: "human",
    earthType: "EXISTING",
    title: "Fishing industry worker",
    summary:
      "You work decks or processing lines — weather, isolation, and dangerous machinery.",
    sex: "not_applicable",
    industryOrUse: "fishing-labour",
    weight: 25,
    relevanceTags: ["labor.fishing", "diet.fish"],
    stages: stagesForWorker("fishing industry worker", {
      entry: `Harbour lights on black water. You sign articles or take a processor job because the coast economy runs on fish. Some recruitment is fair; some is debt and coercion in distant fleets.

Illustration cue: vessel at night dock; nets; lit bridge.`,
      daily: `At sea: heaving gear, freezing spray, sleep in fragments, fish dying on deck under your boots. Onshore: cold cut-lines and the same repetition as other plants. Storms do not care about your contract.

Illustration cue: grey waves, deck work, silver catch; or factory fillet line.`,
      social: `Months away from family. Injuries. Stories that do not fit polite dinner tables. A bunk with a taped photo.

Illustration cue: small crew bunk; porthole light.`,
      agency: `Contracts, debt bondage in worst cases, or simple lack of other jobs keep people at sea. The harbour shrinks behind the wake.

Illustration cue: wake and distant port; person at the rail.`,
    }),
  },
  {
    slug: "existing-human-fur-worker",
    speciesSlug: "human",
    earthType: "EXISTING",
    title: "Fur farm or fur-processing worker",
    summary:
      "You feed caged fur animals or process pelts in a shrinking, contested industry.",
    sex: "not_applicable",
    industryOrUse: "fur-labour",
    weight: 10,
    relevanceTags: ["labor.fur", "material.fur"],
    stages: stagesForWorker("fur industry worker", {
      entry: `The job exists where fur farming still does. You need wages; the shed needs labour. Public opinion may hate the product and ignore the worker.

Illustration cue: long fur sheds in winter light.`,
      daily: `Walking cage rows with feed, water, carcass disposal. In season, pelting rooms. Cold, smell, and the sight of pacing animals become ordinary. That ordinariness is its own injury.

Illustration cue: worker silhouette along cage rows; frost.`,
      social: `Few ask what you do. You drive home on empty roads. Closure rumours compete with rent due dates.

Illustration cue: solitary drive on a winter road.`,
      agency: `Bans elsewhere do not automatically fund your exit. The frost still forms on the same roof until the day it does not.

Illustration cue: locked shed gate; notice of closure half-torn.`,
    }),
  },
  {
    slug: "existing-human-lab-tech",
    speciesSlug: "human",
    earthType: "EXISTING",
    title: "Laboratory animal care or testing worker",
    summary:
      "You care for research animals or assist procedures — clean rooms and moral weight.",
    sex: "not_applicable",
    industryOrUse: "lab-labour",
    weight: 12,
    relevanceTags: ["labor.lab", "use.animal_testing"],
    stages: stagesForWorker("laboratory animal worker", {
      entry: `Badge, scrub colour, SOP binders. You may enter for science ideals or for a stable biotech wage. Training emphasises asepsis and documentation more than feelings.

Illustration cue: access control door; corridor of sealed animal rooms.`,
      daily: `Cage changes, health checks, dosing support, post-op monitoring. You learn each animal’s number. Some days are only husbandry; some days are endpoints. Efficiency is praised; grief is private.

Illustration cue: gloved hands changing a cage; soft animal shape; bright LEDs.`,
      social: `Friends outside imagine either heroism or monstrosity; neither matches the paperwork and the faces in the racks. You compartmentalise to sleep.

Illustration cue: person removing scrubs; ordinary evening bus.`,
      agency: `You can leave the field; student loans and specialised experience push you to stay. Hand on the keypad at shift’s end — access and complicity in one gesture.

Illustration cue: keypad and ID badge; end of hallway light.`,
    }),
  },
  {
    slug: "existing-wild",
    speciesSlug: "wild-terrestrial",
    earthType: "EXISTING",
    title: "Wild animal on existing Earth",
    summary:
      "You are free-living — subject to nature and to human-altered landscapes, but not farmed as stock.",
    sex: "mixed",
    industryOrUse: "wild",
    weight: 50,
    relevanceTags: ["fallback.unlinked"],
    isFallback: true,
    stages: wildStages("wild land animal", {
      birth: `You are born in a den, thicket, or tall grass. No ear tag. No barn. Your mother is your infrastructure. Cold, rain, and predators are already real. The first days are hide and milk and silence when danger passes.

Illustration cue: newborn wild mammal in leaf litter; dappled forest light.`,
      foraging: `You learn what to eat by following and by trial. Territories and seasons matter. A road, a fence, or a housing estate may cut the route your parents used. You adapt or die. Beauty and hunger share the same dawn.

Illustration cue: animal foraging at misty forest edge; distant highway glow.`,
      threats: `Drought, disease, cars, poison, dogs, hunting, climate shifts — threats stack differently by place. You are not on a slaughter schedule, but human systems still write your odds.

Illustration cue: headlights cutting a night path across habitat.`,
      death: `Starvation, predation, injury, or age. No plant processes you; scavengers might. The ending is ecological, not commercial — and still can be hard.

Illustration cue: quiet forest floor; respectful, non-graphic.`,
    }),
  },
  {
    slug: "existing-human",
    speciesSlug: "human",
    earthType: "EXISTING",
    title: "Human on existing Earth",
    summary:
      "You are born human into ordinary modern life — where animal use is often packaged, distant, and normalised.",
    sex: "not_applicable",
    industryOrUse: "none",
    weight: 40,
    relevanceTags: ["fallback.unlinked"],
    isFallback: true,
    stages: [
      {
        slug: "birth",
        title: "Birth into a human family",
        sortOrder: 0,
        description: `You arrive in a hospital or home with people who already inhabit language, law, and markets. Your species is treated as the default protagonist of most stories. Nobody assigns you a slaughter date. That difference is enormous — and easy to stop noticing.

Illustration cue: ordinary birth room; window of everyday sky.`,
        textOnlyVersion: `You are born human, with opportunities shaped by place and family.`,
        media: scene("Human birth ordinary room"),
        sources: [],
      },
      {
        slug: "everyday-choices",
        title: "Everyday systems",
        sortOrder: 1,
        description: `School lunches, adverts, leather shoes, milk in coffee, zoos on weekends, medicine cabinets — the culture hands you a map of normal. Animals appear as products, mascots, or pests more often than as individuals with lives as full as yours. Distance is designed in.

Illustration cue: supermarket aisle; soft modern colours; human shopper mid-choice.`,
        textOnlyVersion: `Daily infrastructure often hides animal use behind packaging and distance.`,
        media: scene("Supermarket and everyday animal products"),
        sources: [],
      },
      {
        slug: "agency",
        title: "Agency and change",
        sortOrder: 2,
        description: `Unlike most beings in this experience, you can learn what systems you fund and change course — not perfectly, not overnight, but for real. Sitting at a kitchen table at night with a glowing screen, you can decide what tomorrow’s purchases and votes look like. That capacity is the other side of the thought experiment.

Illustration cue: person at a kitchen table at night; quiet resolve.`,
        textOnlyVersion: `Humans can reflect on and revise how they relate to other animals.`,
        media: scene("Human reflecting at night kitchen"),
        sources: [],
      },
    ],
  },
  {
    slug: "vegan-human",
    speciesSlug: "human",
    earthType: "VEGAN",
    title: "Human on a vegan Earth",
    summary:
      "You are human in a world that meets needs without breeding animals for food, clothing, or entertainment.",
    sex: "not_applicable",
    industryOrUse: "none",
    weight: 40,
    stages: [
      {
        slug: "birth",
        title: "Birth",
        sortOrder: 0,
        description: `You are born into hospitals and homes much like today’s — but the farms beyond the city grow plants, not herds destined for slaughter. Culture still has conflict, art, and inequality; it simply does not rest on animal industries as a default.

Illustration cue: birth room; green peri-urban fields through the window.`,
        textOnlyVersion: `Human birth in a society without animal exploitation industries.`,
        media: scene("Birth on a vegan Earth"),
        sources: [],
      },
      {
        slug: "culture",
        title: "Culture and daily life",
        sortOrder: 1,
        description: `Markets sell grains, legumes, fruits, plant oils, and materials that are not skin or silk from killed insects as the default. Children do not learn that milk “belongs” to humans first. Entertainment does not require cages for spectacle. Research prefers non-animal methods where it can.

Illustration cue: lively plant-based market street; animals only as free urban wildlife at the edges.`,
        textOnlyVersion: `Daily life does not rely on confining or killing animals for products.`,
        media: scene("Vegan Earth market street"),
        sources: [],
      },
      {
        slug: "shared-world",
        title: "Sharing the planet",
        sortOrder: 2,
        description: `Wild animals still hunger and die. Climate and habitat still need defence. A vegan food system is not automatic paradise — it is a different moral baseline: humans do not intentionally breed others into use. You walk a rewilded corridor at dusk and know the deer are not stock.

Illustration cue: human on a path; distant free deer; soft dusk.`,
        textOnlyVersion: `Ecological duties remain; intentional exploitation for commodities does not.`,
        media: scene("Shared landscape on vegan Earth"),
        sources: [],
      },
    ],
  },
  {
    slug: "vegan-sanctuary",
    speciesSlug: "sanctuary-animal",
    earthType: "VEGAN",
    title: "Rescued animal in sanctuary care",
    summary:
      "You live out your life in sanctuary after a history of use — care without production.",
    sex: "mixed",
    industryOrUse: "sanctuary",
    weight: 20,
    stages: [
      {
        slug: "refuge",
        title: "Refuge",
        sortOrder: 0,
        description: `You arrive with a past written on your body — ear tag scars, docked tail, fear of boots. The gate closes behind the trailer and does not open onto a slaughter queue. Straw is deep. Pasture exists for walking, not for finishing weight. Someone says your name without a flock number.

Illustration cue: sanctuary gate, golden hour, rescued animal stepping onto grass.`,
        textOnlyVersion: `Sanctuary prioritises care over production.`,
        media: scene("Sanctuary arrival"),
        sources: [],
      },
      {
        slug: "social-life",
        title: "Social life and care",
        sortOrder: 1,
        description: `You choose companions when you can. Dust baths, wallows, grooming, naps in sun — behaviours that production systems treat as inefficiencies. Vet care aims at comfort. You are not impregnated on a schedule. Days are ordinary on purpose.

Illustration cue: animals socialising; caregiver in soft middle distance.`,
        textOnlyVersion: `Social needs and health care are central.`,
        media: scene("Sanctuary social life"),
        sources: [],
      },
      {
        slug: "natural-death",
        title: "A life not ended for use",
        sortOrder: 2,
        description: `Age comes. Someone sits with you in the shade. Death is not timed for a market price. Grief is allowed. That is the whole difference of this ending.

Illustration cue: elder animal resting; human nearby; quiet shade.`,
        textOnlyVersion: `Life is not ended to produce commodities.`,
        media: scene("Sanctuary end of life"),
        sources: [],
      },
    ],
  },
  {
    slug: "vegan-wild-deer",
    speciesSlug: "wild-terrestrial",
    earthType: "VEGAN",
    title: "Wild deer",
    summary:
      "You are a free deer — not farmed or sport-hunted as commodity; still mortal in a real ecology.",
    sex: "mixed",
    industryOrUse: "wild",
    weight: 80,
    stages: wildStages("deer", {
      birth: `A fawn in leaf litter, spots matching light through canopy. Your mother leaves and returns on a rhythm older than farms. No tag. No barn. Fragility is real: many fawns do not see autumn.

Illustration cue: spotted fawn curled in dapple light.`,
      foraging: `You browse edges at twilight, freeze at sounds, follow seasons of mast and green. Winter ribs show through coat if forage fails. Freedom includes hunger.

Illustration cue: deer at forest edge, twilight, ears high.`,
      threats: `Wolves, dogs, cars, disease, deep snow. On a vegan Earth, sport hunting and deer farming are not the baseline human relationship — but roads and climate still matter.

Illustration cue: winter deer path; distant human infrastructure soft in background.`,
      death: `An ending in snow or leaves. Scavengers continue the cycle. No abattoir paperwork. Not gentle by guarantee — free of the production schedule.

Illustration cue: quiet winter clearing; respectful distance.`,
    }),
  },
  {
    slug: "vegan-wild-bird",
    speciesSlug: "wild-bird",
    earthType: "VEGAN",
    title: "Wild bird",
    summary:
      "You hatch, fly, migrate, and risk everything under open sky — never as a laying hen or broiler.",
    sex: "mixed",
    industryOrUse: "wild",
    weight: 90,
    stages: [
      {
        slug: "hatching",
        title: "Hatching",
        sortOrder: 0,
        description: `A clutch in a nest of twig and mud. You chip the shell; a parent silhouette blocks the sky. Siblings compete. Storms destroy nests. This fragility is not a “cull of day-old males”; it is ecology without a corporate hatchery.

Illustration cue: nest, cracking egg, parent outline against bright sky.`,
        textOnlyVersion: `Wild nests are uncertain; many chicks never fledge.`,
        media: scene("Wild bird hatching"),
        sources: [],
      },
      {
        slug: "seasons",
        title: "Seasons and survival",
        sortOrder: 1,
        description: `Flight is your technology. You learn wind, predators, and the map of migration if your species travels. Cities glitter below at night; glass and lights kill millions of birds yearly even without hunting. Food is found, not dispensed in a chain feeder.

Illustration cue: flock as a ribbon across a huge sky.`,
        textOnlyVersion: `Migration, foraging, and weather structure life.`,
        media: scene("Wild birds migrating"),
        sources: [],
      },
      {
        slug: "natural-end",
        title: "Natural end of life",
        sortOrder: 2,
        description: `A final roost, a predator, a window, old age. No processing plant. The sky does not owe you kindness — only the absence of intentional breeding for eggs and meat.

Illustration cue: single bird at dusk over quiet water.`,
        textOnlyVersion: `Wild death is not commodity slaughter.`,
        media: scene("Wild bird at dusk"),
        sources: [],
      },
    ],
  },
  {
    slug: "vegan-aquatic-wild",
    speciesSlug: "wild-aquatic",
    earthType: "VEGAN",
    title: "Wild aquatic animal",
    summary:
      "You live in open water — currents and food webs, not cages or trawl paths as the default human plan.",
    sex: "mixed",
    industryOrUse: "wild",
    weight: 85,
    stages: [
      {
        slug: "early-life",
        title: "Early life in open water",
        sortOrder: 0,
        description: `You begin as egg or live young in a volume of water no tank can mimic. Most siblings become food for someone else. Sun shafts move; plankton sparkle; you grow if you are lucky. There is no hatchery count of your value.

Illustration cue: tiny fish in vast sunlit blue-green water.`,
        textOnlyVersion: `Early wild survival is unmanaged and uncertain.`,
        media: scene("Wild fish early life open water"),
        sources: [],
      },
      {
        slug: "ecosystem",
        title: "Life in an ecosystem",
        sortOrder: 1,
        description: `You school or hide, hunt or graze, follow temperature and current. Pollution and warming can still reach you on a vegan Earth if humans fail other duties — but you are not stocked for filleted weight. The reef, kelp, or river is a community, not a farm.

Illustration cue: rich underwater ecosystem; wild fish mid-frame.`,
        textOnlyVersion: `Ecological threats can persist without fishing for food.`,
        media: scene("Wild aquatic ecosystem"),
        sources: [],
      },
      {
        slug: "death",
        title: "Death without harvest",
        sortOrder: 2,
        description: `A predator’s strike, disease, stranding, age. No ice slurry hold as the planned end. The sea’s rules are older than markets.

Illustration cue: deep blue fade; soft silhouette; non-graphic.`,
        textOnlyVersion: `Natural death differs from industrial harvest.`,
        media: scene("Wild aquatic natural death atmosphere"),
        sources: [],
      },
    ],
  },
  {
    slug: "vegan-wild-general",
    speciesSlug: "wild-terrestrial",
    earthType: "VEGAN",
    title: "Wild terrestrial animal",
    summary:
      "You are a free-living land animal — not property, not livestock.",
    sex: "mixed",
    industryOrUse: "wild",
    weight: 70,
    stages: wildStages("wild land animal", {
      birth: `Birth in cover under an open sky without slaughter-herd fences. Your first map is scent and warmth.

Illustration cue: newborn in tall grass; wide sky.`,
      foraging: `You move through habitat that humans may share but do not own as stock. Food is searched for; safety is never guaranteed.

Illustration cue: animal moving through connected wild habitat.`,
      threats: `Storm, scarcity, disease, edge effects from human land use. Told honestly — not as cartoon wilderness.

Illustration cue: storm light over wild ground.`,
      death: `An ecological ending outside the commodity system.

Illustration cue: quiet natural ground; respectful distance.`,
    }),
  },
];

export const sampleJourneyLabels = [
  { label: "Existing Earth → dairy cow", profileSlug: "existing-dairy-cow" },
  { label: "Existing Earth → egg-laying hen", profileSlug: "existing-laying-hen" },
  { label: "Existing Earth → pig raised for meat", profileSlug: "existing-pig-meat" },
  { label: "Existing Earth → farmed fish", profileSlug: "existing-farmed-fish" },
  { label: "Existing Earth → human (fallback)", profileSlug: "existing-human" },
  { label: "Existing Earth → slaughterhouse worker", profileSlug: "existing-human-slaughterhouse" },
  { label: "Existing Earth → breeding bull", profileSlug: "existing-breeding-bull" },
  { label: "Vegan Earth → wild deer", profileSlug: "vegan-wild-deer" },
  { label: "Vegan Earth → wild bird", profileSlug: "vegan-wild-bird" },
  { label: "Vegan Earth → aquatic wild animal", profileSlug: "vegan-aquatic-wild" },
  { label: "Vegan Earth → human", profileSlug: "vegan-human" },
];
