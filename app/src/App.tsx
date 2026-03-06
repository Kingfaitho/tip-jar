import { useMemo, useState } from "react";
import {
  ConnectionProvider,
  WalletProvider,
  useWallet,
  useConnection,
} from "@solana/wallet-adapter-react";
import {
  WalletModalProvider,
  WalletMultiButton,
} from "@solana/wallet-adapter-react-ui";
import { PhantomWalletAdapter } from "@solana/wallet-adapter-wallets";
import { PublicKey, LAMPORTS_PER_SOL, SystemProgram, Transaction } from "@solana/web3.js";
import "@solana/wallet-adapter-react-ui/styles.css";

const RECEIVER_ADDRESS = "FmMow5e8pk5T1kxoJhExt2JBbkcDbBBfiNqEujQt4MrV";

function TipJar() {
  const { publicKey, sendTransaction } = useWallet();
  const { connection } = useConnection();
  const [amount, setAmount] = useState("0.1");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);

const sendTip = async () => {
    if (!publicKey) return;
    try {
      setLoading(true);
      setStatus("Sending tip... ⏳");

      const receiver = new PublicKey(RECEIVER_ADDRESS);
      const lamports = parseFloat(amount) * LAMPORTS_PER_SOL;

      // Get latest blockhash
      const { blockhash, lastValidBlockHeight } = 
        await connection.getLatestBlockhash();

      const transaction = new Transaction({
        feePayer: publicKey,
        blockhash,
        lastValidBlockHeight,
      }).add(
        SystemProgram.transfer({
          fromPubkey: publicKey,
          toPubkey: receiver,
          lamports,
        })
      );

      const signature = await sendTransaction(transaction, connection);
      
      await connection.confirmTransaction({
        signature,
        blockhash,
        lastValidBlockHeight,
      });

      setStatus("Tip sent successfully! 💰🎉");
    } catch (err: any) {
      console.error("Full error:", err);
      setStatus(`Error: ${err?.message || "Something went wrong"}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h1 style={styles.title}>💰 Tip Jar</h1>
        <p style={styles.subtitle}>Send SOL to support me!</p>

        <WalletMultiButton style={styles.walletBtn} />

        {publicKey && (
          <div style={styles.form}>
            <p style={styles.label}>Amount (SOL)</p>
            <input
              style={styles.input}
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              min="0.001"
              step="0.1"
            />
            <button
              style={styles.button}
              onClick={sendTip}
              disabled={loading}
            >
              {loading ? "Sending... ⏳" : "Send Tip 💸"}
            </button>
            {status && <p style={styles.status}>{status}</p>}
          </div>
        )}

        {!publicKey && (
          <p style={styles.hint}>👆 Connect your wallet to send a tip!</p>
        )}
      </div>
    </div>
  );
}

export default function App() {
  const wallets = useMemo(() => [new PhantomWalletAdapter()], []);

  return (
    <ConnectionProvider endpoint="https://api.devnet.solana.com">
      <WalletProvider wallets={wallets} autoConnect>
        <WalletModalProvider>
          <TipJar />
        </WalletModalProvider>
      </WalletProvider>
    </ConnectionProvider>
  );
}

const styles: { [key: string]: React.CSSProperties } = {
  container: {
    minHeight: "100vh",
    background: "linear-gradient(135deg, #1a1a2e, #16213e)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  card: {
    background: "rgba(255,255,255,0.05)",
    borderRadius: "20px",
    padding: "40px",
    textAlign: "center",
    width: "360px",
    boxShadow: "0 8px 32px rgba(0,0,0,0.3)",
  },
  title: { color: "#fff", fontSize: "2rem", margin: "0 0 8px" },
  subtitle: { color: "#aaa", marginBottom: "24px" },
  walletBtn: { margin: "0 auto 24px" },
  form: { display: "flex", flexDirection: "column", gap: "12px" },
  label: { color: "#aaa", textAlign: "left", margin: 0 },
  input: {
    padding: "12px",
    borderRadius: "10px",
    border: "1px solid #444",
    background: "#1a1a2e",
    color: "#fff",
    fontSize: "1rem",
  },
  button: {
    padding: "14px",
    borderRadius: "10px",
    border: "none",
    background: "linear-gradient(135deg, #9945FF, #14F195)",
    color: "#fff",
    fontSize: "1rem",
    fontWeight: "bold",
    cursor: "pointer",
  },status: { color: "#14F195", fontWeight: "bold" },
  hint: { color: "#aaa", marginTop: "20px" },
};