import { useUi04Toolbar } from 'core/hooks/useUi04Toolbar';
import React, { useEffect, useRef, useState } from 'react';

import { css } from '@emotion/react';
import styled from '@emotion/styled';
import { Box } from '@mui/material';
import SText from 'components/atoms/SText';
import { ContentState, convertToRaw, EditorState, Modifier } from 'draft-js';
import draftToHtml from 'draftjs-to-html';
import htmlToDraft from 'html-to-draftjs';
import dynamic from 'next/dynamic';

import { DARK_PAGE_CANVAS_EXPERIMENT_ENABLED } from 'configs/theme/semantic-surfaces';
import { useNewDebounce } from 'core/hooks/useNewDebounce';

import { registerClassicDocumentModelFlush } from 'components/organisms/modals/ModalEditDocumentModel/helpers/classic-document-model-flush';
import { registerClassicExternalEditSync } from 'components/organisms/modals/ModalEditDocumentModel/helpers/document-model-external-sync';

import {
  attachClassicExternalEditObserver,
  ClassicExternalEditObserverHandle,
} from './external-edit/classic-external-edit-observer';

import {
  applyDraftDefaultValueChange,
  fingerprintDraftDefaultValue,
} from './draft-default-value.util';
import { FontSizeControl } from './FontSizeControl';
import { LineHeightControl } from './LineHeightControl';
import { FONT_SIZE_OPTIONS } from './font-size.util';
import {
  DEFAULT_LINE_HEIGHT,
  lineHeightToClass,
  parseLineHeightData,
} from './line-height.util';
import { DraftEditorProps } from './types';

const draftToolbarOpticalCss = (theme: { palette: { mode: string } }) => {
  const dark = theme.palette.mode === 'dark';
  const fade =
    'linear-gradient(90deg, transparent 0%, #000 72px, #000 calc(100% - 72px), transparent 100%)';
  return `
    .rdw-editor-toolbar {
      overflow: visible;
      min-height: 32px;
      height: 32px;
      margin: 0 0 8px;
      padding: 0 12px;
      border: none;
      border-radius: 0;
      background: transparent;
      box-shadow: none;
      position: relative;
      isolation: isolate;
      display: flex;
      align-items: center;
      box-sizing: border-box;
    }
    .rdw-editor-toolbar::before,
    .rdw-editor-toolbar::after {
      content: '';
      position: absolute;
      inset: 0;
      border-radius: 0;
      pointer-events: none;
      mask-image: ${fade};
      -webkit-mask-image: ${fade};
      mask-size: 100% 100%;
      -webkit-mask-size: 100% 100%;
      mask-repeat: no-repeat;
      -webkit-mask-repeat: no-repeat;
    }
    .rdw-editor-toolbar::before {
      z-index: 0;
    }
    .rdw-editor-toolbar::after {
      z-index: 2;
    }
    .rdw-editor-toolbar::before {
      background-color: ${
        dark
          ? DARK_PAGE_CANVAS_EXPERIMENT_ENABLED
            ? 'rgba(12, 12, 12, 0.42)'
            : 'rgba(26, 33, 46, 0.64)'
          : 'rgba(255, 255, 255, 0.70)'
      };
      background-image: ${
        dark
          ? DARK_PAGE_CANVAS_EXPERIMENT_ENABLED
            ? 'linear-gradient(118deg, rgba(255,255,255,0.07) 0%, rgba(255,255,255,0.02) 26%, transparent 50%), linear-gradient(180deg, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0.02) 36%, rgba(0,0,0,0.18) 100%)'
            : 'linear-gradient(118deg, rgba(255,255,255,0.16) 0%, rgba(255,255,255,0.04) 26%, transparent 50%), linear-gradient(180deg, rgba(255,255,255,0.18) 0%, rgba(255,255,255,0.05) 36%, rgba(0,0,0,0.24) 100%)'
          : 'linear-gradient(118deg, rgba(255,255,255,0.78) 0%, rgba(255,255,255,0.20) 24%, transparent 48%), linear-gradient(180deg, rgba(255,255,255,0.96) 0%, rgba(241,245,249,0.78) 48%, rgba(203,213,225,0.58) 100%)'
      };
      backdrop-filter: blur(16px) saturate(${
        dark && DARK_PAGE_CANVAS_EXPERIMENT_ENABLED ? '1.08' : '1.28'
      });
      -webkit-backdrop-filter: blur(16px) saturate(${
        dark && DARK_PAGE_CANVAS_EXPERIMENT_ENABLED ? '1.08' : '1.28'
      });
    }
    .rdw-editor-toolbar::after {
      border-style: solid;
      border-width: 1px 0;
      border-left-color: transparent;
      border-right-color: transparent;
      border-top-color: ${
        dark
          ? DARK_PAGE_CANVAS_EXPERIMENT_ENABLED
            ? 'rgba(255,255,255,0.16)'
            : 'rgba(255,255,255,0.38)'
          : 'rgba(255,255,255,0.98)'
      };
      border-bottom-color: ${
        dark
          ? DARK_PAGE_CANVAS_EXPERIMENT_ENABLED
            ? 'rgba(255,255,255,0.08)'
            : 'rgba(0,0,0,0.58)'
          : 'rgba(15,23,42,0.16)'
      };
      box-shadow: ${
        dark
          ? DARK_PAGE_CANVAS_EXPERIMENT_ENABLED
            ? 'inset 0 1px 0 rgba(255,255,255,0.12), inset 0 -1px 0 rgba(255,255,255,0.06), 0 6px 14px rgba(0,0,0,0.22)'
            : 'inset 0 1px 0 rgba(255,255,255,0.30), inset 0 -1px 1px rgba(0,0,0,0.46), 0 10px 22px rgba(0,0,0,0.28)'
          : 'inset 0 1px 0 rgba(255,255,255,0.98), inset 0 -1px 0 rgba(15,23,42,0.10), 0 8px 18px rgba(15,23,42,0.10)'
      };
    }
    .rdw-editor-toolbar > * {
      position: relative;
      z-index: 1;
    }
  `;
};

