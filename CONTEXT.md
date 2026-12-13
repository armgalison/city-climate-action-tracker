# City Climate Action Tracker

Lets a city's climate team record its climate actions and lets the public follow the city's progress toward net zero.

## Language

**City**:
A municipality with one baseline, one target year and its own set of climate actions.
_Avoid_: Municipality, tenant

**Baseline Emissions**:
The total annual CO2 a city emits before its climate actions are counted, in tons per year.
_Avoid_: Inventory, current emissions

**Target Year**:
The year by which a city commits to reach net zero.
_Avoid_: Deadline, goal

**Climate Action**:
An initiative of one city that is expected to reduce its annual emissions from a given start year.
_Avoid_: Project, measure, initiative

**Annual Reduction**:
The estimated CO2 a climate action avoids per year, in tons per year.
_Avoid_: Savings, impact

**Sector**:
The area of city activity a climate action belongs to: transport, energy, buildings, waste or land use.
_Avoid_: Category

**Status**:
The stage of a climate action: planned, in progress or completed.

**Action Draft**:
A climate action extracted from free text that the City Admin has not yet reviewed. It may have missing fields and does not count toward progress.
_Avoid_: Imported action, suggestion

## Progress

**Effective Year**:
The first year a climate action's annual reduction counts: its start year, or next year at the earliest while the action is still planned.

**Projected Emissions**:
A city's expected emissions in a given year: its baseline minus the annual reductions of every action effective by then, never below zero.
_Avoid_: Forecast, net emissions

**On Track**:
A city whose projected emissions reach zero by its target year. Every other city is **Off Track**.

**Gap**:
The projected emissions that remain in the target year, in tons per year. Zero when the city is on track.
_Avoid_: Shortfall, deficit

## People

**City Admin**:
A member of the climate team who maintains every city and its climate actions.
_Avoid_: User, manager

**Public Viewer**:
A citizen who follows a city's progress without signing in.
_Avoid_: Guest, user
