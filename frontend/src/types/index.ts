// Enums matching your backend
export enum UserRole {
  USER = 'USER',
  DRIVER = 'DRIVER',
  ADMIN = 'ADMIN',
}

export enum RideStatus {
  REQUESTED = 'REQUESTED',
  ACCEPTED = 'ACCEPTED',
  DRIVER_ASSIGNED = 'DRIVER_ASSIGNED',
  PICKED_UP = 'PICKED_UP',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
}

export enum RideType {
  HAIL = 'HAIL',
  SHARE = 'SHARE',
}

export enum VehicleType {
  CAR = 'CAR',
  AUTO = 'AUTO',
  BIKE = 'BIKE',
}

export enum BenchStatus {
  WAITING = 'WAITING',
  READY = 'READY',
  BOOKED = 'BOOKED',
  EXPIRED = 'EXPIRED',
}

export enum DriverStatus {
  AVAILABLE = 'AVAILABLE',
  BUSY = 'BUSY',
  OFFLINE = 'OFFLINE',
}

export enum PaymentStatus {
  PENDING = 'PENDING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
  REFUNDED = 'REFUNDED',
}

export enum NotificationType {
  RIDE_ASSIGNED = 'RIDE_ASSIGNED',
  RIDE_STARTED = 'RIDE_STARTED',
  RIDE_COMPLETED = 'RIDE_COMPLETED',
  PAYMENT_SUCCESS = 'PAYMENT_SUCCESS',
  DRIVER_ARRIVED = 'DRIVER_ARRIVED',
  BENCH_USER_JOINED = 'BENCH_USER_JOINED',
}

// Core Types
export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  walletBalance: number;
  profilePicture?: string;
  rating?: number;
  createdAt: string;
}

export interface Driver {
  id: string;
  name: string;
  phone: string;
  email: string;
  vehicleType: VehicleType;
  vehicleNumber: string;
  licenseNumber: string;
  rating: number;
  totalRides: number;
  status: DriverStatus;
  currentLocation?: Coordinates;
  profilePicture?: string;
}

export interface Ride {
  id: string;
  userId: string;
  driverId?: string;
  driver?: Driver;
  rideType: RideType;
  vehicleType: VehicleType;
  pickupLocation: Location;
  dropLocation: Location;
  status: RideStatus;
  fare: number;
  distance: number;
  estimatedTime: number;
  actualTime?: number;
  startTime?: string;
  endTime?: string;
  rating?: number;
  feedback?: string;
  createdAt: string;
  shareBenchId?: string;
}

export interface ShareBench {
  id: string;
  routeId: string;
  pickupLocation: Location;
  dropLocation: Location;
  status: BenchStatus;
  users: BenchUser[];
  selectedVehicleType?: VehicleType;
  totalFare?: number;
  createdAt: string;
  expiresAt: string;
}

export interface BenchUser {
  userId: string;
  userName: string;
  userPhone: string;
  pickupLocation: Location;
  dropLocation: Location;
  distanceRatio: number;
  fareShare: number;
  selectedVehicleType?: VehicleType;
  isReady: boolean;
  joinedAt: string;
}

export interface Location {
  address: string;
  latitude: number;
  longitude: number;
}

export interface Coordinates {
  latitude: number;
  longitude: number;
}

export interface Payment {
  id: string;
  rideId: string;
  userId: string;
  amount: number;
  status: PaymentStatus;
  method: string;
  transactionId?: string;
  createdAt: string;
}

export interface Notification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  isRead: boolean;
  data?: any;
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  benchId: string;
  senderId: string;
  senderName: string;
  message: string;
  timestamp: string;
  type: 'text' | 'image';
}

export interface AdminStats {
  totalUsers: number;
  totalDrivers: number;
  totalRides: number;
  activeRides: number;
  todayRevenue: number;
  averageRating: number;
  completionRate: number;
}

// API Response Types
export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  phone: string;
  password: string;
  role: UserRole;
}

export interface RideRequest {
  pickupLocation: Location;
  dropLocation: Location;
  vehicleType: VehicleType;
  rideType: RideType;
}

export interface JoinBenchRequest {
  routeId: string;
  pickupLocation: Location;
  dropLocation: Location;
  selectedVehicleType?: VehicleType;
}

export interface PaymentRequest {
  rideId: string;
  amount: number;
  method: string;
}

// UI State Types
export interface RideFormState {
  pickup: string;
  destination: string;
  pickupCoords?: Coordinates;
  destinationCoords?: Coordinates;
  rideType?: RideType;
}

export interface VehicleOption {
  type: VehicleType;
  name: string;
  icon: string;
  capacity: string;
  basefare: number;
  perKmRate: number;
  estimatedFare?: number;
  estimatedTime?: number;
}