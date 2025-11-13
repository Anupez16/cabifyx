'use client';

import React, { useState, useEffect } from 'react';
import { Input } from './ui/input';
import { MapPin, Loader2 } from 'lucide-react';
import { Location } from '@/types';
import { debounce } from '@/lib/utils';

interface LocationInputProps {
  label: string;
  placeholder: string;
  value: string;
  onChange: (location: Location | null) => void;
  icon?: React.ReactNode;
}

export default function LocationInput({
  label,
  placeholder,
  value,
  onChange,
  icon,
}: LocationInputProps) {
  const [inputValue, setInputValue] = useState(value);
  const [suggestions, setSuggestions] = useState<Location[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);

  useEffect(() => {
    setInputValue(value);
  }, [value]);

  // Mock location search function
  const searchLocations = async (query: string): Promise<Location[]> => {
    // In production, this would call Google Places API or similar
    // For now, return mock data
    await new Promise((resolve) => setTimeout(resolve, 500));

    const mockLocations: Location[] = [
      {
        address: `${query}, Bhubaneswar, Odisha`,
        latitude: 20.2961 + Math.random() * 0.1,
        longitude: 85.8245 + Math.random() * 0.1,
      },
      {
        address: `${query}, Patia, Bhubaneswar`,
        latitude: 20.3587 + Math.random() * 0.1,
        longitude: 85.8171 + Math.random() * 0.1,
      },
      {
        address: `${query}, Khandagiri, Bhubaneswar`,
        latitude: 20.2677 + Math.random() * 0.1,
        longitude: 85.7794 + Math.random() * 0.1,
      },
      {
        address: `${query}, Nayapalli, Bhubaneswar`,
        latitude: 20.2927 + Math.random() * 0.1,
        longitude: 85.8121 + Math.random() * 0.1,
      },
      {
        address: `${query}, Jaydev Vihar, Bhubaneswar`,
        latitude: 20.2846 + Math.random() * 0.1,
        longitude: 85.8282 + Math.random() * 0.1,
      },
    ];

    return mockLocations;
  };

  // Debounced search
  const debouncedSearch = debounce(async (query: string) => {
    if (query.length < 3) {
      setSuggestions([]);
      return;
    }

    setIsLoading(true);
    try {
      const results = await searchLocations(query);
      setSuggestions(results);
      setShowSuggestions(true);
    } catch (error) {
      console.error('Location search error:', error);
    } finally {
      setIsLoading(false);
    }
  }, 500);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    setInputValue(newValue);
    debouncedSearch(newValue);
  };

  const handleSelectLocation = (location: Location) => {
    setInputValue(location.address);
    onChange(location);
    setShowSuggestions(false);
    setSuggestions([]);
  };

  const handleUseCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const location: Location = {
            address: 'Current Location',
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          };
          setInputValue(location.address);
          onChange(location);
        },
        (error) => {
          console.error('Geolocation error:', error);
          alert('Unable to get your location. Please enter manually.');
        }
      );
    } else {
      alert('Geolocation is not supported by your browser.');
    }
  };

  return (
    <div className="relative">
      <div className="flex items-center justify-between mb-2">
        <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300">
          {label}
        </label>
        <button
          type="button"
          onClick={handleUseCurrentLocation}
          className="text-xs font-medium text-primary-600 hover:text-primary-700 dark:text-primary-400"
        >
          Use Current Location
        </button>
      </div>

      <div className="relative">
        <Input
          type="text"
          placeholder={placeholder}
          value={inputValue}
          onChange={handleInputChange}
          onFocus={() => suggestions.length > 0 && setShowSuggestions(true)}
          icon={icon || <MapPin className="h-5 w-5" />}
        />
        {isLoading && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2">
            <Loader2 className="h-5 w-5 animate-spin text-primary-600" />
          </div>
        )}
      </div>

      {/* Suggestions Dropdown */}
      {showSuggestions && suggestions.length > 0 && (
        <div className="absolute z-50 mt-2 w-full rounded-xl border border-gray-200 bg-white shadow-xl dark:border-gray-800 dark:bg-gray-900 animate-slide-down">
          <div className="max-h-60 overflow-y-auto custom-scrollbar">
            {suggestions.map((location, index) => (
              <button
                key={index}
                onClick={() => handleSelectLocation(location)}
                className="flex w-full items-start space-x-3 px-4 py-3 text-left hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors first:rounded-t-xl last:rounded-b-xl"
              >
                <MapPin className="h-5 w-5 text-primary-600 mt-0.5 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">
                    {location.address}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {location.latitude.toFixed(4)}, {location.longitude.toFixed(4)}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Click outside to close */}
      {showSuggestions && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => setShowSuggestions(false)}
        />
      )}
    </div>
  );
}