import type { ContentLifeProfile } from "@/lib/content-types";
import { stagesForWorker } from "./_stages";

export const existingHumanFurWorker: ContentLifeProfile = {
  slug: "existing-human-fur-worker",
  speciesSlug: "human",
  earthType: "EXISTING",
  active: false,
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
};
