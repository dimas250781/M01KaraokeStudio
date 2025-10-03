export const openFullscreenOnTV = (videoId: string): Window | null => {
  const url = `/karaoke-screen?videoId=${videoId}`;
  const tvWindow = window.open(
    url,
    "karaokeTV",
    "width=1920,height=1080,menubar=no,toolbar=no,location=no,status=no,resizable=yes,scrollbars=no"
  );
  return tvWindow;
};
