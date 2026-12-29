import { isInstant } from "./algorithms/instant";
import type { Algorithm, RunInfo } from "./api";

export type NextStep =
  | {
      kind: "try";
      scenarioId: string;
      scenarioName: string;
      algorithm: Algorithm;
    }
  | { kind: "compare"; scenarioName: string; ids: string[] };

/** The ones of the catalog have another id in their simulations, but the same name */
const nameIn = (run: RunInfo) => run.algorithmName ?? run.algorithm;

/**
 * What is worth doing after the last simulation: the same city with the algorithm that
 * is missing, or a comparison when all of them were used. `runs` has the newest first.
 */
export function findNextStep(
  runs: RunInfo[],
  algorithms: Algorithm[]
): NextStep | null {
  const last = runs.find((run) => run.summary);
  if (!last || algorithms.length < 2) return null;
  // Only the ones that can be compared with it, and the newest of each algorithm
  const instant = isInstant(nameIn(last));
  const alike = new Map<string, string>();
  const names = new Set<string>();
  for (const run of runs) {
    if (
      run.summary?.steps === last.summary?.steps &&
      run.scenarioId === last.scenarioId &&
      isInstant(nameIn(run)) === instant &&
      !alike.has(run.algorithmId)
    ) {
      alike.set(run.algorithmId, run.id);
      names.add(nameIn(run));
    }
  }
  const { scenarioId, scenarioName } = last;
  const missing = algorithms.find(
    ({ id, name }) =>
      isInstant(id) === instant && !alike.has(id) && !names.has(name)
  );
  if (missing)
    return { kind: "try", scenarioId, scenarioName, algorithm: missing };
  if (alike.size < 2) return null;
  return { kind: "compare", scenarioName, ids: [...alike.values()] };
}
