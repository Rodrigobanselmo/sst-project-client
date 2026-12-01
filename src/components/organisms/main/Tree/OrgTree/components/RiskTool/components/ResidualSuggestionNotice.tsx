import { Box, Typography } from '@mui/material';
import type { ResidualSuggestionMessage } from '../utils/residualSuggestionMessage.util';

export function ResidualSuggestionNotice({
  message,
  onApply,
}: {
  message: ResidualSuggestionMessage;
  onApply?: () => void;
}) {
  const suggestionColor = (theme: { palette: { mode: string } }) =>
    theme.palette.mode === 'dark' ? '#90CAF9' : '#1565C0';
  return (
    <Box sx={{ maxWidth: 200, lineHeight: 1.4, overflowWrap: 'anywhere' }}>
      {message.currentText && (
        <Typography
          sx={{
            fontSize: 11,
            fontWeight: 600,
            color: 'text.main',
            lineHeight: 1.4,
          }}
        >
          {message.currentText}
        </Typography>
      )}
      <Typography
        component={onApply ? 'button' : 'span'}
        type={onApply ? 'button' : undefined}
        onClick={onApply}
        sx={{
          display: 'block',
          fontSize: 11,
          lineHeight: 1.4,
          color:
            message.color === 'text.secondary'
              ? 'text.secondary'
              : suggestionColor,
          ...(onApply
            ? {
                cursor: 'pointer',
                background: 'none',
                border: 0,
                p: 0,
                fontFamily: 'inherit',
                textAlign: 'left',
                '&:hover': { textDecoration: 'underline' },
                '&:focus-visible': {
                  outline: '2px solid currentColor',
                  outlineOffset: '2px',
                },
              }
            : {}),
        }}
      >
        {message.suggestionText || message.text}
      </Typography>
      {message.explanation && (
        <Typography
          sx={{ mt: 2, fontSize: 10, color: 'text.secondary', lineHeight: 1.4 }}
        >
          {message.explanation}
        </Typography>
      )}
    </Box>
  );
}
