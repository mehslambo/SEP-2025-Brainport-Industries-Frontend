// React hook for optimized callback memoization in form handling
import { useCallback } from 'react';
// Type definitions for transport emission form data structure
import { FormData } from './types';
// API types for transport emissions and related data entities
import { LineItem } from '@/lib/api/bomApi';
import { EmissionReference } from '@/lib/api/emissionReferenceApi';

// Custom hook for managing transport emission form state and handlers
// Encapsulates form logic for distance, weight, references, and BOM item associations
// Uses useCallback for performance optimization to prevent unnecessary re-renders
export const useTransportEmissionForm = (
  // Current form state containing all transport emission data
  formData: FormData,
  // State setter function for updating form data immutably
  setFormData: React.Dispatch<React.SetStateAction<FormData>>,
  // Available emission references for dropdown selection
  references: EmissionReference[],
  // Available BOM line items for association with transport emissions
  bomLineItems: LineItem[]
) => {
  // Handle distance input changes with controlled component pattern
  // Maintains form state consistency and triggers re-validation
  const handleDistanceChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({
      ...prev,
      distance: e.target.value,
    }));
  }, [setFormData]);

  // Handle weight input changes for cargo weight calculations
  // Essential for accurate transport emission calculations based on load
  const handleWeightChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({
      ...prev,
      weight: e.target.value,
    }));
  }, [setFormData]);

  // Handle emission reference selection from dropdown
  // Converts user-friendly name selection to internal ID for API consistency
  // Includes null handling for cases where no reference is selected
  const handleReferenceChange = useCallback((value: string | null) => {
    if (!value) {
      setFormData(prev => ({ ...prev, reference: "" }));
      return;
    }
    // Find reference by name and extract ID for storage
    const selected = references.find(ref => ref.name === value);
    setFormData(prev => ({
      ...prev,
      reference: selected ? selected.id.toString() : "",
    }));
  }, [setFormData, references]);

  // Add BOM line item to transport emission association
  // Prevents duplicate additions and maintains data integrity
  // Supports multi-item selection for complex transport scenarios
  const handleBomItemAdd = useCallback((value: any) => {
    if (value && !formData.line_items.includes(value)) {
      setFormData(prev => ({
        ...prev,
        line_items: [...prev.line_items, value],
      }));
    }
  }, [formData.line_items, setFormData]);

  // Remove BOM line item from transport emission association
  // Uses filter to maintain immutable state updates
  // Enables users to correct associations during form editing
  const handleBomItemRemove = useCallback((itemId: number) => {
    setFormData(prev => ({
      ...prev,
      line_items: prev.line_items.filter(id => id !== itemId),
    }));
  }, [setFormData]);

  // Get user-friendly reference name for display in form components
  // Converts stored ID back to readable name for dropdown display
  // Returns empty string as fallback for unselected or invalid references
  const getSelectedReferenceValue = useCallback(() => {
    return formData.reference
      ? references.find(ref => ref.id.toString() === formData.reference)?.name || ""
      : "";
  }, [formData.reference, references]);

  // Return all form handlers and utilities for component consumption
  // Provides clean interface for transport emission form management
  // Memoized functions prevent unnecessary child component re-renders
  return {
    handleDistanceChange,
    handleWeightChange,
    handleReferenceChange,
    handleBomItemAdd,
    handleBomItemRemove,
    getSelectedReferenceValue,
  };
};