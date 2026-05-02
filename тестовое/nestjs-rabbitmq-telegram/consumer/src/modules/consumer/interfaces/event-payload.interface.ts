export interface EventPayload {
  id: string;
  type: string;
  data: Record<string, any>;
  timestamp: string;
}
