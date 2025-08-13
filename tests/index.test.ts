import * as borsh from "borsh";
import { expect, test } from "bun:test";
import {
  Connection,
  Keypair,
  PublicKey,
  SystemProgram,
  Transaction,
} from "@solana/web3.js";
import { COUNTER_SIZE, schema } from "./types";

let adminAccount = Keypair.generate();
let dataAccount = Keypair.generate();

test("Account is initialized", async () => {
  const connection = new Connection("http://127.0.0.1:8899");
  const txn = await connection.requestAirdrop(
    adminAccount.publicKey,
    1 * 1000_000_000
  );
  await connection.confirmTransaction(txn);

  const programId = new PublicKey(
    "HLGSJ7o9nLBM62r1GXvbcWZeqftbPtbcSM9Qerua4YMv"
  );
  const LAMPORTS = await connection.getMinimumBalanceForRentExemption(
    COUNTER_SIZE
  );

  const instruction = SystemProgram.createAccount({
    fromPubkey: adminAccount.publicKey,
    lamports: LAMPORTS,
    programId: programId,
    newAccountPubkey: dataAccount.publicKey,
    space: COUNTER_SIZE,
  });

  const newTxn = new Transaction();
  newTxn.add(instruction);
  const signature = await connection.sendTransaction(newTxn, [
    adminAccount,
    dataAccount,
  ]);

  await connection.confirmTransaction(signature);
  console.log(dataAccount.publicKey.toBase58());

  const dataAccountInfo = await connection.getAccountInfo(
    dataAccount.publicKey
  );

  const counterAccount = borsh.deserialize(schema, dataAccountInfo?.data!);
  expect(counterAccount.count).toBe(0);
});
