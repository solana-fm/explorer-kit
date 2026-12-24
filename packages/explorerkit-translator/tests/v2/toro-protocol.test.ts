import { getProgramIdl } from "@solanafm/explorer-kit-idls";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

import {
  checkIfAccountParser,
  checkIfEventParser,
  checkIfInstructionParser,
  ParserType,
  SolanaFMParser,
} from "../../src";

const NAMED_PROGRAM = "toroWtvp7DNVwSBp3RiYf3g8yydrmRUgmmvfHkwBbqG";
const LIVE_PROGRAM = "62sN5ruWpmEssLxmfwgvEPpsE9oAcUAhJgtWeDdNahHP";
const payloads = JSON.parse(
  readFileSync(join(dirname(fileURLToPath(import.meta.url)), "../payloads/toro-mainnet.json"), "utf8")
) as {
  named_wrap_ix: string;
  live_create_wrapped_mint_ix: string;
  live_init_wrap_actor_ref_ix: string;
  live_wrap_ix: string;
  named_wrap_vault: string;
  live_wrap_vault: string;
  named_launched_lst: string;
  named_tokens_wrapped_event: string;
  live_events: string[];
};

describe("toro protocol mainnet decode", () => {
  it("decodes the named wrap instruction, vault, launched LST, and TokensWrapped event", async () => {
    const idlItem = await getProgramIdl(NAMED_PROGRAM);
    expect(idlItem).not.toBeNull();
    const parser = new SolanaFMParser(idlItem!, NAMED_PROGRAM);

    const instructionParser = parser.createParser(ParserType.INSTRUCTION);
    expect(instructionParser && checkIfInstructionParser(instructionParser)).toBe(true);
    const wrap = instructionParser!.parseInstructions(payloads.named_wrap_ix);
    expect(wrap?.name).toBe("wrap");
    expect(wrap?.data.amount).toBe("2500000");
    expect(wrap?.data.min_wrapped_out).toBe("1");

    const accountParser = parser.createParser(ParserType.ACCOUNT);
    expect(accountParser && checkIfAccountParser(accountParser)).toBe(true);
    const vault = accountParser!.parseAccount(payloads.named_wrap_vault);
    expect(vault?.name).toBe("WrapVault");
    expect(vault?.data.vault_id).toBe("1");
    expect(vault?.data.unwrapped_mint).toBe("EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v");
    expect(vault?.data.wrapped_mint).toBe("FYyD1er1MQAquZBfncbVbUcoQyrcucyMLrpMTQnUwwG4");

    const launched = accountParser!.parseAccount(payloads.named_launched_lst);
    expect(launched?.name).toBe("LaunchedLst");
    expect(launched?.data.mint).toBe("ARpP8tFULRYiqoMmdAi4yMycVEuqgBnMkUbj8qBmE1av");
    expect(launched?.data.stake_pool).toBe("75h5aG9VPdsVrE9jjUF79zVJJgvQMdLmyHP76RUFGyrh");

    const eventParser = parser.createParser(ParserType.EVENT);
    expect(eventParser && checkIfEventParser(eventParser)).toBe(true);
    const event = eventParser!.parseEvents(payloads.named_tokens_wrapped_event);
    expect(event?.name).toBe("TokensWrapped");
    expect(event?.data.actual_in).toBe("2500000");
    expect(event?.data.user_wrapped_out).toBe("2500000");
  });

  it("decodes live create_wrapped_mint, wrap, vault, and events", async () => {
    const idlItem = await getProgramIdl(LIVE_PROGRAM);
    expect(idlItem).not.toBeNull();
    const parser = new SolanaFMParser(idlItem!, LIVE_PROGRAM);

    const instructionParser = parser.createParser(ParserType.INSTRUCTION);
    expect(instructionParser && checkIfInstructionParser(instructionParser)).toBe(true);

    const created = instructionParser!.parseInstructions(payloads.live_create_wrapped_mint_ix);
    expect(created?.name).toBe("create_wrapped_mint");
    expect(created?.data.vault_id).toBe("225543686");

    const init = instructionParser!.parseInstructions(payloads.live_init_wrap_actor_ref_ix);
    expect(init?.name).toBe("init_wrap_actor_ref");

    const wrap = instructionParser!.parseInstructions(payloads.live_wrap_ix);
    expect(wrap?.name).toBe("wrap");
    expect(wrap?.data.amount).toBe("4950000");
    expect(wrap?.data.min_wrapped_out).toBe("1");

    const accountParser = parser.createParser(ParserType.ACCOUNT);
    expect(accountParser && checkIfAccountParser(accountParser)).toBe(true);
    const vault = accountParser!.parseAccount(payloads.live_wrap_vault);
    expect(vault?.name).toBe("WrapVault");
    expect(vault?.data.vault_id).toBe("225543686");
    expect(vault?.data.unwrapped_mint).toBe("Gmd2K22WVRjhMH7eFfAWNa2y782zKSgHcgd8Gd457Mzt");
    expect(vault?.data.wrapped_mint).toBe("8sWLmrh7YcN2dQMk9T9zH6HrP6eCdTzEVa9qiTkEvCEd");

    const eventParser = parser.createParser(ParserType.EVENT);
    expect(eventParser && checkIfEventParser(eventParser)).toBe(true);
    const burned = eventParser!.parseEvents(payloads.live_events[0]!);
    expect(burned?.name).toBe("ToroSolBurnedToSink");
    const createdEvent = eventParser!.parseEvents(payloads.live_events[1]!);
    expect(createdEvent?.name).toBe("WrappedMintCreated");
    expect(createdEvent?.data.vault_id).toBe("225543686");
    const wrapped = eventParser!.parseEvents(payloads.live_events[2]!);
    expect(wrapped?.name).toBe("TokensWrapped");
    expect(wrapped?.data.actual_in).toBe("4900500");
    expect(wrapped?.data.user_wrapped_out).toBe("4851495");
  });
});
