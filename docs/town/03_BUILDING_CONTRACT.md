# Building contract (non-negotiable)

A building is **not done** until all of the following are true.

## One World

- Stable logical ID, e.g. `haven:building:sanchos-armory`
- Parent chain: body → region → district → parcel → building → (rooms)
- Published transform synchronized with render root
- Listed in spatial inspection as a building

## Physical

| Feature | Requirement |
|---------|-------------|
| Solid collision | Envelope matches usable walls; no invisible slabs blocking doors |
| Floor support | Registered walkable surface(s) per story |
| Roof support | Roof deck registered walkable where standing is allowed |
| Door | Real aperture + transition into interior |
| Windows | Openings or glazing with collision holes |
| Interior | Enterable unique layout per business |
| Second story | Where specified: stairs/ladder + upper floor support |

## Acceptance checklist

- [ ] Player walks in through door
- [ ] Player stands on roof without falling
- [ ] `spatialInspection` shows building + collision + walkable flags
- [ ] No building mass inside rail clearance
- [ ] Unique interior
- [ ] Jump bookmark still frames the front door

## Construction rule

One pipeline registers **visual + logical + collision + walkable + doors** together.
