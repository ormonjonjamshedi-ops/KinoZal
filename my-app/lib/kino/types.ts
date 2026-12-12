export const categories = ["movie", "concert", "animation"] as const;
export const tiers = ["vip", "pro", "standard"] as const;

export type Category = (typeof categories)[number];
export type Tier = (typeof tiers)[number];

export type Hall = {
  id: string;
  name: string;
  tier: Tier;
  rows: number;
  seatsPerRow: number;
  description: string;
};

export type Offer = {
  hall: Hall;
  price: number;
  capacity: number;
  remaining: number;
};

export type Showing = {
  id: string;
  startsAt: string;
  offers: Offer[];
};

export type Event = {
  id: string;
  title: string;
  category: Category;
  description: string;
  duration: number;
  artwork: string;
  trailerId?: string;
  shows: Showing[];
};

export type EventInput = Omit<Event, "id" | "shows"> & {
  shows: {
    id?: string;
    startsAt: string;
    offers: { hallId: string; price: number; capacity: number }[];
  }[];
};

export type Booking = {
  id: string;
  eventId: string;
  showId: string;
  tier: Tier;
  quantity: number;
  total: number;
  createdAt: string;
};

export type BookingInput = Pick<Booking, "eventId" | "showId" | "tier" | "quantity"> & {
  name: string;
  phone: string;
};

export type Session = { role: "admin" | "user"; login: string };

export type Dashboard = {
  events: Event[];
  halls: Hall[];
  expiredEvents: { id: string; title: string; lastShowAt: string }[];
  totals: {
    eventCount: number;
    showCount: number;
    bookedTickets: number;
    remainingTickets: number;
    byCategory: Record<Category, number>;
    byTier: Record<Tier, { halls: number; remaining: number }>;
  };
};