const STDraftBox = styled(Box)<{
  document1?: number;
  document2?: number;
  toolbar_glass?: number;
}>`
  overflow: visible;
  .wrapper_content {
    /* box-shadow: 1px 1px 2px 1px rgba(0, 0, 0, 0.19); */
    /* width: 100%; */
    border: 1px solid ${({ theme }) => theme.palette.grey[300]};
    padding: 0.3rem 0.5rem;
    margin: 1px 0px;
    border-radius: 10px;
    padding-bottom: 0rem;
    background-color: white;
    height: 100%;
  }

  .display-none {
    display: none;
  }

  .editor_content {
    background-color: white;
    width: 100%;
    max-height: 200px;
    padding: 0rem 0.5rem;
    margin: 0;
    min-height: 200px;
    max-height: 100%;
  }

  .public-DraftStyleDefault-block {
    padding: 0rem;
    margin: 0rem;
    line-height: ${DEFAULT_LINE_HEIGHT};
  }

  .draft-lh-1 {
    line-height: 1 !important;
  }
  .draft-lh-1_15 {
    line-height: 1.15 !important;
  }
  .draft-lh-1_5 {
    line-height: 1.5 !important;
  }
  .draft-lh-2 {
    line-height: 2 !important;
  }

  .rdw-link-wrapper {
    /* width: 200px; */
  }

  div > .rdw-option-wrapper {
    width: 20px;
    padding: 0.8rem 0.7rem;
    height: 20px;
  }

  .rdw-dropdown-selectedtext {
    font-size: 0.8rem;
  }

  .maxHeight_xs {
    min-height: 150px;
    max-height: 200px;
  }

  .maxHeight_s {
    min-height: 200px;
    max-height: 300px;
  }

  .maxHeight_m {
    min-height: 300px;
    max-height: 400px;
  }

  .maxHeight_l {
    min-height: 400px;
    max-height: 600px;
  }

  .maxHeight_xl {
    min-height: 400px;
    max-height: 900px;
  }

  .maxHeight_model {
    min-height: 50px;
    max-height: 900px;
  }

  .full {
    max-height: 100%;
  }

  .rdw-suggestion-wrapper {
    height: 500px;
    min-height: 500px;
  }

  .rdw-suggestion-dropdown {
    width: 400px;
    min-width: 300px;
    max-width: 500px;

    max-height: 320px;
    font-size: 12px;
  }

  .rdw-suggestion-option {
  }

  .rdw-editor-main {
    overflow: visible;
  }

  ${({ theme, toolbar_glass }) =>
    toolbar_glass ? draftToolbarOpticalCss(theme) : ''}

  ${(props) =>
    props.document1 &&
    css`
      .rdw-dropdown-selectedtext {
        display: none;
      }
      .rdw-dropdown-wrapper {
        display: none;
      }
      .rdw-colorpicker-wrapper {
        display: none;
      }
      .rdw-image-wrapper {
        display: none;
      }
      div[title='Strikethrough'] {
        display: none;
      }
      div[title='Sobrescrito'] {
        display: none;
      }
      div[title='Subscrito'] {
        display: none;
      }
    `};

  ${(props) =>
    props.document2 &&
    css`
      .wrapper_content {
        margin-bottom: 15px;
        /* background-color: ${props.theme.palette.grey[50]}; */
      }

      .editor_content {
        padding-bottom: 10px;
        background-color: transparent;
      }

      .draft-line-height-control {
        display: inline-flex !important;
        align-items: center;
        gap: 4px;
        max-height: none !important;
        min-width: 64px !important;
        max-width: none !important;
        height: 28px !important;
        margin: 0 4px;
        padding: 0 6px;
        border: 1px solid ${props.theme.palette.grey[400]};
        border-radius: 4px;
        background-color: ${props.theme.palette.common.white};
        box-sizing: border-box;
        vertical-align: middle;
      }

      .draft-line-height-label {
        font-size: 11px;
        font-weight: 600;
        color: ${props.theme.palette.grey[700]};
        line-height: 1;
        user-select: none;
      }

      .draft-line-height-control select {
        border: none;
        background: transparent;
        font-size: 12px;
        cursor: pointer;
        min-width: 40px;
        padding: 0;
        color: ${props.theme.palette.grey[900]};
        appearance: auto;
        -webkit-appearance: menulist;
        position: relative;
        z-index: 2;
      }

      .rdw-editor-toolbar {
        overflow: visible;
      }

      .rdw-inline-wrapper {
        order: 1;
      }
      .rdw-text-align-wrapper {
        order: 3;
      }
      .rdw-colorpicker-wrapper {
        order: 4;
      }
      .rdw-link-wrapper {
        order: 5;
      }
      .draft-line-height-control {
        order: 6;
      }

      .rdw-fontsize-wrapper {
        display: none;
      }

      .draft-font-size-control {
        order: 2;
        display: inline-flex !important;
        align-items: center;
        max-height: none !important;
        min-width: 52px !important;
        max-width: none !important;
        height: 28px !important;
        margin: 0 4px;
        padding: 0 6px;
        border: 1px solid ${props.theme.palette.grey[400]};
        border-radius: 4px;
        background-color: ${props.theme.palette.common.white};
        box-sizing: border-box;
        vertical-align: middle;
      }

      .draft-font-size-control button {
        border: none;
        background: transparent;
        min-width: 44px;
        min-height: 0;
        padding: 0;
        font-size: 12px;
        line-height: 1;
        color: ${props.theme.palette.grey[900]};
        text-transform: none;
        position: relative;
        z-index: 2;
      }

      .rdw-option-wrapper {
        max-height: 0px;
        min-width: 0px;
        max-width: 10px;
        img {
          padding: 0;
          max-height: 11px;
        }
      }

      .rdw-image-wrapper {
        display: none;
      }
      .rdw-list-wrapper {
        display: none;
      }
      .rdw-fontfamily-wrapper {
        display: none;
      }
      div[title='Strikethrough'] {
        display: none;
      }
    `};
`;

