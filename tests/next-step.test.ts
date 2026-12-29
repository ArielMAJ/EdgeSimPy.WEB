import type { Algorithm, RunInfo } from "../src/lib/api";
import { findNextStep } from "../src/lib/next-step";

const ALGORITHMS = [
  { id: "ignis", isInstant: false },
  { id: "thea", isInstant: false },
] as Algorithm[];
const run = (id: string, algorithm: string, steps: number | null, city = "a") =>
  ({
    id,
    algorithm,
    algorithmId: algorithm,
    isInstant: false,
    scenarioId: city,
    scenarioName: `City ${city}`,
    summary: steps === null ? null : { steps },
  }) as RunInfo;

test("suggests the algorithm that is missing in the same city", () => {
  const runs = [run("3", "ignis", 60), run("2", "thea", 60, "b")];
  expect(findNextStep(runs, ALGORITHMS)).toMatchObject({
    kind: "try",
    scenarioId: "a",
    algorithm: { id: "thea" },
  });
  // With another number of steps, they can't be compared
  const other = [run("3", "ignis", 60), run("2", "thea", 30)];
  expect(findNextStep(other, ALGORITHMS)?.kind).toBe("try");
});

test("suggests comparing the newest of each algorithm", () => {
  const runs = [
    run("5", "thea", null),
    run("4", "ignis", 60),
    run("3", "ignis", 60),
    run("2", "thea", 60),
  ];
  expect(findNextStep(runs, ALGORITHMS)).toMatchObject({
    kind: "compare",
    ids: ["4", "2"],
  });
});

test("suggests nothing before the first result", () => {
  expect(findNextStep([], ALGORITHMS)).toBeNull();
  expect(findNextStep([run("1", "ignis", null)], ALGORITHMS)).toBeNull();
});

test("knows the ones of the catalog by their name", () => {
  const all = [
    ALGORITHMS[0],
    { ...ALGORITHMS[1], name: "Thea" },
  ] as Algorithm[];
  const thea = { ...run("2", "custom", 60), algorithmId: "some-uuid" };
  const runs = [run("3", "ignis", 60), { ...thea, algorithmName: "Thea" }];
  expect(findNextStep(runs, all)).toMatchObject({
    kind: "compare",
    ids: ["3", "2"],
  });
});

test("doesn't mix the instant ones with the others", () => {
  const all = [
    ...ALGORITHMS,
    { id: "ignis_fast", isInstant: true },
    { id: "thea_fast", name: "Thea, fast", isInstant: true },
  ] as Algorithm[];
  const both = [run("2", "ignis", 60), run("1", "thea", 60)];
  expect(findNextStep(both, all)?.kind).toBe("compare");
  const fast = { ...run("3", "ignis_fast", 60), isInstant: true };
  expect(findNextStep([fast, ...both], all)).toMatchObject({
    kind: "try",
    algorithm: { id: "thea_fast" },
  });
});
