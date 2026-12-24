import { Idl as AnchorV1Idl } from "@coral-xyz/anchor-new";

import toroProtocolLiveIdl from "./toro-protocol-live.json";
import toroProtocolNamedIdl from "./toro-protocol-named.json";

export const ToroProtocolNamedIDL = toroProtocolNamedIdl as AnchorV1Idl;
export const ToroProtocolLiveIDL = toroProtocolLiveIdl as AnchorV1Idl;
