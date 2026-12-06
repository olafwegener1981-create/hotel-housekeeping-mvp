import { Redis } from '@upstash/redis';

const STORE_KEY = 'hotel:housekeeping:store:v1';

const SLOTS = ['08-11', '11-14', '14-17'];
const CODE = { P: 'perfect', O: 'ok', B: 'bad' };

const SEED = [
  ['101', 'PPO'], ['102', 'BOP'], ['103', 'eco'], ['104', 'OBB'],
  ['105', 'POP'], ['106', 'BBP'], ['107', 'PPP'], ['108', 'OPB'],
  ['201', 'POB'], ['202', 'PPO'], ['203', 'BBO'], ['204', 'eco'], ['205', 'OPP'],
  ['206', 'BOO'], ['207', 'PBP'], ['208', 'OOO'], ['209', 'eco'], ['210', 'BPP'],
  ['301', 'PPB'], ['302', 'OBP'], ['303', 'BBB'], ['304', 'POO'], ['305', 'eco'], ['306', 'PPP'],
];

const redis = Redis.fromEnv();

function createInitialState() {
  const rooms = SEED.map(([number, code]) => ({
    number,
    floor: Number(number[0]),
    eco: code === 'eco',
    slots:
      code === 'eco'
        ? {}
        : Object.fromEntries(SLOTS.map((id, i) => [id, CODE[code[i]]])),
  }));

  return {
    rooms,
    work: { '105': 'done', '107': 'done', '202': 'cleaning' },
  };
}

export async function readStore() {
  const existing = await redis.get(STORE_KEY);
  if (existing && typeof existing === 'object' && Array.isArray(existing.rooms)) {
    return existing;
  }

  const initial = createInitialState();
  await redis.set(STORE_KEY, initial);
  return initial;
}

export async function writeStore(data) {
  await redis.set(STORE_KEY, data);
  return data;
}

export async function updateRoomPreferences({ room, skipCleaning, slots }) {
  const store = await readStore();
  const roomNum = String(room).trim();
  const idx = store.rooms.findIndex((r) => r.number === roomNum);

  if (idx !== -1) {
    store.rooms[idx].eco = Boolean(skipCleaning);
    store.rooms[idx].slots = skipCleaning
      ? {}
      : { ...store.rooms[idx].slots, ...slots };
    // Reset work state if guest updates preferences so staff notices changes
    if (store.work?.[roomNum] === 'done') {
      delete store.work[roomNum];
    }
  } else {
    store.rooms.push({
      number: roomNum,
      floor: Number(roomNum[0]) || 1,
      eco: Boolean(skipCleaning),
      slots: skipCleaning ? {} : slots,
    });
  }

  return writeStore(store);
}

export async function updateWorkState({ room, state }) {
  const store = await readStore();
  const roomNum = String(room).trim();
  store.work = store.work || {};

  if (!state || state === 'open') {
    delete store.work[roomNum];
  } else {
    store.work[roomNum] = state;
  }

  return writeStore(store);
}