import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  INTERRUPTED_PROCESSING_TOOLTIP,
  isInterruptedProcessing,
  isProcessingEditBlocked,
  processingEditTooltip,
  regenerationRefusalClosesModal,
} from './document-regeneration-availability.ts';

test('a legitimate processing revision stays locked', () => {
  const row = { status: 'PROCESSING', canRegenerate: false, regenerationBlockReason: 'Esta revisão está em processamento. Aguarde a conclusão antes de regerar.' };
  assert.equal(isInterruptedProcessing(row), false);
  assert.equal(isProcessingEditBlocked(row), true);
  assert.equal(processingEditTooltip(row), row.regenerationBlockReason);
});

test('an expired lease and an aged snapshot without a lease can be edited', () => {
  const expired = { status: 'PROCESSING', canRegenerate: true, regenerationBlockReason: null };
  const aged = { status: 'PROCESSING', canRegenerate: true };
  assert.equal(isInterruptedProcessing(expired), true);
  assert.equal(isProcessingEditBlocked(expired), false);
  assert.equal(processingEditTooltip(expired), INTERRUPTED_PROCESSING_TOOLTIP);
  assert.equal(isInterruptedProcessing(aged), true);
});

test('a snapshot inside the grace stays locked through the API reason', () => {
  const row = { status: 'PROCESSING', canRegenerate: false, regenerationBlockReason: 'Esta revisão ainda está na carência de segurança de uma geração anterior.' };
  assert.equal(isProcessingEditBlocked(row), true);
  assert.equal(processingEditTooltip(row), row.regenerationBlockReason);
});

test('ERROR, official and canceled rows do not become interrupted processing', () => {
  assert.equal(isInterruptedProcessing({ status: 'ERROR', canRegenerate: true }), false);
  assert.equal(isProcessingEditBlocked({ status: 'ERROR', canRegenerate: true }), false);
  assert.equal(processingEditTooltip({ status: 'ERROR', canRegenerate: true }), 'Editar revisão');
  assert.equal(isInterruptedProcessing({ status: 'DONE', canRegenerate: false }), false);
  assert.equal(isProcessingEditBlocked({ status: 'CANCELED', canRegenerate: false }), false);
});

test('a previous API response without the new properties keeps processing locked', () => {
  const previous = { status: 'PROCESSING' };
  assert.equal(isInterruptedProcessing(previous), false);
  assert.equal(isProcessingEditBlocked(previous), true);
  assert.equal(processingEditTooltip(previous), 'Revisão em processamento');
});

test('a later response can lock the edit again after another request takes the revision', () => {
  const opened = { status: 'PROCESSING', canRegenerate: true };
  const taken = { status: 'PROCESSING', canRegenerate: false, regenerationBlockReason: 'Esta revisão está em processamento. Aguarde a conclusão antes de regerar.' };
  assert.equal(isProcessingEditBlocked(opened), false);
  assert.equal(isProcessingEditBlocked(taken), true);
});

test('a lease or grace refusal closes the edit modal and other errors keep it open', () => {
  const held = { response: { data: { message: 'Esta revisão está em processamento. Aguarde a conclusão antes de regerar.' } } };
  const grace = { response: { data: { message: 'Esta revisão ainda está na carência de segurança de uma geração anterior.' } } };
  const correctable = { response: { data: { message: 'Selecione o formulário aplicado antes de gerar o documento.' } } };
  assert.equal(regenerationRefusalClosesModal(held), true);
  assert.equal(regenerationRefusalClosesModal(grace), true);
  assert.equal(regenerationRefusalClosesModal(correctable), false);
  assert.equal(regenerationRefusalClosesModal(new Error('fila')), false);
});
