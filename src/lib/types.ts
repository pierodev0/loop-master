export interface SavedLoop {
  id: number;
  name: string;
  valA: number;
  valB: number;
}

export interface SavedLoopsMap {
  [videoId: string]: SavedLoop[];
}

export interface StateUpdate {
  type: 'STATE_UPDATE';
  currentTime: number;
  duration: number;
  paused: boolean;
  markerA: number | null;
  markerB: number | null;
  loopEnabled: boolean;
  speed: number;
  videoId: string | null;
}

export interface SavedLoopsMsg {
  type: 'SAVED_LOOPS';
  loops: SavedLoop[];
}

export type ContentToPopup = StateUpdate | SavedLoopsMsg;

export type PopupToContent =
  | { type: 'SET_MARKER'; marker: 'A' | 'B' }
  | { type: 'CLEAR_MARKER'; marker: 'A' | 'B' }
  | { type: 'TOGGLE_LOOP' }
  | { type: 'SEEK'; time: number }
  | { type: 'SET_MARKERS'; markerA: number; markerB: number }
  | { type: 'GET_SAVED_LOOPS' }
  | { type: 'SAVE_LOOP'; name: string }
  | { type: 'DELETE_LOOP'; id: number }
  | { type: 'SET_SPEED'; speed: number };
