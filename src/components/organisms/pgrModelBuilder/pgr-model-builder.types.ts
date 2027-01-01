export type PgrModelChoices = {
  edition: 'ESSENTIAL' | 'COMPLETE';
  visit: 'FIELD_VISIT' | 'SUPPLIED_DATA';
  psychosocial: boolean;
  method: 'COPSOQ_III' | 'OTHER';
  establishment: 'OWN' | 'THIRD_PARTY';
  matrix: 'STANDARD' | 'CUSTOM';
  nr18: boolean;
};
export const initialPgrModelChoices: PgrModelChoices = {
  edition: 'COMPLETE',
  visit: 'FIELD_VISIT',
  psychosocial: false,
  method: 'COPSOQ_III',
  establishment: 'OWN',
  matrix: 'STANDARD',
  nr18: false,
};
export type PgrModelPreview = {
  previewNotices?: string[];
  components?: {
    key: string;
    sourceId: number;
    sourceName?: string;
    blockIds: string[];
  }[];
  digest: string;
  sourceId: number;
  sourceName: string;
  docxBase64: string;
  pdfBase64: string;
  pdfFile?: Blob;
  wordRequest?: { url: string; body: object };
  choices: PgrModelChoices;
};
export function decodeModelDocx(preview: PgrModelPreview) {
  return Uint8Array.from(atob(preview.docxBase64), (char) =>
    char.charCodeAt(0),
  );
}
