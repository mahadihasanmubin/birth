import React, { useEffect, useRef } from 'react';

const VIDEO_ID = 'bV2GklFBaT8';

interface YouTubeMusicPlayerProps {
  playing: boolean;
  hasInteracted: boolean;
  expanded: boolean;
  onCloseExpanded: () => void;
}

/**
 * Official YouTube IFrame embed player using postMessage commands so the
 * selected soundtrack plays seamlessly on loop across the entire experience.
 */
export const YouTubeMusicPlayer: React.FC<YouTubeMusicPlayerProps> = ({
  playing,
  hasInteracted,
  expanded,
  onCloseExpanded,
}) => {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const readyRef = useRef(false);

  const sendCommand = (func: string, args: unknown[] = []) => {
    const win = iframeRef.current?.contentWindow;
    if (!win) return;
    win.postMessage(
      JSON.stringify({ event: 'command', func, args }),
      'https://www.youtube.com'
    );
  };

  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (typeof e.data !== 'string') return;
      try {
        const data = JSON.parse(e.data);
        if (data?.event === 'onReady' || data?.event === 'infoDelivery') {
          readyRef.current = true;
          if (playing && hasInteracted) {
            sendCommand('unMute');
            sendCommand('setVolume', [70]);
            sendCommand('playVideo');
          }
        }
      } catch {
        // Ignore unrelated postMessage payloads
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [playing, hasInteracted]);

  useEffect(() => {
    if (!hasInteracted) return;
    if (playing) {
      sendCommand('unMute');
      sendCommand('setVolume', [70]);
      sendCommand('playVideo');
      // Retry shortly in case iframe was still finishing initialization
      const t = window.setTimeout(() => {
        sendCommand('unMute');
        sendCommand('playVideo');
      }, 600);
      return () => window.clearTimeout(t);
    } else {
      sendCommand('pauseVideo');
    }
  }, [playing, hasInteracted]);

  const src = `https://www.youtube.com/embed/${VIDEO_ID}?enablejsapi=1&autoplay=0&loop=1&playlist=${VIDEO_ID}&playsinline=1&rel=0&modestbranding=1&controls=1`;

  return (
    <div
      className={
        expanded
          ? 'fixed right-5 bottom-16 z-30 w-[300px] sm:w-[320px] bg-[#0b3a3e] border border-[#f4cb6a]/55 shadow-2xl overflow-hidden transition-opacity duration-200'
          : 'fixed -left-[9999px] -top-[9999px] w-[200px] h-[112px] opacity-0 pointer-events-none'
      }
      aria-hidden={!expanded}
    >
      {expanded && (
        <div className="flex items-center justify-between px-3 py-1.5 bg-[#082c2f] text-[#f7dca0] text-xs font-semibold tracking-wider">
          <span>Background Music</span>
          <button
            type="button"
            onClick={onCloseExpanded}
            className="text-[#fff8ec]/80 hover:text-[#fff8ec] cursor-pointer px-1"
            aria-label="Hide music player"
          >
            Hide
          </button>
        </div>
      )}
      <iframe
        ref={iframeRef}
        src={src}
        title="Birthday Background Music"
        allow="autoplay; encrypted-media; picture-in-picture"
        allowFullScreen={false}
        className={expanded ? 'w-full aspect-video block border-0' : 'w-[200px] h-[112px] border-0'}
        onLoad={() => {
          // Subscribe to YouTube API events
          const win = iframeRef.current?.contentWindow;
          if (!win) return;
          win.postMessage(
            JSON.stringify({ event: 'listening', id: 'bday-yt-player' }),
            'https://www.youtube.com'
          );
          if (playing && hasInteracted) {
            sendCommand('unMute');
            sendCommand('setVolume', [70]);
            sendCommand('playVideo');
          }
        }}
      />
    </div>
  );
};
