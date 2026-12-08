import styled from "@emotion/styled";

export const AppShell = styled('div')({
  height: '100%',
  display: 'flex',
  flexDirection: 'column',
});

export const AppContent = styled('div')({
  flexGrow: 1,
  flexShrink: 1,
  display: 'flex',
  width: '100%',
  overflow: 'hidden',
});

export const AppMain = styled('main')({
  flexGrow: 1,
  flexShrink: 1,
  height: '100%',
  width: 0,
  padding: 0,
});
