import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  Ride,
  RideType,
  VehicleType,
  Location,
  ShareBench,
  User,
  Notification,
} from '@/types';

interface RideState {
  // User Data
  user: User | null;
  token: string | null;
  setUser: (user: User | null) => void;
  setToken: (token: string | null) => void;
  logout: () => void;

  // Booking Form State
  pickupLocation: Location | null;
  dropLocation: Location | null;
  selectedRideType: RideType | null;
  selectedVehicleType: VehicleType | null;
  
  setPickupLocation: (location: Location | null) => void;
  setDropLocation: (location: Location | null) => void;
  setSelectedRideType: (type: RideType | null) => void;
  setSelectedVehicleType: (type: VehicleType | null) => void;
  resetBookingForm: () => void;

  // Current Ride State
  currentRide: Ride | null;
  setCurrentRide: (ride: Ride | null) => void;

  // Share Bench State
  currentBench: ShareBench | null;
  setCurrentBench: (bench: ShareBench | null) => void;

  // Notifications
  notifications: Notification[];
  unreadCount: number;
  addNotification: (notification: Notification) => void;
  markAsRead: (notificationId: string) => void;
  clearNotifications: () => void;

  // UI State
  isLoading: boolean;
  setIsLoading: (loading: boolean) => void;
  
  isDarkMode: boolean;
  toggleDarkMode: () => void;
}

export const useRideStore = create<RideState>()(
  persist(
    (set, get) => ({
      // Initial State
      user: null,
      token: null,
      pickupLocation: null,
      dropLocation: null,
      selectedRideType: null,
      selectedVehicleType: null,
      currentRide: null,
      currentBench: null,
      notifications: [],
      unreadCount: 0,
      isLoading: false,
      isDarkMode: false,

      // User Actions
      setUser: (user) => set({ user }),
      setToken: (token) => set({ token }),
      
      logout: () => {
        set({
          user: null,
          token: null,
          currentRide: null,
          currentBench: null,
          notifications: [],
          unreadCount: 0,
        });
        localStorage.removeItem('ride-store');
      },

      // Booking Form Actions
      setPickupLocation: (location) => set({ pickupLocation: location }),
      setDropLocation: (location) => set({ dropLocation: location }),
      setSelectedRideType: (type) => set({ selectedRideType: type }),
      setSelectedVehicleType: (type) => set({ selectedVehicleType: type }),
      
      resetBookingForm: () =>
        set({
          pickupLocation: null,
          dropLocation: null,
          selectedRideType: null,
          selectedVehicleType: null,
        }),

      // Current Ride Actions
      setCurrentRide: (ride) => set({ currentRide: ride }),

      // Share Bench Actions
      setCurrentBench: (bench) => set({ currentBench: bench }),

      // Notification Actions
      addNotification: (notification) => {
        const notifications = [...get().notifications, notification];
        const unreadCount = notifications.filter((n) => !n.isRead).length;
        set({ notifications, unreadCount });
      },

      markAsRead: (notificationId) => {
        const notifications = get().notifications.map((n) =>
          n.id === notificationId ? { ...n, isRead: true } : n
        );
        const unreadCount = notifications.filter((n) => !n.isRead).length;
        set({ notifications, unreadCount });
      },

      clearNotifications: () => set({ notifications: [], unreadCount: 0 }),

      // UI Actions
      setIsLoading: (loading) => set({ isLoading: loading }),
      
      toggleDarkMode: () => {
        const isDarkMode = !get().isDarkMode;
        set({ isDarkMode });
        
        // Toggle dark class on html element
        if (isDarkMode) {
          document.documentElement.classList.add('dark');
        } else {
          document.documentElement.classList.remove('dark');
        }
      },
    }),
    {
      name: 'ride-store',
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isDarkMode: state.isDarkMode,
      }),
    }
  )
);