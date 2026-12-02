// What a click does: one function per tool, each spending energy and returning a result the view
// answers with a sound, particles and a floating word. Rules live here so the player and the
// screenshot autopilot both play the same game.
import { CAN_MAX, COST, PLOTS_PER_BED, COMPOST_COST } from './config.js';
import { cropById } from './crops.js';
import { buyDeed } from './economy.js';
import { clearPlot, compostPlot, harvestPlot, pickPests, plantSeed, tillPlot, waterPlot } from './soil.js';

export const RESULT_NONE = 'none';
export const RESULT_TILL = 'till';
export const RESULT_PLANT = 'plant';
export const RESULT_WATER = 'water';
export const RESULT_REFILL = 'refill';
export const RESULT_HARVEST = 'harvest';
export const RESULT_COMPOST = 'compost';
export const RESULT_CLEAR = 'clear';
export const RESULT_DEED = 'deed';
export const RESULT_PEST = 'pest';

function refuse(msg) {
  return { kind: RESULT_NONE, ok: false, msg };
}

function spend(state, cost) {
  if (state.energy < cost) return false;
  state.energy -= cost;
  return true;
}

/** Fill the water can at the well. */
export function refillCan(state) {
  if (state.can >= CAN_MAX) return refuse('Can is already full');
  if (!spend(state, COST.refill)) return refuse('Too tired: sleep with N');
  state.can = CAN_MAX;
  return { kind: RESULT_REFILL, ok: true, msg: 'Can filled' };
}

/** Use the held tool on plot `index` (or buy the bed's deed when its bed is still locked). */
export function useTool(state, index, tool = state.tool) {
  const plot = state.plots[index];
  const bed = plot.bed;
  if (!state.openBeds[bed]) {
    return buyDeed(state, bed) ? { kind: RESULT_DEED, ok: true, msg: 'New bed opened' } : refuse('Bed deed costs more coins');
  }
  if (tool === 'hoe') return useHoe(state, plot);
  if (tool === 'seeds') return useSeeds(state, plot);
  if (tool === 'can') return useCan(state, plot);
  if (tool === 'sickle') return useSickle(state, plot);
  return useCompost(state, plot);
}

function useHoe(state, plot) {
  if (plot.pest && plot.dead === null) {
    if (!spend(state, COST.pest)) return refuse('Too tired: sleep with N');
    pickPests(plot);
    return { kind: RESULT_PEST, ok: true, msg: 'Pests picked off' };
  }
  if (plot.dead !== null) {
    if (!spend(state, COST.clear)) return refuse('Too tired: sleep with N');
    clearPlot(plot);
    return { kind: RESULT_CLEAR, ok: true, msg: 'Cleared' };
  }
  if (plot.tilled) return refuse(plot.cropId === null ? 'Already tilled' : 'Crop growing here');
  if (!spend(state, COST.till)) return refuse('Too tired: sleep with N');
  tillPlot(plot);
  return { kind: RESULT_TILL, ok: true, msg: 'Tilled' };
}

function useSeeds(state, plot) {
  if (!plot.tilled) return refuse('Till the soil first (1)');
  if (plot.cropId !== null && plot.dead === null) return refuse('Something is growing here');
  if ((state.seeds[state.seedId] ?? 0) < 1) return refuse(`No ${cropById(state.seedId).name} seeds`);
  if (!spend(state, COST.plant)) return refuse('Too tired: sleep with N');
  state.seeds[state.seedId] -= 1;
  plantSeed(plot, state.seedId);
  state.stats.planted += 1;
  return { kind: RESULT_PLANT, ok: true, msg: `${cropById(state.seedId).name} sown`, cropId: state.seedId };
}

function useCan(state, plot) {
  if (!plot.tilled) return refuse('Water tilled soil');
  if (state.can < 1) return refuse('Can empty: fill it at the well');
  if (plot.moisture >= 100) return refuse('Soil is soaked');
  if (!spend(state, COST.water)) return refuse('Too tired: sleep with N');
  state.can -= 1;
  waterPlot(plot);
  return { kind: RESULT_WATER, ok: true, msg: 'Watered' };
}

function useSickle(state, plot) {
  if (plot.cropId === null) return refuse('Nothing to harvest');
  if (plot.dead !== null) return refuse('Dead plant: clear it with the hoe');
  if (!plot.ripe) return refuse(`${cropById(plot.cropId).name} is not ripe yet`);
  if (!spend(state, COST.harvest)) return refuse('Too tired: sleep with N');
  const cropId = plot.cropId;
  const count = harvestPlot(plot);
  state.basket[cropId] += count;
  state.stats.harvested += count;
  return { kind: RESULT_HARVEST, ok: true, msg: `+${count} ${cropById(cropId).name}`, cropId, count };
}

function useCompost(state, plot) {
  if (!plot.tilled) return refuse('Compost goes on tilled soil');
  if (state.compost < 1) return refuse(`No compost: buy some for $${COMPOST_COST}`);
  if (plot.fertility >= 95) return refuse('Soil is already rich');
  if (!spend(state, COST.compost)) return refuse('Too tired: sleep with N');
  state.compost -= 1;
  compostPlot(plot);
  return { kind: RESULT_COMPOST, ok: true, msg: 'Soil enriched' };
}

export function selectTool(state, tool) {
  state.tool = tool;
}

export function selectSeed(state, cropId) {
  state.seedId = cropId;
  state.tool = 'seeds';
}

export { PLOTS_PER_BED };