const Editor = dynamic(
  async () => {
    const mod = await import('react-draft-wysiwyg');
    return mod.Editor as typeof Editor;
  },
  { ssr: false },
);

export const DraftEditor = ({
  toolbarGlass = false,
  defaultValue = '',
  placeholder = '',
  size = 'm',
  allVisible,
  label,
  isJson,
  onChange,
  textProps,
  document1,
  toolbarOpen,
  editorProps,
  document_model,
  readOnly,
  handleReturn,
  toolbarProps,
  toolbarCustomButtons,
  mention,
  handlePastedText,
  autofocus,
  ...props
}: DraftEditorProps) => {
  const opticalGlass = useUi04Toolbar(toolbarGlass);
  const [toolbar, setToolbar] = useState(toolbarOpen || false);
  const [editorState, setEditorState] = useState(() =>
    EditorState.createEmpty(),
  );

  const startOnEnd = useRef(true);
  const appliedDefaultFingerprintRef = useRef<string | null>(null);
  const editorStateRef = useRef(editorState);
  const onChangeRef = useRef(onChange);
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const observerHandleRef = useRef<ClassicExternalEditObserverHandle | null>(
    null,
  );
  const applyingExternalRef = useRef(false);
  const isJsonRef = useRef(isJson);
  editorStateRef.current = editorState;
  onChangeRef.current = onChange;
  isJsonRef.current = isJson;

  const emitEditorStateToParent = (state: EditorState) => {
    const contentState = convertToRaw(state.getCurrentContent());
    const isEmpty =
      contentState?.blocks?.length === 1 &&
      contentState?.blocks?.[0]?.text === '';

    if (isEmpty) {
      onChangeRef.current?.('');
      return;
    }

    onChangeRef.current?.(
      isJsonRef.current
        ? JSON.stringify(contentState)
        : draftToHtml(contentState),
    );
  };

  const emitCurrentEditorToParent = () => {
    emitEditorStateToParent(editorStateRef.current);
  };

  useEffect(() => {
    if (!document_model) return undefined;
    return registerClassicDocumentModelFlush(() => {
      observerHandleRef.current?.syncNow();
      emitCurrentEditorToParent();
    });
  }, [document_model]);

  useEffect(() => {
    if (!document_model || readOnly) return undefined;
    const wrapper = wrapperRef.current;
    if (!wrapper) return undefined;

    let handle: ClassicExternalEditObserverHandle | null = null;
    let unregisterSync: (() => void) | undefined;

    const tryAttach = () => {
      if (handle) return;
      const content = wrapper.querySelector(
        '.public-DraftEditor-content',
      ) as HTMLElement | null;
      if (!content) return;
      handle = attachClassicExternalEditObserver({
        root: content,
        getEditorState: () => editorStateRef.current,
        applyEditorState: (next) => {
          applyingExternalRef.current = true;
          editorStateRef.current = next;
          setEditorState(next);
          emitEditorStateToParent(next);
          const release = () => {
            applyingExternalRef.current = false;
          };
          if (typeof requestAnimationFrame === 'function') {
            requestAnimationFrame(() => requestAnimationFrame(release));
          } else {
            release();
          }
        },
      });
      observerHandleRef.current = handle;
      unregisterSync = registerClassicExternalEditSync(() => handle!.syncNow());
    };

    tryAttach();
    const wait = new MutationObserver(tryAttach);
    wait.observe(wrapper, { childList: true, subtree: true });

    return () => {
      wait.disconnect();
      unregisterSync?.();
      handle?.destroy();
      observerHandleRef.current = null;
    };
  }, [document_model, readOnly]);

  function moveFocusToEnd(editorState: EditorState) {
    editorState = EditorState.moveSelectionToEnd(editorState);
    return EditorState.forceSelection(editorState, editorState.getSelection());
  }

  const setEditorReference = (ref: any) => {
    if (startOnEnd.current && autofocus) {
      setTimeout(() => {
        if (this && (this as any)?.editorReferece)
          (this as any).editorReferece = ref;
        ref?.focus();
        startOnEnd.current = false;
        if (editorState) setEditorState(moveFocusToEnd(editorState));
      }, 100);
    }
  };

  useEffect(() => {
    if (isJson) {
      const applied = applyDraftDefaultValueChange({
        defaultValue,
        isJson: true,
        appliedFingerprint: appliedDefaultFingerprintRef.current,
      });
      if (applied.skipped) return;
      appliedDefaultFingerprintRef.current = applied.fingerprint;
      setEditorState(applied.editorState);
      return;
    }

    const fingerprint = fingerprintDraftDefaultValue(defaultValue);
    if (appliedDefaultFingerprintRef.current === fingerprint) return;

    if (!defaultValue) {
      appliedDefaultFingerprintRef.current = fingerprint;
      setEditorState(EditorState.createEmpty());
      return;
    }

    if (typeof defaultValue !== 'string') return;
    appliedDefaultFingerprintRef.current = fingerprint;
    const blocksFromHtml = htmlToDraft(defaultValue);
    const { contentBlocks, entityMap } = blocksFromHtml;
    const contentState = ContentState.createFromBlockArray(
      contentBlocks,
      entityMap,
    );
    setEditorState(EditorState.createWithContent(contentState));
  }, [defaultValue, isJson]);

  // const handleDebounceChange = useDebouncedCallback((value: any) => {
  //   onChange && onChange(value);
  // }, 1000);

  const { onDebounce, onClearDebounce } = useNewDebounce();

  const handleChange = (value: EditorState): void => {
    if (applyingExternalRef.current) {
      const absorbed = editorStateRef.current
        .getCurrentContent()
        .getPlainText();
      const incoming = value.getCurrentContent().getPlainText();
      if (incoming !== absorbed) return;
    }
    editorStateRef.current = value;
    setEditorState(value);
    onClearDebounce();
  };

  const handleClickAway = (): void => {
    if (typeof toolbarOpen === 'boolean') return;
    onDebounce(() => {
      setToolbar(false);
    }, 10000);
  };

  const documentModelBlockStyleFn = document_model
    ? (block: { getData: () => { get: (key: string) => unknown } }) => {
        const lh = parseLineHeightData(block.getData().get('lineHeight'));
        if (lh != null) return lineHeightToClass(lh);
        return '';
      }
    : undefined;

  const mergedEditorProps = {
    ...(documentModelBlockStyleFn && {
      blockStyleFn: documentModelBlockStyleFn,
    }),
    ...editorProps,
    ...(documentModelBlockStyleFn &&
      editorProps?.blockStyleFn && {
        blockStyleFn: (
          block: Parameters<NonNullable<typeof documentModelBlockStyleFn>>[0],
        ) => {
          const customClass = editorProps.blockStyleFn?.(block as never) || '';
          const lhClass = documentModelBlockStyleFn(block) || '';
          return [customClass, lhClass].filter(Boolean).join(' ');
        },
      }),
  };

  const onTab = (e: React.KeyboardEvent): void => {
    e.nativeEvent.preventDefault();

    const contentState = Modifier.replaceText(
      editorState.getCurrentContent(),
      editorState.getSelection(),
      '      ',
      editorState.getCurrentInlineStyle(),
    );
    handleChange(
      EditorState.push(editorState, contentState, 'insert-characters'),
    );
  };

  return (
    <STDraftBox
      toolbar_glass={opticalGlass ? 1 : 0}
      ref={wrapperRef}
      document1={document1 ? 1 : 0}
      document2={document_model ? 1 : 0}
      {...props}
    >
      <SText color="text.label" fontSize={14} mb={5} {...textProps}>
        {label}
      </SText>
      <Editor
        editorRef={setEditorReference as any}
        onTab={onTab}
        mention={mention}
        wrapperClassName="wrapper_content"
        editorClassName={`editor_content maxHeight_${size} ${
          allVisible ? 'full' : ''
        }`}
        readOnly={Boolean(readOnly)}
        onBlur={(event?: { relatedTarget?: EventTarget | null }) => {
          const related = event?.relatedTarget;
          if (
            related instanceof Element &&
            related.closest(
              '.draft-font-size-control, [data-draft-font-size-menu]',
            )
          ) {
            return;
          }

          handleClickAway();
          startOnEnd.current = true;
          emitCurrentEditorToParent();
        }}
        placeholder={placeholder}
        editorState={editorState}
        handleReturn={handleReturn}
        handlePastedText={(text, html, editor) =>
          handlePastedText?.(setEditorState, text, html, editor)
        }
        toolbar={{
          inline: {
            monospace: { className: 'display-none' },
          },
          // options: [
          //   'inline',
          //   'textAlign',
          //   'list',
          //   'link',
          //   'fontSize',
          //   'colorPicker',
          //   'emoji',
          // ],
          fontSize: {
            options: [...FONT_SIZE_OPTIONS],
          },
          textAlign: { inDropdown: true },
          link: { inDropdown: true },
          list: {
            indent: { className: 'display-none' },
            outdent: { className: 'display-none' },
          },
          monospace: {
            className: 'display-none',
          },
          embedded: {
            className: 'display-none',
          },
          ...toolbarProps,
        }}
        toolbarCustomButtons={
          document_model
            ? [
                <FontSizeControl
                  key="font-size"
                  onChange={function (editorState: EditorState): void {}}
                  editorState={new EditorState()}
                />,
                <LineHeightControl
                  key="line-height"
                  onChange={function (editorState: EditorState): void {}}
                  editorState={new EditorState()}
                />,
                ...(toolbarCustomButtons || []),
              ]
            : toolbarCustomButtons
        }
        editorProps={mergedEditorProps}
        localization={{
          locale: 'pt',
        }}
        onFocus={() => {
          setEditorState(moveFocusToEnd(editorState));
          setToolbar(typeof toolbarOpen === 'boolean' ? toolbarOpen : true);
          if (typeof toolbarOpen !== 'boolean') onClearDebounce();
        }}
        toolbarHidden={!toolbar}
        onEditorStateChange={handleChange}
      />
    </STDraftBox>
  );
};
