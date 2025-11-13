import {
  ApiResponse,
  AuthResponse,
  LoginRequest,
  RegisterRequest,
  RideRequest,
  Ride,
  Driver,
  ShareBench,
  JoinBenchRequest,
  PaymentRequest,
  Payment,
  AdminStats,
  User,
  ChatMessage,
  VehicleType,
  RideStatus,
  DriverStatus,
  BenchStatus,
  RideType,
  UserRole,
} from '@/types';
import { sleep, generateId, calculateFare, calculateETA } from './utils';

// Mock Backend URL (replace with your actual backend)
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api';

// Mock delay for simulating API calls
const MOCK_DELAY = 1000;

// Helper function for API calls
async function apiCall<T>(
  endpoint: string,
  options?: RequestInit
): Promise<ApiResponse<T>> {
  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options?.headers,
      },
    });

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('API Error:', error);
    return {
      success: false,
      message: 'Network error occurred',
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

// ==================== AUTH APIs ====================

export async function loginUser(credentials: LoginRequest): Promise<ApiResponse<AuthResponse>> {
  await sleep(MOCK_DELAY);
  
  // Mock successful login
  return {
    success: true,
    message: 'Login successful',
    data: {
      token: 'mock-jwt-token-' + generateId(),
      user: {
        id: generateId(),
        name: 'John Doe',
        email: credentials.email,
        phone: '9876543210',
        role: UserRole.USER,
        walletBalance: 500,
        rating: 4.5,
        createdAt: new Date().toISOString(),
      },
    },
  };
}

export async function registerUser(data: RegisterRequest): Promise<ApiResponse<AuthResponse>> {
  await sleep(MOCK_DELAY);
  
  return {
    success: true,
    message: 'Registration successful',
    data: {
      token: 'mock-jwt-token-' + generateId(),
      user: {
        id: generateId(),
        name: data.name,
        email: data.email,
        phone: data.phone,
        role: data.role,
        walletBalance: 100,
        createdAt: new Date().toISOString(),
      },
    },
  };
}

// ==================== RIDE APIs ====================

export async function bookRide(rideData: RideRequest, token: string): Promise<ApiResponse<Ride>> {
  await sleep(MOCK_DELAY);
  
  const distance = Math.random() * 10 + 2; // 2-12 km
  const fare = calculateFare(distance, rideData.vehicleType);
  const eta = calculateETA(distance, rideData.vehicleType);
  
  const ride: Ride = {
    id: generateId(),
    userId: 'user-' + generateId(),
    rideType: rideData.rideType,
    vehicleType: rideData.vehicleType,
    pickupLocation: rideData.pickupLocation,
    dropLocation: rideData.dropLocation,
    status: RideStatus.REQUESTED,
    fare,
    distance,
    estimatedTime: eta,
    createdAt: new Date().toISOString(),
  };
  
  return {
    success: true,
    message: 'Ride booked successfully',
    data: ride,
  };
}

export async function assignDriver(rideId: string): Promise<ApiResponse<Ride>> {
  await sleep(2000); // Simulate driver search
  
  const mockDriver: Driver = {
    id: generateId(),
    name: 'Rajesh Kumar',
    phone: '9876543210',
    email: 'driver@example.com',
    vehicleType: VehicleType.CAR,
    vehicleNumber: 'OD-01-AB-1234',
    licenseNumber: 'DL123456789',
    rating: 4.7,
    totalRides: 1234,
    status: DriverStatus.BUSY,
    currentLocation: {
      latitude: 20.2961,
      longitude: 85.8245,
    },
  };
  
  return {
    success: true,
    message: 'Driver assigned',
    data: {
      id: rideId,
      driver: mockDriver,
      driverId: mockDriver.id,
      status: RideStatus.DRIVER_ASSIGNED,
    } as any,
  };
}

export async function getRideById(rideId: string, token: string): Promise<ApiResponse<Ride>> {
  await sleep(500);
  
  // Mock ride data
  return {
    success: true,
    message: 'Ride fetched',
    data: {} as Ride, // Add mock data as needed
  };
}

export async function cancelRide(rideId: string, token: string): Promise<ApiResponse<void>> {
  await sleep(MOCK_DELAY);
  
  return {
    success: true,
    message: 'Ride cancelled successfully',
  };
}

// ==================== SHARE BENCH APIs ====================

export async function findOrCreateBench(
  pickupLocation: any,
  dropLocation: any,
  token: string
): Promise<ApiResponse<ShareBench>> {
  await sleep(MOCK_DELAY);
  
  const bench: ShareBench = {
    id: generateId(),
    routeId: 'route-' + generateId(),
    pickupLocation,
    dropLocation,
    status: BenchStatus.WAITING,
    users: [],
    createdAt: new Date().toISOString(),
    expiresAt: new Date(Date.now() + 5 * 60 * 1000).toISOString(), // 5 minutes
  };
  
  return {
    success: true,
    message: 'Bench found/created',
    data: bench,
  };
}

export async function joinBench(
  benchData: JoinBenchRequest,
  token: string
): Promise<ApiResponse<ShareBench>> {
  await sleep(MOCK_DELAY);
  
  return {
    success: true,
    message: 'Joined bench successfully',
    data: {} as ShareBench,
  };
}

export async function getBenchById(benchId: string, token: string): Promise<ApiResponse<ShareBench>> {
  await sleep(500);
  
  return {
    success: true,
    message: 'Bench fetched',
    data: {} as ShareBench,
  };
}

// ==================== PAYMENT APIs ====================

export async function processPayment(
  paymentData: PaymentRequest,
  token: string
): Promise<ApiResponse<Payment>> {
  await sleep(MOCK_DELAY);
  
  return {
    success: true,
    message: 'Payment processed successfully',
    data: {} as Payment,
  };
}

// ==================== USER APIs ====================

export async function getUserProfile(token: string): Promise<ApiResponse<User>> {
  await sleep(500);
  
  return {
    success: true,
    message: 'Profile fetched',
    data: {} as User,
  };
}

export async function getRideHistory(token: string): Promise<ApiResponse<Ride[]>> {
  await sleep(MOCK_DELAY);
  
  return {
    success: true,
    message: 'Ride history fetched',
    data: [],
  };
}

// ==================== ADMIN APIs ====================

export async function getAdminStats(token: string): Promise<ApiResponse<AdminStats>> {
  await sleep(MOCK_DELAY);
  
  const stats: AdminStats = {
    totalUsers: 15420,
    totalDrivers: 1250,
    totalRides: 45680,
    activeRides: 234,
    todayRevenue: 156780,
    averageRating: 4.6,
    completionRate: 94.5,
  };
  
  return {
    success: true,
    message: 'Stats fetched',
    data: stats,
  };
}

// ==================== CHAT APIs ====================

export async function getChatMessages(
  benchId: string,
  token: string
): Promise<ApiResponse<ChatMessage[]>> {
  await sleep(500);
  
  return {
    success: true,
    message: 'Messages fetched',
    data: [],
  };
}

export async function sendChatMessage(
  benchId: string,
  message: string,
  token: string
): Promise<ApiResponse<ChatMessage>> {
  await sleep(300);
  
  const chatMessage: ChatMessage = {
    id: generateId(),
    benchId,
    senderId: 'current-user-id',
    senderName: 'You',
    message,
    timestamp: new Date().toISOString(),
    type: 'text',
  };
  
  return {
    success: true,
    message: 'Message sent',
    data: chatMessage,
  };
}