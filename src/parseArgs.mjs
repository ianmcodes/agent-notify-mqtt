export function parseArgs(argv) {
  return Object.fromEntries(
    argv.reduce((acc, cur, idx, arr) => {
      if (cur.startsWith("--")) {
        const val = arr[idx + 1] && !arr[idx + 1].startsWith("--") ? arr[idx + 1] : "true";
        acc.push([cur.slice(2), val]);
      }
      return acc;
    }, [])
  );
}
