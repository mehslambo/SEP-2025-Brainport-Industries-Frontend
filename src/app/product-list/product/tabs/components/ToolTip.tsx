// React core types for functional component and children prop handling
import { FC, ReactNode } from "react";
// Radix UI tooltip primitives for accessible tooltip implementation
import * as RadixTooltip from "@radix-ui/react-tooltip";

// Props interface for tooltip component configuration
// Supports flexible content and children through ReactNode type
interface TooltipProps {
  // Tooltip content - can be text, elements, or complex JSX
  content: ReactNode;  
  // Trigger element that shows tooltip on hover
  children: ReactNode; 
}

// Reusable tooltip component with accessibility and positioning features
// Built on Radix UI primitives for consistent behavior and ARIA compliance
export const Tooltip: FC<TooltipProps> = ({ content, children }) => (
  // Provider wrapper enables tooltip context for nested components
  <RadixTooltip.Provider>
    <RadixTooltip.Root delayDuration={100}>
      <RadixTooltip.Trigger asChild>
        <span className="inline-flex items-center cursor-pointer">{children}</span>
      </RadixTooltip.Trigger>
      <RadixTooltip.Portal>
        <RadixTooltip.Content
          side="bottom"         // Position tooltip below trigger element
          align="center"        // Center-align tooltip with trigger
          className="z-50 rounded bg-gray-100 dark:bg-gray-900 text-white text-xs px-3 py-1 shadow-lg"
          sideOffset={6}        // 6px gap between trigger and tooltip
        >
          {content}
          <RadixTooltip.Arrow className="fill-gray-800" />
        </RadixTooltip.Content>
      </RadixTooltip.Portal>
    </RadixTooltip.Root>
  </RadixTooltip.Provider>
);
