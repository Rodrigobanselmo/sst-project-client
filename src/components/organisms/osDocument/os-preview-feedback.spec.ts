import assert from 'node:assert/strict';
import {
  isMissingOsSystemModelError,
  resolveOsPreviewFeedback,
} from './os-preview-feedback';

const base = {
  companyError: false,
  modelError: false,
  needsSystemModel: false,
  systemError: false,
  systemModelMissing: false,
  systemModelEmpty: false,
  employeeSelected: false,
  employeeError: false,
  renderError: false,
  rendered: false,
};
const missing = {
  response: {
    status: 404,
    data: { message: 'O padrão de OS da SimpleSST ainda não foi cadastrado.' },
  },
};
assert.equal(isMissingOsSystemModelError(missing), true);
for (const error of [
  null,
  new Error('Network error'),
  {
    response: { status: 404, data: { message: 'Cannot GET /os/system-model' } },
  },
  { response: { ...missing.response, status: 500 } },
  { response: { status: 403 } },
]) {
  assert.equal(isMissingOsSystemModelError(error), false);
}
// No claim of a fallback preview until a PDF has actually been produced.
assert.equal(
  resolveOsPreviewFeedback({ ...base, needsSystemModel: true }),
  undefined,
);
assert.equal(
  resolveOsPreviewFeedback({ ...base, needsSystemModel: true, rendered: true })
    ?.severity,
  'info',
);
assert.equal(resolveOsPreviewFeedback({ ...base, rendered: true }), undefined);
assert.equal(
  resolveOsPreviewFeedback({
    ...base,
    needsSystemModel: true,
    systemError: true,
    systemModelMissing: true,
  })?.severity,
  'warning',
);
assert.equal(
  resolveOsPreviewFeedback({
    ...base,
    needsSystemModel: true,
    systemModelEmpty: true,
  })?.severity,
  'warning',
);
// Reproduction: fallback exists, but the employee endpoint fails. One real error.
const employeeFailure = resolveOsPreviewFeedback({
  ...base,
  needsSystemModel: true,
  employeeSelected: true,
  employeeError: true,
});
assert.equal(employeeFailure?.severity, 'error');
assert.match(employeeFailure!.message, /dados do funcionário/);
assert.doesNotMatch(employeeFailure!.message, /Prévia gerada/);
for (const status of [
  { companyError: true },
  { modelError: true },
  { needsSystemModel: true, systemError: true },
  { renderError: true },
  {
    needsSystemModel: true,
    systemModelMissing: true,
    employeeSelected: true,
    employeeError: true,
  },
])
  assert.equal(
    resolveOsPreviewFeedback({ ...base, ...status })?.severity,
    'error',
  );
assert.match(
  resolveOsPreviewFeedback({ ...base, renderError: true })!.message,
  /PDF/,
);
// Errors cached for inactive queries cannot block a valid own-company preview.
assert.equal(
  resolveOsPreviewFeedback({
    ...base,
    rendered: true,
    systemError: true,
    employeeError: true,
  }),
  undefined,
);
console.log(
  'OS preview: exclusive feedback, missing model and real technical errors passed.',
);
