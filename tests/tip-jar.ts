import * as anchor from "@anchor-lang/core";
import { Program } from "@anchor-lang/core";
import { TipJar } from "../target/types/tip_jar";

describe("tip-jar", () => {
  // Configure the client to use the local cluster.
  anchor.setProvider(anchor.AnchorProvider.env());

  const program = anchor.workspace.tipJar as Program<TipJar>;

  it("Is initialized!", async () => {
    // Add your test here.
    const tx = await program.methods.initialize().rpc();
    console.log("Your transaction signature", tx);
  });
});
