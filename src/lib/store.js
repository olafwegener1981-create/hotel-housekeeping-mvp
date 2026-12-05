import fs from 'fs';
import path from 'path';

const DATA_FILE = path.join(process.cwd(), 'data.json');

const SLOTS = ['08-11', '11-14', '14-17'];
const CODE = { P: 'perfect', O: 'ok', B: 'bad' };

const SEED = [
  ['101', 'PPO'], ['102', 'BOP'], ['103', 'eco'], ['104', 'OBB'],
  ['105', 'POP'], ['106', 'BBP'], ['107', 'PPP'], ['108', 'OPB'],
  ['201', 'POB'], ['202', 'PPO'], ['203', 'BBO'], ['204', 'eco'], ['205', 'OPP'],
  ['206', 'BOO'], ['207', 'PBP'], ['208', 'OOO'], ['209', 'eco'], ['210', 'BPP'],
  ['301', 'PPB'], ['302', 'OBP'], ['303', 'BBB'], ['304', 'POO'], ['305', 'eco'], ['306', 'PPP'],
];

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

export function readStore() {
  try {
    if (!fs.existsSync(DATA_FILE)) {
      const initial = createInitialState();
      fs.writeFileSync(DATA_FILE, JSON.stringify(initial, null, 2), 'utf-8');
      return initial;
    }
    const raw = fs.readFileSync(DATA_FILE, 'utf-8');
    return JSON.parse(raw);
  } catch (err) {
    return createInitialState();
  }
}

export function writeStore(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf-8');
  return data;
}

export function updateRoomPreferences({ room, skipCleaning, slots }) {
  const store = readStore();
  const roomNum = String(room).trim();
  const idx = store.rooms.findIndex((r) => r.number === roomNum);

  if (idx !== -1) {
    store.rooms[idx].eco = Boolean(skipCleaning);
    store.rooms[idx].slots = skipCleaning ? {} : { ...store.rooms[idx].slots, ...slots };
    // Reset work state if guest updates preferences so staff notices changes
    if (store.work[roomNum] === 'done') {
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

export function updateWorkState({ room, state }) {
  const store = readStore();
  const roomNum = String(room).trim();
  if (!state || state === 'open') {
    delete store.work[roomNum];
  } else {
    store.work[roomNum] = state;
  }
  return writeStore(store);
}
