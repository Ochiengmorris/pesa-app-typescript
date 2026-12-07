const FormatMoney = (amount?: number, decimals = 0): string => {
  if (amount === undefined) return "";

  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: 2,
  }).format(amount);
};

export default FormatMoney;