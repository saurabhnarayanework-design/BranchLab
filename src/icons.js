// All icons share a 24 by 24 drawing area.
const paths = {
  flag: "M5 21V4c5-5 9 5 15 0v10c-6 5-10-5-15 0",
  box: "m3 7 9-5 9 5v10l-9 5-9-5ZM3 7l9 5 9-5m-9 5v10M8 4l9 5",
  book: "M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5Q17 3 12 6v14",
  graph: "M6 8v8M6 16c0-6 12 0 12-8M3 5a3 3 0 1 0 6 0 3 3 0 1 0-6 0m12 0a3 3 0 1 0 6 0 3 3 0 1 0-6 0M3 19a3 3 0 1 0 6 0 3 3 0 1 0-6 0",
  undo: "M9 5 3 11l6 6M3 11h11q7 0 7 8",
  redo: "m15 5 6 6-6 6m6-6H10q-7 0-7 8",
  reset: "M3 11a9 9 0 1 1 2 7M3 4v7h7",
  pointer: "m4 3 17 8-8 2-3 8Z",
  terminal: "m4 5 7 7-7 7m9-1h7",
  clear: "M3 6h18M9 6V3h6v3m-9 0 1 15h10l1-15m-8 4v7m4-7v7",
  close: "m6 6 12 12M6 18 18 6",
  down: "m6 9 6 6 6-6",
  back: "m14 6-6 6 6 6",
  arrow: "M4 12h16m-6-6 6 6-6 6",
  check: "m4 12 5 5L20 6",
  bulb: "M9 17c0-5-4-4-4-9a7 7 0 0 1 14 0c0 5-4 4-4 9ZM10 21h4",
  cloud: "M7 18a5 5 0 0 1-1-10 7 7 0 0 1 13 2 4 4 0 0 1-1 8ZM9 12l2 2 4-4",
  file: "M6 3h8l5 5v13H6Zm8 0v5h5"
}

export function icon(name) {
  return `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`
}
