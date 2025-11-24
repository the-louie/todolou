/**
 * Events service for ToDoLo
 *
 * Provides event system foundation for future WebSocket integration.
 * Events are stored in memory for MVP, with structure ready for persistent queue.
 */

import { EventEmitter } from 'events';

/**
 * Event types for ToDoLo
 */
export enum EventType {
  TASK_STATUS_CHANGED = 'TASK_STATUS_CHANGED',
  DEPENDENCY_STATUS_UPDATED = 'DEPENDENCY_STATUS_UPDATED',
  TASK_BECAME_ACTIONABLE = 'TASK_BECAME_ACTIONABLE',
  TASK_BECAME_NON_ACTIONABLE = 'TASK_BECAME_NON_ACTIONABLE',
}

/**
 * Base event data structure
 */
export interface BaseEventData {
  taskId: string;
  projectId: string;
  userId: string;
  timestamp: string;
  data: Record<string, any>;
}

/**
 * Task status changed event data
 */
export interface TaskStatusChangeEventData extends BaseEventData {
  data: {
    oldStatus: string;
    newStatus: string;
  };
}

/**
 * Dependency status updated event data
 */
export interface DependencyStatusUpdateEventData extends BaseEventData {
  data: {
    parentTaskId: string;
    parentTaskStatus: string;
    hasUnfinishedDependencies: boolean;
  };
}

/**
 * Task actionable change event data
 */
export interface TaskActionableChangeEventData extends BaseEventData {
  data: {
    parentTaskId: string;
    parentTaskStatus: string;
  };
}

/**
 * Union type for all event data
 */
export type EventData =
  | TaskStatusChangeEventData
  | DependencyStatusUpdateEventData
  | TaskActionableChangeEventData;

/**
 * Events service class
 */
export class EventsService extends EventEmitter {
  private events: EventData[] = [];
  private maxEvents = 1000; // Limit memory usage for MVP

  /**
   * Emit an event
   *
   * @param eventType - Event type
   * @param eventData - Event data
   */
  emit(eventType: EventType | string, eventData: EventData): void {
    // Add event ID for tracking
    const eventWithId = {
      ...eventData,
      eventId: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    };

    // Store event in memory (for MVP)
    this.events.push(eventWithId as any);

    // Limit memory usage
    if (this.events.length > this.maxEvents) {
      this.events.shift(); // Remove oldest event
    }

    // Emit via EventEmitter for real-time listeners
    super.emit(eventType, eventWithId);

    // Also emit generic 'event' for all events
    super.emit('event', { type: eventType, ...eventWithId });
  }

  /**
   * Subscribe to events (for future WebSocket integration)
   *
   * @param eventType - Event type to subscribe to (or '*' for all)
   * @param callback - Callback function
   * @returns Unsubscribe function
   */
  subscribe(
    eventType: EventType | string | '*',
    callback: (eventData: EventData) => void
  ): () => void {
    if (eventType === '*') {
      // Subscribe to all events
      this.on('event', (event) => {
        callback(event);
      });
      return () => {
        this.removeListener('event', callback as any);
      };
    } else {
      // Subscribe to specific event type
      this.on(eventType, callback);
      return () => {
        this.removeListener(eventType, callback);
      };
    }
  }

  /**
   * Get recent events (for debugging/testing)
   *
   * @param limit - Maximum number of events to return
   * @param eventType - Optional event type filter
   * @returns Array of recent events
   */
  getRecentEvents(limit: number = 100, eventType?: EventType | string): EventData[] {
    let filtered = this.events;

    if (eventType) {
      // Filter by event type (would need to store event type in event data)
      // For MVP, return all events
      filtered = this.events;
    }

    return filtered.slice(-limit);
  }

  /**
   * Clear all events (for testing)
   */
  clearEvents(): void {
    this.events = [];
  }
}

// Singleton instance
export const eventsService = new EventsService();

