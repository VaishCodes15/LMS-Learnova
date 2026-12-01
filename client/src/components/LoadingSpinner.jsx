import { LogoIcon } from "./Logo";

// Branded loading screen (shown for a moment while the app checks the login)
const LoadingSpinner = () => {
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-5 bg-background">
      <div className="relative">
        <span className="absolute inset-0 animate-ping rounded-2xl bg-teal-400/30" />
        <LogoIcon size={64} className="relative drop-shadow-lg" />
      </div>
      <p className="text-xl font-extrabold tracking-tight text-foreground">
        Lear<span className="text-brand-gradient">nova</span>
      </p>
      <div className="h-1 w-40 overflow-hidden rounded-full bg-muted">
        <div className="h-full w-1/3 animate-[loader_1.1s_ease-in-out_infinite] rounded-full bg-brand-gradient" />
      </div>
      <style>{`@keyframes loader{0%{transform:translateX(-100%)}100%{transform:translateX(300%)}}`}</style>
    </div>
  );
};

export default LoadingSpinner;
