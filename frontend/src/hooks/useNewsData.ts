/**
 * Hook for fetching news data from the API.
 */
import { useEffect, useCallback } from 'react';
import axios from 'axios';
import { useVisualizationStore } from '../store/visualizationStore';

const API_BASE_URL = '/api';

export const useNewsData = () => {
  const {
    currentWeekId,
    setAvailableWeeks,
    setVisualizationData,
    setLoading,
    setError,
    setCurrentWeek,
  } = useVisualizationStore();

  // Fetch available weeks
  const fetchWeeks = useCallback(async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/weeks`);
      const weeks = response.data.weeks;
      setAvailableWeeks(weeks);
      
      // Set current week to the most recent if not set
      if (!currentWeekId && weeks.length > 0) {
        setCurrentWeek(weeks[0]);
      }
    } catch (error) {
      console.error('Error fetching weeks:', error);
      setError('Failed to fetch available weeks');
    }
  }, [currentWeekId, setAvailableWeeks, setCurrentWeek, setError]);

  // Fetch visualization data for a specific week
  const fetchVisualizationData = useCallback(async (weekId: string) => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await axios.get(`${API_BASE_URL}/visualization/${weekId}`);
      setVisualizationData(response.data);
    } catch (error) {
      console.error('Error fetching visualization data:', error);
      setError(`Failed to fetch data for week ${weekId}`);
    }
  }, [setLoading, setError, setVisualizationData]);

  // Fetch keyword details
  const fetchKeywordDetails = useCallback(async (weekId: string, keywordText: string) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/keywords/${weekId}/${encodeURIComponent(keywordText)}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching keyword details:', error);
      return null;
    }
  }, []);

  // Initial data fetch
  useEffect(() => {
    fetchWeeks();
  }, [fetchWeeks]);

  // Fetch data when week changes
  useEffect(() => {
    if (currentWeekId) {
      fetchVisualizationData(currentWeekId);
    }
  }, [currentWeekId, fetchVisualizationData]);

  return {
    fetchWeeks,
    fetchVisualizationData,
    fetchKeywordDetails,
  };
};


