import { describe, expect, it } from "vitest";

import { checkIdlIsAnchorV1, getLocalIdl, getProgramIdl } from "../src";

const NAMED_PROGRAM = "toroWtvp7DNVwSBp3RiYf3g8yydrmRUgmmvfHkwBbqG";
const LIVE_PROGRAM = "62sN5ruWpmEssLxmfwgvEPpsE9oAcUAhJgtWeDdNahHP";

describe("toro protocol local IDLs", () => {
  it("returns the named program IDL from the local repository", async () => {
    const local = getLocalIdl(NAMED_PROGRAM);
    expect(local.idl).toBeDefined();
    expect(checkIdlIsAnchorV1(local.idl!)).toBe(true);

    const idl = await getProgramIdl(NAMED_PROGRAM);
    expect(idl).not.toBeNull();
    expect(idl?.programId).toBe(NAMED_PROGRAM);
    expect(idl?.idlType).toBe("anchorV1");
    expect((idl?.idl as { address?: string }).address).toBe(NAMED_PROGRAM);
    expect((idl?.idl as { instructions?: unknown[] }).instructions).toHaveLength(54);
  });

  it("returns the live successor IDL from the local repository", async () => {
    const local = getLocalIdl(LIVE_PROGRAM);
    expect(local.idl).toBeDefined();
    expect(checkIdlIsAnchorV1(local.idl!)).toBe(true);

    const idl = await getProgramIdl(LIVE_PROGRAM);
    expect(idl).not.toBeNull();
    expect(idl?.programId).toBe(LIVE_PROGRAM);
    expect(idl?.idlType).toBe("anchorV1");
    expect((idl?.idl as { address?: string }).address).toBe(LIVE_PROGRAM);
    expect((idl?.idl as { instructions?: unknown[] }).instructions).toHaveLength(54);
  });
});
