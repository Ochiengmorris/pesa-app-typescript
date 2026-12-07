import { Transaction } from "@/context/store/AuthStore";

export type Tone = "pending" | "incoming" | "outgoing" | "inactive";

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export function describeTransaction(t: Transaction, userId?: string) {
  const isDeposit = t.transactionType === "deposit";
  const incoming = t.receiverId === userId;
  const inactive = t.status === "rejected" || t.status === "failed";

  const tone: Tone = inactive
    ? "inactive"
    : t.status === "pending"
    ? "pending"
    : incoming
    ? "incoming"
    : "outgoing";

  const headline = isDeposit
    ? "You topped up"
    : t.status === "pending"
    ? incoming
      ? "You requested"
      : "Requested from you"
    : incoming
    ? "You received"
    : "You sent";

  const typeLabel = isDeposit
    ? "Top-up"
    : t.status === "pending" || t.status === "rejected"
    ? "Money request"
    : incoming
    ? "Money received"
    : "Money sent";

  const statusLabel =
    t.status === "pending"
      ? incoming
        ? "Awaiting approval"
        : "Approval needed"
      : t.status === "rejected"
      ? "Rejected"
      : t.status === "failed"
      ? "Failed"
      : null;

  return {
    isDeposit,
    incoming,
    tone,
    sign: inactive ? "" : incoming ? "+" : "-",
    title: isDeposit
      ? "Top-up"
      : incoming
      ? t.sender?.username ?? "Unknown sender"
      : t.receiver.username,
    fromName: isDeposit ? "Wallet top-up" : t.sender?.username ?? "Unknown sender",
    toName: t.receiver.username,
    headline,
    typeLabel,
    statusText: capitalize(t.status),
    statusLabel,
  };
}