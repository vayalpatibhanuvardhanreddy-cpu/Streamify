import { X, PlayCircle } from 'lucide-react';

const VideoModal = ({ isOpen, onClose, title, trailerUrl, mode = 'trailer' }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-4">
      <div className="relative w-full max-w-4xl rounded-2xl bg-stream-card border border-stream-border overflow-hidden shadow-2xl">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-stream-border">
          <div className="flex items-center gap-2">
            <PlayCircle className="w-5 h-5 text-stream-accent" />
            <h3 className="font-semibold text-white text-sm sm:text-base">
              {title} — {mode === 'watch' ? 'Demo Stream Preview' : 'Official Trailer'}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="aspect-video bg-black flex items-center justify-center">
          {trailerUrl ? (
            <iframe
              src={trailerUrl}
              title={title}
              className="w-full h-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          ) : (
            <div className="text-center p-8">
              <PlayCircle className="w-12 h-12 text-stream-accent mx-auto mb-3" />
              <p className="text-zinc-200 font-medium">Demo Playback Logged to Viewing History</p>
              <p className="text-xs text-zinc-400 mt-1">
                No copyrighted video files are hosted in this academic demo project.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default VideoModal;
