# Next phase: GPC emission inventories

A plan, not a feature: **nothing here is implemented**. It replaces the single baseline number of a city with yearly inventories based on the [Global Protocol for Community-Scale Greenhouse Gas Emission Inventories](https://ghgprotocol.org/ghg-protocol-cities) (GPC) 1.1, the standard that CityCatalyst uses.

## Why

Today a city has one emissions total, with no year, source or breakdown. Nobody can check it, see which sector it comes from, or compare the plan with what really happened. Yearly inventories give the baseline an origin and show how emissions change over time.

## What the GPC asks for

Taken from the [official text](https://ghgprotocol.org/sites/default/files/standards/GPC_Full_MASTER_RW_v7.pdf): tables 2.1, 4.2 and 4.3, sections 4.1 and 4.2, and chapter 11.

- **Lines.** An inventory covers 12 months and has 52 emission sources, each with a reference number such as `I.1.1`, in five sectors: stationary energy, transportation, waste, industrial processes and product use (IPPU), and agriculture, forestry and other land use (AFOLU). One more line, `VI.1`, holds other scope 3 emissions, outside the totals below.
- **Scopes.** Scope 1 is emitted inside the city, scope 2 comes from grid-supplied energy used in the city, and scope 3 is emitted outside because of activities inside.
- **Notation keys.** A line without a value has a key and an explanation: `NO` (not occurring), `NE` (not estimated), `IE` (included elsewhere) or `C` (confidential). `NE` is not allowed on a line that the reporting level requires.
- **Data quality.** Activity data and emission factors are each rated high, medium or low, with their sources.
- **Goals.** A city with a goal reports its base year and the emissions of that year.

The totals overlap, so adding every line counts some emissions twice:

| Total                 | Lines | Contents                                                                                                                          |
| --------------------- | ----- | --------------------------------------------------------------------------------------------------------------------------------- |
| BASIC                 | 32    | Scopes 1 and 2 of stationary energy and transportation, and all waste generated in the city                                       |
| BASIC+                | 47    | BASIC, IPPU, AFOLU, grid losses and transboundary transportation                                                                  |
| Scope 1 (territorial) | 27    | Every scope 1 line, including the 5 outside BASIC+: energy supplied to the grid (`I.4.4`) and waste from other cities (`III.x.3`) |

## Proposed decisions

Recommendations to confirm before the work starts.

1. **Record CO2e only**, with the source and quality of each value. The GPC asks for each gas separately, so the app says "based on the GPC" and never "compliant". Calculating emissions from activity data and emission factors stays out of scope.
2. **Keep Greenville's declared total.** The exercise gives only 500,000 t, and a split by sector would be invented data. The page says that the city has no GPC inventory. The fictional city gets complete inventories.
3. **Do not count an action that was effective by the base year.** The inventory of that year already reflects it. This applies only to cities with an inventory, so Greenville's reference numbers stay the same. It changes the rule in [ADR 0001](adr/0001-on-track-is-a-projection-without-growth.md).
4. **Keep the action sectors of the exercise, add industry,** and derive the GPC sector from them. Energy and buildings are both stationary energy in the GPC.
5. **Build it on a branch,** after tagging the version delivered for the exercise.

## Stages

Each stage ends with every check green, updated docs and a commit.

1. **Rules.** The table of GPC lines, the totals and the validation for each reporting level, as pure functions. Done when tests cover the line counts above, double counting and each notation key.
2. **API.** One inventory for each city and year, as a draft or complete, with its migration and API docs. Done when an inventory that breaks a rule cannot be completed.
3. **Screens.** The admin fills in an inventory by sector, and the public page shows it. Done when an end-to-end test completes an inventory.
4. **Progress.** The baseline comes from the base-year inventory, later inventories appear as measured emissions beside the projection, and reductions are compared with the emissions of their sector. Done when Greenville's reference numbers are unchanged and a city with several inventories shows both lines.
5. **Import.** Read the inventory CSV that CityCatalyst exports, with a review before saving, as in the free-text import. Done when a real export loads with its notation keys.

`CONTEXT.md` gains the new terms (inventory, reporting level, notation key, base year) in the stage that introduces them.

## Later

- Emissions by gas, with the global warming potentials used, and biogenic CO2 reported apart.
- Gross and net emissions, with removals and carbon credits reported separately.
- Recalculation of the base year when boundaries or methods change.
