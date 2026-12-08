export interface IImageComponentProps {
  documentModelPresentation?: boolean;
  imageUrl?: string;
  canvasRef?: React.RefObject<HTMLCanvasElement | null>;
  minWidth?: number;
  minHeight?: number;
  onCrop?: (options: { dataUrl: string; file: File }) => void;
}

export interface ICanvasTextBox {
  id: string;
  text: string;
}

export interface ICanvasBlurBox {
  id: string;
}

export interface ICanvasPath {
  id: string;
  initX: number;
  initY: number;
}
