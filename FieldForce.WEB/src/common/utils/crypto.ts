// 🔐 Simple Encode / Decode Utility (Short + Safe)

const SECRET_KEY = "ECSECRET";

// Encrypt (short + clean)
export const encrypt = (value: number | string): string => {
  try {
    const raw = `${value}|${SECRET_KEY}`;
    return btoa(raw).replace(/=/g, "");
  } catch {
    return "";
  }
};

// Decrypt (returns empty string on failure)
export const decrypt = (encrypted: string): string => {
  try {
    const padded = encrypted + "=".repeat((4 - (encrypted.length % 4)) % 4);
    const decoded = atob(padded);

    const [value, key] = decoded.split("|");

    if (key !== "ECSECRET") return "";

    return value;
  } catch {
    return "";
  }
};