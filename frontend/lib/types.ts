export type Role = "ADMIN" | "OWNER" | "RENTER";

export type User = {
  id: string;
  role: Role;
  fullName: string;
  email: string;
  phone: string;
  status: "ACTIVE" | "SUSPENDED";
  createdAt: string;
};

export type Person = { id: string; fullName: string; role: Role };

export type LoginResponse = {
  accessToken: string;
  tokenType: "Bearer";
  expiresIn: number;
  user: User;
};

export type Page<T> = {
  items: T[];
  meta: { page: number; limit: number; total: number; totalPages: number };
};

export type PostType = "OFFER" | "REQUEST";
export type PostStatus = "ACTIVE" | "CLOSED" | "HIDDEN";
export type PostRentStatus = "OPEN" | "BOOKED" | "ON_RENT";
export type Transmission = "MANUAL" | "AUTOMATIC";
export type Fuel = "PETROL" | "DIESEL" | "OCTANE" | "CNG" | "HYBRID" | "ELECTRIC";

export type Category = { id: number; name: string };
export type District = { id: number; name: string; division: string };
export type PostImage = { id: string; position: number; url: string };

export type Post = {
  id: string;
  postType: PostType;
  title: string;
  category: Category;
  district: District;
  areaNote: string | null;
  make: string | null;
  model: string | null;
  year: number | null;
  seats: number | null;
  transmission: Transmission | null;
  fuel: Fuel | null;
  withDriver: boolean;
  pricePerDay: number | null;
  dateFrom: string | null;
  dateTo: string | null;
  status: PostStatus;
  rentStatus: PostRentStatus;
  images: PostImage[];
  author: Person;
  createdAt: string;
  hiddenReason?: string | null;
};

export type PostDetail = Post & { body: string };

export type PostCard = {
  id: string;
  title: string;
  postType: PostType;
  authorId: string;
  pricePerDay: number | null;
  district: string | null;
  areaNote: string | null;
  status: PostStatus;
  image: string | null;
};

export type RentStatus =
  "PENDING" | "CONFIRMED" | "ONGOING" | "ENDED" | "DECLINED" | "CANCELLED" | "EXPIRED";

export type RentAction = "confirm" | "decline" | "cancel" | "handover" | "end";

export type Rent = {
  id: string;
  post_id: string;
  owner_id: string;
  renter_id: string;
  started_by: string;
  start_date: string;
  end_date: string;
  agreed_price: number | null;
  status: RentStatus;
  created_at: string;
  post: PostCard;
  owner: Person;
  renter: Person;
  actions: RentAction[];
  reviewed_by_me: boolean;
};

export type RentHistoryEntry = {
  id: string;
  old_status: RentStatus | null;
  new_status: RentStatus;
  changed_by_name: string | null;
  note: string | null;
  created_at: string;
};

export type Contact = { id: string; name: string; phone: string; email: string };

export type BookedDates = { start_date: string; end_date: string };

export type Review = {
  id: string;
  rating: number;
  comment: string;
  created_at: string;
  author: Person;
  subject: Person;
  post: { id: string; title: string } | null;
};

export type AverageRating = {
  averageRating: number;
  reviewCount: number;
  ratingCounts: number[];
};

export type Message = {
  id: string;
  conversation_id: string;
  sender_id: string;
  body: string;
  client_msg_id: string;
  created_at: string;
};

export type Conversation = {
  id: string;
  post: PostCard;
  other: Person;
  last_message: Pick<Message, "id" | "body" | "sender_id" | "created_at"> | null;
  unread_count: number;
};
