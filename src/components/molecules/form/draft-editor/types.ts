import { SyntheticKeyboardEvent } from 'react-draft-wysiwyg';

import { BoxProps } from '@mui/material';
import { STextProps } from 'components/atoms/SText/types';
import { EditorProps, EditorState } from 'draft-js';

export type DraftEditorProps = {
  toolbarGlass?: boolean;
  size?: 'xs' | 's' | 'm' | 'l' | 'xl' | 'model';
  defaultValue?: any;
  autofocus?: boolean;
  isJson?: boolean;
  placeholder?: string;
  label?: string;
  allVisible?: boolean;
  toolbarProps?: object;
  toolbarCustomButtons?: React.ReactElement[];
  document1?: boolean;
  mention?: {
    separator: string;
    trigger: string;
    suggestions: { text: string; value: string; url: string }[];
  };
  handlePastedText?: (
    setEditorState: React.Dispatch<React.SetStateAction<EditorState>>,
    text: string,
    html: string | undefined,
    editorState: EditorState,
  ) => any;
  handleReturn?: (
    e: SyntheticKeyboardEvent,
    editorState: EditorState,
  ) => boolean;
  document_model?: boolean;
  readOnly?: boolean;
  textProps?: STextProps;
  onChange?: (value: any) => void;
  editorProps?: EditorProps;
  toolbarOpen?: boolean;
  // name: string;
  // label?: ReactNode;
  // onChange?: (e: ChangeEvent<HTMLTextAreaElement | HTMLInputElement>) => void;
  // mask?: (e: ChangeEvent<HTMLTextAreaElement | HTMLInputElement>) => void;
  // uneditable?: boolean;
} & BoxProps;
