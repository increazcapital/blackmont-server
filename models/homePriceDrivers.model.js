const mongoose = require("mongoose");

const DEFAULT_PRICE_DRIVER_CARDS = [
  {
    icon: "line-chart",
    title: "Monetary Environment",
    description:
      "Gold has historically served as a stabilising asset during periods of monetary expansion, currency volatility, and shifting interest rate environments.",
    sortOrder: 1,
    isActive: true,
  },
  {
    icon: "landmark",
    title: "Institutional Demand",
    description:
      "Central banks and large institutions continue to maintain significant allocations to physical gold as part of long-term reserve diversification.",
    sortOrder: 2,
    isActive: true,
  },
  {
    icon: "package",
    title: "Supply Constraints",
    description:
      "Global mine supply growth remains relatively constrained, reinforcing the structural role of gold as a scarce and enduring asset.",
    sortOrder: 3,
    isActive: true,
  },
  {
    icon: "shield-check",
    title: "Strategic Asset Role",
    description:
      "Physical bullion remains one of the few globally recognised assets that carries no counterparty exposure whilst maintaining deep liquidity.",
    sortOrder: 4,
    isActive: true,
  },
];

const DEFAULT_HOME_PRICE_DRIVERS = {
  eyebrow: "MARKET INTELLIGENCE",
  title: "Key Price Drivers",
  description:
    "The gold market is shaped by macro conditions, institutional flows, constrained supply, and the strategic role physical bullion plays in resilient portfolios.",
  isVisible: true,
  cards: DEFAULT_PRICE_DRIVER_CARDS,
};

const priceDriverCardSchema = new mongoose.Schema(
  {
    icon: {
      type: String,
      trim: true,
      default: "",
    },
    title: {
      type: String,
      trim: true,
      default: "",
    },
    description: {
      type: String,
      trim: true,
      default: "",
    },
    sortOrder: {
      type: Number,
      default: 0,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { _id: true }
);

const homePriceDriversSchema = new mongoose.Schema(
  {
    eyebrow: {
      type: String,
      trim: true,
      default: DEFAULT_HOME_PRICE_DRIVERS.eyebrow,
    },
    title: {
      type: String,
      trim: true,
      default: DEFAULT_HOME_PRICE_DRIVERS.title,
    },
    description: {
      type: String,
      trim: true,
      default: DEFAULT_HOME_PRICE_DRIVERS.description,
    },
    isVisible: {
      type: Boolean,
      default: true,
    },
    cards: {
      type: [priceDriverCardSchema],
      default: () => DEFAULT_PRICE_DRIVER_CARDS.map((card) => ({ ...card })),
    },
  },
  { timestamps: true }
);

homePriceDriversSchema.statics.defaultData = function () {
  return {
    ...DEFAULT_HOME_PRICE_DRIVERS,
    cards: DEFAULT_PRICE_DRIVER_CARDS.map((card) => ({ ...card })),
  };
};

module.exports = mongoose.model("HomePriceDrivers", homePriceDriversSchema);
