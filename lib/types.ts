export interface Anchor {
  id: string;
  title: string;
  sub: string;
}

export interface Reflection {
  tried: string;
  stuck: string;
  feeling: string;
}

export interface StartRecord {
  date: string; // yyyy-mm-dd, local time
  anchor: string;
  action: string;
  type: "full" | "minimum";
  reflection: Reflection | null;
}

export interface TinyAnchorState {
  anchors: Anchor[];
  selectedAnchorId: string;
  category: string;
  suggestionIndex: number;
  action: string;
  minimum: string;
  records: StartRecord[];
  planned: number;
  timerSeconds: 60 | 10;
}
